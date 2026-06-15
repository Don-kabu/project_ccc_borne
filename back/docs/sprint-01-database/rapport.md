# Sprint 01 — Base de données

**Date :** 2026-06-15  
**Statut :** TERMINÉ

## Objectif

Créer les 12 modèles Django correspondant aux tables du §14 du CDC, générer les migrations et insérer les données de test.

## Modèles créés (`core/models.py`)

| Modèle | Table SQL | Rôle |
|---|---|---|
| `Ville` | `ville` | Référentiel géographique RDC |
| `Parcours` | `parcours` | Parcours CCC disponibles |
| `Utilisateur` | `utilisateur` | Participant public (UUID PK) |
| `Formateur` | `formateur` | Encadreur CCC (JWT) |
| `Campagne` | `campagne` | Campagne de sensibilisation |
| `Question` | `question` | Questions du questionnaire adaptatif |
| `Session` | `session` | Session utilisateur — états S0..S14 |
| `Reponse` | `reponse` | Réponses + tokens JSON + catégorie sémantique |
| `Recommandation` | `recommandation` | Recommandations générées |
| `Erreur` | `erreur` | Journal des erreurs (Levenshtein, tokens inconnus) |
| `Commande` | `commande` | Commandes Mode Formateur |
| `Evenement` | `evenement` | Transitions d'état — IMMUABLE |

## Points techniques importants

- **UUID** comme clé primaire pour `Utilisateur`, `Session`, `Formateur`, `Campagne` (§14 CDC)
- **`Evenement.save()`** lève une `ValueError` si `pk` existe — garantit l'immuabilité (§25.1 CDC)
- **`CheckConstraint`** sur `age` : Django 6.0 utilise `condition=` (plus `check=`)
- **`Session.etat_courant`** : choices couvrent S0–S14 + SF
- **`Reponse.tokens`** : `JSONField` pour stocker la liste de tokens produits par le Lexer
- **`Formateur.hash_mdp`** : bcrypt via `make_password()` (jamais MD5/SHA1 — §17.2 CDC)
- Timezone configurée sur `Africa/Kinshasa`

## Migration
```
core/migrations/0001_initial.py — 12 modèles, 1 contrainte CHECK
```
Appliquée sur SQLite (dev). PostgreSQL activé en décommentant les variables `DB_*` dans `.env`.

## Seed data (`python manage.py seed`)
| Entité | Quantité | Détails |
|---|---|---|
| Villes | 5 | Kinshasa, Lubumbashi, Goma, Bukavu, Mbuji-Mayi |
| Parcours | 5 | DECOUVERTE, CYBERSEC, SCRATCH, PYTHON, MENTOR |
| Formateurs | 2 | `admin_ccc` (admin), `formateur1` (formateur) |
| Campagnes | 1 | Campagne Pilote Kinshasa 2026 |
| Questions | 10 | Catégories : équipement, internet, réseaux, mdp, cybersécurité, codage, mentor |

## Prochaine étape
**Sprint 02 — Lexer + Parser LL(1)** : implémenter `nlp/lexer.py` et `nlp/parser.py`.
