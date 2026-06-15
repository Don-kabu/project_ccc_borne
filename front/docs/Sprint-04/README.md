# Sprint 04 — Mode Formateur : Terminal, Statistiques & JWT (Vue 3)

**Durée :** 1 jour  
**Statut :** À faire  
**Dépend de :** Sprint 01 complété (Sprint 02–03 indépendants)

---

## Objectifs

- Implémenter l'authentification formateur (login → JWT → sessionStorage) avec guard Vue Router
- Réécrire le terminal formateur avec autocomplete debounce 200ms (5 suggestions max)
- Connecter `POST /command/parse` et `GET /command/predict`
- Afficher les tokens Grammaire B et l'arbre syntaxique indenté dans la sortie terminal
- Connecter le tableau de bord aux endpoints `/stats/dashboard` et `/stats/campaign/{id}`
- Implémenter le timer formateur 45s (suggestion dans le terminal)

---

## Fonctionnalités à développer

1. **Vue SF Login** : champ login + mot de passe → `POST /api/auth/login` → JWT dans sessionStorage
2. **Guard router** : `meta.requiresAuth` → redirection vers login si JWT absent
3. **Refresh token** : intercepteur dans `api/auth.js` — 401 → refresh → retry
4. **`<CommandInput.vue>`** : input debounce 200ms → `GET /command/predict?q=` → 5 suggestions, historique haut/bas
5. **Terminal sortie** : tokens Grammaire B colorés + arbre syntaxique indenté
6. **Router commandes** : `arbre.action` → switch vers la bonne vue
7. **`ViewStatistiques.vue`** : `GET /stats/dashboard` → BarChart, Donut, LineChart, Metric
8. **Commande `ajouter question`** : `<AddQuestionForm.vue>` inline → `POST /api/question`
9. **Commande `exporter`** : `GET /api/export/campaign/{id}` → téléchargement blob
10. **Timer 45s formateur** : suggestion affichée dans le terminal (§6.4 CDC)

---

## Dépendances

- Sprint 01 : Vue Router + Pinia
- Backend : `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /command/parse`, `GET /command/predict`, `GET /stats/dashboard`, `GET /stats/campaign/{id}`

---

## Livrables attendus

- `src/views/formateur/ViewLogin.vue`
- `src/views/formateur/ViewTerminal.vue`
- `src/views/formateur/ViewStatistiques.vue`
- `src/components/CommandInput.vue`
- `src/components/AddQuestionForm.vue`
- `src/api/auth.js` : `loginFormateur`, `refreshToken`, `headersFormateur`
- `src/stores/formateur.js` : store Pinia JWT + état terminal
- `src/composables/useFormateur.js`

---

## Décisions techniques

### Guard Vue Router (JWT)

```js
// src/router/index.js
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !sessionStorage.getItem('keba_jwt')) {
    return { name: 'login' }
  }
})
```

### Auth API — JWT (§25.2 CDC)

```js
// src/api/auth.js
const TOKEN_KEY = 'keba_jwt'
const REFRESH_KEY = 'keba_jwt_refresh'

export const getToken   = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken   = (t) => sessionStorage.setItem(TOKEN_KEY, t)
export const clearAuth  = () => {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_KEY)
  // JAMAIS localStorage — règle §25.2
}

export function headersFormateur() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  }
}
```

### `<CommandInput.vue>` — autocomplete debounce

```vue
<template>
  <div class="command-input">
    <input
      v-model="texte"
      @input="onInput"
      @keydown.enter="soumettre"
      @keydown.up.prevent="historique(-1)"
      @keydown.down.prevent="historique(+1)"
      placeholder="Tapez une commande..."
    />
    <ul v-if="suggestions.length" class="suggestions">
      <li v-for="s in suggestions" :key="s" @click="selectionner(s)">{{ s }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { predictCommande } from '../../api/api'

const texte    = ref('')
const suggestions = ref([])
const historiqueCmds = ref([])
let debounce

function onInput() {
  clearTimeout(debounce)
  debounce = setTimeout(async () => {
    if (texte.value.length < 2) return (suggestions.value = [])
    const data = await predictCommande(texte.value)
    suggestions.value = data.suggestions.slice(0, 5)
  }, 200)
}

function selectionner(cmd) {
  texte.value = cmd
  suggestions.value = []
}

const emit = defineEmits(['soumettre'])
function soumettre() {
  if (!texte.value.trim()) return
  historiqueCmds.value.push(texte.value)
  emit('soumettre', texte.value)
  texte.value = ''
  suggestions.value = []
}

let idx = -1
function historique(dir) {
  idx = Math.max(0, Math.min(historiqueCmds.value.length - 1, idx - dir))
  texte.value = historiqueCmds.value[idx] ?? ''
}
</script>
```

### Store Pinia Formateur

```js
// src/stores/formateur.js
import { defineStore } from 'pinia'
import { soumettreCommande } from '../api/api'

export const useFormateurStore = defineStore('formateur', {
  state: () => ({
    sorties: [],      // historique terminal
    jwtValide: false,
  }),
  actions: {
    async executerCommande(texte) {
      const data = await soumettreCommande(texte)
      this.sorties.push({ texte, data, horodatage: new Date().toISOString() })
      return data
    },
  },
})
```

### Router commandes

```js
function executerAction(arbre, router) {
  const actions = {
    afficher_stats:    () => router.push({ name: 'stats' }),
    chercher:          () => { /* afficher résultats inline */ },
    ajouter_question:  () => { afficherFormulaireQuestion.value = true },
    supprimer_question:() => supprimerQuestion(arbre.num),
    exporter:          () => exporterBlob(arbre.campagne_id),
    quitter:           () => router.push({ name: 'accueil' }),
  }
  ;(actions[arbre.action] ?? (() => afficherErreur(`Action inconnue : ${arbre.action}`)))()
}
```

---

## Étapes de réalisation

1. Créer `ViewLogin` → `loginFormateur()` → stocker JWT + redirect terminal
2. Ajouter guard `router.beforeEach` pour les routes `requiresAuth`
3. Écrire intercepteur 401 → refresh → retry dans `auth.js`
4. Créer `<CommandInput.vue>` avec debounce + historique
5. Créer `ViewTerminal` avec `<CommandInput>` + sortie terminal scrollable
6. Connecter terminal → `POST /command/parse` → afficher tokens Grammaire B
7. Implémenter router commandes
8. Créer `ViewStatistiques` → `GET /stats/dashboard` → composants Chart
9. Créer `<AddQuestionForm.vue>` → `POST /api/question`
10. Ajouter timer 45s via `useInactivity` (variante formateur)

---

## Tests à réaliser

- [ ] Login correct → JWT dans sessionStorage (pas localStorage)
- [ ] Login incorrect → "Identifiants incorrects" affiché
- [ ] Route `/formateur` sans JWT → redirect vers `/login`
- [ ] JWT expiré → refresh automatique + retry transparent
- [ ] Autocomplete : "aff" → 5 suggestions max en < 200ms
- [ ] "afficher les statistiques" → navigate vers `ViewStatistiques`
- [ ] "quitter" → retour à `ViewAccueil`
- [ ] "statistiques afficher" → N4 reformulation affiché
- [ ] "afficher stat" → N3 suggestions cliquables
- [ ] Ajouter question → formulaire inline + confirmation
- [ ] Timer 45s : suggestion affichée dans terminal

---

## Reste à faire (reporté Sprint 05)

- Capture vocale dans le terminal et les vues publiques
- Export PDF recommandation
- Interface multilingue LN/SW via LLM
