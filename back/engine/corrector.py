"""
KebaCode CCC — Correcteur orthographique (§11.4, §16, §20.4 CDC).
Algorithme de Levenshtein déterministe — jamais délégué au LLM.

Niveaux de correction :
  N0 — Token reconnu exactement          → exécution directe
  N1 — Préfixe reconnu (>= 3 chars)      → autocomplete suggestion
  N2 — Levenshtein <= 2, 1 candidat      → correction silencieuse
  N3 — Levenshtein 3-4 ou N candidats    → liste cliquable
  N4 — Levenshtein > 4 ou structure      → demande reformulation
"""
from dataclasses import dataclass
from nlp.lexer import (
    DICT_ACTION, DICT_ART, DICT_OBJET, DICT_PREP, DICT_VALEUR, DICT_OUI, DICT_NON
)

# Vocabulaire complet Grammaire B pour la correction
VOCABULAIRE_B = DICT_ACTION | DICT_ART | DICT_OBJET | DICT_PREP | DICT_VALEUR

# Abréviations connues (§11.4 CDC)
ABREVIATIONS = {
    'mdp': 'mot de passe',
    'stat': 'statistiques',
    'stats': 'statistiques',
    'aff': 'afficher',
    'cherch': 'chercher',
    'supp': 'supprimer',
    'ado': 'adolescents',
    'enf': 'enfants',
    'cyber': 'cybersecurite',
}

# Fautes fréquentes connues (§11.4 CDC)
FAUTES_CONNUES = {
    'mot depasse': 'mot de passe',
    'motdepasse': 'mot de passe',
    'facebok': 'facebook',
    'fcebook': 'facebook',
    'antiviru': 'antivirus',
    'enquete': 'enquete',
    'adolecents': 'adolescents',
    'stastistiques': 'statistiques',
}


@dataclass
class ResultatCorrection:
    niveau: int              # 0-4
    correction: str          # meilleur candidat
    candidats: list          # liste de candidats (N3)
    distance: int            # distance Levenshtein
    message: str             # message à afficher


def levenshtein(a: str, b: str) -> int:
    """Distance de Levenshtein entre deux chaînes. O(|a|*|b|)."""
    n, m = len(a), len(b)
    if n == 0:
        return m
    if m == 0:
        return n
    # Matrice (n+1) x (m+1)
    dp = list(range(m + 1))
    for i in range(1, n + 1):
        prev = dp[0]
        dp[0] = i
        for j in range(1, m + 1):
            temp = dp[j]
            if a[i - 1] == b[j - 1]:
                dp[j] = prev
            else:
                dp[j] = 1 + min(prev, dp[j], dp[j - 1])
            prev = temp
    return dp[m]


class Corrector:
    """
    Correcteur déterministe par distance de Levenshtein.
    Utilisé après détection d'un token INCONNU par le Lexer.
    """

    def corriger(self, mot: str, vocabulaire: set = None) -> ResultatCorrection:
        """
        Cherche la meilleure correction pour `mot` dans `vocabulaire`.
        Si vocabulaire=None, utilise VOCABULAIRE_B.
        """
        vocab = vocabulaire or VOCABULAIRE_B
        mot_norm = mot.lower().strip()

        # N0 — exact
        if mot_norm in vocab:
            return ResultatCorrection(0, mot_norm, [], 0, '')

        # Abréviation connue
        if mot_norm in ABREVIATIONS:
            return ResultatCorrection(2, ABREVIATIONS[mot_norm], [], 0,
                                      f"Abréviation reconnue : '{mot}' → '{ABREVIATIONS[mot_norm]}'")

        # Faute connue
        if mot_norm in FAUTES_CONNUES:
            return ResultatCorrection(2, FAUTES_CONNUES[mot_norm], [], 0,
                                      f"Faute connue : '{mot}' → '{FAUTES_CONNUES[mot_norm]}'")

        # N1 — préfixe (>= 3 caractères)
        if len(mot_norm) >= 3:
            prefixe_candidats = [v for v in vocab if v.startswith(mot_norm)]
            if len(prefixe_candidats) == 1:
                return ResultatCorrection(1, prefixe_candidats[0], prefixe_candidats, 0,
                                          f"Voulez-vous dire : {prefixe_candidats[0]} ?")
            if len(prefixe_candidats) > 1:
                return ResultatCorrection(3, prefixe_candidats[0], prefixe_candidats[:3], 0,
                                          "Laquelle de ces commandes vouliez-vous ?")

        # N2/N3/N4 — Levenshtein
        distances = [(v, levenshtein(mot_norm, v)) for v in vocab]
        distances.sort(key=lambda x: x[1])
        meilleur_mot, meilleure_dist = distances[0]

        if meilleure_dist <= 2:
            candidats_proches = [v for v, d in distances if d == meilleure_dist]
            if len(candidats_proches) == 1:
                return ResultatCorrection(2, meilleur_mot, candidats_proches, meilleure_dist,
                                          '')
            return ResultatCorrection(3, meilleur_mot, candidats_proches[:3], meilleure_dist,
                                      "Laquelle de ces commandes vouliez-vous ?")

        if meilleure_dist <= 4:
            top3 = [v for v, _ in distances[:3]]
            return ResultatCorrection(3, meilleur_mot, top3, meilleure_dist,
                                      "Laquelle de ces commandes vouliez-vous ?")

        return ResultatCorrection(4, '', [], meilleure_dist,
                                  "Je n'ai pas compris. Veuillez reformuler.")

    def corriger_tokens_inconnus(self, tokens: list, mode: str = 'B') -> tuple:
        """
        Passe en revue une liste de tokens et corrige les INCONNU.
        Retourne (tokens_corriges, list[ResultatCorrection]).
        """
        from nlp.lexer import Lexer, Token
        lexer = Lexer()
        corrections = []
        nouveaux_tokens = []

        for tok in tokens:
            if tok.type == 'INCONNU':
                res = self.corriger(tok.valeur)
                corrections.append(res)
                if res.niveau <= 2 and res.correction:
                    # Retokeniser la correction
                    reclassifies = lexer.analyser(res.correction, mode=mode)
                    nouveaux_tokens.extend(reclassifies)
                else:
                    nouveaux_tokens.append(tok)  # garder INCONNU pour N3/N4
            else:
                nouveaux_tokens.append(tok)

        return nouveaux_tokens, corrections
