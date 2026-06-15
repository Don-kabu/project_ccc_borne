import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '../api/api.js'

const SESSION_KEY = 'ccc_session_v1'

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw)
    if (s?.nom && s?.session_id) return s
  } catch {}
  return null
}

export const useSessionStore = defineStore('session', () => {
  // IDs et état
  const sessionId        = ref(sessionStorage.getItem('keba_session_id') ?? null)
  const nom              = ref('')
  const langue           = ref('fr')

  // Question courante (objet Question du backend)
  // Format : { id, texte_fr, texte_en, texte_ln, texte_sw, categorie, type, poids, active, ordre }
  const questionCourante = ref(null)

  // Résultats
  const scoreSession      = ref(0)
  const enqueteTerminee   = ref(false)
  const recommandation    = ref(null)

  // Session de reprise (localStorage — acceptable §25.2)
  const savedSession    = ref(loadSavedSession())
  const peutReprendre   = computed(() => !!savedSession.value)

  // ─── Persistance locale ─────────────────────────────────────────────────

  function sauvegarderLocalement() {
    if (!nom.value || !sessionId.value) return
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        nom:        nom.value,
        session_id: sessionId.value,
        ts:         Date.now(),
      }))
    } catch {}
  }

  function effacerSauvegarde() {
    try { localStorage.removeItem(SESSION_KEY) } catch {}
    savedSession.value = null
  }

  function reprendreSession() {
    const s = savedSession.value
    if (!s) return
    nom.value       = s.nom
    sessionId.value = s.session_id
    sessionStorage.setItem('keba_session_id', s.session_id)
    savedSession.value = null
  }

  // ─── API calls ──────────────────────────────────────────────────────────

  /**
   * Crée ou reprend une session
   * Retourne SessionCreee | SessionReprise
   */
  async function creerSession(nomUtilisateur, opts = {}) {
    try {
      const data = await api.demarrerSession({
        nom:            nomUtilisateur,
        age:            opts.age ?? null,
        niveau_scolaire: opts.niveau_scolaire ?? 'autre',
        langue:         langue.value,
        campagne_id:    opts.campagne_id ?? null,
      })
      sessionId.value = data.session_id
      sessionStorage.setItem('keba_session_id', data.session_id)
      nom.value = nomUtilisateur
      // Le backend retourne déjà la première question dans la réponse de création
      if (data.prochaine_question) {
        questionCourante.value = data.prochaine_question
      }
      if (data.score !== undefined)    scoreSession.value   = data.score
      if (data.terminee !== undefined) enqueteTerminee.value = data.terminee
      return data
    } catch {
      // Mode hors-ligne : UUID local
      const id = crypto.randomUUID()
      sessionId.value = id
      sessionStorage.setItem('keba_session_id', id)
      nom.value = nomUtilisateur
      return { session_id: id, reprise: false, offline: true }
    }
  }

  /**
   * Charge la prochaine question depuis le backend
   * Retourne SessionAvecQuestion : { id, etat_courant, score, langue, terminee, prochaine_question }
   */
  async function charger() {
    if (!sessionId.value) return null
    try {
      const data = await api.chargerSession(sessionId.value)
      questionCourante.value = data.prochaine_question ?? null
      scoreSession.value     = data.score ?? 0
      enqueteTerminee.value  = data.terminee ?? false
      return data
    } catch {
      // GET /api/session/{id} a échoué — si creerSession a déjà chargé la
      // première question, on la réutilise plutôt que de tomber en erreur
      if (questionCourante.value) {
        return {
          terminee:           enqueteTerminee.value,
          prochaine_question: questionCourante.value,
          score:              scoreSession.value,
        }
      }
      return null
    }
  }

  /**
   * Soumet une réponse au pipeline NLP
   * questionId : integer (backend Question.id)
   * contenu    : string
   * Retourne ResultatReponse : { reponse_id, categorie_semantique, confiance, llm_requis, score_session, prochaine_question, enquete_terminee }
   */
  async function soumettreReponse(questionId, contenu) {
    if (!sessionId.value) throw new Error('Pas de session active')
    try {
      const data = await api.envoyerReponse(sessionId.value, questionId, contenu)
      scoreSession.value     = data.score_session ?? scoreSession.value
      questionCourante.value = data.prochaine_question ?? null
      enqueteTerminee.value  = data.enquete_terminee ?? false
      // SEM_ALERT §25.2 — signalé par niveau N5
      if (data.categorie_semantique === 'SEM_ALERT') {
        enqueteTerminee.value = true
      }
      return data
    } catch (err) {
      // Fallback hors-ligne : avancer manuellement
      return { enquete_terminee: false, prochaine_question: null, offline: true }
    }
  }

  /**
   * Charge la recommandation finale
   * Retourne RecommandationComplete : { id, texte, niveau_risque, parcours_code, parcours_nom, score_risque, niveau }
   */
  async function chargerRecommandation() {
    try {
      const data = await api.chargerRecommandation(sessionId.value)
      recommandation.value  = data
      scoreSession.value    = data.score_risque ?? scoreSession.value
      return data
    } catch {
      return null
    }
  }

  function reset() {
    sessionId.value        = null
    nom.value              = ''
    langue.value           = 'fr'
    questionCourante.value = null
    scoreSession.value     = 0
    enqueteTerminee.value  = false
    recommandation.value   = null
    sessionStorage.removeItem('keba_session_id')
    effacerSauvegarde()
  }

  return {
    sessionId, nom, langue,
    questionCourante, scoreSession, enqueteTerminee, recommandation,
    savedSession, peutReprendre,
    creerSession, charger, soumettreReponse, chargerRecommandation,
    sauvegarderLocalement, effacerSauvegarde, reprendreSession, reset,
  }
})
