# Sprint 00 — Setup

**Date :** 2026-06-15  
**Statut :** TERMINÉ

## Objectif

Initialiser l'environnement de développement backend KebaCode CCC.

## Ce qui a été fait

### Environnement Python
- Python 3.14.3 (via `C:\Users\HP\AppData\Local\Python\bin\python.exe`)
- Environnement virtuel créé dans `back/venv/`
- Commande d'activation : `.\venv\Scripts\activate`

### Dépendances installées (`requirements.txt`)
| Package | Version | Rôle |
|---|---|---|
| Django | 6.0.6 | Framework web principal |
| djangorestframework | 3.17.1 | API REST |
| djangorestframework_simplejwt | 5.5.1 | Auth JWT formateur |
| psycopg2-binary | 2.9.12 | Connecteur PostgreSQL |
| python-dotenv | 1.2.2 | Variables d'environnement |
| requests | 2.34.2 | Appels HTTP (DeepSeek API) |

### Projet Django
- Projet : `kebacode` (manage.py à la racine)
- Apps créées :
  - `core` — modèles BDD (Utilisateur, Session, Question, Reponse, etc.)
  - `nlp` — Lexer, Parser LL(1), Analyseur sémantique, Corrector
  - `engine` — StateMachine, Scorer, Recommender
  - `api` — Endpoints REST (13 routes)

### Structure docs/
```
docs/
├── sprint-00-setup/        ← ce dossier
├── sprint-01-database/
├── sprint-02-lexer-parser/
├── sprint-03-engine/
├── sprint-04-api/
├── sprint-05-llm/
└── rapports/
```

### Configuration
- `settings.py` : PostgreSQL si variables DB_* présentes, SQLite sinon (dev)
- `settings.py` : LLM DeepSeek configuré via `.env`
- `.env.example` fourni (copier en `.env` et remplir)
- JWT valable 4 heures pour le Mode Formateur
- Timezone : `Africa/Kinshasa`

## LLM choisi
DeepSeek (API externe) — remplace Ollama du CDC.  
Variables nécessaires dans `.env` : `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`, `DEEPSEEK_TIMEOUT`.

## Structure du projet
```
back/
├── api/            # App Django — endpoints REST
├── core/           # App Django — modèles BDD
├── engine/         # App Django — StateMachine, Scorer, Recommender
├── kebacode/       # Config Django (settings, urls, wsgi)
├── nlp/            # App Django — Lexer, Parser, Semantic
├── docs/           # Documentation par sprint
├── venv/           # Environnement virtuel (non versionné)
├── .env            # Secrets (non versionné)
├── .env.example    # Template .env
├── manage.py
└── requirements.txt
```

## Commandes utiles
```bash
# Activer le venv
.\venv\Scripts\activate

# Lancer le serveur
python manage.py runserver

# Migrations
python manage.py makemigrations
python manage.py migrate
```

## Prochaine étape
**Sprint 01 — Base de données** : créer les 12 modèles Django + migrations + seed data.
