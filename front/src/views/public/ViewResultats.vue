<template>
  <div class="screen">
    <AppTopBar :online="true" :user-name="session.nom" />
    <div class="screen-body scroll-y">
      <div class="resultats-body">
        <BgTriangles />

        <AppLoader v-if="loading" :message="t('analyse_en_cours')" />

        <div v-else class="resultats-zone">
          <!-- Score & niveau (RecommandationComplete) -->
          <div class="score-card card">
            <div class="score-ring">
              <svg width="96" height="96" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="var(--orange-pale)" stroke-width="10" />
                <circle cx="48" cy="48" r="40" fill="none"
                  :stroke="niveauColor"
                  stroke-width="10"
                  :stroke-dasharray="251.2"
                  :stroke-dashoffset="251.2 * (1 - scoreNorm)"
                  stroke-linecap="round"
                  transform="rotate(-90 48 48)"
                  style="transition:stroke-dashoffset 1.2s cubic-bezier(.3,.8,.3,1)"
                />
                <text x="48" y="54" text-anchor="middle" class="ring-label">{{ scoreRisque }}</text>
              </svg>
            </div>
            <div>
              <p class="score-title">{{ t('ton_score') }}</p>
              <p class="score-sub">
                {{ t('niveau') }} : <strong :style="{ color: niveauColor }">{{ niveauLabel }}</strong>
              </p>
            </div>
          </div>

          <!-- Parcours recommandé -->
          <div v-if="reco" class="reco-card card">
            <div class="reco-header">
              <span class="reco-code">{{ reco.parcours_code }}</span>
              <h3 class="reco-title">{{ reco.parcours_nom }}</h3>
            </div>
            <p class="reco-texte">{{ reco.texte }}</p>
          </div>

          <!-- Actions -->
          <div class="result-actions">
            <AppButton variant="primary" lg @click="imprimer">🖨 {{ t('imprimer') }}</AppButton>
            <AppButton variant="secondary" @click="recommencer">{{ t('nouvelle_session') }}</AppButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar   from '../../components/AppTopBar.vue'
import AppButton   from '../../components/AppButton.vue'
import AppLoader   from '../../components/AppLoader.vue'
import BgTriangles from '../../components/BgTriangles.vue'
import { useI18n } from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()
const loading = ref(!session.recommandation)

// RecommandationComplete : { id, texte, niveau_risque, parcours_code, parcours_nom, score_risque, niveau }
const reco = computed(() => session.recommandation)

const scoreRisque = computed(() => reco.value?.score_risque ?? session.scoreSession ?? 0)
const scoreNorm   = computed(() => Math.min(1, scoreRisque.value / 100))

const NIVEAU_COLORS = { faible: '#2bbf6a', moyen: 'var(--orange)', eleve: 'var(--danger)' }
const NIVEAU_LABELS = { faible: 'Faible', moyen: 'Moyen', eleve: 'Élevé' }

const niveauKey   = computed(() => reco.value?.niveau ?? 'faible')
const niveauColor = computed(() => NIVEAU_COLORS[niveauKey.value] ?? 'var(--orange)')
const niveauLabel = computed(() => NIVEAU_LABELS[niveauKey.value] ?? niveauKey.value)

onMounted(async () => {
  if (!session.recommandation) {
    await session.chargerRecommandation()
    loading.value = false
  } else {
    loading.value = false
  }
})

function imprimer() {
  const zone = document.getElementById('print-region')
  if (!zone || !reco.value) return
  zone.innerHTML = `
    <h1>KebaCode CCC — Résultats</h1>
    <p>Participant : <strong>${session.nom}</strong></p>
    <p>Score de risque : <strong>${scoreRisque.value}/100</strong></p>
    <p>Niveau : <strong>${niveauLabel.value}</strong></p>
    <h2>Parcours : ${reco.value.parcours_nom}</h2>
    <p>${reco.value.texte}</p>
  `
  window.print()
}

function recommencer() {
  session.reset()
  router.push('/')
}
</script>

<style scoped>
.resultats-body {
  flex: 1; display: flex; align-items: flex-start; justify-content: center;
  padding: 28px 24px; position: relative; min-height: 0;
}
.resultats-zone {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; gap: 20px;
  width: 100%; max-width: 540px;
}
.score-card { padding: 24px; display: flex; align-items: center; gap: 24px; }
.score-ring { flex-shrink: 0; }
.ring-label { font-family: var(--font-mono); font-size: 20px; font-weight: 800; fill: var(--ink); }
.score-title { font-size: var(--fs-h2); font-weight: 700; }
.score-sub   { font-size: 16px; color: var(--ink-soft); margin-top: 4px; }
.reco-card { padding: 24px; display: flex; flex-direction: column; gap: 12px; }
.reco-header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.reco-code  { font-family: var(--font-mono); font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--orange-pale); color: var(--orange); text-transform: uppercase; }
.reco-title { font-size: 19px; font-weight: 700; }
.reco-texte { font-size: 15px; color: var(--ink-soft); line-height: 1.6; }
.result-actions { display: flex; gap: 12px; flex-wrap: wrap; }
</style>
