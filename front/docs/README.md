# KebaCode CCC — Rapport d'analyse initiale

**Date :** 2026-06-15  
**Projet :** N°6 — Borne interactive de sensibilisation à la cybersécurité  
**Client :** Centre de Compétences en Codage (CCC)  
**Version CDC analysée :** v4.0  

---

## 1. Sources analysées

| Document | Type | Statut |
|---|---|---|
| `CDC_KebaCode_CCC_v4.0.docx` | Cahier des charges technique | ✅ Lu intégralement |
| `FRONTEND_GUIDE.md` | Guide d'intégration Front ↔ Back | ✅ Lu intégralement |
| `ccc project test/app.jsx` | Prototype React — Point d'entrée | ✅ Inspecté |
| `ccc project test/components.jsx` | Prototype React — Composants | ✅ Inspecté |
| `ccc project test/data.js` | Prototype React — Données statiques | ✅ Inspecté |
| `ccc project test/screens-public.jsx` | Prototype React — Écrans publics | ✅ Inspecté |
| `ccc project test/screens-formateur.jsx` | Prototype React — Mode formateur | ✅ Inspecté |
| `ccc project test/tokens.css` | Système de design | ✅ Inspecté |
| `KebaCode CCC - PROTOTYPE.html` | Maquette standalone bundlée | ✅ Inspecté |
| `ccc project test/KebaCode CCC - Borne.html` | Maquette standalone source | ✅ Inspecté |

*Note : Aucun guide Back-End distinct n'a été trouvé à la racine du projet. Le CDC et le FRONTEND_GUIDE couvrent conjointement les exigences backend.*

---

## 2. Synthèse du projet

**KebaCode CCC** est une borne interactive de sensibilisation à la cybersécurité destinée à la Fondation CCC (Centre de Compétences en Codage) à Kinshasa.

### 2.1 Deux modes d'utilisation

| Mode | Utilisateurs | Interface |
|---|---|---|
| **Mode Public** | Enfants, Adolescents, Parents, Visiteurs | Écrans tactiles, saisie clavier virtuel, voix |
| **Mode Formateur** | Encadreurs CCC | Terminal mini-français + tableau de bord |

### 2.2 Pipeline de traitement central

```
Saisie brute
    ↓ Normalisation
    ↓ Analyse lexicale (Lexer — Grammaire A ou B)
    ↓ Analyse syntaxique LL(1) (Parser)
    ↓ Analyse sémantique (Semantic)
    ↓ Correction si erreur (Levenshtein N0–N5)
    ↓ Exécution (score / action)
    ↓ Journalisation (table Evenement)
```

### 2.3 Machine à états finis (15 états)

`S0 Initialisation → S1 Accueil → S2 Identification → S3 Session → S4 Profil → S5 Questionnaire → S6 Validation → S7 Analyse lexicale → S8 Analyse syntaxique → S9 Analyse sémantique → S10 Évaluation → S11 Recommandation → S12 Résultats → S13 Archivage → S14 Fin session`  
`+ SF Mode Formateur`

---

## 3. Analyse comparative — Prototype vs CDC

### 3.1 Fonctionnalités réalisables telles quelles

Ces éléments du prototype sont conformes aux exigences du CDC et peuvent être utilisés directement (après migration vers Vite) :

| Fonctionnalité | Fichier source | Statut CDC |
|---|---|---|
| Sélecteur de langue FR/EN/LN/SW | `components.jsx:LangSelector` | §4.1 ✅ |
| Sélection de profil (4 types) | `screens-public.jsx:ScreenProfil` | §6.3 ✅ |
| Saisie nom avec clavier AZERTY virtuel | `screens-public.jsx:ScreenNom` | §6.1 ✅ |
| Écran d'accueil avec reprise de session | `screens-public.jsx:ScreenAccueil` | §6.2 ✅ |
| Écran d'analyse (loading 2,3s) | `screens-public.jsx:ScreenAnalyse` | §S10 ✅ |
| Système de toasts | `components.jsx:ToastStack` | §6.4 ✅ |
| Barre de progression | `components.jsx:ProgressBar` | §S5 ✅ |
| TopBar avec badge statut | `components.jsx:TopBar` | §4.2 ✅ |
| Système de design complet | `tokens.css` | §17.4 ✅ |
| Charts (BarChart, Donut, LineChart) | `components.jsx` | Bonus §27 ✅ |
| Terminal formateur avec parser | `screens-formateur.jsx` | §SF ✅ (partiel) |
| Dashboard statistiques | `screens-formateur.jsx:ScreenStatistiques` | §SF ✅ (partiel) |
| Framework timers d'inactivité | `app.jsx` | §6.4 ✅ (partiel) |
| Affichage tokens colorés (Tok) | `screens-formateur.jsx:Tok` | §8 ✅ |
| Export HTML pour impression | `screens-public.jsx:buildRecoPrint` | Bonus ✅ (incomplet) |

### 3.2 Fonctionnalités nécessitant des ajustements

| Fonctionnalité | Problème détecté | Effort |
|---|---|---|
| Machine à états | Prototype : 6 états ; CDC : 15 états — S6–S9 (pipeline NLP) manquent | Moyen |
| Formulaire profil (S4) | Prototype : sélection de type uniquement ; CDC requiert âge + sexe + niveau + établissement | Faible |
| Enquête adaptative | Prototype : linéaire ; CDC §22.1 : branchement dynamique par âge/réponses | Élevé |
| Reprise de session | Prototype : localStorage ; CDC §25.2 : sessionStorage uniquement | Faible |
| Timers d'inactivité | Framework présent mais 4 seuils non tous câblés (40s LLM absent) | Faible |
| Affichage recommandation | Prototype : données statiques ; CDC : score 0-100 + 5 parcours dynamiques | Moyen |
| Corrections N1–N4 | Prototype : fonction `lev()` basique ; CDC §16 : 5 niveaux de correction | Moyen |
| LN/SW i18n | Prototype : traductions statiques codées en dur ; CDC : LLM Ollama à la volée | Élevé |

### 3.3 Incohérences identifiées

| N° | Incohérence | Référence CDC | Impact |
|---|---|---|---|
| INC-01 | JWT stocké dans `localStorage` (`app.jsx` ligne 23) ; CDC §25.2 interdit explicitement `localStorage` pour le JWT | §25.2 | Sécurité |
| INC-02 | Prototype expose 6 questions fixes ; CDC §22.1 définit un branchement dynamique basé sur les métadonnées de la table `Question` | §22.1 | Fonctionnel |
| INC-03 | `data.js` contient les questions en dur (`window.CCC.QUESTIONS`) ; le CDC impose que le branchement soit piloté exclusivement par le back-end | §22.1 | Architecture |
| INC-04 | L'état S3 (Création/Reprise de session) est fusionné dans `ScreenAccueil` ; le CDC le définit comme un état distinct avec dialog de reprise formaté | §6.2 | UX |
| INC-05 | Le module de capture vocale est absent du prototype alors qu'il est requis (§21) | §21 | Fonctionnel |
| INC-06 | L'alerte sémantique SEM_ALERT (score +30, escalade) n'est pas gérée dans le prototype | §11.1, §16 N5 | Sécurité |

### 3.4 Éléments manquants (non implémentés dans le prototype)

| Élément | Référence CDC | Priorité |
|---|---|---|
| Connexion backend — tous les endpoints API REST | §24 | **CRITIQUE** |
| Lexer complet (Grammaire A + B) côté back | §7 | **CRITIQUE** |
| Parser LL(1) (Grammaire A + B) | §8 | **CRITIQUE** |
| Analyseur sémantique (5 catégories) | §11 | **CRITIQUE** |
| Moteur de scoring (algorithme §12.2) | §12 | **CRITIQUE** |
| Moteur de recommandation (5 parcours CCC) | §22.2 | Élevée |
| Module de capture vocale (Web Speech API) | §21 | Élevée |
| Autocomplete commandes formateur (debounce 200ms) | §20.2 | Élevée |
| Branchement adaptatif questionnaire | §22.1 | Élevée |
| Gestion SEM_ALERT (signal d'alerte + escalade) | §11.1, §16 N5 | Élevée |
| Reformulation LLM à 40s | §13.1, §6.4 | Moyenne |
| Mode hors-ligne | §17.3, Bonus +5 | Moyenne |
| Export PDF/CSV campagne | §19.3, Bonus +3 | Moyenne |
| Authentification formateur (login → JWT) | §23.2, §7 Guide | Élevée |
| Refresh token JWT (4h) | §23.2 | Moyenne |
| Interface bilingue LN/SW via LLM | §4, Bonus +5 | Moyenne |
| Gestion campagnes (CRUD) | §19.3 | Faible |
| Tableau Evenement immuable (journalisation) | §25.1 | Élevée |

---

## 4. Plan d'implémentation

### 4.1 Architecture cible

```
front/
├── src/
│   ├── api/           ← Clients API REST (api.js, auth.js)
│   ├── components/    ← Composants UI réutilisables (.vue)
│   ├── views/         ← Vues publiques + formateur (équivalent des "screens")
│   │   ├── public/
│   │   └── formateur/
│   ├── composables/   ← useInactivity, useVoice, useSession (équivalent des hooks React)
│   ├── nlp/           ← affichage pipeline NLP (tokens, corrections)
│   ├── i18n/          ← Fichiers de traduction JSON
│   ├── stores/        ← Pinia stores (état global + machine à états)
│   └── styles/        ← tokens.css + styles globaux
├── docs/              ← Documentation Agile (ce dossier)
└── index.html
```

**Stack retenu :** Vite + Vue 3 (Composition API) + JavaScript  
**State management :** Pinia (store officiel Vue 3)  
**Routing :** Vue Router 4  
**Approche :** Migration depuis le prototype React CDN Babel vers Vue 3 SFC  

### 4.2 Modules fonctionnels

| Module | Composants | Sprints |
|---|---|---|
| **M1 — Fondations** | Setup Vite, design system, routing, state machine | Sprint 01 |
| **M2 — Session publique** | Accueil, Identification, Profil, gestion session API | Sprint 02 |
| **M3 — Enquête + NLP affichage** | Questionnaire adaptatif, pipeline NLP, corrections N1–N4 | Sprint 03 |
| **M4 — Mode Formateur** | Terminal, Parser B, autocomplete, login JWT | Sprint 04 |
| **M5 — IA + Voix + Export** | Voice API, LLM reformulation, PDF, offline | Sprint 05 |
| **M6 — Tests + finalisation** | Tests unitaires Lexer/Parser, intégration, soutenance | Sprint 06 |

### 4.3 Planification des sprints

| Sprint | Durée | Objectif principal | Livrable clé |
|---|---|---|---|
| Sprint 01 | 1 jour | Configuration + design system + routing | App Vite fonctionnelle, tous composants migrés |
| Sprint 02 | 1 jour | Mode public — session + profil + enquête (statique) | Flow public complet avec API |
| Sprint 03 | 1 jour | Pipeline NLP + enquête adaptative + corrections | Parser affiché, erreurs N1–N4 gérées |
| Sprint 04 | 1 jour | Mode formateur — terminal + stats + JWT | Terminal fonctionnel avec backend |
| Sprint 05 | 0,5 jour | Voix + LLM + export | Micro opérationnel, PDF exportable |
| Sprint 06 | 0,5 jour | Tests + documentation + soutenance | Rapport de tests, présentation prête |

---

## 5. Risques identifiés

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| Backend non disponible au démarrage | Haute | Bloquant | Développer avec mocks puis connecter |
| LLM Ollama lent (> 5s timeout) | Haute | Moyen | Implémenter le fallback §13.3 dès Sprint 03 |
| Web Speech API absente (navigateur incompatible) | Moyenne | Faible | Fallback clavier prévu §21.1 |
| SEM_ALERT non géré → signal manqué | Faible | Critique | Implémenter en Sprint 03, priorité haute |
| Migration CDN Babel → Vite (breaking changes) | Moyenne | Moyen | Tester composants un par un |

---

## 6. Décisions techniques initiales

| Décision | Choix | Justification |
|---|---|---|
| Bundler | Vite + Vue 3 | Officiel Vue, meilleure DX, zéro config |
| State management | Pinia | Store officiel Vue 3, Composition API, DevTools intégrés |
| Routing | Vue Router 4 | Officiel Vue, navigation déclarative |
| HTTP client | Fetch natif (wrapper `api.js`) | Pas de dépendance externe |
| CSS | tokens.css existant + `<style scoped>` dans les SFC | Réutiliser le design system validé |
| Tests | Vitest + Vue Test Utils | Compatibles Vite, officiels Vue |
| JWT storage | sessionStorage uniquement | CDC §25.2 — règle de sécurité explicite |

---

*Rapport produit le 2026-06-15 — à mettre à jour après chaque sprint.*
