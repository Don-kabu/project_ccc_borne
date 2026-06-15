<template>
  <div class="toast-wrap" aria-live="polite">
    <TransitionGroup name="toast-anim">
      <div
        v-for="toast in app.toasts"
        :key="toast.id"
        :class="['toast', toast.level ?? 'info']"
        role="alert"
      >
        <span class="t-ico">{{ ICONS[toast.level] ?? 'ℹ' }}</span>
        <span>{{ toast.message }}</span>
        <button
          style="margin-left:auto;opacity:.5;font-size:18px;padding:2px 6px"
          :aria-label="'Fermer'"
          @click="app.dismissToast(toast.id)"
        >×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useAppStore } from '../stores/app.js'
const app = useAppStore()

const ICONS = {
  info:    'ℹ',
  warning: '⚠',
  danger:  '🚨',
  save:    '💾',
}
</script>

<style scoped>
.toast-anim-enter-active { animation: toastIn .4s cubic-bezier(.2,.8,.2,1) both; }
.toast-anim-leave-active { animation: toastIn .3s cubic-bezier(.2,.8,.2,1) reverse both; }
@keyframes toastIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
</style>
