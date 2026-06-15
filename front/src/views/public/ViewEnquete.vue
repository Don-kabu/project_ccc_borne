<template>
  <div class="screen">
    <AppTopBar :online="online" :user-name="session.nom" />

    <div class="enquete-header">
      <AppProgressBar :current="indexCourant" :total="totalQuestions" />
    </div>

    <div class="screen-body scroll-y">
      <div class="enquete-body">

        <!-- Chargement initial -->
        <AppLoader v-if="loading" :message="t('chargement_session')" />

        <!-- Erreur / pas de questions backend → fallback local -->
        <div v-else-if="erreur" class="q-erreur">
          <p class="erreur-msg">{{ erreur }}</p>
          <AppButton variant="secondary" @click="recharger">↻ Réessayer</AppButton>
          <AppButton variant="ghost" @click="utiliserFallback">Continuer hors-ligne</AppButton>
        </div>

        <!-- Questionnaire en cours -->
        <Transition v-else name="q-slide" mode="out-in">
          <div v-if="questionCourante" :key="questionCourante.id ?? indexCourant" class="q-panel">
            <div class="q-meta">
              <span class="q-cat">{{ questionCourante.categorie ?? '' }}</span>
              <span class="q-num">{{ t('question') }} {{ indexCourant + 1 }} / {{ totalQuestions }}</span>
            </div>

            <QuestionCard
              :question="questionCourante"
              v-model="reponseCourante"
              :tokens="tokens"
              :nlp-result="nlpResult"
              :placeholder="t('ecrire_reponse')"
            />

            <div class="q-toolbar">
              <VoiceInput @result="onVoice" />
              <div class="spacer" />
              <AppButton
                variant="primary"
                :disabled="!reponseCourante.trim()"
                :loading="submitting"
                @click="suivant"
              >
                {{ estDerniere ? t('terminer') : t('suivant') }} →
              </AppButton>
            </div>

            <CorrectionDisplay v-if="nlpResult?.level && nlpResult.level !== 'N0'" :result="nlpResult" />
          </div>
        </Transition>
      </div>
    </div>

    <HelpBubble :visible="helpVisible" :message="helpMsg" @close="helpVisible = false" />
    <ToastStack />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar         from '../../components/AppTopBar.vue'
import AppProgressBar    from '../../components/AppProgressBar.vue'
import AppButton         from '../../components/AppButton.vue'
import AppLoader         from '../../components/AppLoader.vue'
import QuestionCard      from '../../components/QuestionCard.vue'
import VoiceInput        from '../../components/VoiceInput.vue'
import HelpBubble        from '../../components/HelpBubble.vue'
import CorrectionDisplay from '../../components/CorrectionDisplay.vue'
import ToastStack        from '../../components/ToastStack.vue'
import { useI18n }       from '../../composables/useI18n.js'
import { useInactivity } from '../../composables/useInactivity.js'
import { useSessionStore } from '../../stores/session.js'
import { useAppStore }     from '../../stores/app.js'
import { tokenize, parse } from '../../data/nlp.js'
import { QUESTIONS }       from '../../data/static.js'

const router  = useRouter()
const session = useSessionStore()
const app     = useAppStore()
const { t }   = useI18n()

// ─── État local ─────────────────────────────────────────────────────────────
const loading      = ref(true)
const submitting   = ref(false)
const online       = ref(true)
const erreur       = ref('')
const helpVisible  = ref(false)
const helpMsg      = ref('')
const reponseCourante = ref('')
const tokens          = ref([])
const nlpResult       = ref(null)

// File de questions (backend ou fallback local)
const questionsLocales = ref([])   // utilisées en mode offline
const indexCourant     = ref(0)

// ─── Question affichée ───────────────────────────────────────────────────────
// Mode online  : session.questionCourante (objet Question backend)
// Mode offline : questionsLocales[indexCourant]
const modeOffline = ref(false)

const questionCourante = computed(() => {
  if (modeOffline.value) {
    return questionsLocales.value[indexCourant.value] ?? null
  }
  const q = session.questionCourante
  if (!q) return null
  // Résolution multilingue — §4 CDC
  const lang = app.langue
  const text = q[`texte_${lang}`] || q.texte_fr || ''
  // Propositions multilingues : { fr, en, ln, sw, kg, lua, … }
  const choices = (q.propositions ?? []).map(
    p => p[lang] ?? p.fr ?? Object.values(p).find(v => v) ?? ''
  )
  return {
    id:        q.id,
    type:      q.type === 'fermee' ? 'closed' : 'open',
    text,
    choices,
    categorie: q.categorie ?? '',
  }
})

const totalQuestions = computed(() =>
  modeOffline.value ? questionsLocales.value.length : 10
)

const estDerniere = computed(() => {
  if (modeOffline.value) return indexCourant.value >= questionsLocales.value.length - 1
  return false  // déterminé par le backend via enquete_terminee
})

// NLP local sur réponses libres
watch(reponseCourante, (v) => {
  if (!questionCourante.value || questionCourante.value.type !== 'open') return
  tokens.value    = tokenize(v)
  nlpResult.value = parse(v)
})

// ─── Initialisation ──────────────────────────────────────────────────────────
onMounted(async () => {
  if (!session.sessionId) { router.push('/profil'); return }

  await recharger()
})

async function recharger() {
  erreur.value  = ''
  loading.value = true

  try {
    const data = await session.charger()

    if (!data) {
      // Appel API a complètement échoué (réseau, CORS…)
      throw new Error('Impossible de joindre le serveur')
    }

    if (data.terminee) {
      // Le backend dit que la session est déjà finie
      router.push('/analyse')
      return
    }

    if (!data.prochaine_question) {
      // Backend répond mais sans question → fallback local
      utiliserFallback()
      return
    }

    // Succès : question backend chargée
    online.value = true
    indexCourant.value = data.prochaine_question.ordre
      ? Math.max(0, data.prochaine_question.ordre - 1)
      : 0

  } catch (e) {
    online.value = false
    erreur.value = `Serveur inaccessible — ${e.message}`
  } finally {
    loading.value = false
  }
}

function utiliserFallback() {
  // Questions statiques adaptées au profil
  modeOffline.value  = true
  questionsLocales.value = QUESTIONS
  indexCourant.value = 0
  erreur.value       = ''
  loading.value      = false
  online.value       = false
  app.pushToast({ message: 'Mode hors-ligne — données locales utilisées.', level: 'warning' })
}

// ─── Timers inactivité ───────────────────────────────────────────────────────
useInactivity({
  onAide:          () => { helpMsg.value = t('aide_inactivite'); helpVisible.value = true },
  onReformulation: () => { helpMsg.value = t('reformulation_hint'); helpVisible.value = true },
  onSauvegarde:    () => session.sauvegarderLocalement(),
  onFermeture:     () => router.push('/'),
})

// ─── Soumission d'une réponse ─────────────────────────────────────────────────
async function suivant() {
  const q = questionCourante.value
  if (!q || !reponseCourante.value.trim()) return

  submitting.value = true
  try {
    if (modeOffline.value) {
      // Mode hors-ligne : avancer localement
      if (estDerniere.value) {
        router.push('/analyse')
      } else {
        indexCourant.value++
        reponseCourante.value = ''
        tokens.value   = []
        nlpResult.value = null
      }
      return
    }

    // Mode online : soumettre au backend
    const data = await session.soumettreReponse(q.id, reponseCourante.value.trim())

    if (data.categorie_semantique === 'SEM_ALERT') {
      app.pushToast({ message: t('alert_support'), level: 'danger' })
    }

    if (data.enquete_terminee || session.enqueteTerminee) {
      router.push('/analyse')
      return
    }

    if (!data.prochaine_question) {
      // Backend a consommé toutes les questions
      router.push('/analyse')
      return
    }

    indexCourant.value++
    reponseCourante.value = ''
    tokens.value   = []
    nlpResult.value = null

  } catch {
    online.value = false
    app.pushToast({ message: t('erreur_connexion'), level: 'warning' })
    // Bascule en local si le backend tombe pendant la session
    if (!modeOffline.value) utiliserFallback()
  } finally {
    submitting.value = false
  }
}

function onVoice(text) { reponseCourante.value = text }
</script>

<style scoped>
.enquete-header { padding: 14px 24px 0; }
.enquete-body {
  flex: 1; display: flex; flex-direction: column;
  padding: 20px 24px; gap: 20px;
}
.q-meta { display: flex; justify-content: space-between; align-items: center; }
.q-cat { font-family: var(--font-mono); font-size: 12px; font-weight: 700; color: var(--cyan); text-transform: uppercase; letter-spacing: .06em; background: var(--cyan-pale); padding: 3px 10px; border-radius: 999px; }
.q-num { font-family: var(--font-mono); font-size: 12px; color: var(--ink-faint); }
.q-panel { display: flex; flex-direction: column; gap: 16px; }
.q-toolbar { display: flex; align-items: center; gap: 12px; padding-top: 4px; }
.q-erreur { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; flex: 1; text-align: center; padding: 32px; }
.erreur-msg { font-size: 16px; color: var(--ink-soft); max-width: 360px; line-height: 1.6; }
.q-slide-enter-active { animation: fadeUp .35s both; }
.q-slide-leave-active { animation: fadeUp .2s reverse both; }
@keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
</style>
