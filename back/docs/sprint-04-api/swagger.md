# Documentation Swagger — KebaCode CCC API

**Package :** `drf-spectacular` 0.29.0 (OpenAPI 3.0)  
**Date :** 2026-06-15

---

## URLs disponibles

| URL | Description |
|---|---|
| `GET /api/docs/` | **Swagger UI** — interface interactive |
| `GET /api/redoc/` | **ReDoc** — documentation lisible |
| `GET /api/schema/` | Schéma brut OpenAPI 3.0 (JSON/YAML) |

---

## Comment utiliser Swagger UI

1. Lancer le serveur : `python manage.py runserver`
2. Ouvrir : `http://localhost:8000/api/docs/`
3. Pour les endpoints formateur :
   - Cliquer **POST /api/auth/login** → saisir `admin_ccc` / `Admin2026!`
   - Copier le champ `access` du résultat
   - Cliquer **Authorize** (cadenas en haut) → coller `Bearer <token>`
   - Tous les endpoints JWT sont maintenant accessibles

---

## Endpoints documentés (13)

### Sessions publiques — aucune auth requise
| Méthode | Endpoint | Résumé |
|---|---|---|
| POST | `/api/session/create` | Créer ou reprendre une session |
| GET | `/api/session/{id}` | Charger une session + prochaine question |
| POST | `/api/session/{id}/answer` | Enregistrer réponse (pipeline NLP complet) |
| GET | `/api/recommendation/{session_id}` | Obtenir la recommandation |

### Authentification
| Méthode | Endpoint | Résumé |
|---|---|---|
| POST | `/api/auth/login` | Connexion formateur → JWT |

### Mode Formateur — Bearer JWT requis
| Méthode | Endpoint | Résumé |
|---|---|---|
| POST | `/api/command/parse` | Analyser une commande mini-français |
| GET | `/api/command/predict?q=` | Autocomplete 5 suggestions |
| POST | `/api/question` | Créer une question |
| PUT | `/api/question/{id}` | Modifier une question |
| DELETE | `/api/question/{id}` | Désactiver (soft delete) |
| GET | `/api/stats/campaign/{id}` | Statistiques campagne |
| GET | `/api/stats/dashboard` | Tableau de bord global |
| GET | `/api/export/campaign/{id}` | Export participants |

---

## Tags Swagger

| Tag | Couleur | Endpoints |
|---|---|---|
| Sessions publiques | — | 4 |
| Authentification | — | 1 |
| Commandes formateur | — | 2 |
| Questions | — | 3 |
| Statistiques | — | 3 |

---

## Exemples intégrés dans Swagger UI

- `POST /api/session/create` : "Nouvelle session" + "Avec campagne"
- `POST /api/session/{id}/answer` : "Réponse OUI" + "Réponse libre"
- `POST /api/auth/login` : "Login admin"
- `POST /api/command/parse` : 3 exemples (valide, typo, filtre)
- `POST /api/question` : "Question fermée cybersécurité"

---

## Export schéma YAML

```bash
python manage.py spectacular --color --file schema.yml
```

Le fichier `schema.yml` peut être importé dans Postman, Insomnia ou partagé avec le jury.
