<template>
  <div v-if="result && result.level !== 'N0'" :class="['correction-box', `lvl-${result.level}`]">
    <div class="corr-header">
      <span class="corr-badge">{{ result.level }}</span>
      <span class="corr-msg">{{ result.message }}</span>
    </div>
    <p v-if="result.suggestion" class="corr-suggest">
      💡 <em>{{ result.suggestion }}</em>
    </p>
    <div v-if="result.level === 'N1' && result.completion" class="autocomplete-hint">
      ↹ <kbd>{{ result.completion }}</kbd>
    </div>
  </div>
</template>

<script setup>
defineProps({
  result: { type: Object, default: null },
})
</script>

<style scoped>
.correction-box {
  border-radius: var(--r-sm); padding: 12px 16px;
  font-size: 14px; margin-top: 8px;
  border-left: 4px solid var(--cyan);
  background: var(--cyan-pale);
}
.lvl-N2 { border-left-color: #2bbf6a; background: rgba(43,191,106,.1); }
.lvl-N3 { border-left-color: var(--orange); background: var(--orange-pale); }
.lvl-N4 { border-left-color: #a855f7; background: rgba(168,85,247,.1); }
.lvl-N5 { border-left-color: var(--danger); background: var(--danger-bg); }
.corr-header { display: flex; align-items: center; gap: 10px; }
.corr-badge {
  font-family: var(--font-mono); font-size: 11px; font-weight: 700;
  padding: 2px 7px; border-radius: 999px;
  background: var(--chip-bg);
}
.corr-msg { font-weight: 500; color: var(--ink); }
.corr-suggest { margin-top: 6px; color: var(--ink-soft); font-style: italic; font-size: 13px; }
.autocomplete-hint { margin-top: 8px; font-family: var(--font-mono); font-size: 13px; color: var(--ink-soft); }
kbd { background: var(--chip-bg); padding: 2px 6px; border-radius: 4px; font-family: inherit; }
</style>
