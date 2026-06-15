<template>
  <div class="question-card">
    <p class="q-text">{{ question.text }}</p>

    <!-- Choix fermés -->
    <div v-if="question.type === 'closed'" class="q-choices">
      <button
        v-for="(choice, i) in question.choices"
        :key="i"
        :class="['q-choice', { selected: modelValue === choice && !modeLibre }]"
        @click="choisir(choice)"
      >
        <span class="q-letter">{{ LETTERS[i] }}</span>
        {{ choice }}
      </button>

      <!-- Bouton « Autre — j'écris ma réponse » -->
      <button
        :class="['q-choice', 'q-autre', { selected: modeLibre }]"
        @click="toggleLibre"
      >
        <span class="q-letter q-letter-pen">✎</span>
        {{ t('other') }}
      </button>

      <!-- Zone de saisie libre — apparaît sous le bouton Autre -->
      <Transition name="expand">
        <div v-if="modeLibre" class="q-libre-wrap">
          <textarea
            ref="libreRef"
            class="q-textarea"
            :placeholder="placeholder"
            :value="libreValue"
            rows="3"
            @input="onLibreInput"
          />
          <TokenDisplay v-if="tokens.length" :tokens="tokens" />
          <CorrectionDisplay :result="nlpResult" />
        </div>
      </Transition>
    </div>

    <!-- Saisie libre directe (type open) -->
    <div v-else class="q-open">
      <textarea
        class="q-textarea"
        :placeholder="placeholder"
        :value="modelValue"
        rows="3"
        @input="$emit('update:modelValue', $event.target.value)"
      />
      <TokenDisplay v-if="tokens.length" :tokens="tokens" />
      <CorrectionDisplay :result="nlpResult" />
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import TokenDisplay      from './TokenDisplay.vue'
import CorrectionDisplay from './CorrectionDisplay.vue'
import { useI18n }       from '../composables/useI18n.js'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

const props = defineProps({
  question:    { type: Object,  required: true },
  modelValue:  { type: String,  default: '' },
  tokens:      { type: Array,   default: () => [] },
  nlpResult:   { type: Object,  default: null },
  placeholder: { type: String,  default: 'Tapez votre réponse…' },
})
const emit = defineEmits(['update:modelValue'])

const { t } = useI18n()

const modeLibre  = ref(false)
const libreValue = ref('')
const libreRef   = ref(null)

function choisir(choice) {
  modeLibre.value = false
  libreValue.value = ''
  emit('update:modelValue', choice)
}

function toggleLibre() {
  modeLibre.value = !modeLibre.value
  if (modeLibre.value) {
    // Bascule en saisie libre : efface le choix précédent, focus le textarea
    emit('update:modelValue', libreValue.value)
    nextTick(() => libreRef.value?.focus())
  } else {
    // Referme : efface la valeur libre
    libreValue.value = ''
    emit('update:modelValue', '')
  }
}

function onLibreInput(e) {
  libreValue.value = e.target.value
  emit('update:modelValue', e.target.value)
}
</script>

<style scoped>
.question-card { display: flex; flex-direction: column; gap: 16px; }
.q-text { font-size: var(--fs-h2); font-weight: 600; line-height: 1.45; color: var(--ink); }

/* ── Choix ── */
.q-choices { display: flex; flex-direction: column; gap: 10px; }

.q-choice {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 18px; border-radius: var(--r-md);
  font-size: 16px; font-weight: 500; text-align: left; width: 100%;
  background: var(--gray);
  transition: background .15s, color .15s;
}
.q-choice:hover    { background: var(--gray-hover); }
.q-choice.selected { background: var(--orange-pale); color: var(--orange); }

.q-letter {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--chip-bg); display: grid; place-items: center;
  font-family: var(--font-mono); font-size: 13px; font-weight: 700;
  flex-shrink: 0; transition: background .15s, color .15s;
}
.q-choice.selected .q-letter { background: var(--orange); color: #fff; }

/* Bouton Autre — bordure pointillée pour signaler qu'il est différent */
.q-autre {
  border: 2px dashed var(--border-strong);
  background: transparent;
  color: var(--ink-soft);
  font-style: italic;
}
.q-autre:hover     { background: var(--gray); color: var(--ink); }
.q-autre.selected  { border-style: solid; border-color: var(--cyan); background: var(--cyan-pale); color: var(--cyan); font-style: normal; }
.q-autre.selected .q-letter-pen { background: var(--cyan); color: #fff; }

/* ── Zone de saisie libre ── */
.q-libre-wrap { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }

/* ── Textarea (partagé) ── */
.q-open { display: flex; flex-direction: column; gap: 8px; }
.q-textarea {
  width: 100%; padding: 14px 16px;
  border: 2px solid var(--border-input); border-radius: var(--r-md);
  background: var(--bg-input); color: var(--ink);
  font-size: 16px; line-height: 1.5; resize: vertical;
  transition: border-color .15s, background-color .3s ease, color .25s ease;
}
.q-textarea:focus { outline: none; border-color: var(--orange); }

/* ── Transition d'expansion ── */
.expand-enter-active {
  animation: expandDown .28s cubic-bezier(.2,.8,.2,1) both;
}
.expand-leave-active {
  animation: expandDown .18s cubic-bezier(.2,.8,.2,1) reverse both;
}
@keyframes expandDown {
  from { opacity: 0; transform: translateY(-8px); max-height: 0; }
  to   { opacity: 1; transform: translateY(0);    max-height: 260px; }
}
</style>
