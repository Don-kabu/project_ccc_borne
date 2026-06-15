<template>
  <div class="token-row" aria-label="Analyse lexicale">
    <span
      v-for="(tok, i) in tokens"
      :key="i"
      :class="['tok', `tok-${tok.type}`]"
      :title="tok.type"
    >
      {{ tok.valeur ?? tok.word ?? tok.text ?? '?' }}
    </span>
  </div>
</template>

<script setup>
// Accepte les tokens du backend ({ type, valeur })
// et les tokens du NLP local ({ type, word })
defineProps({
  tokens: { type: Array, default: () => [] },
})
</script>

<style scoped>
.token-row {
  display: flex; flex-wrap: wrap; gap: 6px;
  padding: 10px 0;
  font-family: var(--font-mono);
  font-size: 14px;
}
.tok {
  padding: 3px 8px; border-radius: 6px;
  font-weight: 600;
}
.tok-VERBE, .tok-verbe    { background: #fdf0e5; color: #b85a10; }
.tok-ART,   .tok-article  { background: #e5f7fb; color: #007a9a; }
.tok-OBJ,   .tok-objet    { background: #f0f0ff; color: #4444bb; }
.tok-ADJ,   .tok-adj      { background: #f5f0ff; color: #7722bb; }
.tok-PREP,  .tok-prep     { background: #f0fff0; color: #228822; }
.tok-INCONNU,.tok-inconnu { background: var(--gray); color: var(--ink-soft); }
.tok-ERREUR, .tok-erreur  { background: #fbeaea; color: #9a1f1f; text-decoration: underline wavy #d64545; }
</style>
