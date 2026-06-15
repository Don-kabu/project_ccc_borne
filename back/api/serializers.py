"""
KebaCode CCC — Serializers DRF.
Validation des entrées et sérialisation des sorties.
"""
from rest_framework import serializers
from core.models import Utilisateur, Session, Question, Reponse, Recommandation


class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['id', 'nom', 'prenom', 'age', 'sexe', 'niveau_scolaire',
                  'etablissement', 'langue_preferee']
        extra_kwargs = {
            'nom': {'required': True},
            'age': {'required': False},
        }

    def validate_age(self, value):
        if value is not None and not (1 <= value <= 120):
            raise serializers.ValidationError("L'âge doit être compris entre 1 et 120.")
        return value


class SessionCreateSerializer(serializers.Serializer):
    nom = serializers.CharField(max_length=100)
    prenom = serializers.CharField(max_length=100, required=False, allow_blank=True)
    age = serializers.IntegerField(required=False, allow_null=True)
    sexe = serializers.ChoiceField(
        choices=['M', 'F', 'A', 'NR'], required=False, default='NR'
    )
    niveau_scolaire = serializers.ChoiceField(
        choices=['primaire', 'secondaire', 'universite', 'autre'],
        required=False, default='autre'
    )
    etablissement = serializers.CharField(required=False, allow_blank=True)
    langue = serializers.CharField(max_length=5, required=False, default='fr')
    campagne_id = serializers.UUIDField(required=False, allow_null=True)


class SessionDetailSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = Session
        fields = ['id', 'utilisateur', 'etat_courant', 'score',
                  'langue', 'terminee', 'date_debut', 'date_fin']


class AnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    contenu = serializers.CharField(max_length=2000)

    def validate_contenu(self, value):
        if not value.strip():
            raise serializers.ValidationError("La réponse ne peut pas être vide.")
        return value.strip()


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'texte_fr', 'texte_en', 'texte_ln', 'texte_sw',
                  'categorie', 'niveau_min', 'niveau_max', 'type', 'poids',
                  'active', 'ordre']


class ReponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reponse
        fields = ['id', 'question', 'contenu_brut', 'categorie_semantique',
                  'score_reponse', 'horodatage']


class RecommandationSerializer(serializers.ModelSerializer):
    parcours_code = serializers.CharField(
        source='parcours_ccc.code', read_only=True
    )
    parcours_nom = serializers.CharField(
        source='parcours_ccc.nom', read_only=True
    )

    class Meta:
        model = Recommandation
        fields = ['id', 'texte', 'niveau_risque', 'parcours_code',
                  'parcours_nom', 'horodatage']


class PropositionSerializer(serializers.Serializer):
    """Une proposition de réponse avec traductions dans les 6 langues CCC."""
    fr  = serializers.CharField()
    en  = serializers.CharField()
    ln  = serializers.CharField(help_text="Lingala")
    sw  = serializers.CharField(help_text="Swahili")
    kg  = serializers.CharField(help_text="Kikongo")
    lua = serializers.CharField(help_text="Tshiluba")


class QuestionPropositionsSerializer(QuestionSerializer):
    """Question enrichie avec propositions de réponses générées par le LLM."""
    propositions = PropositionSerializer(
        many=True,
        read_only=True,
        help_text="3-4 propositions multilingues ([] si LLM indisponible → zone de texte libre)",
    )

    class Meta(QuestionSerializer.Meta):
        fields = list(QuestionSerializer.Meta.fields) + ['propositions']


class FormateurLoginSerializer(serializers.Serializer):
    login = serializers.CharField()
    mot_de_passe = serializers.CharField(write_only=True)


class CommandSerializer(serializers.Serializer):
    texte = serializers.CharField(max_length=500)

    def validate_texte(self, value):
        if not value.strip():
            raise serializers.ValidationError("La commande ne peut pas être vide.")
        return value.strip()


class CommandPredictSerializer(serializers.Serializer):
    q = serializers.CharField(max_length=200)
