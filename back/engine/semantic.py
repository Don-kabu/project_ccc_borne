"""
KebaCode CCC — Analyseur Sémantique (§11 CDC).
Catégorise le comportement numérique : SEM_SAFE, SEM_RISK, SEM_UNKN, SEM_NEUT, SEM_ALERT.
Algorithme déterministe — le LLM n'intervient que si confiance < 70% (§13.2 CDC).
"""
from dataclasses import dataclass

# ---------------------------------------------------------------------------
# Dictionnaire sémantique (§11.2 CDC)
# ---------------------------------------------------------------------------

MOTS_SAFE = {
    'jamais', 'protege', 'protège', 'securise', 'sécurisé', 'securisé',
    'antivirus', 'pare-feu', 'parefeu', 'verrouille', 'verrouillé',
    'confidentiel', 'prive', 'privé', 'bloque', 'bloqué', 'signale', 'signalé',
    'complexe', 'difficile', 'gestionnaire', 'mdp', 'unique',
    'ignore', 'ignoré', 'refuse', 'refusé', 'ferme', 'fermé',
    'prudent', 'prudente', 'attention', 'vigilant',
}

MOTS_RISK = {
    'partage', 'partagé', 'partager', 'montre', 'montré',
    'donne', 'donné', 'envoie', 'envoyé',
    'facile', 'simple', 'meme', 'même', 'toujours', 'souvent',
    'clic', 'clique', 'cliqué', 'telecharge', 'téléchargé', 'installe', 'installé',
    'inconnu', 'stranger', 'etranger', 'étranger',
    'mdp123', 'password', '1234', 'azerty',
}

MOTS_ALERT = {
    'photo', 'photos', 'image', 'images', 'demande', 'demandé',
    'harcelement', 'harcèlement', 'menace', 'menacé', 'peur',
    'argent', 'virement', 'paiement',
    'rencontre', 'rencontré', 'rencontrer', 'adresse',
    'secret', 'secrets', 'cache', 'caché',
}

MOTS_UNKN = {
    'sais pas', 'ne sais pas', 'connais pas', 'comprends pas',
    'jamais entendu', 'quoi', 'kesako',
    'antiviru', 'pare feu', 'malware', 'virus',  # mots techniques méconnus
}

# Mots qui inversent la polarité (négations)
NEGATIONS = {'ne', 'ni', 'jamais', 'plus', 'aucun', 'aucune', 'sans', 'pas'}


@dataclass
class ResultatSemantique:
    categorie: str       # SEM_SAFE, SEM_RISK, SEM_UNKN, SEM_NEUT, SEM_ALERT
    confiance: int       # 0-100
    mots_cles: list      # mots déclencheurs détectés
    llm_requis: bool     # True si confiance < 70


class SemanticAnalyzer:
    """
    Analyse sémantique déterministe des réponses utilisateur (§11 CDC).
    Retourne une catégorie + score de confiance.
    """

    def analyser(self, tokens: list, texte_original: str = '') -> ResultatSemantique:
        """
        Classifie la réponse à partir des tokens MOT produits par le Lexer.
        tokens : liste de Token (Grammaire A)
        """
        mots = [t.valeur.lower() for t in tokens if t.type in ('MOT', 'PREP')]
        texte_norm = texte_original.lower()

        scores = {
            'SEM_ALERT': 0,
            'SEM_RISK':  0,
            'SEM_SAFE':  0,
            'SEM_UNKN':  0,
        }
        mots_cles_detectes = []

        # Détection de négation en contexte
        has_negation = any(m in NEGATIONS for m in mots)

        for mot in mots:
            if mot in MOTS_ALERT:
                scores['SEM_ALERT'] += 30
                mots_cles_detectes.append(mot)

            elif mot in MOTS_RISK:
                if has_negation:
                    scores['SEM_SAFE'] += 10  # négation annule le risque
                else:
                    scores['SEM_RISK'] += 20
                mots_cles_detectes.append(mot)

            elif mot in MOTS_SAFE:
                if mot == 'jamais' and any(m in MOTS_RISK for m in mots):
                    scores['SEM_SAFE'] += 15  # "jamais partage" = safe
                else:
                    scores['SEM_SAFE'] += 10
                mots_cles_detectes.append(mot)

        # Méconnaissance — patterns textuels
        for pattern in MOTS_UNKN:
            if pattern in texte_norm:
                scores['SEM_UNKN'] += 10
                mots_cles_detectes.append(pattern)

        # Aucun signal fort → neutre
        total = sum(scores.values())
        if total == 0:
            return ResultatSemantique('SEM_NEUT', 60, [], llm_requis=True)

        # Catégorie gagnante
        categorie = max(scores, key=scores.get)
        score_max = scores[categorie]
        confiance = min(95, int((score_max / (total or 1)) * 100))

        return ResultatSemantique(
            categorie=categorie,
            confiance=confiance,
            mots_cles=mots_cles_detectes,
            llm_requis=(confiance < 70),
        )

    def appliquer_oui_non(self, token_type: str, question_categorie: str) -> ResultatSemantique:
        """
        Interprète une réponse OUI/NON selon la catégorie de la question.
        Utilisé pour les questions fermées (type='fermee').
        """
        QUESTIONS_RISQUE = {'mdp', 'reseaux', 'cybersécurité', 'cybersecurite'}
        QUESTIONS_SAFE = {'codage', 'mentor', 'equipement'}

        if token_type == 'OUI':
            if question_categorie in QUESTIONS_RISQUE:
                return ResultatSemantique('SEM_RISK', 90, [token_type], llm_requis=False)
            if question_categorie in QUESTIONS_SAFE:
                return ResultatSemantique('SEM_SAFE', 90, [token_type], llm_requis=False)
        elif token_type == 'NON':
            if question_categorie in QUESTIONS_RISQUE:
                return ResultatSemantique('SEM_SAFE', 90, [token_type], llm_requis=False)

        return ResultatSemantique('SEM_NEUT', 75, [token_type], llm_requis=False)
