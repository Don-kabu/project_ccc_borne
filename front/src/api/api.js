import { fetchFormateur } from './auth.js'

const API_BASE = 'http://localhost:8000/api'

function headersPublic() {
  return { 'Content-Type': 'application/json' }
}

async function fetchPublic(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...headersPublic(), ...(opts.headers ?? {}) } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// ─── Sessions publiques ────────────────────────────────────────────────────

/**
 * Crée ou reprend une session (§ /api/session/create)
 * Retourne SessionCreee (201) ou SessionReprise (200)
 */
export async function demarrerSession({ nom, age, niveau_scolaire = 'autre', langue = 'fr', campagne_id = null }) {
  return fetchPublic(`${API_BASE}/session/create`, {
    method: 'POST',
    body: JSON.stringify({ nom, age, niveau_scolaire, langue, campagne_id }),
  })
}

/**
 * Charge l'état courant et la prochaine question (§ /api/session/{id})
 * Retourne SessionAvecQuestion
 */
export async function chargerSession(sessionId) {
  return fetchPublic(`${API_BASE}/session/${sessionId}`)
}

/**
 * Enregistre une réponse et exécute le pipeline NLP (§ /api/session/{id}/answer)
 * question_id : integer (ID Django du modèle Question)
 * Retourne ResultatReponse
 */
export async function envoyerReponse(sessionId, questionId, contenu) {
  return fetchPublic(`${API_BASE}/session/${sessionId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ question_id: questionId, contenu }),
  })
}

/**
 * Calcule et retourne la recommandation (§ /api/recommendation/{session_id})
 * Retourne RecommandationComplete : { id, texte, niveau_risque, parcours_code, parcours_nom, score_risque, niveau }
 */
export async function chargerRecommandation(sessionId) {
  return fetchPublic(`${API_BASE}/recommendation/${sessionId}`)
}

// ─── Mode Formateur ────────────────────────────────────────────────────────

/**
 * Analyse une commande mini-français (§ /api/command/parse)
 * Retourne ResultatCommande : { succes, tokens:[{type,valeur}], arbre, corrections, erreur }
 */
export async function soumettreCommande(texte) {
  return fetchFormateur(`${API_BASE}/command/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texte }),
  })
}

/**
 * Autocomplete commandes (§ /api/command/predict)
 * Retourne Suggestions : { suggestions: string[] }
 */
export async function predictCommandes(q) {
  return fetchFormateur(`${API_BASE}/command/predict?q=${encodeURIComponent(q)}`)
}

/**
 * Tableau de bord global (§ /api/stats/dashboard)
 * Retourne Dashboard : { utilisateurs, sessions_terminees, score_moyen, risque_eleve }
 */
export async function chargerDashboard() {
  return fetchFormateur(`${API_BASE}/stats/dashboard`)
}

/**
 * Statistiques d'une campagne (§ /api/stats/campaign/{id})
 * Retourne StatsCampagne : { campagne, total_sessions, sessions_terminees, score_moyen, risque_eleve, taux_completion }
 */
export async function chargerStatsCampagne(id) {
  return fetchFormateur(`${API_BASE}/stats/campaign/${id}`)
}

/**
 * Crée une question (§ /api/question)
 * payload : QuestionRequest
 */
export async function ajouterQuestion(payload) {
  return fetchFormateur(`${API_BASE}/question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/**
 * Modifie une question (§ /api/question/{id})
 */
export async function modifierQuestion(id, payload) {
  return fetchFormateur(`${API_BASE}/question/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/**
 * Désactive une question (§ /api/question/{id} DELETE)
 * Retourne DesactivationOK : { detail }
 */
export async function desactiverQuestion(id) {
  return fetchFormateur(`${API_BASE}/question/${id}`, { method: 'DELETE' })
}

/**
 * Exporte les données d'une campagne (§ /api/export/campaign/{id})
 * Retourne ExportCampagne : { campagne, participants:[{nom,age,score,parcours,recommandation}] }
 */
export async function exporterCampagne(id) {
  return fetchFormateur(`${API_BASE}/export/campaign/${id}`)
}
