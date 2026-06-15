<template>
  <div class="screen dark">
    <AppTopBar is-dark :online="online" :user-name="formateur.profil?.login ?? 'Formateur'">
      <AppButton variant="ghost" style="color:rgba(255,255,255,.6);font-size:13px;min-height:36px" @click="$router.push('/stats')">
        📊 Stats
      </AppButton>
    </AppTopBar>

    <div class="term-body">
      <!-- Zone terminal principale -->
      <div class="term-panel">
        <div ref="outputEl" class="term-output scroll-y">
          <template v-for="(ligne, i) in formateur.sorties" :key="i">
            <div :class="['term-line', `type-${ligne.type}`]">
              <span v-if="ligne.type === 'input'" class="prompt">▶</span>
              <TokenDisplay v-if="ligne.type === 'tokens'" :tokens="ligne.tokens" />
              <pre v-else-if="ligne.type === 'output' && ligne.text?.includes('\n')" class="term-pre">{{ ligne.text }}</pre>
              <span v-else>{{ ligne.text }}</span>
            </div>
          </template>
          <div class="term-cursor">_</div>
        </div>

        <!-- Formulaire d'ajout de question (inline) -->
        <Transition name="slide-up">
          <div v-if="showAddForm" class="add-form-wrap">
            <AddQuestionForm
              :loading="addLoading"
              :error="addError"
              @submit="soumetttreQuestion"
              @cancel="showAddForm = false"
            />
          </div>
        </Transition>

        <CommandInput
          ref="cmdRef"
          v-model="formateur.inputCourant"
          prompt="▶"
          :suggestions="formateur.predictCommandes()"
          :history-list="inputHistory"
          placeholder="Entrez une commande mini-français…"
          @submit="executer"
        />
      </div>

      <!-- Panneau aide -->
      <div class="side-panel">
        <div class="side-help">
          <p class="side-title">Commandes</p>
          <ul class="cmd-list">
            <li v-for="cmd in CMDS" :key="cmd.name">
              <code>{{ cmd.name }}</code><br>
              <span>{{ cmd.desc }}</span>
            </li>
          </ul>
        </div>

        <div class="side-actions">
          <AppButton variant="cyan" block @click="showAddForm = !showAddForm">
            {{ showAddForm ? '✕ Fermer formulaire' : '+ Ajouter une question' }}
          </AppButton>
          <AppButton variant="ghost" block style="color:var(--term-muted);font-size:13px" @click="deconnecter">
            Déconnexion
          </AppButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar     from '../../components/AppTopBar.vue'
import AppButton     from '../../components/AppButton.vue'
import CommandInput  from '../../components/CommandInput.vue'
import TokenDisplay  from '../../components/TokenDisplay.vue'
import AddQuestionForm from '../../components/AddQuestionForm.vue'
import { useFormateurStore } from '../../stores/formateur.js'
import { useInactivityFormateur } from '../../composables/useInactivity.js'
import * as api from '../../api/api.js'

const router    = useRouter()
const formateur = useFormateurStore()

const outputEl     = ref(null)
const cmdRef       = ref(null)
const inputHistory = ref([])
const online       = ref(true)
const showAddForm  = ref(false)
const addLoading   = ref(false)
const addError     = ref('')

const CMDS = [
  { name: 'help',                    desc: 'Liste des commandes' },
  { name: 'afficher les statistiques', desc: 'Tableau de bord' },
  { name: 'chercher adolescents',    desc: 'Filtrer participants' },
  { name: 'exporter les données',    desc: 'Export CSV' },
  { name: 'clear',                   desc: 'Vider le terminal' },
  { name: 'quit',                    desc: 'Déconnexion' },
]

// Auto-scroll quand de nouvelles sorties arrivent
watch(
  () => formateur.sorties.length,
  async () => {
    await nextTick()
    outputEl.value?.scrollTo({ top: outputEl.value.scrollHeight, behavior: 'smooth' })
  }
)

useInactivityFormateur({
  onSuggestion: () => formateur.pushSortie({ type: 'system', text: '💡 Conseil : tapez « afficher les statistiques » pour voir le tableau de bord.' }),
})

async function executer(cmd) {
  inputHistory.value.push(cmd)
  if (cmd.toLowerCase() === 'quit') {
    deconnecter(); return
  }
  if (cmd.toLowerCase() === 'add question' || cmd.includes('ajouter')) {
    showAddForm.value = true
    formateur.pushSortie({ type: 'system', text: '→ Formulaire d\'ajout ouvert.' })
    return
  }
  await formateur.executerCommande(cmd)
  online.value = true
}

async function soumetttreQuestion(payload) {
  addLoading.value = true
  addError.value   = ''
  try {
    const q = await api.ajouterQuestion(payload)
    formateur.pushSortie({ type: 'output', text: `✓ Question ajoutée — ID ${q.id} : « ${q.texte_fr} »` })
    showAddForm.value = false
  } catch (e) {
    addError.value = e?.message ?? 'Erreur lors de l\'ajout.'
  } finally {
    addLoading.value = false
  }
}

function deconnecter() {
  formateur.seDeconnecter()
  router.push('/login')
}
</script>

<style scoped>
.term-body {
  flex: 1; min-height: 0; display: flex; overflow: hidden;
}
.term-panel {
  flex: 1; min-width: 0; display: flex; flex-direction: column;
  background: var(--term-bg); padding: 16px;
  border-right: 1px solid rgba(255,255,255,.05);
  gap: 8px;
}
.term-output { flex: 1; min-height: 0; }
.term-line {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 2px 0; font-family: var(--font-mono); font-size: 14px; line-height: 1.6;
}
.type-input   { color: #e0e0e0; }
.type-output  { color: var(--term-cyan); }
.type-error   { color: var(--term-red); }
.type-system  { color: var(--term-muted); font-style: italic; }
.type-tokens  { padding: 4px 0; }
.prompt { color: var(--term-orange); flex-shrink: 0; }
.term-pre { white-space: pre; color: var(--term-cyan); font-family: var(--font-mono); font-size: 13px; margin: 0; }
.term-cursor { font-family: var(--font-mono); font-size: 16px; color: var(--term-orange); animation: blink 1.1s step-end infinite; }
@keyframes blink { 50% { opacity: 0; } }
.add-form-wrap { border-top: 1px solid rgba(255,255,255,.06); padding-top: 10px; }
.side-panel {
  width: 260px; flex-shrink: 0; display: flex; flex-direction: column;
  gap: 14px; padding: 16px; background: #141311; overflow-y: auto;
}
.side-title { font-size: 11px; font-weight: 700; color: var(--term-muted); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 8px; font-family: var(--font-mono); }
.side-help  { display: flex; flex-direction: column; }
.cmd-list   { display: flex; flex-direction: column; gap: 10px; padding: 0; list-style: none; }
.cmd-list li { font-family: var(--font-mono); font-size: 12px; line-height: 1.5; }
.cmd-list code { color: var(--term-cyan); font-weight: 700; }
.cmd-list span { color: var(--term-muted); }
.side-actions { display: flex; flex-direction: column; gap: 8px; margin-top: auto; }
.slide-up-enter-active { animation: fadeUp .3s both; }
.slide-up-leave-active { animation: fadeUp .2s reverse both; }
@keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
@media (max-width: 700px) { .side-panel { display: none; } }
</style>
