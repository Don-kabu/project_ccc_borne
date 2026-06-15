<template>
  <button
    :class="['btn', `btn-${variant}`, { 'btn-block': block, 'btn-lg': lg }]"
    :disabled="disabled || loading"
    v-bind="$attrs"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="ring-sm" />
    <slot />
  </button>
</template>

<script setup>
defineProps({
  variant:  { type: String, default: 'primary' },
  block:    Boolean,
  lg:       Boolean,
  disabled: Boolean,
  loading:  Boolean,
})
defineEmits(['click'])
</script>

<style scoped>
.ring-sm {
  width: 18px; height: 18px;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,.3);
  border-top-color: #fff;
  animation: spin .8s linear infinite;
  flex-shrink: 0;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
