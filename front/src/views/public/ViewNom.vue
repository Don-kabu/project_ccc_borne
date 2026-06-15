<template>
  <div class="screen">
    <AppTopBar :online="true" />
    <div class="screen-body scroll-y">
      <div class="nom-content">
        <BgTriangles />

        <div class="nom-zone">
          <h2 class="nom-title">{{ t('ton_prenom') }}</h2>

          <!-- Affichage du prénom saisi -->
          <div class="nom-display" :class="{ empty: !nom }" @click="focusInput">
            <span>{{ nom || '___' }}</span>
            <span class="cursor-blink">|</span>
          </div>

          <!-- Input caché pour capture clavier physique -->
          <input
            ref="hiddenInput"
            v-model="nom"
            class="hidden-input"
            maxlength="20"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="characters"
            spellcheck="false"
            aria-label="Entrez votre prénom"
            @keydown.enter.prevent="suivant"
          />

          <!-- Clavier AZERTY tactile -->
          <div class="azerty-kb" aria-hidden="true">
            <div v-for="(row, ri) in ROWS" :key="ri" class="kb-row">
              <button
                v-for="k in row"
                :key="k"
                class="kb-key"
                tabindex="-1"
                @mousedown.prevent="press(k)"
                @touchstart.prevent="press(k)"
              >{{ k }}</button>
            </div>
            <div class="kb-row">
              <button
                class="kb-key space-key"
                tabindex="-1"
                @mousedown.prevent="press(' ')"
                @touchstart.prevent="press(' ')"
              >ESPACE</button>
              <button
                class="kb-key wide"
                tabindex="-1"
                @mousedown.prevent="press('⌫')"
                @touchstart.prevent="press('⌫')"
              >⌫</button>
            </div>
          </div>

          <AppButton
            variant="primary" lg block
            :disabled="!nom.trim()"
            @click="suivant"
          >
            {{ t('continuer') }} →
          </AppButton>

          <p class="kb-hint">💡 Vous pouvez aussi utiliser votre clavier</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar   from '../../components/AppTopBar.vue'
import BgTriangles from '../../components/BgTriangles.vue'
import AppButton   from '../../components/AppButton.vue'
import { useI18n } from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()

const nom         = ref('')
const hiddenInput = ref(null)

const ROWS = [
  ['A','Z','E','R','T','Y','U','I','O','P'],
  ['Q','S','D','F','G','H','J','K','L','M'],
  ['W','X','C','V','B','N'],
]

onMounted(() => {
  // Focus immédiat pour capter le clavier physique dès l'arrivée
  hiddenInput.value?.focus()
})

function focusInput() {
  hiddenInput.value?.focus()
}

// Clavier AZERTY tactile : @mousedown.prevent empêche l'input caché de perdre le focus
function press(k) {
  if (k === '⌫') { nom.value = nom.value.slice(0, -1) }
  else if (nom.value.length < 20) { nom.value += k }
  hiddenInput.value?.focus()
}

function suivant() {
  if (!nom.value.trim()) return
  session.nom = nom.value.trim()
  router.push('/profil')
}
</script>

<style scoped>
.nom-content {
  flex: 1; display: flex; align-items: center; justify-content: center;
  padding: 32px 24px; position: relative;
}
.nom-zone {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; gap: 22px;
  align-items: center; width: 100%; max-width: 520px;
}
.nom-title { font-size: var(--fs-h1); font-weight: 700; text-align: center; }

.nom-display {
  font-size: 36px; font-weight: 800; font-family: var(--font-mono);
  letter-spacing: .06em; min-height: 56px; color: var(--ink);
  padding: 10px 24px; border-bottom: 3px solid var(--orange);
  text-align: center; min-width: 180px;
  display: flex; align-items: center; justify-content: center; gap: 2px;
  cursor: text;
}
.nom-display.empty span:first-child { color: var(--ink-faint); }

.cursor-blink {
  font-weight: 100; opacity: 1; color: var(--orange);
  animation: blink .9s step-end infinite;
}
@keyframes blink { 50% { opacity: 0; } }

/* Input invisible — capture clavier physique */
.hidden-input {
  position: absolute; opacity: 0; width: 1px; height: 1px;
  top: 0; left: 0; pointer-events: none; border: none; padding: 0;
  font-size: 16px;  /* évite le zoom iOS */
}

.azerty-kb { display: flex; flex-direction: column; gap: 6px; align-self: stretch; }
.kb-row { display: flex; gap: 6px; justify-content: center; }

.kb-key {
  flex: 0 0 46px; height: 52px; border-radius: 10px;
  background: var(--gray); font-size: 16px; font-weight: 700;
  font-family: var(--font-mono); user-select: none;
  transition: background .08s, transform .08s;
  touch-action: manipulation;
}
.kb-key:active { transform: scale(.92); background: var(--gray-hover); }
.kb-key.wide { flex: 0 0 70px; }
.space-key { flex: 1 !important; font-size: 12px; letter-spacing: .08em; color: var(--ink-soft); }

.kb-hint { font-size: 13px; color: var(--ink-faint); font-family: var(--font-mono); text-align: center; }
</style>
