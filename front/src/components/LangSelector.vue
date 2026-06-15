<template>
  <div class="lang-sel" role="group" :aria-label="isDark ? 'Langue' : 'Language'">
    <button
      v-for="l in LANGS"
      :key="l.code"
      :class="{ active: app.langue === l.code }"
      :aria-pressed="app.langue === l.code"
      @click="app.setLangue(l.code)"
    >
      {{ l.label }}
    </button>
  </div>
</template>

<script setup>
import { useAppStore } from '../stores/app.js'

defineProps({ isDark: Boolean })

const app = useAppStore()
const LANGS = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ln', label: 'LN' },
  { code: 'sw', label: 'SW' },
]
</script>
