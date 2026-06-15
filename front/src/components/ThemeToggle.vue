<template>
  <button
    class="theme-toggle"
    :class="{ 'is-dark': isDark }"
    :aria-label="isDark ? 'Passer en mode clair' : 'Passer en mode sombre'"
    :title="isDark ? 'Mode clair' : 'Mode sombre'"
    @click="app.toggleTheme()"
  >
    <Transition name="icon-swap" mode="out-in">
      <!-- Soleil — mode clair actif -->
      <svg v-if="!isDark" key="sun" class="theme-icon" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1"     x2="12" y2="3" />
        <line x1="12" y1="21"    x2="12" y2="23" />
        <line x1="4.22" y1="4.22"   x2="5.64"  y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1"  y1="12"    x2="3"  y2="12" />
        <line x1="21" y1="12"    x2="23" y2="12" />
        <line x1="4.22"  y1="19.78" x2="5.64"  y2="18.36" />
        <line x1="18.36" y1="5.64"  x2="19.78" y2="4.22" />
      </svg>
      <!-- Lune — mode sombre actif -->
      <svg v-else key="moon" class="theme-icon" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </Transition>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '../stores/app.js'

const app    = useAppStore()
const isDark = computed(() => app.theme === 'dark')
</script>

<style scoped>
.theme-toggle {
  width: 38px; height: 38px;
  border-radius: 50%;
  display: grid; place-items: center;
  cursor: pointer;
  flex-shrink: 0;
  color: var(--ink-soft);
  background: transparent;
  transition: background-color .18s ease, color .18s ease, transform .2s ease;
}
.theme-toggle:hover {
  background: var(--gray);
  color: var(--ink);
}
.theme-toggle:active { transform: scale(.88); }

/* En contexte topbar sombre, adapter les couleurs */
.topbar.dark .theme-toggle { color: rgba(255,255,255,.55); }
.topbar.dark .theme-toggle:hover { background: rgba(255,255,255,.08); color: rgba(255,255,255,.9); }

/* Icône */
.theme-icon { width: 18px; height: 18px; display: block; }

/* Transition de l'icône */
.icon-swap-enter-active {
  animation: iconIn .25s cubic-bezier(.2,.8,.2,1) both;
}
.icon-swap-leave-active {
  animation: iconIn .18s cubic-bezier(.2,.8,.2,1) reverse both;
}
@keyframes iconIn {
  from { opacity: 0; transform: rotate(-30deg) scale(.7); }
  to   { opacity: 1; transform: rotate(0deg)   scale(1); }
}
</style>
