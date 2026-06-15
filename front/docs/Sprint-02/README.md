# Sprint 02 — Mode Public : Session, Profil & Enquête (Vue 3)

**Durée :** 1 jour  
**Statut :** À faire  
**Dépend de :** Sprint 01 complété

---

## Objectifs

- Connecter le Mode Public à l'API backend (endpoints `POST /session/create`, `GET /session/{id}`, `POST /session/{id}/answer`)
- Implémenter le formulaire de profil complet (S4 — âge, sexe, niveau scolaire, établissement)
- Corriger INC-04 : état S3 (Création / Reprise de session) distinct dans le router
- Implémenter les timers d'inactivité complets via le composable `useInactivity`
- Implémenter le store `useSessionStore` pour le cycle de vie de session

---

## Fonctionnalités à développer

1. **Vue S2 — Identification** : saisie prénom → `POST /session/create` → `sessionId` dans le store + sessionStorage
2. **Vue S3 — Session** : si `data.reprise === true`, afficher le dialog reprise §6.2 CDC avec [Oui] / [Non]
3. **Vue S4 — Profil complet** : âge (1–120), sexe (M/F/Autre/NR), niveau scolaire, établissement
4. **Vue S5 — Questionnaire** : question depuis `GET /session/{id}` → affichage adaptatif par profil
5. **Soumission réponse** : `POST /session/{id}/answer` → score + `prochaine_question`
6. **Composable `useInactivity`** : 20s aide, 40s reformulation, 60s sauvegarde, 90s retour S1
7. **Vue S12 — Résultats** : `score_risque`, `niveau` avec couleur, `parcours_nom` depuis API
8. **Gestion SEM_ALERT** : toast spécial + log si `categorie_semantique === 'SEM_ALERT'`

---

## Dépendances

- Sprint 01 : Vite + Vue Router + Pinia + client API
- Backend : `POST /session/create`, `GET /session/{id}`, `POST /session/{id}/answer`, `GET /recommendation/{id}`

---

## Livrables attendus

- `src/views/public/ViewNom.vue` : saisie + appel API
- `src/views/public/ViewSession.vue` : dialog reprise (état S3)
- `src/views/public/ViewProfil.vue` : formulaire complet
- `src/views/public/ViewEnquete.vue` : questionnaire connecté API
- `src/views/public/ViewResultats.vue` : score + niveau + parcours dynamiques
- `src/composables/useInactivity.js`
- `src/stores/session.js` : store Pinia dédié à la session publique

---

## Décisions techniques

### Store session (Pinia)

```js
// src/stores/session.js
import { defineStore } from 'pinia'
import { demarrerSession, envoyerReponse, chargerRecommandation } from '../api/api'

export const useSessionStore = defineStore('session', {
  state: () => ({
    sessionId: sessionStorage.getItem('keba_session_id') ?? null,
    nom: '',
    profil: null,
    questionCourante: null,
    scoreSession: 0,
    reprise: false,
    recommandation: null,
  }),
  actions: {
    async creerSession(nom) {
      const data = await demarrerSession(nom)
      this.sessionId = data.session_id
      sessionStorage.setItem('keba_session_id', data.session_id)
      this.reprise = data.reprise
      return data
    },
    async soumettrereponse(questionId, contenu) {
      const data = await envoyerReponse(this.sessionId, questionId, contenu)
      this.scoreSession = data.score_session
      this.questionCourante = data.prochaine_question
      return data
    },
  },
})
```

### Composable `useInactivity`

```js
// src/composables/useInactivity.js
import { onMounted, onUnmounted } from 'vue'

export function useInactivity({ onAide, onReformulation, onSauvegarde, onFermeture }) {
  let timers = []

  function reset() {
    timers.forEach(clearTimeout)
    timers = [
      setTimeout(onAide,          20_000),   // 20s
      setTimeout(onReformulation, 40_000),   // 40s
      setTimeout(onSauvegarde,    60_000),   // 60s
      setTimeout(onFermeture,     90_000),   // 90s
    ]
  }

  const events = ['click', 'keydown', 'touchstart', 'mousemove']

  onMounted(() => {
    events.forEach(ev => document.addEventListener(ev, reset, { passive: true }))
    reset()
  })

  onUnmounted(() => {
    events.forEach(ev => document.removeEventListener(ev, reset))
    timers.forEach(clearTimeout)
  })
}
```

### Usage dans une vue

```vue
<!-- src/views/public/ViewEnquete.vue -->
<script setup>
import { useInactivity } from '../../composables/useInactivity'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../../stores/session'

const router = useRouter()
const session = useSessionStore()

useInactivity({
  onAide:          () => { /* afficher bulle d'aide */ },
  onReformulation: () => { /* appeler API reformulation LLM */ },
  onSauvegarde:    () => { /* toast "Session sauvegardée" */ },
  onFermeture:     () => router.push({ name: 'accueil' }),
})
</script>
```

### Dialog reprise — état S3

```vue
<!-- src/views/public/ViewSession.vue -->
<template>
  <div class="dialog-reprise" v-if="session.reprise">
    <p>Bonjour {{ session.nom }} ! Nous avons retrouvé votre session. Vous étiez à la question {{ session.questionCourante?.id }}. Voulez-vous continuer ?</p>
    <AppButton variant="primary" @click="continuer">Oui</AppButton>
    <AppButton variant="secondary" @click="recommencer">Non</AppButton>
  </div>
</template>
```

---

## Étapes de réalisation

1. Créer `src/stores/session.js` avec actions API
2. Connecter `ViewNom` → `creerSession()` → stocker UUID
3. Implémenter `ViewSession` (dialog reprise §6.2)
4. Réécrire `ViewProfil` avec formulaire complet (âge, sexe, niveau, établissement)
5. Connecter `ViewEnquete` → `chargerSession()` → question backend
6. Implémenter soumission réponse → `soumettrereponse()` → question suivante
7. Écrire `useInactivity` + tester avec Vue DevTools
8. Connecter `ViewAnalyse` → `chargerRecommandation()` → `ViewResultats`
9. Gérer `SEM_ALERT` : toast spécial + journalisation

---

## Tests à réaliser

- [ ] `POST /session/create` → UUID dans sessionStorage + store
- [ ] `reprise === true` → dialog formaté s'affiche avec prénom + n° question
- [ ] Âge invalide (0 ou > 120) → validation HTML5 + message d'erreur
- [ ] Question du backend s'affiche dans `ViewEnquete`
- [ ] Score incrémente après chaque réponse
- [ ] Timer 20s : bulle d'aide affichée
- [ ] Timer 60s : toast "Session sauvegardée"
- [ ] Timer 90s : `router.push({ name: 'accueil' })`
- [ ] `SEM_ALERT` : toast orange spécial + aucune navigation automatique

---

## Reste à faire (reporté Sprint 03)

- Affichage pipeline NLP (tokens, catégorie sémantique)
- Corrections N1–N4 depuis la réponse API
- Enquête adaptative (branchement dynamique backend)
- Autocomplete suggestions réponses
