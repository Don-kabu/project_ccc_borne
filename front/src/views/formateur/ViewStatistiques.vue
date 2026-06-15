<template>
  <div class="screen dark">
    <AppTopBar is-dark :online="online" :user-name="formateur.profil?.login ?? 'Formateur'">
      <AppButton variant="ghost" style="color:rgba(255,255,255,.6);font-size:14px" @click="$router.back()">
        ← Terminal
      </AppButton>
    </AppTopBar>

    <div class="stats-body scroll-y">
      <AppLoader v-if="loading" :message="'Chargement des statistiques…'" />

      <template v-else>
        <div class="stats-header">
          <h2 class="stats-title">Tableau de bord — KebaCode CCC</h2>
          <span class="stats-period">Toutes campagnes</span>
        </div>

        <!-- Dashboard global : { utilisateurs, sessions_terminees, score_moyen, risque_eleve } -->
        <div class="metrics-row">
          <MetricCard label="Utilisateurs"     :value="dash.utilisateurs"       color="var(--term-cyan)" />
          <MetricCard label="Sessions fin."    :value="dash.sessions_terminees" />
          <MetricCard label="Score moyen"      :value="(dash.score_moyen ?? 0).toFixed(1) + '%'" color="var(--orange)" />
          <MetricCard label="Risque élevé"     :value="dash.risque_eleve"       color="var(--term-red)" sub="score > 70" />
        </div>

        <!-- Campagne sélectionnée -->
        <div v-if="campagneStats" class="campaign-section">
          <div class="section-title">Campagne : {{ campagneStats.campagne }}</div>
          <div class="metrics-row">
            <MetricCard label="Total sessions" :value="campagneStats.total_sessions" />
            <MetricCard label="Terminées"      :value="campagneStats.sessions_terminees" color="#2bbf6a" />
            <MetricCard label="Taux complet."  :value="campagneStats.taux_completion.toFixed(1) + '%'" color="var(--term-cyan)" />
            <MetricCard label="Risque élevé"   :value="campagneStats.risque_eleve" color="var(--term-red)" />
          </div>
        </div>

        <!-- Pas de graphes complexes sans données réelles → message orienteur -->
        <div v-if="!campagneStats" class="no-campaign card" style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);padding:20px;text-align:center">
          <p style="color:var(--term-muted);font-family:var(--font-mono);font-size:13px">
            Pour les stats par campagne, entrez l'UUID dans le terminal : <code>afficher les statistiques</code>
          </p>
        </div>

        <!-- Export -->
        <div class="stats-actions">
          <AppButton variant="cyan" :loading="exporting" @click="exporter">
            📥 Exporter campagne
          </AppButton>
          <AppButton variant="ghost" style="color:var(--term-muted)" @click="recharger">
            ↻ Actualiser
          </AppButton>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppTopBar  from '../../components/AppTopBar.vue'
import AppButton  from '../../components/AppButton.vue'
import AppLoader  from '../../components/AppLoader.vue'
import MetricCard from '../../components/charts/MetricCard.vue'
import { useFormateurStore } from '../../stores/formateur.js'
import * as api from '../../api/api.js'

const formateur = useFormateurStore()

const loading       = ref(true)
const online        = ref(true)
const exporting     = ref(false)
const dash          = ref({ utilisateurs: 0, sessions_terminees: 0, score_moyen: 0, risque_eleve: 0 })
const campagneStats = ref(null)

onMounted(recharger)

async function recharger() {
  loading.value = true
  try {
    dash.value  = await api.chargerDashboard()
    online.value = true
  } catch {
    online.value = false
    dash.value = { utilisateurs: '–', sessions_terminees: '–', score_moyen: '–', risque_eleve: '–' }
  } finally {
    loading.value = false
  }
}

async function exporter() {
  exporting.value = true
  await formateur.exporterCampagne()
  exporting.value = false
}
</script>

<style scoped>
.stats-body { flex: 1; padding: 24px; display: flex; flex-direction: column; gap: 20px; background: #0d0d0d; }
.stats-header { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.stats-title  { font-size: var(--fs-h2); font-weight: 700; color: #fff; }
.stats-period { font-family: var(--font-mono); font-size: 13px; color: var(--term-muted); margin-left: auto; }
.metrics-row  { display: flex; gap: 12px; flex-wrap: wrap; }
.metrics-row > * { background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.07); flex: 1; min-width: 120px; }
.section-title { font-family: var(--font-mono); font-size: 13px; font-weight: 700; color: var(--term-cyan); text-transform: uppercase; letter-spacing: .06em; margin-bottom: 4px; }
.campaign-section { display: flex; flex-direction: column; gap: 10px; }
.stats-actions { display: flex; gap: 12px; }
</style>
