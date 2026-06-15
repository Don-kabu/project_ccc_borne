"""
KebaCode CCC — Vues API REST (§24 CDC).
13 endpoints répartis en : sessions publiques et mode formateur (JWT).
"""
from django.utils import timezone
from django.contrib.auth.hashers import check_password
from django.db.models import Count, Avg

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from drf_spectacular.utils import (
    extend_schema, extend_schema_view,
    OpenApiParameter, OpenApiExample, OpenApiResponse,
    inline_serializer,
)
from drf_spectacular.types import OpenApiTypes
from rest_framework import serializers as drf_serializers

from core.models import (
    Utilisateur, Session, Question, Reponse,
    Recommandation, Commande, Campagne, Formateur, Parcours, Erreur
)
from api.serializers import (
    SessionCreateSerializer, SessionDetailSerializer, AnswerSerializer,
    QuestionSerializer, QuestionPropositionsSerializer, RecommandationSerializer,
    FormateurLoginSerializer, CommandSerializer, CommandPredictSerializer
)
from api.permissions import IsFormateur
from nlp.lexer import Lexer
from nlp.parser import Parser, ParseError
from engine.corrector import Corrector
from engine.semantic import SemanticAnalyzer
from engine.scorer import Scorer
from engine.recommender import Recommender
from engine.state_machine import StateMachine, TransitionError


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def red_home(_request):
    """Redirection vers la documentation Swagger."""
    from django.shortcuts import redirect
    return redirect('/api/docs/', permanent=False)



# Cache en mémoire : (question_id, age_bucket, langue) → list[dict propositions]
# Vidé au redémarrage du serveur ; c'est intentionnel (le LLM évolue).
_propositions_cache: dict = {}


def _age_bucket(age: int | None) -> int:
    """Regroupe par tranches de 4 ans pour limiter les appels LLM identiques."""
    return (max(6, min(age or 12, 24)) // 4) * 4


def _enrichir_question(question: Question, age: int, langue: str) -> dict:
    """
    Sérialise une question et y ajoute les propositions multilingues générées par DeepSeek.
    - Questions fermées : OUI/NON traduits, sans appel LLM.
    - Autres types : 4 propositions en fr/en/ln/sw/kg/lua (cachées par question+âge).
    - Fallback si LLM indisponible : propositions=[] → frontend affiche zone de texte libre.
    """
    from engine.llm import llm_client

    cache_key = (question.id, _age_bucket(age), langue)
    if cache_key not in _propositions_cache:
        props = llm_client.proposer_assertions(question.texte_fr, question.type, age)
        if props:
            _propositions_cache[cache_key] = props

    data = QuestionSerializer(question).data
    data['propositions'] = _propositions_cache.get(cache_key, [])
    return data


def _get_session(request, pk=None):
    sid = pk or request.META.get('HTTP_X_SESSION_ID')
    if not sid:
        return None
    try:
        return Session.objects.select_related('utilisateur').get(pk=sid)
    except Session.DoesNotExist:
        return None


def _next_question(session: Session) -> Question | None:
    age = session.utilisateur.age or 0
    reponses_ids = session.reponses.values_list('question_id', flat=True)
    return Question.objects.filter(
        active=True,
        niveau_min__lte=age,
        niveau_max__gte=age,
    ).exclude(id__in=reponses_ids).order_by('ordre').first()


# ---------------------------------------------------------------------------
# Sessions publiques
# ---------------------------------------------------------------------------

@extend_schema(tags=['Sessions publiques'])
class SessionCreateView(APIView):
    """
    Crée une nouvelle session ou propose de reprendre une session interrompue
    (< 7 jours) pour le même prénom.
    """

    @extend_schema(
        summary="Créer ou reprendre une session",
        request=SessionCreateSerializer,
        responses={
            201: inline_serializer('SessionCreee', fields={
                'session_id': drf_serializers.UUIDField(),
                'reprise': drf_serializers.BooleanField(),
                'message': drf_serializers.CharField(),
                'etat': drf_serializers.CharField(),
                'premiere_question': QuestionPropositionsSerializer(allow_null=True),
            }),
            200: inline_serializer('SessionReprise', fields={
                'session_id': drf_serializers.UUIDField(),
                'reprise': drf_serializers.BooleanField(),
                'message': drf_serializers.CharField(),
                'etat': drf_serializers.CharField(),
                'prochaine_question': QuestionPropositionsSerializer(allow_null=True),
            }),
            400: OpenApiResponse(description="Données invalides"),
        },
        examples=[
            OpenApiExample(
                'Nouvelle session',
                value={'nom': 'Jean', 'age': 14, 'niveau_scolaire': 'secondaire', 'langue': 'fr'},
                request_only=True,
            ),
            OpenApiExample(
                'Avec campagne',
                value={'nom': 'Marie', 'age': 12, 'campagne_id': '550e8400-e29b-41d4-a716-446655440000'},
                request_only=True,
            ),
        ],
    )
    def post(self, request):
        ser = SessionCreateSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        data = ser.validated_data
        nom = data['nom'].strip()

        from datetime import timedelta
        seuil = timezone.now() - timedelta(days=7)
        existant = Session.objects.filter(
            utilisateur__nom__iexact=nom,
            terminee=False,
            date_debut__gte=seuil,
        ).select_related('utilisateur').order_by('-date_debut').first()

        if existant:
            prochaine = _next_question(existant)
            age = existant.utilisateur.age or 12
            return Response({
                'session_id': str(existant.id),
                'reprise': True,
                'message': f"Bonjour {nom} ! Session retrouvée. Voulez-vous continuer ?",
                'etat': existant.etat_courant,
                'prochaine_question': _enrichir_question(prochaine, age, existant.langue) if prochaine else None,
            }, status=status.HTTP_200_OK)

        utilisateur = Utilisateur.objects.create(
            nom=nom,
            prenom=data.get('prenom', ''),
            age=data.get('age'),
            sexe=data.get('sexe', 'NR'),
            niveau_scolaire=data.get('niveau_scolaire', 'autre'),
            etablissement=data.get('etablissement', ''),
            langue_preferee=data.get('langue', 'fr'),
        )

        campagne = None
        if data.get('campagne_id'):
            campagne = Campagne.objects.filter(pk=data['campagne_id']).first()

        session = Session.objects.create(
            utilisateur=utilisateur,
            campagne=campagne,
            langue=data.get('langue', 'fr'),
            etat_courant='S2',
        )

        premiere = _next_question(session)
        age = utilisateur.age or 12
        return Response({
            'session_id': str(session.id),
            'reprise': False,
            'message': f"Bienvenue {nom} !",
            'etat': session.etat_courant,
            'premiere_question': _enrichir_question(premiere, age, session.langue) if premiere else None,
        }, status=status.HTTP_201_CREATED)


@extend_schema(tags=['Sessions publiques'])
class SessionDetailView(APIView):
    """Charge l'état courant d'une session et retourne la prochaine question."""

    @extend_schema(
        summary="Charger une session",
        parameters=[
            OpenApiParameter('pk', OpenApiTypes.UUID, OpenApiParameter.PATH,
                             description="UUID de la session"),
        ],
        responses={
            200: inline_serializer('SessionAvecQuestion', fields={
                'id': drf_serializers.UUIDField(),
                'etat_courant': drf_serializers.CharField(),
                'score': drf_serializers.IntegerField(),
                'langue': drf_serializers.CharField(),
                'terminee': drf_serializers.BooleanField(),
                'prochaine_question': QuestionPropositionsSerializer(allow_null=True),
            }),
            404: OpenApiResponse(description="Session introuvable"),
        },
    )
    def get(self, request, pk):
        session = _get_session(request, pk)
        if not session:
            return Response({'detail': 'Session introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        question = _next_question(session)
        age = session.utilisateur.age or 12
        ser = SessionDetailSerializer(session)
        return Response({
            **ser.data,
            'prochaine_question': _enrichir_question(question, age, session.langue) if question else None,
        })


@extend_schema(tags=['Sessions publiques'])
class SessionAnswerView(APIView):
    """
    Enregistre une réponse et exécute le pipeline NLP complet :
    Lexer → Corrector → Parser LL(1) → Analyse sémantique → Scoring.
    """

    @extend_schema(
        summary="Enregistrer une réponse",
        request=AnswerSerializer,
        responses={
            201: inline_serializer('ResultatReponse', fields={
                'reponse_id': drf_serializers.IntegerField(),
                'categorie_semantique': drf_serializers.ChoiceField(
                    choices=['SEM_SAFE', 'SEM_RISK', 'SEM_UNKN', 'SEM_NEUT', 'SEM_ALERT']
                ),
                'confiance': drf_serializers.IntegerField(help_text="Confiance 0-100"),
                'llm_requis': drf_serializers.BooleanField(
                    help_text="True si confiance < 70% → DeepSeek consulté"
                ),
                'score_session': drf_serializers.IntegerField(help_text="Score risque 0-100"),
                'prochaine_question': QuestionPropositionsSerializer(allow_null=True),
                'enquete_terminee': drf_serializers.BooleanField(),
            }),
            400: OpenApiResponse(description="Données invalides ou session terminée"),
            404: OpenApiResponse(description="Session ou question introuvable"),
        },
        examples=[
            OpenApiExample('Réponse OUI', value={'question_id': 4, 'contenu': 'oui'}, request_only=True),
            OpenApiExample('Réponse libre', value={'question_id': 10, 'contenu': 'je regarde des vidéos sur YouTube'}, request_only=True),
        ],
    )
    def post(self, request, pk):
        session = _get_session(request, pk)
        if not session:
            return Response({'detail': 'Session introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        if session.terminee:
            return Response({'detail': 'Session terminée.'}, status=status.HTTP_400_BAD_REQUEST)

        ser = AnswerSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        question_id = ser.validated_data['question_id']
        contenu = ser.validated_data['contenu']

        try:
            question = Question.objects.get(pk=question_id, active=True)
        except Question.DoesNotExist:
            return Response({'detail': 'Question introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        lexer = Lexer()
        parser = Parser()
        corrector = Corrector()
        semantic = SemanticAnalyzer()
        scorer = Scorer()

        tokens = lexer.analyser(contenu, mode='A')
        tokens_corriges, corrections_log = corrector.corriger_tokens_inconnus(tokens, mode='A')

        try:
            arbre = parser.analyser(tokens_corriges, mode='A')
        except ParseError:
            Erreur.objects.create(
                session=session,
                type_erreur='SYNTAXIQUE',
                texte_saisi=contenu,
                etat=session.etat_courant,
            )

        if tokens_corriges and tokens_corriges[0].type in ('OUI', 'NON'):
            sem_result = semantic.appliquer_oui_non(tokens_corriges[0].type, question.categorie)
        else:
            sem_result = semantic.analyser(tokens_corriges, contenu)

        score_contrib = scorer.calculer_score_reponse(sem_result.categorie, question.poids)

        reponse = Reponse.objects.create(
            session=session,
            question=question,
            contenu_brut=contenu,
            tokens=[t.__dict__ for t in tokens],
            categorie_semantique=sem_result.categorie,
            score_reponse=score_contrib,
        )

        session.score = max(0, min(100, session.score + score_contrib))
        session.question_courante = question
        session.save(update_fields=['score', 'question_courante'])

        prochaine = _next_question(session)
        age = session.utilisateur.age or 12

        return Response({
            'reponse_id': reponse.id,
            'categorie_semantique': sem_result.categorie,
            'confiance': sem_result.confiance,
            'llm_requis': sem_result.llm_requis,
            'score_session': session.score,
            'prochaine_question': _enrichir_question(prochaine, age, session.langue) if prochaine else None,
            'enquete_terminee': prochaine is None,
        }, status=status.HTTP_201_CREATED)


@extend_schema(tags=['Sessions publiques'])
class RecommendationView(APIView):
    """Calcule (si besoin) et retourne la recommandation de parcours CCC pour une session."""

    @extend_schema(
        summary="Obtenir la recommandation",
        parameters=[
            OpenApiParameter('session_id', OpenApiTypes.UUID, OpenApiParameter.PATH),
        ],
        responses={
            200: inline_serializer('RecommandationComplete', fields={
                'id': drf_serializers.IntegerField(),
                'texte': drf_serializers.CharField(),
                'niveau_risque': drf_serializers.IntegerField(),
                'parcours_code': drf_serializers.CharField(),
                'parcours_nom': drf_serializers.CharField(),
                'score_risque': drf_serializers.IntegerField(),
                'niveau': drf_serializers.ChoiceField(choices=['faible', 'moyen', 'eleve']),
            }),
            404: OpenApiResponse(description="Session introuvable"),
        },
    )
    def get(self, request, session_id):
        session = _get_session(request, session_id)
        if not session:
            return Response({'detail': 'Session introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        reco = Recommandation.objects.filter(session=session).order_by('-horodatage').first()
        if not reco:
            reponses = list(session.reponses.select_related('question').all())
            recommender = Recommender()
            flags = recommender.extraire_flags(reponses, session.utilisateur)
            flags['score_risque'] = session.score
            profil = {
                'age': session.utilisateur.age or 0,
                'niveau_scolaire': session.utilisateur.niveau_scolaire,
            }
            resultat = recommender.recommander(profil, flags)
            parcours = Parcours.objects.filter(code=resultat.parcours_code).first()
            reco = Recommandation.objects.create(
                session=session,
                texte=resultat.texte,
                niveau_risque=session.score,
                parcours_ccc=parcours,
            )

        ser = RecommandationSerializer(reco)
        return Response({
            **ser.data,
            'score_risque': session.score,
            'niveau': 'faible' if session.score <= 30 else ('moyen' if session.score <= 70 else 'eleve'),
        })


# ---------------------------------------------------------------------------
# Authentification formateur
# ---------------------------------------------------------------------------

@extend_schema(tags=['Authentification'])
class FormateurLoginView(APIView):
    """Login formateur avec login + mot_de_passe. Retourne un JWT valable 4 heures."""

    @extend_schema(
        summary="Connexion formateur",
        request=FormateurLoginSerializer,
        responses={
            200: inline_serializer('JWTResponse', fields={
                'access': drf_serializers.CharField(help_text="JWT access token (Bearer)"),
                'refresh': drf_serializers.CharField(help_text="JWT refresh token"),
                'login': drf_serializers.CharField(),
                'droits': drf_serializers.CharField(),
            }),
            401: OpenApiResponse(description="Identifiants incorrects"),
        },
        examples=[
            OpenApiExample(
                'Login admin',
                value={'login': 'admin_ccc', 'mot_de_passe': 'Admin2026!'},
                request_only=True,
            ),
        ],
        auth=[],
    )
    def post(self, request):
        ser = FormateurLoginSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        login = ser.validated_data['login']
        mdp = ser.validated_data['mot_de_passe']

        try:
            formateur = Formateur.objects.get(login=login)
        except Formateur.DoesNotExist:
            return Response({'detail': 'Identifiants incorrects.'}, status=status.HTTP_401_UNAUTHORIZED)

        if not check_password(mdp, formateur.hash_mdp):
            return Response({'detail': 'Identifiants incorrects.'}, status=status.HTTP_401_UNAUTHORIZED)

        formateur.derniere_connexion = timezone.now()
        formateur.save(update_fields=['derniere_connexion'])

        from django.contrib.auth.models import User
        user, _ = User.objects.get_or_create(username=f"formateur_{formateur.id}")
        refresh = RefreshToken.for_user(user)

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'login': formateur.login,
            'droits': formateur.droits,
        })


# ---------------------------------------------------------------------------
# Mode Formateur — commandes
# ---------------------------------------------------------------------------

@extend_schema(tags=['Commandes formateur'])
class CommandParseView(APIView):
    """
    Analyse une commande mini-français (Grammaire B).
    Pipeline : Lexer → Corrector → Parser LL(1).
    **JWT requis.**
    """
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Analyser une commande formateur",
        request=CommandSerializer,
        responses={
            200: inline_serializer('ResultatCommande', fields={
                'succes': drf_serializers.BooleanField(),
                'tokens': drf_serializers.ListField(
                    child=inline_serializer('Token', fields={
                        'type': drf_serializers.CharField(),
                        'valeur': drf_serializers.CharField(),
                    })
                ),
                'arbre': drf_serializers.DictField(allow_null=True,
                    help_text="Arbre syntaxique sérialisé (null si erreur)"),
                'corrections': drf_serializers.ListField(
                    child=inline_serializer('Correction', fields={
                        'niveau': drf_serializers.IntegerField(),
                        'correction': drf_serializers.CharField(),
                        'message': drf_serializers.CharField(),
                    })
                ),
                'erreur': drf_serializers.CharField(allow_null=True),
            }),
        },
        examples=[
            OpenApiExample('Commande valide', value={'texte': 'afficher les statistiques'}, request_only=True),
            OpenApiExample('Commande avec typo', value={'texte': 'afficher stat'}, request_only=True),
            OpenApiExample('Commande filtre', value={'texte': 'chercher adolescents de Kinshasa'}, request_only=True),
        ],
    )
    def post(self, request):
        ser = CommandSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        texte = ser.validated_data['texte']
        lexer = Lexer()
        parser = Parser()
        corrector = Corrector()

        tokens = lexer.analyser(texte, mode='B')
        tokens_corriges, corrections = corrector.corriger_tokens_inconnus(tokens, mode='B')

        succes = True
        arbre_dict = None
        erreur_msg = None

        try:
            arbre = parser.analyser(tokens_corriges, mode='B')
            arbre_dict = arbre.to_dict()
        except ParseError as e:
            succes = False
            erreur_msg = str(e)

        Commande.objects.create(
            texte_brut=texte,
            tokens=[t.__dict__ for t in tokens],
            action_executee=tokens[0].valeur if tokens and tokens[0].type == 'ACTION' else '',
            succes=succes,
        )

        return Response({
            'succes': succes,
            'tokens': [{'type': t.type, 'valeur': t.valeur} for t in tokens],
            'arbre': arbre_dict,
            'corrections': [
                {'niveau': c.niveau, 'correction': c.correction, 'message': c.message}
                for c in corrections
            ],
            'erreur': erreur_msg,
        })


@extend_schema(tags=['Commandes formateur'])
class CommandPredictView(APIView):
    """Autocomplete : retourne jusqu'à 5 suggestions pour un préfixe de commande. **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Autocomplete commandes",
        parameters=[
            OpenApiParameter('q', OpenApiTypes.STR, OpenApiParameter.QUERY,
                             description="Préfixe de la commande (ex: 'aff')", required=True),
        ],
        responses={
            200: inline_serializer('Suggestions', fields={
                'suggestions': drf_serializers.ListField(child=drf_serializers.CharField()),
            }),
        },
        examples=[
            OpenApiExample('Préfixe "aff"',
                           value={'suggestions': ['afficher les statistiques', 'afficher les erreurs']},
                           response_only=True),
        ],
    )
    def get(self, request):
        ser = CommandPredictSerializer(data=request.query_params)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

        q = ser.validated_data['q'].lower().strip()
        corrector = Corrector()

        COMMANDES = [
            "afficher les statistiques", "afficher les erreurs", "afficher les profils",
            "chercher adolescents de Kinshasa", "chercher enfants de Kinshasa",
            "chercher adolescents interesses par Python", "chercher adolescents interesses par Scratch",
            "lancer enquete cybersecurite", "lancer campagne",
            "supprimer question", "ajouter question", "modifier question",
            "exporter rapport", "recommencer", "quitter",
        ]

        suggestions = [c for c in COMMANDES if c.lower().startswith(q)]
        if not suggestions:
            suggestions = [c for c in COMMANDES if q in c.lower()]
        if not suggestions and q:
            res = corrector.corriger(q.split()[0])
            if res.niveau <= 3 and res.correction:
                suggestions = [c for c in COMMANDES if c.lower().startswith(res.correction)]

        return Response({'suggestions': suggestions[:5]})


# ---------------------------------------------------------------------------
# Mode Formateur — questions
# ---------------------------------------------------------------------------

@extend_schema(tags=['Questions'])
class QuestionCreateView(APIView):
    """Ajoute une nouvelle question au questionnaire. **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Créer une question",
        request=QuestionSerializer,
        responses={
            201: QuestionSerializer,
            400: OpenApiResponse(description="Données invalides"),
        },
        examples=[
            OpenApiExample('Question fermée', request_only=True, value={
                'texte_fr': 'As-tu déjà été victime de cyberharcèlement ?',
                'categorie': 'cybersécurité', 'type': 'fermee', 'poids': 25,
                'niveau_min': 10, 'niveau_max': 120, 'ordre': 11,
            }),
        ],
    )
    def post(self, request):
        ser = QuestionSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
        q = ser.save()
        return Response(QuestionSerializer(q).data, status=status.HTTP_201_CREATED)


@extend_schema(tags=['Questions'])
class QuestionUpdateView(APIView):
    """Modifie ou désactive (soft delete) une question. **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Modifier une question",
        request=QuestionSerializer,
        responses={200: QuestionSerializer, 404: OpenApiResponse(description="Question introuvable")},
    )
    def put(self, request, pk):
        try:
            question = Question.objects.get(pk=pk)
        except Question.DoesNotExist:
            return Response({'detail': 'Question introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        ser = QuestionSerializer(question, data=request.data, partial=True)
        if not ser.is_valid():
            return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
        ser.save()
        return Response(ser.data)

    @extend_schema(
        summary="Désactiver une question (soft delete)",
        responses={
            200: inline_serializer('DesactivationOK', fields={
                'detail': drf_serializers.CharField()
            }),
            404: OpenApiResponse(description="Question introuvable"),
        },
    )
    def delete(self, request, pk):
        try:
            question = Question.objects.get(pk=pk)
        except Question.DoesNotExist:
            return Response({'detail': 'Question introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        question.active = False
        question.save(update_fields=['active'])
        return Response({'detail': 'Question désactivée.'})


# ---------------------------------------------------------------------------
# Mode Formateur — statistiques
# ---------------------------------------------------------------------------

@extend_schema(tags=['Statistiques'])
class StatsCampaignView(APIView):
    """Statistiques détaillées d'une campagne (participants, scores, taux de complétion). **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Statistiques d'une campagne",
        parameters=[OpenApiParameter('pk', OpenApiTypes.UUID, OpenApiParameter.PATH)],
        responses={
            200: inline_serializer('StatsCampagne', fields={
                'campagne': drf_serializers.CharField(),
                'total_sessions': drf_serializers.IntegerField(),
                'sessions_terminees': drf_serializers.IntegerField(),
                'score_moyen': drf_serializers.FloatField(),
                'risque_eleve': drf_serializers.IntegerField(help_text="Nb participants score > 70"),
                'taux_completion': drf_serializers.FloatField(help_text="Pourcentage 0-100"),
            }),
            404: OpenApiResponse(description="Campagne introuvable"),
        },
    )
    def get(self, request, pk):
        try:
            campagne = Campagne.objects.get(pk=pk)
        except Campagne.DoesNotExist:
            return Response({'detail': 'Campagne introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        sessions = Session.objects.filter(campagne=campagne)
        total = sessions.count()
        terminees = sessions.filter(terminee=True).count()
        score_moyen = sessions.filter(terminee=True).aggregate(m=Avg('score'))['m'] or 0
        risque_eleve = sessions.filter(terminee=True, score__gt=70).count()

        return Response({
            'campagne': campagne.nom,
            'total_sessions': total,
            'sessions_terminees': terminees,
            'score_moyen': round(score_moyen, 1),
            'risque_eleve': risque_eleve,
            'taux_completion': round(terminees / total * 100, 1) if total else 0,
        })


@extend_schema(tags=['Statistiques'])
class StatsDashboardView(APIView):
    """Tableau de bord global : tous utilisateurs, toutes campagnes (R20 CDC). **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Tableau de bord global",
        responses={
            200: inline_serializer('Dashboard', fields={
                'utilisateurs': drf_serializers.IntegerField(),
                'sessions_terminees': drf_serializers.IntegerField(),
                'score_moyen': drf_serializers.FloatField(),
                'risque_eleve': drf_serializers.IntegerField(),
            }),
        },
    )
    def get(self, request):
        from django.db.models import Sum, Case, When, IntegerField

        stats = Session.objects.filter(terminee=True).aggregate(
            sessions=Count('id'),
            score_moyen=Avg('score'),
            risque_eleve=Sum(
                Case(When(score__gt=70, then=1), default=0, output_field=IntegerField())
            ),
        )
        utilisateurs = Utilisateur.objects.count()

        return Response({
            'utilisateurs': utilisateurs,
            'sessions_terminees': stats['sessions'] or 0,
            'score_moyen': round(stats['score_moyen'] or 0, 1),
            'risque_eleve': stats['risque_eleve'] or 0,
        })


@extend_schema(tags=['Statistiques'])
class ExportCampaignView(APIView):
    """Export JSON des participants et scores d'une campagne. **JWT requis.**"""
    permission_classes = [IsFormateur]

    @extend_schema(
        summary="Exporter les données d'une campagne",
        parameters=[OpenApiParameter('pk', OpenApiTypes.UUID, OpenApiParameter.PATH)],
        responses={
            200: inline_serializer('ExportCampagne', fields={
                'campagne': drf_serializers.CharField(),
                'participants': drf_serializers.ListField(
                    child=inline_serializer('ParticipantExport', fields={
                        'nom': drf_serializers.CharField(),
                        'age': drf_serializers.IntegerField(allow_null=True),
                        'score': drf_serializers.IntegerField(),
                        'parcours': drf_serializers.CharField(),
                        'recommandation': drf_serializers.CharField(),
                    })
                ),
            }),
            404: OpenApiResponse(description="Campagne introuvable"),
        },
    )
    def get(self, request, pk):
        try:
            campagne = Campagne.objects.get(pk=pk)
        except Campagne.DoesNotExist:
            return Response({'detail': 'Campagne introuvable.'}, status=status.HTTP_404_NOT_FOUND)

        sessions = Session.objects.filter(
            campagne=campagne, terminee=True
        ).select_related('utilisateur').prefetch_related('recommandations__parcours_ccc')

        rows = []
        for s in sessions:
            reco = s.recommandations.order_by('-horodatage').first()
            rows.append({
                'nom': s.utilisateur.nom,
                'age': s.utilisateur.age,
                'score': s.score,
                'parcours': reco.parcours_ccc.nom if reco and reco.parcours_ccc else '',
                'recommandation': reco.texte if reco else '',
            })

        return Response({'campagne': campagne.nom, 'participants': rows})
