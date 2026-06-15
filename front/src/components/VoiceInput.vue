<template>
  <div class="voice-wrap">
    <button
      v-if="isAvailable"
      :class="['voice-btn', { listening: isListening }]"
      :aria-label="isListening ? 'Arrêter la dictée' : 'Démarrer la dictée vocale'"
      :title="isListening ? 'Arrêter' : 'Dicter'"
      @click="toggle"
    >
      <span class="voice-ico">{{ isListening ? '🛑' : '🎤' }}</span>
      <span v-if="isListening" class="voice-pulse" />
    </button>
    <span v-if="isListening && transcript" class="voice-preview">{{ transcript }}</span>
    <span v-if="!isAvailable" class="voice-unavail" title="Clavier disponible">⌨</span>
  </div>
</template>

<script setup>
import { useVoice } from '../composables/useVoice.js'

const emit = defineEmits(['result'])

const { isAvailable, isListening, transcript, start, stop } = useVoice()

function toggle() {
  if (isListening.value) {
    stop()
  } else {
    start((text) => emit('result', text))
  }
}
</script>

<style scoped>
.voice-wrap { display: flex; align-items: center; gap: 10px; }
.voice-btn {
  width: 48px; height: 48px; border-radius: 50%;
  background: var(--gray); position: relative;
  display: flex; align-items: center; justify-content: center;
  transition: background .15s, transform .1s;
}
.voice-btn:active { transform: scale(.94); }
.voice-btn.listening { background: var(--danger-bg); }
.voice-ico { font-size: 20px; }
.voice-pulse {
  position: absolute; inset: -4px; border-radius: 50%;
  border: 2px solid var(--danger);
  animation: pulse 1.2s ease-out infinite;
  pointer-events: none;
}
@keyframes pulse { 0% { opacity:1; transform:scale(1); } 100% { opacity:0; transform:scale(1.5); } }
.voice-preview { font-family: var(--font-mono); font-size: 13px; color: var(--ink-soft); max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.voice-unavail { font-size: 22px; color: var(--ink-faint); }
</style>
