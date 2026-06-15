# Sprint 04 — API REST

**Date :** 2026-06-15  
**Statut :** TERMINÉ  
**Tests cumulés :** 51/51 OK

## Objectif

Créer les 13 endpoints REST (§24 CDC), auth JWT formateur et X-Session-Id public.

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `api/urls.py` | 13 routes URL |
| `api/views.py` | 13 vues APIView |
| `api/serializers.py` | Validation entrées / sérialisation sorties |
| `api/permissions.py` | `IsFormateur` (JWT) + `HasValidSession` |

---

## Endpoints implémentés

### Sessions publiques (X-Session-Id)

| Méthode | URL | Description |
|---|---|---|
| POST | `/api/session/create` | Crée ou reprend une session |
| GET | `/api/session/{id}` | Charge l'état + prochaine question |
| POST | `/api/session/{id}/answer` | Enregistre réponse + pipeline NLP complet |
| GET | `/api/recommendation/{session_id}` | Retourne la recommandation calculée |

### Authentification
| Méthode | URL | Description |
|---|---|---|
| POST | `/api/auth/login` | Login formateur → JWT (access + refresh) |

### Mode Formateur (JWT requis)
| Méthode | URL | Description |
|---|---|---|
| POST | `/api/command/parse` | Analyse commande mini-français (Lexer→Parser→Corrector) |
| GET | `/api/command/predict?q=` | Autocomplete 5 suggestions |
| POST | `/api/question` | Ajoute une question |
| PUT | `/api/question/{id}` | Modifie une question |
| DELETE | `/api/question/{id}` | Désactive (soft delete) |
| GET | `/api/stats/campaign/{id}` | Statistiques campagne |
| GET | `/api/stats/dashboard` | Tableau de bord global |
| GET | `/api/export/campaign/{id}` | Export participants + scores |

---

## Pipeline complet dans `SessionAnswerView`

```
POST /api/session/{id}/answer
  ↓ Lexer.analyser(contenu, mode='A')   → tokens
  ↓ Corrector.corriger_tokens_inconnus()  → tokens corrigés + log corrections
  ↓ Parser.analyser(tokens, mode='A')    → arbre (erreur → Erreur BD)
  ↓ SemanticAnalyzer.analyser()          → catégorie SEM_* + confiance
  ↓ Scorer.calculer_score_reponse()      → contribution score
  ↓ Reponse.save()                       → persistance
  ↓ Prochaine question                   → retour JSON
```

---

## Sécurité (§17.2, §25 CDC)
- Requêtes préparées via ORM Django (anti-injection SQL)
- Mots de passe bcrypt via `check_password()` / `make_password()`
- JWT en Bearer token (sessionStorage côté front — §25.2 CDC)
- Aucune donnée personnelle dans les URLs

## Prochaine étape
**Sprint 05 — LLM DeepSeek** : traduction, reformulation, synthèse sémantique ambiguë.
