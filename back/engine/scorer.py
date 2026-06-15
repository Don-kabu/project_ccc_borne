"""
KebaCode CCC — Moteur de scoring (§12 CDC).
Calcule le score de risque 0-100 à partir des réponses d'une session.
Algorithme déterministe — jamais délégué au LLM (§13.2 CDC).
"""
from dataclasses import dataclass


@dataclass
class NiveauRisque:
    score: int
    niveau: str   # 'faible', 'moyen', 'eleve'
    couleur: str  # 'vert', 'orange', 'rouge'
    label: str


def calculer_niveau(score: int) -> NiveauRisque:
    """Retourne le niveau de risque à partir du score brut (§12.1 CDC)."""
    score = max(0, min(100, score))
    if score <= 30:
        return NiveauRisque(score, 'faible', 'vert',
                            'Bonnes pratiques maîtrisées')
    if score <= 70:
        return NiveauRisque(score, 'moyen', 'orange',
                            'Lacunes partielles')
    return NiveauRisque(score, 'eleve', 'rouge',
                        'Comportements à risque')


class Scorer:
    """
    Moteur de calcul du score de risque (§12.2 CDC).

    score = 0
    pour chaque reponse r:
        SEM_RISK  → score += poids
        SEM_SAFE  → score -= poids * 0.5
        SEM_ALERT → score += poids * 1.5
        SEM_UNKN  → score += poids * 0.7
    score = max(0, min(100, score))
    """

    POIDS_PAR_DEFAUT = 10

    def calculer(self, reponses: list) -> NiveauRisque:
        """
        reponses : liste de dict ou objets avec 'categorie_semantique' et 'score_reponse' (poids).
        Retourne un NiveauRisque.
        """
        score = 0.0

        for r in reponses:
            if hasattr(r, 'categorie_semantique'):
                cat = r.categorie_semantique or 'SEM_NEUT'
                poids = r.score_reponse or self.POIDS_PAR_DEFAUT
            else:
                cat = r.get('categorie_semantique', 'SEM_NEUT') or 'SEM_NEUT'
                poids = r.get('poids', self.POIDS_PAR_DEFAUT)

            if cat == 'SEM_RISK':
                score += poids
            elif cat == 'SEM_SAFE':
                score -= poids * 0.5
            elif cat == 'SEM_ALERT':
                score += poids * 1.5
            elif cat == 'SEM_UNKN':
                score += poids * 0.7
            # SEM_NEUT → score inchangé

        return calculer_niveau(int(round(score)))

    def calculer_score_reponse(self, categorie: str, poids: int) -> int:
        """Retourne la contribution d'une réponse individuelle au score global."""
        if categorie == 'SEM_RISK':
            return poids
        if categorie == 'SEM_SAFE':
            return -int(poids * 0.5)
        if categorie == 'SEM_ALERT':
            return int(poids * 1.5)
        if categorie == 'SEM_UNKN':
            return int(poids * 0.7)
        return 0
