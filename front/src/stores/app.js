import { defineStore } from 'pinia'
import { ref } from 'vue'

export const STATES = {
  S0:'S0_INIT', S1:'S1_ACCUEIL', S2:'S2_IDENTIFICATION', S3:'S3_SESSION',
  S4:'S4_PROFIL', S5:'S5_QUESTIONNAIRE', S6:'S6_VALIDATION', S7:'S7_LEXICAL',
  S8:'S8_SYNTAXIQUE', S9:'S9_SEMANTIQUE', S10:'S10_EVALUATION',
  S11:'S11_RECOMMANDATION', S12:'S12_RESULTATS', S13:'S13_ARCHIVAGE',
  S14:'S14_FIN', SF:'SF_FORMATEUR',
}

function detectTheme() {
  const saved = localStorage.getItem('keba_theme')
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t)
  // Met aussi à jour la meta theme-color pour la barre mobile
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', t === 'dark' ? '#1C1A18' : '#ffffff')
}

export const useAppStore = defineStore('app', () => {
  const etatCourant = ref(STATES.S1)
  const langue      = ref('fr')
  const helpLevel   = ref(0)
  const toasts      = ref([])
  let   _toastId    = 0

  // ─── Thème ────────────────────────────────────────────────────────────────
  const theme = ref(detectTheme())
  applyTheme(theme.value)

  function setTheme(t) {
    theme.value = t
    localStorage.setItem('keba_theme', t)
    applyTheme(t)
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  const isDark = () => theme.value === 'dark'

  // Écoute les changements système si pas de préférence sauvegardée
  if (typeof window !== 'undefined') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('keba_theme')) {
        theme.value = e.matches ? 'dark' : 'light'
        applyTheme(theme.value)
      }
    })
  }

  // ─── Langue ───────────────────────────────────────────────────────────────
  function setLangue(code) { langue.value = code }

  // ─── FSM ──────────────────────────────────────────────────────────────────
  function transition(nouvelEtat) {
    etatCourant.value = nouvelEtat
    helpLevel.value   = 0
  }

  // ─── Toasts — accepte {message} ou {msg} ─────────────────────────────────
  function pushToast({ message, msg, level = 'info', duration = 4000 }) {
    const id   = ++_toastId
    const text = message ?? msg ?? ''
    toasts.value.push({ id, message: text, level })
    setTimeout(() => dismissToast(id), duration)
  }

  function dismissToast(id) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    etatCourant, langue, helpLevel, toasts, theme,
    setLangue, transition, pushToast, dismissToast,
    setTheme, toggleTheme, isDark,
  }
})
