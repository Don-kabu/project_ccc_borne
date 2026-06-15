<template>
  <div class="progress">
    <div class="progress-track">
      <div class="progress-fill" :style="{ width: pct + '%' }" />
    </div>
    <span class="progress-label">{{ current }}/{{ total }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({
  current: { type: Number, default: 0 },
  total:   { type: Number, default: 1 },
})
const pct = computed(() => Math.round((props.current / Math.max(props.total, 1)) * 100))
</script>
