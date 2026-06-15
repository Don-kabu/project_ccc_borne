<template>
  <span class="tri-mark" :style="style">▲</span>
</template>

<script setup>
const props = defineProps({
  size:  { type: Number, default: 12 },
  color: { type: String, default: 'var(--orange)' },
  opacity: { type: Number, default: 1 },
})
const style = {
  fontSize: props.size + 'px',
  color: props.color,
  opacity: props.opacity,
}
</script>

<style scoped>
.tri-mark {
  display: inline-block;
  line-height: 1;
  user-select: none;
  pointer-events: none;
}
</style>
