# Sprint 03 — Moteurs métier (Engine)

**Date :** 2026-06-15  
**Statut :** TERMINÉ  
**Tests :** 28/28 OK

## Objectif

Implémenter les 5 composants du moteur métier : Corrector, Semantic, Scorer, Recommender, StateMachine.

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `engine/corrector.py` | Levenshtein + 5 niveaux de récupération |
| `engine/semantic.py` | Analyse sémantique — catégories SEM_* |
| `engine/scorer.py` | Score de risque 0-100 |
| `engine/recommender.py` | Recommandation parcours CCC |
| `engine/state_machine.py` | Automate S0–S14 + SF |
| `engine/tests.py` | 28 tests unitaires |

---

## Corrector (`engine/corrector.py`)

Algorithme de Levenshtein O(n×m) — déterministe (§13.2 CDC).

| Niveau | Condition | Action |
|---|---|---|
| N0 | Token exact | Exécution directe |
| N1 | Préfixe ≥ 3 chars | Suggestion autocomplete |
| N2 | Levenshtein ≤ 2, 1 candidat | Correction silencieuse |
| N3 | Levenshtein 3-4 ou N candidats | Liste 2-3 suggestions |
| N4 | Levenshtein > 4 | Demande reformulation |

Abréviations reconnues : `stat→statistiques`, `aff→afficher`, `mdp→mot de passe`, etc.

---

## SemanticAnalyzer (`engine/semantic.py`)

Dictionnaires : `MOTS_SAFE`, `MOTS_RISK`, `MOTS_ALERT`, `MOTS_UNKN`.

| Catégorie | Déclencheur | Impact score |
|---|---|---|
| SEM_SAFE | "jamais", "protège", "antivirus" | -10 pts |
| SEM_RISK | "partage", "donne", "facile" | +20 pts |
| SEM_ALERT | "photo", "harcèlement", "menace" | +30 pts |
| SEM_UNKN | "sais pas", "connais pas" | +10 pts |
| SEM_NEUT | Aucun signal fort | 0 pts |

Logique de négation : `has_negation=True` annule le risque des mots RISK.  
LLM requis si confiance < 70%.

---

## Scorer (`engine/scorer.py`) — §12.2 CDC

```
SEM_RISK  → score += poids
SEM_SAFE  → score -= poids * 0.5
SEM_ALERT → score += poids * 1.5
SEM_UNKN  → score += poids * 0.7
score = max(0, min(100, score))
```

Niveaux : Faible 0-30 (vert) | Moyen 31-70 (orange) | Élevé 71-100 (rouge).

---

## Recommender (`engine/recommender.py`) — §22.2 CDC

| Parcours | Condition | Bonus |
|---|---|---|
| DECOUVERTE | age < 10 ou Internet=Non | +10/+5 |
| SCRATCH | scratch=Oui | +15 |
| PYTHON | python_interesse et age ≥ 12 | +20 |
| MENTOR | age > 15 et aide_autrui | +25 |
| CYBERSEC | probleme_mdp ou cyberharcelement | +20 |

---

## StateMachine (`engine/state_machine.py`) — §5 CDC

16 états (S0–S14, SF), transitions strictes vérifiées.  
`Evenement` journalisé à chaque transition (INSERT only — §25.1 CDC).  
`terminer_session()` : marque `terminee=True` + `date_fin=now()`.

---

## Résultat
```
Ran 28 tests in 0.025s — OK
```

## Prochaine étape
**Sprint 04 — API REST** : 13 endpoints, auth JWT + X-Session-Id.
