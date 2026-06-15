"""
KebaCode CCC — Analyseur Syntaxique LL(1) (§8 CDC).

Deux grammaires :
  Grammaire A — réponses utilisateur public
  Grammaire B — commandes formateur mini-français

Retourne un ArbreSyntaxique (nœuds imbriqués) ou lève ParseError.
"""
from dataclasses import dataclass, field
from nlp.lexer import Token


# ---------------------------------------------------------------------------
# Nœud de l'arbre syntaxique
# ---------------------------------------------------------------------------

@dataclass
class Noeud:
    type: str               # non-terminal ou terminal
    valeur: str = ''        # valeur pour les feuilles (terminaux)
    enfants: list = field(default_factory=list)

    def __repr__(self):
        if self.enfants:
            return f"({self.type} {' '.join(repr(e) for e in self.enfants)})"
        return f"[{self.type}:{self.valeur}]"

    def to_dict(self) -> dict:
        """Sérialisation JSON de l'arbre."""
        return {
            "type": self.type,
            "valeur": self.valeur,
            "enfants": [e.to_dict() for e in self.enfants],
        }


class ParseError(Exception):
    """Erreur syntaxique LL(1) avec détails de récupération."""
    def __init__(self, message: str, token_actuel=None, attendu: str = ''):
        super().__init__(message)
        self.token_actuel = token_actuel
        self.attendu = attendu


# ---------------------------------------------------------------------------
# Table LL(1) — Grammaire A (§8.1 CDC)
# ---------------------------------------------------------------------------
#
# Non-terminaux : REPONSE, CONTENU, SUITE
# Terminaux     : OUI, NON, MOT, NOMBRE, $
#
# Table[NT][terminal] = liste de symboles à empiler
#
TABLE_A = {
    'REPONSE': {
        'OUI':    ['OUI'],
        'NON':    ['NON'],
        'MOT':    ['CONTENU'],
        'NOMBRE': ['CONTENU'],
        # EMAIL, URL, PREP traités comme MOT dans grammaire A
        'EMAIL':  ['CONTENU'],
        'URL':    ['CONTENU'],
        'PREP':   ['CONTENU'],
    },
    'CONTENU': {
        'MOT':    ['MOT', 'SUITE'],
        'NOMBRE': ['NOMBRE', 'SUITE'],
        'EMAIL':  ['MOT', 'SUITE'],
        'URL':    ['MOT', 'SUITE'],
        'PREP':   ['MOT', 'SUITE'],
    },
    'SUITE': {
        'MOT':    ['MOT', 'SUITE'],
        'NOMBRE': ['NOMBRE', 'SUITE'],
        'EMAIL':  ['MOT', 'SUITE'],
        'URL':    ['MOT', 'SUITE'],
        'PREP':   ['MOT', 'SUITE'],
        '$':      [],   # ε — fin de phrase
    },
}

# ---------------------------------------------------------------------------
# Table LL(1) — Grammaire B (§8.2 CDC)
# ---------------------------------------------------------------------------
#
# Non-terminaux : COMMANDE, SUITE, COMPLEMENT, VALEUR_OPT, VALEUR
# Terminaux     : ACTION, ART, OBJET, PREP, VALEUR, NUM, $
#
TABLE_B = {
    'COMMANDE': {
        'ACTION': ['ACTION', 'SUITE'],
    },
    'SUITE': {
        'ART':    ['ART', 'OBJET', 'COMPLEMENT'],      # R-B2
        'OBJET':  ['OBJET', 'COMPLEMENT'],              # R-B3
        '$':      [],                                   # R-B4 ε (ex. "quitter")
    },
    'COMPLEMENT': {
        'PREP':   ['PREP', 'VALEUR_OPT'],              # R-B5
        'VALEUR': ['VALEUR'],                           # R-B6
        'NUM':    ['NUM'],                              # R-B7
        '$':      [],                                   # R-B8 ε
    },
    'VALEUR_OPT': {
        'VALEUR': ['VALEUR'],                           # R-B9
        'NUM':    ['NUM'],                              # R-B9 bis
        '$':      [],                                   # R-B11 ε
        # 'par' est tokenisé comme PREP — géré dans COMPLEMENT
    },
    'VALEUR': {
        'VALEUR': ['VALEUR'],
        'NUM':    ['NUM'],
    },
}

TERMINAUX_A = {'OUI', 'NON', 'MOT', 'NOMBRE', 'EMAIL', 'URL', 'PREP', 'INCONNU', 'PONCT'}
TERMINAUX_B = {'ACTION', 'ART', 'OBJET', 'PREP', 'VALEUR', 'NUM', 'INCONNU'}


# ---------------------------------------------------------------------------
# Parser LL(1)
# ---------------------------------------------------------------------------

class Parser:
    """
    Analyseur syntaxique LL(1) pour les grammaires A et B.
    Utiliser `analyser(tokens, mode)` avec mode='A' ou mode='B'.
    """

    def analyser(self, tokens: list[Token], mode: str = 'A') -> Noeud:
        """
        Analyse la liste de tokens et retourne l'arbre syntaxique.
        Lève ParseError si la structure est invalide.
        """
        # Filtrer PONCT et ESPACE
        tokens_filtres = [t for t in tokens if t.type not in ('PONCT', 'ESPACE')]

        if mode == 'A':
            return self._parse(tokens_filtres, 'REPONSE', TABLE_A, TERMINAUX_A)
        else:
            return self._parse(tokens_filtres, 'COMMANDE', TABLE_B, TERMINAUX_B)

    def _parse(self, tokens: list[Token], axiome: str, table: dict, terminaux: set) -> Noeud:
        """Implémentation générique de l'algorithme LL(1) avec pile."""
        pile = [axiome, '$']
        index = 0
        racine = Noeud(axiome)
        noeud_pile = [racine, None]  # pile de noeuds parallèle

        while pile:
            sommet = pile[0]
            tok_courant = tokens[index] if index < len(tokens) else Token('$', '$')

            if sommet == '$':
                if tok_courant.type == '$':
                    break
                raise ParseError(
                    f"Tokens non consommes apres fin de regle: '{tok_courant.valeur}'",
                    tok_courant, '$'
                )

            if sommet in terminaux or sommet in ('OUI', 'NON', 'MOT', 'NOMBRE',
                                                  'ACTION', 'ART', 'OBJET', 'PREP',
                                                  'VALEUR', 'NUM', 'EMAIL', 'URL'):
                # Terminal — doit correspondre au token courant
                if tok_courant.type == sommet or (
                    sommet == 'MOT' and tok_courant.type in ('EMAIL', 'URL', 'PREP')
                ):
                    noeud = noeud_pile[0]
                    if noeud and noeud.type == sommet:
                        noeud.valeur = tok_courant.valeur
                    pile.pop(0)
                    noeud_pile.pop(0)
                    index += 1
                else:
                    raise ParseError(
                        f"Attendu '{sommet}' mais trouve '{tok_courant.type}:{tok_courant.valeur}'",
                        tok_courant, sommet
                    )

            else:
                # Non-terminal — consulter la table
                regle = table.get(sommet, {}).get(tok_courant.type)

                if regle is None:
                    # Tenter avec '$' (epsilon)
                    regle = table.get(sommet, {}).get('$')

                if regle is None:
                    raise ParseError(
                        f"Pas de regle pour [{sommet}, {tok_courant.type}:{tok_courant.valeur}]",
                        tok_courant, sommet
                    )

                noeud_parent = noeud_pile[0]
                pile.pop(0)
                noeud_pile.pop(0)

                if regle:
                    enfants = [Noeud(s) for s in regle]
                    if noeud_parent:
                        noeud_parent.enfants = enfants
                    pile = regle + pile
                    noeud_pile = enfants + noeud_pile
                # si regle == [] → epsilon, on ne pousse rien

        return racine
