# Sprint 03 — Pipeline NLP & Enquête Adaptative (Vue 3)

**Durée :** 1 jour  
**Statut :** À faire  
**Dépend de :** Sprint 02 complété

---

## Objectifs

- Afficher le pipeline NLP (tokens, catégorie sémantique, confiance) depuis les données retournées par l'API
- Implémenter les 5 niveaux de correction d'erreur (N1–N5) dans des composants Vue dédiés
- Implémenter l'autocomplete des réponses d'enquête (§20.3 CDC)
- Connecter le branchement adaptatif (piloté exclusivement par le backend — correction INC-03)
- Afficher le score sémantique en temps réel

---

## Fonctionnalités à développer

1. **`<TokenDisplay.vue>`** : affichage des tokens colorés (Grammaire A) depuis `data.tokens`
2. **`<CorrectionDisplay.vue>`** : switch sur N1–N5 depuis `data.corrections[]`
   - N1 → bulle "Voulez-vous dire : [commande] ?"
   - N2 → toast discret "Corrigé en : [correction]"
   - N3 → boutons suggestions cliquables (2–3 alternatives)
   - N4 → message rouge "Je n'ai pas compris. Reformulez."
   - N5 → `SEM_ALERT` : message de soutien + escalade
3. **`<QuestionCard.vue>`** : question avec boutons (fermée), champ libre (libre), slider (échelle)
4. **Autocomplete enquête (§20.3)** : `v-model` sur le champ → suggestions en `<datalist>` ou liste déroulante
5. **Score temps réel** : propriété `scoreSession` du store réactive → barre animée
6. **Reformulation 40s** : `onReformulation` dans `useInactivity` → appel `chargerSession()` → question agrandie
7. **Badge LLM** : `v-if="data.llm_requis"` → badge discret "Analyse approfondie..."

---

## Dépendances

- Sprint 02 : session connectée + `useInactivity`
- Backend : réponse `POST /session/{id}/answer` avec `tokens`, `corrections`, `categorie_semantique`, `confiance`, `llm_requis`

---

## Livrables attendus

- `src/components/TokenDisplay.vue`
- `src/components/CorrectionDisplay.vue`
- `src/components/QuestionCard.vue`
- `src/views/public/ViewEnquete.vue` : mis à jour avec les 3 composants
- `src/composables/useInactivity.js` : slot 40s branché sur reformulation

---

## Décisions techniques

### Affichage pipeline NLP
Le front-end **n'implémente pas** le Lexer ni le Parser (exclusivement backend — §13.2 CDC). Il affiche ce que le backend retourne :

```vue
<!-- src/components/TokenDisplay.vue -->
<template>
  <div class="token-display" v-if="tokens?.length">
    <span
      v-for="(tok, i) in tokens"
      :key="i"
      :class="`token token--${tok.type.toLowerCase()}`"
    >
      {{ tok.valeur }}
      <small>{{ tok.type }}</small>
    </span>
  </div>
</template>

<script setup>
defineProps({ tokens: { type: Array, default: () => [] } })
</script>
```

### Corrections N1–N5

```vue
<!-- src/components/CorrectionDisplay.vue -->
<template>
  <div v-if="correction">
    <!-- N1 : Autocomplete -->
    <div v-if="correction.niveau === 1" class="help-bubble">
      {{ correction.message }}
    </div>
    <!-- N2 : Toast discret (géré via store) -->
    <!-- N3 : Suggestions cliquables -->
    <div v-else-if="correction.niveau === 3" class="suggestions">
      <AppButton
        v-for="c in correction.candidats"
        :key="c"
        variant="ghost"
        @click="$emit('select', c)"
      >{{ c }}</AppButton>
    </div>
    <!-- N4 : Reformulation -->
    <p v-else-if="correction.niveau === 4" class="error-message">
      {{ correction.message }}
    </p>
    <!-- N5 : SEM_ALERT -->
    <div v-else-if="correction.niveau === 5" class="alert-support">
      {{ correction.message }}
    </div>
  </div>
</template>

<script setup>
defineProps({ correction: { type: Object, default: null } })
defineEmits(['select'])
</script>
```

### QuestionCard — 3 types

```vue
<!-- src/components/QuestionCard.vue -->
<template>
  <div class="question-card">
    <p class="question-texte">{{ question.texte }}</p>

    <!-- Réponse fermée → boutons -->
    <div v-if="question.type === 'fermee'" class="options">
      <AppButton v-for="opt in question.options" :key="opt.valeur"
        variant="secondary" @click="$emit('repondre', opt.valeur)">
        {{ opt.label }}
      </AppButton>
    </div>

    <!-- Réponse libre → champ texte + autocomplete -->
    <div v-else-if="question.type === 'libre'">
      <input v-model="saisie" list="suggestions" @keydown.enter="soumettre" />
      <datalist id="suggestions">
        <option v-for="s in suggestions" :key="s" :value="s" />
      </datalist>
      <AppButton @click="soumettre">Valider</AppButton>
    </div>

    <!-- Réponse échelle → slider -->
    <div v-else-if="question.type === 'echelle'">
      <input type="range" v-model="saisie" :min="question.min" :max="question.max" />
      <span>{{ saisie }}</span>
      <AppButton @click="soumettre">Valider</AppButton>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({ question: Object, suggestions: { type: Array, default: () => [] } })
const emit = defineEmits(['repondre'])
const saisie = ref('')
function soumettre() { emit('repondre', saisie.value) }
</script>
```

### Branchement adaptatif
Le front-end lit uniquement `data.prochaine_question` dans la réponse `/answer`. Aucune règle de branchement côté Vue — tout est géré par le backend (correction INC-03).

---

## Étapes de réalisation

1. Créer `<TokenDisplay.vue>` (reprend `Tok` du prototype)
2. Créer `<CorrectionDisplay.vue>` avec rendu conditionnel N1–N5
3. Créer `<QuestionCard.vue>` avec 3 types + autocomplete
4. Mettre à jour `ViewEnquete` : afficher tokens + correction après chaque réponse
5. Brancher `useInactivity` slot 40s → appeler API reformulation
6. Ajouter `v-if="llmRequis"` badge discret dans `ViewEnquete`
7. Tester le flow complet avec réponses valides et invalides

---

## Tests à réaliser

- [ ] Token reconnu → `<TokenDisplay>` affiche la séquence de tokens
- [ ] N1 : "aff" → bulle "Voulez-vous dire : afficher ?"
- [ ] N2 : "mdp" → toast discret "Corrigé en : mot de passe"
- [ ] N3 : "stat" → 3 boutons de suggestion affichés et cliquables
- [ ] N4 : saisie incompréhensible → message rouge
- [ ] N5 : `SEM_ALERT` → message de soutien + pas de navigation
- [ ] Question fermée → uniquement boutons (pas de champ texte)
- [ ] Question libre → champ + suggestions `<datalist>`
- [ ] Question échelle → slider avec valeur affichée
- [ ] Reformulation 40s : question réaffichée plus grande

---

## Reste à faire (reporté Sprint 04)

- Mode Formateur — terminal + autocomplete commandes (Grammaire B)
- Authentification JWT formateur
- Tableau de bord statistiques
