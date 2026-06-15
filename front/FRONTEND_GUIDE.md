# KebaCode CCC — Guide d'intégration Frontend ↔ Backend

**Version :** 1.0 — 2026-06-15  
**Stack prototype :** React + Babel CDN (JSX inline, sans npm)  
**Backend :** Django 6.0 + DRF | `http://localhost:8000`  
**Swagger UI :** `http://localhost:8000/api/docs/`

---

## 1. Contexte du prototype

Le fichier `KebaCode CCC - PROTOTYPE.html` est une application **React standalone** :
- React + ReactDOM chargés depuis CDN
- JSX compilé à la volée par Babel CDN (`type="text/babel"`)
- Données statiques dans `window.CCC` (écran, questions, langue)
- Zéro dépendance npm, tourne directement dans le navigateur

**Pour brancher le backend, il suffit de remplacer `window.CCC` par des appels API.**  
Pas besoin de migrer vers Vite si le délai est serré — le guide couvre les deux options.

---

## 2. Configuration de base

### 2.1 URL du backend

Ajouter **en tête du fichier JS principal** (ou dans le bloc `window.CCC`) :

```js
const API_BASE = 'http://localhost:8000/api';
```

En production, remplacer par l'adresse réelle du serveur.

### 2.2 Headers communs

```js
// Requête publique (utilisateur)
const headersPublic = (sessionId) => ({
  'Content-Type': 'application/json',
  'X-Session-Id': sessionId,           // UUID de session
});

// Requête formateur (JWT)
const headersFormateur = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${sessionStorage.getItem('keba_jwt')}`,
});
```

> **⚠️ Règle de sécurité (§25.2 CDC) :** JWT dans `sessionStorage` uniquement, **jamais** `localStorage`.

---

## 3. Gestion de session publique

### Écran S2 → Identification

Quand l'utilisateur saisit son prénom et clique "Commencer" :

```js
async function demarrerSession(nom, age, niveau, langue) {
  const res = await fetch(`${API_BASE}/session/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nom, age, niveau_scolaire: niveau, langue }),
  });
  const data = await res.json();

  // Stocker le session_id pour toutes les requêtes suivantes
  sessionStorage.setItem('keba_session_id', data.session_id);

  if (data.reprise) {
    // Afficher la boîte de dialogue de reprise (§6.2 CDC)
    afficherDialogueReprise(data.message, data.question_courante);
  } else {
    allerVersEcranProfil();   // → S4
  }
}
```

**Réponse backend attendue :**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-...",
  "reprise": false,
  "message": "Bienvenue Jean !",
  "etat": "S2"
}
```

### Charger la prochaine question

```js
async function chargerSession() {
  const sid = sessionStorage.getItem('keba_session_id');
  const res = await fetch(`${API_BASE}/session/${sid}`, {
    headers: headersPublic(sid),
  });
  const data = await res.json();
  // data.prochaine_question → afficher dans QuestionCard
  return data.prochaine_question;
}
```

---

## 4. Pipeline NLP — Enregistrer une réponse

C'est l'endpoint central. **Tout le pipeline NLP s'exécute côté backend** — le frontend envoie juste le texte brut.

```js
async function envoyerReponse(questionId, contenu) {
  const sid = sessionStorage.getItem('keba_session_id');
  const res = await fetch(`${API_BASE}/session/${sid}/answer`, {
    method: 'POST',
    headers: headersPublic(sid),
    body: JSON.stringify({ question_id: questionId, contenu }),
  });
  const data = await res.json();

  afficherScore(data.score_session);

  // Si le LLM a été consulté (confiance < 70%), afficher un badge discret
  if (data.llm_requis) {
    afficherToast('Analyse approfondie...');
  }

  if (data.enquete_terminee) {
    chargerRecommandation();
  } else {
    afficherQuestion(data.prochaine_question);
  }
}
```

**Réponse backend :**
```json
{
  "reponse_id": 12,
  "categorie_semantique": "SEM_RISK",
  "confiance": 90,
  "llm_requis": false,
  "score_session": 35,
  "prochaine_question": { "id": 5, "texte_fr": "..." },
  "enquete_terminee": false
}
```

---

## 5. Gestion des erreurs de saisie (§16 CDC)

Le backend retourne des `corrections` dans `/api/command/parse`. Voici comment les afficher :

```js
function afficherCorrection(corrections) {
  if (!corrections.length) return;
  const c = corrections[0];

  switch (c.niveau) {
    case 1: // Autocomplete
      afficherSuggestionBulle(c.message);     // "Voulez-vous dire : afficher ?"
      break;
    case 2: // Correction silencieuse
      afficherToastDiscret(`Corrigé en : ${c.correction}`);
      break;
    case 3: // Suggestions cliquables
      afficherBoutonsSuggestions(c.candidats); // boutons ["afficher les stats", ...]
      break;
    case 4: // Reformulation
      afficherMessageErreur(c.message);       // "Je n'ai pas compris. Reformulez."
      break;
  }
}
```

---

## 6. Recommandation finale

```js
async function chargerRecommandation() {
  const sid = sessionStorage.getItem('keba_session_id');
  const res = await fetch(`${API_BASE}/recommendation/${sid}`, {
    headers: headersPublic(sid),
  });
  const data = await res.json();

  // Afficher l'écran S12 — Résultats
  afficherResultats({
    score: data.score_risque,
    niveau: data.niveau,             // 'faible' | 'moyen' | 'eleve'
    couleur: data.niveau === 'faible' ? '#22c55e' : data.niveau === 'moyen' ? '#f97316' : '#ef4444',
    texte: data.texte,
    parcours: data.parcours_nom,
  });
}
```

---

## 7. Mode Formateur — Authentification JWT

```js
async function loginFormateur(login, motDePasse) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, mot_de_passe: motDePasse }),
  });

  if (!res.ok) {
    afficherErreur('Identifiants incorrects.');
    return;
  }

  const data = await res.json();
  // JWT dans sessionStorage (§25.2 CDC)
  sessionStorage.setItem('keba_jwt', data.access);
  sessionStorage.setItem('keba_jwt_refresh', data.refresh);
  allerVersTerminalFormateur();   // → SF
}
```

---

## 8. Autocomplete commandes formateur (§20.2 CDC)

Brancher sur l'input du terminal. Debounce 200ms (§20.2 CDC) :

```js
let debounceTimer;

function onSaisieCommande(texte) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    if (texte.length < 2) return;

    const res = await fetch(
      `${API_BASE}/command/predict?q=${encodeURIComponent(texte)}`,
      { headers: headersFormateur() }
    );
    const data = await res.json();
    afficherSuggestions(data.suggestions); // max 5 boutons sous l'input
  }, 200);
}
```

### Soumettre une commande

```js
async function soumettreCommande(texte) {
  const res = await fetch(`${API_BASE}/command/parse`, {
    method: 'POST',
    headers: headersFormateur(),
    body: JSON.stringify({ texte }),
  });
  const data = await res.json();

  if (data.succes) {
    executerAction(data.arbre);    // router vers la bonne vue
  } else {
    afficherCorrection(data.corrections);
    if (data.erreur) afficherMessageErreur(data.erreur);
  }
}
```

---

## 9. Timers d'inactivité (§6.4, §21.4 CDC)

Ajouter dans le composant racine React :

```js
const INACTIVITY_TIMERS = [];

function resetTimers() {
  INACTIVITY_TIMERS.forEach(clearTimeout);
  INACTIVITY_TIMERS.length = 0;

  INACTIVITY_TIMERS.push(
    setTimeout(() => afficherAide(),              20_000),  // 20s  → aide
    setTimeout(() => reformulerQuestion(),         40_000),  // 40s  → reformulation (LLM)
    setTimeout(() => sauvegarderSession(),         60_000),  // 60s  → sauvegarde auto
    setTimeout(() => fermerSession(),              90_000),  // 90s  → retour S1
  );
}

// Attacher sur tous les événements utilisateur
['click', 'keydown', 'touchstart', 'mousemove'].forEach(ev =>
  document.addEventListener(ev, resetTimers, { passive: true })
);
```

### Reformulation LLM à 40s

```js
async function reformulerQuestion() {
  const sid = sessionStorage.getItem('keba_session_id');
  const session = await chargerSession();
  const q = session.prochaine_question;
  if (!q) return;
  // Le backend appelle DeepSeek si disponible, retourne le texte reformulé
  // Pour l'instant : afficher la question en taille plus grande avec pictogramme
  afficherQuestionReformulation(q);
}
```

---

## 10. Capture vocale (§21 CDC)

```js
let recognition;

function activerMicro(onResult) {
  if (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)) {
    afficherToast('Microphone non supporté — saisie clavier disponible.');
    return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = sessionStorage.getItem('keba_langue') || 'fr-FR';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (e) => {
    const transcription = Array.from(e.results)
      .map(r => r[0].transcript).join('');
    // Afficher en temps réel dans le champ
    afficherTranscriptionTempsReel(transcription);

    if (e.results[0].isFinal) {
      // Normalisation (§21.3 CDC) puis envoi
      const texteNorm = normaliserTranscription(transcription);
      onResult(texteNorm);
    }
  };

  recognition.onerror = () => {
    afficherToast('Micro indisponible — utilisez le clavier.');
  };

  recognition.start();

  // 5s silence → arrêt auto (§21.4 CDC)
  setTimeout(() => recognition.stop(), 5_000);
}

function normaliserTranscription(texte) {
  return texte
    .toLowerCase()
    .replace(/[.,;:!?]/g, '')  // ponctuation parasite
    .replace(/\ba-fficher\b/g, 'afficher')  // variantes dialectales
    .trim();
}
```

---

## 11. Sélecteur de langue (§4 CDC)

La langue est **stockée dans sessionStorage** et envoyée dans `X-Session-Id` calls.  
Le changement de langue **ne réinitialise pas la session**.

```js
const LANGUES = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ln', label: 'LN' },
  { code: 'sw', label: 'SW' },
];

function changerLangue(code) {
  sessionStorage.setItem('keba_langue', code);
  // Mettre à jour les textes de l'interface (fichiers i18n JSON à créer)
  chargerTraductions(code);
  // Mettre à jour recognition.lang si micro actif
  if (recognition) recognition.lang = `${code}-${code.toUpperCase()}`;
}
```

---

## 12. Mapping écrans ↔ API

| Écran CDC | État | Action utilisateur | Endpoint backend |
|---|---|---|---|
| Accueil | S1 | Toucher l'écran | — |
| Identification | S2 | Saisir prénom | `POST /session/create` |
| Session | S3 | Auto | `GET /session/{id}` |
| Profil | S4 | Remplir formulaire | (stocké localement, envoyé avec session) |
| Questionnaire | S5 | Lire question | `GET /session/{id}` → `prochaine_question` |
| Réponse | S6-S9 | Répondre | `POST /session/{id}/answer` |
| Résultats | S12 | Auto | `GET /recommendation/{id}` |
| Terminal | SF | Taper commande | `POST /command/parse`, `GET /command/predict` |
| Stats | SF | "afficher les stats" | `GET /stats/dashboard`, `GET /stats/campaign/{id}` |

---

## 13. Structure fichiers recommandée

Si tu gardes l'approche **HTML + CDN Babel** (rapide) :

```
front/
├── index.html          ← point d'entrée unique
├── js/
│   ├── api.js          ← toutes les fonctions fetch (sections 3-8 ci-dessus)
│   ├── timers.js       ← timers inactivité (section 9)
│   ├── voice.js        ← capture vocale (section 10)
│   ├── i18n.js         ← traductions JSON
│   └── components/
│       ├── QuestionCard.jsx
│       ├── CommandInput.jsx
│       ├── VoiceInput.jsx
│       └── RecoCard.jsx
└── css/
    └── kebacode.css    ← reprendre le CSS du prototype
```

Si tu migres vers **Vite + React** (plus robuste) :

```bash
npm create vite@latest front -- --template react
cd front && npm install axios
```

Même structure `js/` mais avec `import`/`export` natifs.

---

## 14. Checklist d'intégration

- [ ] `API_BASE` configuré et testé (ping `GET /api/docs/`)
- [ ] `POST /session/create` → `keba_session_id` dans `sessionStorage`
- [ ] `POST /session/{id}/answer` → pipeline NLP fonctionne, score s'affiche
- [ ] Reprise de session affiche le bon dialogue (§6.2 CDC)
- [ ] Timers 20s/40s/60s/90s déclenchés et annulés correctement
- [ ] Sélecteur de langue visible dans tous les écrans (§4.2 CDC)
- [ ] Micro : fallback clavier si `SpeechRecognition` absent
- [ ] JWT en `sessionStorage` (pas `localStorage`)
- [ ] `GET /recommendation/{id}` affiche score + parcours + couleur niveau
- [ ] Mode Formateur : login → JWT → commandes → autocomplete
- [ ] Corrections N1-N4 affichées selon le niveau retourné

---

## 15. Tester rapidement avec curl / Swagger

```bash
# 1. Créer une session
curl -X POST http://localhost:8000/api/session/create \
  -H "Content-Type: application/json" \
  -d '{"nom":"Jean","age":14,"niveau_scolaire":"secondaire"}'

# 2. Répondre à la question 4 (partage de mdp)
curl -X POST http://localhost:8000/api/session/<UUID>/answer \
  -H "Content-Type: application/json" \
  -H "X-Session-Id: <UUID>" \
  -d '{"question_id":4,"contenu":"oui je partage parfois"}'

# 3. Login formateur
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin_ccc","mot_de_passe":"Admin2026!"}'
```

Ou utiliser **Swagger UI** directement : `http://localhost:8000/api/docs/`

---

*Document généré le 2026-06-15 — à mettre à jour si les endpoints changent.*
