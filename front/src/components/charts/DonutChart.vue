<template>
  <div class="donut-wrap">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div class="donut-row">
      <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
        <circle
          v-for="(seg, i) in segments"
          :key="i"
          :cx="cx" :cy="cy" :r="r"
          fill="none"
          :stroke="seg.color"
          :stroke-width="stroke"
          :stroke-dasharray="seg.dash"
          :stroke-dashoffset="seg.offset"
          stroke-linecap="butt"
          style="transition: stroke-dasharray .6s cubic-bezier(.3,.8,.3,1)"
        />
        <text :x="cx" :y="cy + 6" text-anchor="middle" class="donut-center">{{ centerLabel }}</text>
      </svg>
      <div class="donut-legend">
        <div v-for="(item, i) in data" :key="i" class="legend-row">
          <span class="legend-dot" :style="{ background: item.color ?? COLORS[i % COLORS.length] }" />
          <span class="legend-label">{{ item.label }}</span>
          <span class="legend-val">{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const COLORS = ['var(--orange)', 'var(--cyan)', '#2bbf6a', '#a855f7', '#e4b03a']

const props = defineProps({
  data:        { type: Array, default: () => [] },
  title:       { type: String, default: '' },
  size:        { type: Number, default: 120 },
  stroke:      { type: Number, default: 18 },
  centerLabel: { type: String, default: '' },
})

const cx = computed(() => props.size / 2)
const cy = computed(() => props.size / 2)
const r  = computed(() => (props.size - props.stroke) / 2)
const circ = computed(() => 2 * Math.PI * r.value)

const total = computed(() => props.data.reduce((s, d) => s + d.value, 0) || 1)

const segments = computed(() => {
  let offset = circ.value * 0.25
  return props.data.map((item, i) => {
    const frac = item.value / total.value
    const dash = `${frac * circ.value} ${(1 - frac) * circ.value}`
    const seg  = { color: item.color ?? COLORS[i % COLORS.length], dash, offset: -offset + circ.value * 0.75 }
    offset += frac * circ.value
    return seg
  })
})
</script>

<style scoped>
.donut-wrap { width: 100%; }
.chart-title { font-size: 13px; font-weight: 600; color: var(--ink-soft); margin-bottom: 12px; text-transform: uppercase; letter-spacing: .05em; }
.donut-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.donut-center { font-family: var(--font-mono); font-size: 14px; font-weight: 700; fill: var(--ink); }
.donut-legend { display: flex; flex-direction: column; gap: 8px; }
.legend-row { display: flex; align-items: center; gap: 8px; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.legend-label { font-size: 13px; color: var(--ink-soft); flex: 1; }
.legend-val { font-size: 13px; font-weight: 700; font-family: var(--font-mono); }
</style>
