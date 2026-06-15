import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as auth from '../api/auth.js'
import * as api  from '../api/api.js'
import { SUGGESTED_COMMANDS } from '../data/static.js'
import { tokenize, parse } from '../data/nlp.js'

export const useFormateurStore = defineStore('formateur', () => {
  // §25.2 CDC — JWT dans sessionStorage EXCLUSIVEMENT
  const jwt          = ref(auth.getToken())
  const estConnecte  = computed(() => !!jwt.value)
  const profil       = ref(null)   // { login, droits }

  const sorties = ref([
    { type: 'system', text: 'KebaCode Terminal v1.0 — Grammaire B (mini-français LL1)' },
    { type: 'system', text: 'Tapez « help » pour voir les commandes disponibles.' },
  ])
  const inputCourant = ref('')

  // Tokens live du champ de saisie (NLP local)
  const liveTokens = computed(() =>
    inputCourant.value.trim() ? tokenize(inputCourant.value) : []
  )

  // ─── Authentification ──────────────────────────────────────────────────────

  async function seConnecter(login, mot_de_passe) {
    // Retourne JWTResponse : { access, refresh, login, droits }
    const data = await auth.loginFormateur(login, mot_de_passe)
    jwt.value   = data.access
    profil.value = { login: data.login, droits: data.droits }
    return data
  }

  function seDeconnecter() {
    jwt.value    = null
    profil.value = null
    auth.clearAuth()
  }

  // ─── Terminal ──────────────────────────────────────────────────────────────

  function pushSortie(entry) {
    sorties.value = [...sorties.value, entry]
  }

  async function executerCommande(ligneRaw) {
    const ligne = (ligneRaw ?? inputCourant.value).trim()
    if (!ligne) return
    pushSortie({ type: 'input', text: ligne })

    // Commande spéciale locale
    if (ligne === 'clear') { sorties.value = []; inputCourant.value = ''; return }
    if (ligne === 'quit')  { inputCourant.value = ''; return }

    // Envoyer au backend — Grammaire B, pipeline NLP complet
    try {
      const data = await api.soumettreCommande(ligne)
      // ResultatCommande : { succes, tokens:[{type,valeur}], arbre, corrections:[{niveau,correction,message}], erreur }
      if (data.tokens?.length) {
        pushSortie({ type: 'tokens', tokens: data.tokens })
      }
      if (data.corrections?.length) {
        data.corrections.forEach(c =>
          pushSortie({ type: c.niveau <= 2 ? 'system' : 'error', text: `[N${c.niveau}] ${c.message} → ${c.correction}` })
        )
      }
      if (data.succes && data.arbre) {
        _afficherResultatArbre(data.arbre)
      } else if (!data.succes) {
        pushSortie({ type: 'error', text: data.erreur ?? 'Commande non reconnue.' })
      }
    } catch {
      // Fallback NLP local (offline)
      const res = parse(ligne)
      if (res.tokens?.length) pushSortie({ type: 'tokens', tokens: res.tokens.map(t => ({ type: t.type, valeur: t.word })) })
      if (res.ok) {
        pushSortie({ type: 'output', text: `[local] action: ${res.action} — target: ${res.target ?? '–'}` })
      } else {
        pushSortie({ type: 'error', text: res.message ?? 'Commande non reconnue (mode hors-ligne).' })
        if (res.suggestion) pushSortie({ type: 'system', text: '💡 ' + res.suggestion })
      }
    }
    inputCourant.value = ''
  }

  function _afficherResultatArbre(arbre) {
    // Interprète l'arbre syntaxique et affiche les données pertinentes
    const action = arbre.action ?? arbre.verbe ?? ''
    const cible  = arbre.cible  ?? arbre.objet ?? ''

    if (action === 'afficher' || action === 'show') {
      if (cible.includes('stat')) {
        chargerDashboard()
      } else {
        pushSortie({ type: 'output', text: `Affichage : ${cible}` })
      }
    } else if (action === 'chercher' || action === 'search') {
      pushSortie({ type: 'output', text: `Recherche : ${cible} — consultez /api/stats/dashboard` })
    } else if (action === 'lister' || action === 'list') {
      pushSortie({ type: 'output', text: `Listage : ${cible}` })
    } else if (action === 'exporter' || action === 'export') {
      pushSortie({ type: 'output', text: '→ export en cours…' })
      exporterCampagne()
    } else {
      pushSortie({ type: 'output', text: JSON.stringify(arbre, null, 2) })
    }
  }

  async function chargerDashboard() {
    try {
      const d = await api.chargerDashboard()
      // Dashboard : { utilisateurs, sessions_terminees, score_moyen, risque_eleve }
      pushSortie({ type: 'output', text: [
        `── Tableau de bord global ──`,
        `  Utilisateurs     : ${d.utilisateurs}`,
        `  Sessions termin. : ${d.sessions_terminees}`,
        `  Score moyen      : ${d.score_moyen}`,
        `  Risque élevé     : ${d.risque_eleve}`,
      ].join('\n') })
    } catch (e) {
      pushSortie({ type: 'error', text: 'Impossible de charger le tableau de bord.' })
    }
  }

  async function exporterCampagne(id) {
    try {
      const data = await api.exporterCampagne(id ?? '')
      // ExportCampagne : { campagne, participants:[{nom,age,score,parcours,recommandation}] }
      const rows = [
        'Nom,Age,Score,Parcours,Recommandation',
        ...(data.participants ?? []).map(p =>
          `"${p.nom}",${p.age ?? ''},${p.score},"${p.parcours}","${p.recommandation}"`
        ),
      ]
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `export_${data.campagne ?? 'campagne'}.csv`
      a.click()
      pushSortie({ type: 'output', text: `✓ Export CSV — ${data.participants?.length ?? 0} participants.` })
    } catch {
      pushSortie({ type: 'error', text: 'Export impossible (vérifiez l\'ID campagne).' })
    }
  }

  function predictCommandes() {
    const q = inputCourant.value.toLowerCase().trim()
    if (!q) return []
    return SUGGESTED_COMMANDS.filter(c => c.startsWith(q)).slice(0, 5)
  }

  return {
    jwt, estConnecte, profil,
    sorties, inputCourant, liveTokens,
    seConnecter, seDeconnecter,
    pushSortie, executerCommande,
    chargerDashboard, exporterCampagne, predictCommandes,
  }
})
