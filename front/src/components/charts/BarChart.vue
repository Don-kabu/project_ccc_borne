<template>
  <div class="bar-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div class="bars">
      <div v-for="(item, i) in data" :key="i" class="bar-group">
        <div class="bar-track">
          <div
            class="bar-fill"
            :style="{ height: pct(item.value) + '%', background: item.color ?? 'var(--orange)' }"
            :title="`${item.label}: ${item.value}`"
          />
        </div>
        <span class="bar-label">{{ item.label }}</span>
        <span class="bar-val">{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data:  { type: Array, default: () => [] },
  title: { type: String, default: '' },
})

const max = computed(() => Math.max(...props.data.map(d => d.value), 1))
const pct = (v) => Math.round((v / max.value) * 100)
</script>

<style scoped>
.bar-chart { width: 100%; }
.chart-title { font-size: 13px; font-weight: 600; color: var(--ink-soft); margin-bottom: 12px; text-transform: uppercase; letter-spacing: .05em; }
.bars { display: flex; align-items: flex-end; gap: 10px; height: 120px; }
.bar-group { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; height: 100%; }
.bar-track { flex: 1; width: 100%; display: flex; align-items: flex-end; background: var(--gray); border-radius: 6px 6px 0 0; overflow: hidden; }
.bar-fill { width: 100%; border-radius: 6px 6px 0 0; transition: height .6s cubic-bezier(.3,.8,.3,1); }
.bar-label { font-size: 11px; color: var(--ink-soft); font-family: var(--font-mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.bar-val   { font-size: 12px; font-weight: 700; color: var(--ink); font-family: var(--font-mono); }
</style>
