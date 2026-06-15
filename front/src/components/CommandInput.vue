<template>
  <div class="cmd-wrap">
    <span class="prompt">{{ prompt }}</span>
    <input
      ref="inputEl"
      v-model="localVal"
      class="cmd-input"
      :placeholder="placeholder"
      autocomplete="off"
      autocorrect="off"
      spellcheck="false"
      @keydown.enter.prevent="submit"
      @keydown.tab.prevent="autocomplete"
      @keydown.up.prevent="history(-1)"
      @keydown.down.prevent="history(1)"
    />
    <button class="cmd-send" :disabled="!localVal.trim()" @click="submit">↵</button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue:  { type: String, default: '' },
  prompt:      { type: String, default: '▶' },
  placeholder: { type: String, default: 'Entrer une commande…' },
  suggestions: { type: Array,  default: () => [] },
  historyList: { type: Array,  default: () => [] },
})
const emit = defineEmits(['update:modelValue', 'submit', 'autocomplete'])

const localVal  = ref(props.modelValue)
const inputEl   = ref(null)
let histIdx     = -1

watch(() => props.modelValue, v => { localVal.value = v })
watch(localVal, v => emit('update:modelValue', v))

function submit() {
  if (!localVal.value.trim()) return
  emit('submit', localVal.value.trim())
  histIdx = -1
}

function autocomplete() {
  if (!props.suggestions.length) return
  const match = props.suggestions.find(s => s.startsWith(localVal.value))
  if (match) localVal.value = match
  emit('autocomplete', localVal.value)
}

function history(dir) {
  const h = props.historyList
  if (!h.length) return
  histIdx = Math.max(-1, Math.min(h.length - 1, histIdx + dir))
  localVal.value = histIdx >= 0 ? h[h.length - 1 - histIdx] : ''
}

defineExpose({ focus: () => inputEl.value?.focus() })
</script>

<style scoped>
.cmd-wrap {
  display: flex; align-items: center;
  background: var(--term-line); border-radius: var(--r-sm);
  padding: 8px 12px; gap: 10px;
}
.prompt { font-family: var(--font-mono); font-size: 14px; color: var(--term-orange); flex-shrink: 0; }
.cmd-input {
  flex: 1; background: none; border: none; color: #e0e0e0;
  font-family: var(--font-mono); font-size: 15px; caret-color: var(--term-orange);
}
.cmd-input:focus { outline: none; }
.cmd-input::placeholder { color: var(--term-muted); }
.cmd-send {
  font-family: var(--font-mono); font-size: 16px; color: var(--term-orange);
  opacity: .7; padding: 2px 6px; border-radius: 4px;
}
.cmd-send:not(:disabled):hover { opacity: 1; background: rgba(255,162,77,.12); }
.cmd-send:disabled { opacity: .25; cursor: not-allowed; }
</style>
