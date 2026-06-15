import { onMounted, onUnmounted } from 'vue'

// §6.4 et §21.4 CDC — Timers d'inactivité progressive
export function useInactivity({ onAide, onReformulation, onSauvegarde, onFermeture, actif = true }) {
  let timers = []

  function reset() {
    timers.forEach(clearTimeout)
    timers = []
    if (!actif) return
    timers = [
      setTimeout(() => onAide?.(),          20_000),  // 20s → aide contextuelle
      setTimeout(() => onReformulation?.(), 40_000),  // 40s → reformulation LLM
      setTimeout(() => onSauvegarde?.(),    60_000),  // 60s → sauvegarde auto
      setTimeout(() => onFermeture?.(),     90_000),  // 90s → retour S1
    ]
  }

  function annuler() {
    timers.forEach(clearTimeout)
    timers = []
  }

  const EVENTS = ['click', 'keydown', 'touchstart', 'mousemove']

  onMounted(() => {
    EVENTS.forEach(ev => document.addEventListener(ev, reset, { passive: true }))
    reset()
  })

  onUnmounted(() => {
    EVENTS.forEach(ev => document.removeEventListener(ev, reset))
    annuler()
  })

  return { reset, annuler }
}

// Variante formateur — 45s suggestion de commande
export function useInactivityFormateur({ onSuggestion }) {
  let timer = null

  function reset() {
    clearTimeout(timer)
    timer = setTimeout(() => onSuggestion?.(), 45_000)
  }

  function annuler() { clearTimeout(timer) }

  const EVENTS = ['click', 'keydown', 'touchstart']

  onMounted(() => {
    EVENTS.forEach(ev => document.addEventListener(ev, reset, { passive: true }))
    reset()
  })

  onUnmounted(() => {
    EVENTS.forEach(ev => document.removeEventListener(ev, reset))
    annuler()
  })

  return { reset, annuler }
}
