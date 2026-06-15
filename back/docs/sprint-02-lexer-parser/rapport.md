# Sprint 02 — Lexer + Parser LL(1)

**Date :** 2026-06-15  
**Statut :** TERMINÉ  
**Tests :** 23/23 OK

## Objectif

Implémenter le pipeline NLP (§7, §8 CDC) : analyseur lexical + analyseur syntaxique LL(1).

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `nlp/lexer.py` | Analyseur lexical — Grammaire A et B |
| `nlp/parser.py` | Analyseur syntaxique LL(1) — Grammaire A et B |
| `nlp/tests.py` | 23 tests unitaires (§10 CDC) |

---

## Lexer (`nlp/lexer.py`)

### Normalisation (§3.2 CDC étape 1)
- `normaliser(texte)` : minuscules, trim, suppression ponctuation en début/fin
- `_normaliser_mot(mot)` : suppression accents via `unicodedata.NFKD` pour comparaison dictionnaire

### Token
```python
@dataclass
class Token:
    type: str     # ex. 'ACTION', 'MOT', 'NUM'
    valeur: str   # valeur normalisée
    original: str # valeur originale saisie
```

### Dictionnaires Grammaire B (§7.2 CDC)
| Dict | Terminaux |
|---|---|
| `DICT_ACTION` | afficher, lancer, chercher, ajouter, modifier, supprimer, exporter, recommencer, quitter |
| `DICT_ART` | les, la, le, des, un, une |
| `DICT_OBJET` | statistiques, erreurs, enquête, campagne, enfants, adolescents, question, rapport, session, profils |
| `DICT_PREP` | de, par, intéressés |
| `DICT_VALEUR` | Kinshasa, Lubumbashi, Goma, cybersécurité, école, Python, Scratch, robotique |

### Grammaire A (§7.1 CDC)
- `OUI` : oui, yes, ya, ok, ouais, d'accord
- `NON` : non, no, nope, jamais, nan
- `NOMBRE` : regex `^\d+([,\.]\d+)?$`
- `EMAIL`, `URL` : regex prioritaires avant split
- `MOT` : tout mot alphabétique restant
- `INCONNU` : token non reconnu → déclenche le Corrector

---

## Parser LL(1) (`nlp/parser.py`)

### Arbre syntaxique
```python
@dataclass
class Noeud:
    type: str       # non-terminal ou terminal
    valeur: str     # valeur pour les feuilles
    enfants: list   # sous-arbres
```

### Table LL(1) — Grammaire A (§8.1 CDC)
| NT \ Terminal | OUI | NON | MOT | NOMBRE | $ |
|---|---|---|---|---|---|
| REPONSE | R-A1 | R-A2 | R-A3 | R-A3 | erreur |
| CONTENU | err | err | R-A4 | R-A5 | erreur |
| SUITE | err | err | R-A6 | R-A7 | R-A8 (ε) |

### Table LL(1) — Grammaire B (§8.2 CDC)
| NT \ Terminal | ACTION | ART | OBJET | PREP | VALEUR | NUM | $ |
|---|---|---|---|---|---|---|---|
| COMMANDE | R-B1 | err | err | err | err | err | err |
| SUITE | err | R-B2 | R-B3 | err | err | err | R-B4(ε) |
| COMPLEMENT | err | err | err | R-B5 | R-B6 | R-B7 | R-B8(ε) |
| VALEUR_OPT | err | err | err | R-B10 | R-B9 | R-B9 | R-B11(ε) |

### Algorithme
Pile LL(1) standard :
1. Initialiser pile = `[axiome, '$']`
2. Lire token courant
3. Si sommet = terminal → match ou ParseError
4. Si sommet = non-terminal → consulter table → empiler règle

---

## Tests (§10 CDC)

### 5 phrases valides Grammaire B
| Phrase | Séquence tokens | Résultat |
|---|---|---|
| `afficher les statistiques` | ACTION ART OBJET | COMMANDE |
| `lancer enquete cybersecurite` | ACTION OBJET VALEUR | COMMANDE |
| `chercher adolescents de kinshasa` | ACTION OBJET PREP VALEUR | COMMANDE |
| `supprimer question 4` | ACTION OBJET NUM | COMMANDE |
| `quitter` | ACTION | COMMANDE |

### 3 phrases invalides Grammaire B
| Phrase | Erreur | ParseError levée |
|---|---|---|
| `statistiques afficher` | OBJET avant ACTION | Oui |
| `afficher stat` | INCONNU 'stat' | Oui |
| `lancer de kinshasa` | PREP sans OBJET | Oui |

---

## Résultat des tests
```
Ran 23 tests in 0.027s
OK
```

## Prochaine étape
**Sprint 03 — Engine** : StateMachine, Corrector (Levenshtein), Semantic, Scorer, Recommender.
