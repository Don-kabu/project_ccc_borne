<template>
  <div class="loader-overlay">
    <div class="loader-box">
      <div class="ring" />
      <p v-if="message" class="loader-msg">{{ message }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({ message: { type: String, default: '' } })
</script>

<style scoped>
.loader-overlay {
  position: absolute; inset: 0; z-index: 30;
  display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.82);
  backdrop-filter: blur(4px);
  animation: fadeIn .25s both;
}
.loader-box { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.loader-msg { font-size: 16px; font-family: var(--font-mono); color: var(--ink-soft); text-align: center; }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
</style>
