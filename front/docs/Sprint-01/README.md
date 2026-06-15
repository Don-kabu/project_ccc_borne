# Sprint 01 — Configuration du projet & Système de design (Vue 3)

**Durée :** 1 jour (2026-06-15)  
**Statut :** À faire  

---

## Objectifs

- Mettre en place le projet Vite + Vue 3 à partir du prototype React CDN Babel
- Migrer le système de design (`tokens.css`) et tous les composants en Single File Components (`.vue`)
- Implémenter la machine à états finis complète (15 états + SF) via un store Pinia
- Configurer Vue Router 4 pour la navigation entre les vues
- Configurer le client API (`api.js`) avec gestion des headers et du sessionStorage
- Vérifier que l'application démarre et navigue entre les vues sans données réelles

---

## Fonctionnalités à développer

1. **Initialisation Vite + Vue 3**
   ```bash
   npm create vite@latest front -- --template vue
   cd front
   npm install vue-router@4 pinia
   npm install -D vitest @vue/test-utils jsdom
   ```
2. **Migration composants** : `TriangleMark`, `BgTriangles`, `AppButton`, `LangSelector`, `ProfileBadge`, `TopBar`, `ProgressBar`, `ToastStack`, `AppLoader`, `BarChart`, `DonutChart`, `LineChart`, `MetricCard` — chacun en fichier `.vue`
3. **Store Pinia — machine à états** : `src/stores/app.js` avec les 15 états + SF
4. **Vue Router** : routes mappées sur les 15 états de la machine
5. **Client API** : `src/api/api.js` — fonctions `demarrerSession`, `chargerSession`, `envoyerReponse`, `chargerRecommandation`, `loginFormateur`
6. **i18n de base** : fichiers JSON `fr.json` / `en.json` chargés via un composable `useI18n`
7. **Correction sécurité INC-01** : JWT → `sessionStorage` uniquement (jamais `localStorage`)

---

## Dépendances

- Aucune dépendance sur les sprints précédents
- Node.js ≥ 18 requis

---

## Livrables attendus

- `front/` : projet Vite opérationnel (`npm run dev` fonctionne)
- `src/components/` : tous les composants migrés en `.vue`
- `src/stores/app.js` : store Pinia avec machine à états 15 états
- `src/router/index.js` : Vue Router configuré
- `src/api/api.js` : client API complet (endpoints §24 CDC)
- `src/i18n/fr.json`, `src/i18n/en.json`
- `src/composables/useI18n.js`

---

## Décisions techniques

### Store Pinia — machine à états

```js
// src/stores/app.js
import { defineStore } from 'pinia'

export const STATES = {
  S0: 'S0_INIT', S1: 'S1_ACCUEIL', S2: 'S2_IDENTIFICATION',
  S3: 'S3_SESSION', S4: 'S4_PROFIL', S5: 'S5_QUESTIONNAIRE',
  S6: 'S6_VALIDATION', S7: 'S7_LEXICAL', S8: 'S8_SYNTAXIQUE',
  S9: 'S9_SEMANTIQUE', S10: 'S10_EVALUATION', S11: 'S11_RECOMMANDATION',
  S12: 'S12_RESULTATS', S13: 'S13_ARCHIVAGE', S14: 'S14_FIN',
  SF: 'SF_FORMATEUR',
}

export const useAppStore = defineStore('app', {
  state: () => ({
    etatCourant: STATES.S1,
    sessionId: null,
    langue: 'fr',
    profil: null,
    questionCourante: null,
    scoreSession: 0,
    toasts: [],
  }),
  actions: {
    transition(nouvelEtat) {
      this.etatCourant = nouvelEtat
    },
    setSessionId(id) {
      this.sessionId = id
      sessionStorage.setItem('keba_session_id', id)
    },
  },
})
```

### Vue Router — navigation

```js
// src/router/index.js
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/',           name: 'accueil',        component: () => import('../views/public/ViewAccueil.vue') },
  { path: '/nom',        name: 'identification', component: () => import('../views/public/ViewNom.vue') },
  { path: '/session',    name: 'session',        component: () => import('../views/public/ViewSession.vue') },
  { path: '/profil',     name: 'profil',         component: () => import('../views/public/ViewProfil.vue') },
  { path: '/enquete',    name: 'enquete',        component: () => import('../views/public/ViewEnquete.vue') },
  { path: '/analyse',   name: 'analyse',        component: () => import('../views/public/ViewAnalyse.vue') },
  { path: '/resultats',  name: 'resultats',      component: () => import('../views/public/ViewResultats.vue') },
  { path: '/formateur',  name: 'formateur',      component: () => import('../views/formateur/ViewTerminal.vue'), meta: { requiresAuth: true } },
  { path: '/stats',      name: 'stats',          component: () => import('../views/formateur/ViewStatistiques.vue'), meta: { requiresAuth: true } },
]
```

### Structure SFC — exemple composant

```vue
<!-- src/components/AppButton.vue -->
<template>
  <button :class="['btn', `btn--${variant}`]" v-bind="$attrs" @click="$emit('click', $event)">
    <slot />
  </button>
</template>

<script setup>
defineProps({ variant: { type: String, default: 'primary' } })
defineEmits(['click'])
</script>

<style scoped>
/* Reprendre les tokens de tokens.css */
.btn { /* ... */ }
</style>
```

### Composable i18n

```js
// src/composables/useI18n.js
import { computed } from 'vue'
import { useAppStore } from '../stores/app'
import fr from '../i18n/fr.json'
import en from '../i18n/en.json'

const DICTIONNAIRES = { fr, en }

export function useI18n() {
  const store = useAppStore()
  const t = computed(() => DICTIONNAIRES[store.langue] ?? fr)
  return { t }
}
```

---

## Équivalences React → Vue 3

| React (prototype) | Vue 3 (cible) |
|---|---|
| `useState` | `ref()` / `reactive()` |
| `useEffect` | `onMounted()` / `watch()` |
| `useReducer` + Context | Store Pinia |
| `.jsx` fichier | `.vue` SFC (`<template>`, `<script setup>`, `<style scoped>`) |
| `React.memo` | `v-memo` |
| `children` prop | `<slot>` |
| `className` | `class` |
| Hooks personnalisés | Composables (`useXxx`) |

---

## Étapes de réalisation

1. `npm create vite@latest front -- --template vue` → configurer `vite.config.js`
2. Copier `tokens.css` dans `src/styles/`
3. Installer Pinia + Vue Router (`npm install pinia vue-router@4`)
4. Créer `src/stores/app.js` (machine à états 15 états)
5. Créer `src/router/index.js` avec toutes les routes
6. Migrer chaque composant `.jsx` → `.vue` (un par un)
7. Migrer `data.js` → `src/data/` (données statiques temporaires)
8. Migrer les écrans public/formateur en `src/views/`
9. Écrire `src/api/api.js` + `src/api/auth.js`
10. Écrire `src/composables/useI18n.js`
11. Corriger INC-01 : JWT uniquement dans `sessionStorage`
12. Test visuel : naviguer manuellement entre toutes les vues

---

## Difficultés prévues

| Difficulté | Solution Vue 3 |
|---|---|
| `window.CCC` global (prototype) | Supprimer — importer depuis `src/data/` ou appeler l'API |
| `image-slot.js` en DOM brut | Réécrire en `<ImageSlot.vue>` avec `<input type="file">` |
| Dépendances circulaires JSX | Refactoriser : chaque `.vue` n'importe que ce dont il a besoin |
| `type="text/babel"` CDN | Vite compile les `.vue` nativement — aucun Babel CDN nécessaire |

---

## Tests à réaliser

- [ ] `npm run dev` démarre sans erreur
- [ ] `npm run build` produit un bundle propre
- [ ] Tous les composants s'affichent correctement (test visuel)
- [ ] Navigation Router entre vues fonctionne (S1 → S2 → S4 → S5 → S12 → S1)
- [ ] Store Pinia : `etatCourant` change à chaque transition (vérification Vue DevTools)
- [ ] Sélecteur de langue change la langue de l'interface (composable `useI18n`)
- [ ] JWT stocké dans `sessionStorage` (vérification DevTools — jamais localStorage)
- [ ] `api.js` — chaque fonction retourne une promesse (test Vitest basique)

---

## Reste à faire (reporté Sprint 02)

- Connexion réelle à l'API backend
- Gestion des erreurs HTTP
- Formulaire profil complet (âge, sexe, niveau, établissement)
