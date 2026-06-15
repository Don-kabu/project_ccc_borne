<template>
  <div class="line-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" style="width:100%;height:80px">
      <defs>
        <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   :stop-color="color" stop-opacity=".25" />
          <stop offset="100%" :stop-color="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path :d="areaPath" :fill="`url(#${gradId})`" />
      <path :d="linePath" fill="none" :stroke="color" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle
        v-for="(pt, i) in points"
        :key="i"
        :cx="pt.x" :cy="pt.y" r="3"
        :fill="color" stroke="#fff" stroke-width="1.5"
      />
    </svg>
    <div class="x-labels">
      <span v-for="(item, i) in data" :key="i">{{ item.label }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const W = 300
const H = 80
const PAD = 8

const props = defineProps({
  data:  { type: Array, default: () => [] },
  title: { type: String, default: '' },
  color: { type: String, default: 'var(--orange)' },
})

const gradId = `grad-${Math.random().toString(36).slice(2)}`

const max = computed(() => Math.max(...props.data.map(d => d.value), 1))
const min = computed(() => Math.min(...props.data.map(d => d.value), 0))

const points = computed(() => {
  const n = props.data.length
  if (n < 2) return []
  const range = max.value - min.value || 1
  return props.data.map((d, i) => ({
    x: PAD + (i / (n - 1)) * (W - PAD * 2),
    y: PAD + (1 - (d.value - min.value) / range) * (H - PAD * 2),
  }))
})

const linePath = computed(() => {
  if (!points.value.length) return ''
  return points.value.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
})

const areaPath = computed(() => {
  if (!points.value.length) return ''
  const first = points.value[0]
  const last  = points.value[points.value.length - 1]
  return `${linePath.value} L${last.x},${H} L${first.x},${H} Z`
})
</script>

<style scoped>
.line-chart { width: 100%; }
.chart-title { font-size: 13px; font-weight: 600; color: var(--ink-soft); margin-bottom: 8px; text-transform: uppercase; letter-spacing: .05em; }
.x-labels { display: flex; justify-content: space-between; padding: 4px 0; }
.x-labels span { font-family: var(--font-mono); font-size: 11px; color: var(--ink-faint); }
</style>
