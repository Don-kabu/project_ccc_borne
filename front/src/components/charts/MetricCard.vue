<template>
  <div class="metric-card card">
    <span class="metric-label">{{ label }}</span>
    <span class="metric-value" :style="{ color: color }">{{ value }}</span>
    <span v-if="sub" class="metric-sub">{{ sub }}</span>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, default: '' },
  value: { type: [String, Number], default: '' },
  sub:   { type: String, default: '' },
  color: { type: String, default: 'var(--orange)' },
})
</script>

<style scoped>
.metric-card {
  padding: 18px 20px;
  display: flex; flex-direction: column; gap: 4px;
  min-width: 120px;
}
.metric-label { font-size: 12px; font-weight: 600; color: var(--ink-soft); text-transform: uppercase; letter-spacing: .06em; }
.metric-value { font-size: 32px; font-weight: 700; font-family: var(--font-mono); line-height: 1.1; }
.metric-sub   { font-size: 12px; color: var(--ink-faint); font-family: var(--font-mono); }
</style>
