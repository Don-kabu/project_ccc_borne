<template>
  <div class="screen">
    <AppTopBar :online="true" :user-name="session.nom" />
    <div class="screen-body analyse-wrap">
      <AppLoader :message="t('analyse_en_cours')" />
      <div class="analyse-steps">
        <div
          v-for="(step, i) in STEPS"
          :key="step"
          :class="['analyse-step', { done: stepDone >= i }]"
        >
          <span class="step-ico">{{ stepDone >= i ? '✓' : '○' }}</span>
          {{ step }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar  from '../../components/AppTopBar.vue'
import AppLoader  from '../../components/AppLoader.vue'
import { useI18n } from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()

const STEPS = ['Normalisation…', 'Analyse lexicale…', 'Parsing LL(1)…', 'Sémantique…', 'Scoring…']
const stepDone = ref(-1)

onMounted(async () => {
  for (let i = 0; i < STEPS.length; i++) {
    await delay(420 + i * 100)
    stepDone.value = i
  }
  await session.chargerRecommandation()
  router.push('/resultats')
})

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }
</script>

<style scoped>
.analyse-wrap {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 32px;
}
.analyse-steps { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 280px; }
.analyse-step {
  display: flex; align-items: center; gap: 12px;
  font-family: var(--font-mono); font-size: 14px; color: var(--ink-faint);
  transition: color .3s;
}
.analyse-step.done { color: var(--ink); }
.step-ico { font-size: 16px; color: var(--orange); width: 18px; text-align: center; }
</style>
