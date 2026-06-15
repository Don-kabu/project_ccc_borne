# Rapport Global — KebaCode CCC Backend

**Date :** 2026-06-15  
**Auteur :** Kabu Dianzambi Don  
**Tests :** 51/51 OK  
**Django check :** 0 issues

---

## Récapitulatif des sprints

| Sprint | Module | Statut | Tests |
|---|---|---|---|
| Sprint 00 | Setup (venv, Django, docs/) | TERMINÉ | — |
| Sprint 01 | Base de données (12 modèles) | TERMINÉ | — |
| Sprint 02 | Lexer + Parser LL(1) | TERMINÉ | 23/23 |
| Sprint 03 | Engine (Corrector, Semantic, Scorer, Recommender, StateMachine) | TERMINÉ | 28/28 |
| Sprint 04 | API REST (13 endpoints) | TERMINÉ | 51/51 |
| Sprint 05 | LLM DeepSeek | TERMINÉ | — |

---

## Architecture backend

```
back/
├── core/           → 12 modèles BDD (Utilisateur, Session, Question, Reponse…)
├── nlp/            → Lexer (Grammaire A+B) + Parser LL(1)
├── engine/         → Corrector + Semantic + Scorer + Recommender + StateMachine + LLM
├── api/            → 13 endpoints REST + serializers + permissions
├── kebacode/       → settings, urls (Django config)
└── docs/           → documentation par sprint + rapports
```

## Composants par fichier

| Fichier | Composant CDC | Lignes |
|---|---|---|
| `core/models.py` | BDD §14 | ~280 |
| `nlp/lexer.py` | Analyseur lexical §7 | ~160 |
| `nlp/parser.py` | Parser LL(1) §8 | ~170 |
| `engine/corrector.py` | Levenshtein §11.4, §16 | ~110 |
| `engine/semantic.py` | Analyse sémantique §11 | ~110 |
| `engine/scorer.py` | Score risque §12 | ~55 |
| `engine/recommender.py` | Recommandation §12.3, §22.2 | ~100 |
| `engine/state_machine.py` | Automate §5, §6 | ~90 |
| `engine/llm.py` | LLM DeepSeek §13 | ~150 |
| `api/views.py` | 13 endpoints §24 | ~350 |

---

## Ce qui reste à faire (Frontend + intégrations)

1. **Frontend React** : composants QuestionCard, CommandInput, VoiceInput, RecoCard
2. **Inactivité timers** : côté frontend (§6.4, §21.4 CDC)
3. **Capture vocale** : Web Speech API (§21 CDC)
4. **PostgreSQL** : activer en prod (décommenter variables DB_* dans `.env`)
5. **Admin Django** : enregistrer les modèles (`core/admin.py`)
6. **Tests API** : endpoints avec Postman/pytest-django

---

## Commandes utiles

```bash
# Activer l'environnement
.\venv\Scripts\activate

# Lancer le serveur dev
python manage.py runserver

# Insérer données de test
python manage.py seed

# Lancer tous les tests
python manage.py test --verbosity=2

# Créer un superuser admin
python manage.py createsuperuser
```
