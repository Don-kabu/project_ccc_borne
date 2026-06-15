import { ref } from 'vue'
import { useAppStore } from '../stores/app.js'

// §21 CDC — Capture vocale via Web Speech API
export function useVoice() {
  const app         = useAppStore()
  const transcript  = ref('')
  const isListening = ref(false)
  const isAvailable = ('SpeechRecognition' in window) || ('webkitSpeechRecognition' in window)

  let rec, silenceTimer

  // §21.3 CDC — Normalisation avant envoi
  function normaliser(texte) {
    return texte
      .toLowerCase()
      .replace(/[.,;:!?]/g, '')
      .replace(/\ba-fficher\b/g, 'afficher')  // variantes dialectales
      .replace(/\bword depasse\b/g, 'mot de passe')
      .trim()
  }

  function start(onFinal) {
    if (!isAvailable) return false

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    rec = new SR()

    const langueCode = app.langue
    const bcp47 = langueCode === 'fr' ? 'fr-FR'
      : langueCode === 'en' ? 'en-US'
      : langueCode === 'ln' ? 'fr-FR'  // fallback pour Lingala
      : langueCode === 'sw' ? 'sw-KE'
      : 'fr-FR'

    rec.lang           = bcp47
    rec.continuous     = false
    rec.interimResults = true
    isListening.value  = true

    rec.onresult = (e) => {
      transcript.value = Array.from(e.results).map(r => r[0].transcript).join('')

      // §21.4 CDC — 5s silence → arrêt auto
      clearTimeout(silenceTimer)
      silenceTimer = setTimeout(() => rec.stop(), 5_000)

      if (e.results[0].isFinal) {
        onFinal?.(normaliser(transcript.value))
      }
    }

    rec.onend   = () => { isListening.value = false }
    rec.onerror = () => { isListening.value = false }

    rec.start()
    return true
  }

  function stop() {
    clearTimeout(silenceTimer)
    rec?.stop()
    isListening.value = false
  }

  return { transcript, isListening, isAvailable, start, stop, normaliser }
}
