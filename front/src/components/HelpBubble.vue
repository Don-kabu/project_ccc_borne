<template>
  <Transition name="slide-up">
    <div v-if="visible" class="help-bubble" role="status">
      <span style="font-size:20px">💡</span>
      <span>{{ message }}</span>
      <button class="hb-close btn" :aria-label="'Fermer l\'aide'" @click="$emit('close')">×</button>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  visible: Boolean,
  message: { type: String, default: '' },
})
defineEmits(['close'])
</script>

<style scoped>
.slide-up-enter-active { animation: fadeUp .35s cubic-bezier(.2,.7,.2,1) both; }
.slide-up-leave-active { animation: fadeUp .25s cubic-bezier(.2,.7,.2,1) reverse both; }
@keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
</style>
