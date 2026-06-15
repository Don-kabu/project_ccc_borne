"""
KebaCode CCC — Moteur de recommandation (§12.3, §22.2 CDC).
Calcule le parcours CCC recommandé selon le profil + réponses de la session.
"""
from dataclasses import dataclass, field


@dataclass
class ResultatRecommandation:
    parcours_code: str
    parcours_nom: str
    score_parcours: int
    texte: str
    tous_scores: dict = field(default_factory=dict)


# Textes de recommandation par parcours (§12.3 CDC)
TEXTES = {
    'DECOUVERTE':  "Découvrons Internet ensemble !",
    'CYBERSEC':    "Attention ! Voici les 5 règles d'or du numérique.",
    'SCRATCH':     "Passons à Scratch avancé puis Python !",
    'PYTHON':      "Découvrons Python ensemble !",
    'MENTOR':      "Tu peux devenir Mentor Junior CCC !",
}

NOMS = {
    'DECOUVERTE': 'Parcours Découverte numérique',
    'CYBERSEC':   'Parcours Cybersécurité',
    'SCRATCH':    'Parcours Scratch avancé',
    'PYTHON':     'Parcours Python débutant',
    'MENTOR':     'Parcours Mentor Junior CCC',
}

# Ordre de priorité en cas d'égalité
PRIORITE = ['CYBERSEC', 'MENTOR', 'PYTHON', 'SCRATCH', 'DECOUVERTE']


class Recommender:
    """
    Moteur de recommandation (§22.2 CDC).
    Calcule un score pour chaque parcours CCC à partir du profil utilisateur
    et des flags sémantiques extraits des réponses.
    """

    def recommander(self, profil: dict, flags: dict) -> ResultatRecommandation:
        """
        profil : { 'age': int, 'niveau_scolaire': str }
        flags  : {
            'internet': bool,        # utilise internet
            'scratch': bool,         # connaît Scratch
            'python_interesse': bool,# intéressé par Python
            'aide_autrui': bool,     # aide les autres
            'probleme_mdp': bool,    # problème mot de passe
            'cyberharcelement': bool,# cyberharcèlement
        }
        """
        age = profil.get('age') or 0
        scores = {p: 0 for p in PRIORITE}

        # §22.2 CDC — règles de scoring
        # Parcours Découverte
        if age < 10:
            scores['DECOUVERTE'] += 10
        if not flags.get('internet'):
            scores['DECOUVERTE'] += 5

        # Parcours Scratch avancé
        if flags.get('scratch'):
            scores['SCRATCH'] += 15

        # Parcours Python débutant
        if flags.get('python_interesse') and age >= 12:
            scores['PYTHON'] += 20

        # Parcours Mentor Junior
        if age > 15 and flags.get('aide_autrui'):
            scores['MENTOR'] += 25

        # Parcours Cybersécurité
        if flags.get('probleme_mdp') or flags.get('cyberharcelement'):
            scores['CYBERSEC'] += 20

        # Boost cybersec si score de risque élevé
        if flags.get('score_risque', 0) >= 71:
            scores['CYBERSEC'] += 15

        # Parcours gagnant (priorité en cas d'égalité)
        meilleur = max(PRIORITE, key=lambda p: (scores[p], -PRIORITE.index(p)))
        score_max = scores[meilleur]

        # Si aucun score positif → découverte par défaut
        if score_max == 0:
            meilleur = 'DECOUVERTE'

        return ResultatRecommandation(
            parcours_code=meilleur,
            parcours_nom=NOMS[meilleur],
            score_parcours=scores[meilleur],
            texte=TEXTES[meilleur],
            tous_scores=scores,
        )

    def extraire_flags(self, reponses: list, utilisateur) -> dict:
        """
        Extrait les flags sémantiques à partir des réponses d'une session.
        reponses : liste d'objets Reponse (ORM) ou dict.
        """
        flags = {
            'internet': False,
            'scratch': False,
            'python_interesse': False,
            'aide_autrui': False,
            'probleme_mdp': False,
            'cyberharcelement': False,
            'score_risque': 0,
        }

        for r in reponses:
            if hasattr(r, 'contenu_brut'):
                contenu = (r.contenu_brut or '').lower()
                cat = r.categorie_semantique or ''
                cat_q = getattr(r.question, 'categorie', '') if hasattr(r, 'question') else ''
            else:
                contenu = (r.get('contenu_brut') or '').lower()
                cat = r.get('categorie_semantique') or ''
                cat_q = r.get('categorie_question', '')

            if 'internet' in cat_q and cat in ('SEM_SAFE', 'SEM_NEUT'):
                flags['internet'] = True
            if 'scratch' in contenu:
                flags['scratch'] = True
            if 'python' in contenu and 'interesse' in contenu:
                flags['python_interesse'] = True
            if 'aide' in contenu or cat_q == 'mentor':
                flags['aide_autrui'] = True
            if 'mdp' in cat_q and cat == 'SEM_RISK':
                flags['probleme_mdp'] = True
            if cat == 'SEM_ALERT':
                flags['cyberharcelement'] = True

        return flags
