"""
KebaCode CCC — Analyseur Lexical (§7 CDC).
Transforme une chaîne brute en séquence de tokens typés.

Deux grammaires :
  - Grammaire A : réponses utilisateur public (OUI, NON, MOT, NOMBRE, EMAIL, URL…)
  - Grammaire B : commandes formateur mini-français (ACTION, ART, OBJET, PREP, VALEUR, NUM)
"""
import re
import unicodedata
from dataclasses import dataclass


# ---------------------------------------------------------------------------
# Token
# ---------------------------------------------------------------------------

@dataclass
class Token:
    type: str    # ex. 'ACTION', 'MOT', 'NUM'
    valeur: str  # valeur normalisée
    original: str = ''  # valeur telle que saisie

    def __repr__(self):
        return f"[{self.type}:{self.valeur}]"


# ---------------------------------------------------------------------------
# Dictionnaires — Grammaire B (§7.2 CDC)
# ---------------------------------------------------------------------------

DICT_ACTION = {
    'afficher', 'lancer', 'chercher', 'ajouter', 'modifier',
    'supprimer', 'exporter', 'recommencer', 'quitter',
}

DICT_ART = {'les', 'la', 'le', 'des', 'un', 'une'}

DICT_OBJET = {
    'statistiques', 'erreurs', 'enquete', 'enquête', 'campagne',
    'enfants', 'adolescents', 'question', 'rapport', 'session', 'profils',
}

DICT_PREP = {'de', 'par', 'interesses', 'intéressés'}

DICT_VALEUR = {
    'kinshasa', 'lubumbashi', 'goma', 'bukavu', 'mbujimay', 'mbuji-mayi',
    'cybersecurite', 'cybersécurité', 'ecole', 'école',
    'python', 'scratch', 'robotique',
}

# Variantes OUI/NON — Grammaire A (§7.1 CDC)
DICT_OUI = {'oui', 'yes', 'ya', 'ok', 'ouais', "d'accord", 'yep'}
DICT_NON = {'non', 'no', 'nope', 'jamais', 'nan', 'nein'}


# ---------------------------------------------------------------------------
# Normalisation
# ---------------------------------------------------------------------------

def normaliser(texte: str) -> str:
    """Minuscules, suppression des accents optionnels, trim. §3.2 CDC étape 1."""
    texte = texte.lower().strip()
    # Suppression ponctuation parasite en début/fin
    texte = re.sub(r'^[\s\.,;:!?]+|[\s\.,;:!?]+$', '', texte)
    return texte


def _normaliser_mot(mot: str) -> str:
    """Normalise un mot : minuscules sans accents pour comparaison dictionnaire."""
    mot = mot.lower()
    nfkd = unicodedata.normalize('NFKD', mot)
    return ''.join(c for c in nfkd if not unicodedata.combining(c))


# ---------------------------------------------------------------------------
# Lexer
# ---------------------------------------------------------------------------

class Lexer:
    """
    Analyseur lexical KebaCode CCC.
    Utiliser `analyser(texte, mode)` avec mode='A' (public) ou mode='B' (formateur).
    """

    # Regex prioritaires avant split par espace
    RE_EMAIL = re.compile(r'[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}')
    RE_URL   = re.compile(r'https?://\S+')
    RE_NOMBRE = re.compile(r'^\d+([,\.]\d+)?$')

    def analyser(self, texte: str, mode: str = 'A') -> list[Token]:
        """
        Tokenise `texte` selon le mode ('A' ou 'B').
        Retourne une liste de Token (INCONNU inclus pour le Corrector).
        """
        texte_norm = normaliser(texte)
        if not texte_norm:
            return []

        # Extraire emails et URLs avant split (contiennent @//)
        tokens = []
        reste = texte_norm

        # Emails
        for m in self.RE_EMAIL.finditer(reste):
            tokens.append(('EMAIL', m.group(), m.start(), m.end()))
        # URLs
        for m in self.RE_URL.finditer(reste):
            tokens.append(('URL', m.group(), m.start(), m.end()))

        # On retire les spans déjà tokenisés et on split le reste
        intervals = sorted([(s, e) for _, _, s, e in tokens])
        mots_simples = self._split_sans_intervals(reste, intervals)

        result: list[Token] = []

        # Placer d'abord les tokens email/url en ordre de position
        special = {s: Token(t, v, v) for t, v, s, e in tokens}
        pos = 0
        si = 0

        # Fusion ordonnée positions
        all_positions = sorted(
            [(s, Token(t, v, v)) for t, v, s, _ in tokens] +
            [(p, self._classify(w, mode)) for p, w in mots_simples]
        )

        return [tok for _, tok in all_positions if tok is not None]

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _split_sans_intervals(self, texte: str, intervals: list) -> list:
        """Découpe `texte` en mots en évitant les intervalles déjà capturés."""
        mots = []
        i = 0
        current_word = []
        current_start = 0

        for idx, ch in enumerate(texte):
            in_interval = any(s <= idx < e for s, e in intervals)
            if in_interval:
                if current_word:
                    w = ''.join(current_word).strip()
                    if w:
                        mots.append((current_start, w))
                    current_word = []
                continue
            if ch in ' \t':
                if current_word:
                    w = ''.join(current_word).strip()
                    if w:
                        mots.append((current_start, w))
                    current_word = []
            else:
                if not current_word:
                    current_start = idx
                current_word.append(ch)

        if current_word:
            w = ''.join(current_word).strip()
            if w:
                mots.append((current_start, w))

        return mots

    def _classify(self, mot: str, mode: str) -> Token:
        """Classifie un mot selon la grammaire choisie."""
        original = mot
        norm = _normaliser_mot(mot)

        # Commun aux deux modes
        if norm in DICT_OUI:
            return Token('OUI', norm, original)
        if norm in DICT_NON:
            return Token('NON', norm, original)
        if self.RE_NOMBRE.match(norm):
            return Token('NOMBRE' if mode == 'A' else 'NUM', norm, original)

        if mode == 'B':
            return self._classify_b(norm, original)
        else:
            return self._classify_a(norm, original)

    def _classify_a(self, norm: str, original: str) -> Token:
        """Grammaire A — réponse libre utilisateur public."""
        # Tout mot qui n'est pas OUI/NON/NOMBRE est un MOT
        if re.match(r"^[a-zA-ZÀ-ÿ'\-]+$", original):
            return Token('MOT', norm, original)
        return Token('PONCT', norm, original)

    def _classify_b(self, norm: str, original: str) -> Token:
        """Grammaire B — commandes formateur mini-français."""
        if norm in DICT_ACTION:
            return Token('ACTION', norm, original)
        if norm in DICT_ART:
            return Token('ART', norm, original)
        if norm in DICT_OBJET:
            return Token('OBJET', norm, original)
        if norm in DICT_PREP:
            return Token('PREP', norm, original)
        if norm in DICT_VALEUR:
            return Token('VALEUR', norm, original)
        # Token non reconnu → Corrector sera déclenché
        return Token('INCONNU', norm, original)
