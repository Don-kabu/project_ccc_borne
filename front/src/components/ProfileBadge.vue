<template>
  <div v-if="nom" class="profile-badge">
    <span class="pb-dot">{{ initiale }}</span>
    {{ nom }}
    <button v-if="onClose" class="pb-x" :aria-label="'Quitter session'" @click="onClose">×</button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  nom:     { type: String, default: '' },
  onClose: { type: Function, default: null },
})

const initiale = computed(() => props.nom?.[0]?.toUpperCase() ?? '?')
</script>
