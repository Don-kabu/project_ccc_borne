<template>
  <header :class="['topbar', { dark: effectiveDark }]">
    <div class="brand">
      <TriangleMark :size="18" :color="effectiveDark ? '#FFA24D' : 'var(--orange)'" />
      <span class="brand-name"><b>Keba</b>Code</span>
    </div>

    <div class="status-pill">
      <span class="status-dot" :class="{ off: !online }" />
      {{ online ? 'CCC Kinshasa' : 'hors ligne' }}
    </div>

    <div class="spacer" />

    <slot />

    <ProfileBadge v-if="userName" :nom="userName" :on-close="onCloseSession" />
    <ThemeToggle />
    <LangSelector :is-dark="effectiveDark" />
  </header>
</template>

<script setup>
import { computed } from 'vue'
import TriangleMark  from './TriangleMark.vue'
import ProfileBadge  from './ProfileBadge.vue'
import LangSelector  from './LangSelector.vue'
import ThemeToggle   from './ThemeToggle.vue'
import { useAppStore } from '../stores/app.js'

const props = defineProps({
  isDark:         { type: Boolean, default: false },
  online:         { type: Boolean, default: true },
  userName:       { type: String,  default: '' },
  onCloseSession: { type: Function, default: null },
})

const app = useAppStore()

// Sombre si : la vue force le dark (Terminal, Stats…) OU si l'utilisateur a choisi le mode sombre
const effectiveDark = computed(() => props.isDark || app.theme === 'dark')
</script>
