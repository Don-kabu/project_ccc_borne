# Sprint 05 — Voix, LLM & Export (Vue 3)

**Durée :** 0,5 jour  
**Statut :** À faire  
**Dépend de :** Sprint 02 et Sprint 04 complétés

---

## Objectifs

- Implémenter la capture vocale (Web Speech API) via le composable `useVoice`
- Intégrer la reformulation LLM à 40s (déjà connectée dans `useInactivity`)
- Implémenter l'export PDF/HTML de la recommandation
- Implémenter l'export CSV campagne depuis le terminal
- (Bonus) Mode hors-ligne avec Service Worker

---

## Fonctionnalités à développer

1. **Composable `useVoice`** :
   - `SpeechRecognition.start()` → transcription temps réel
   - Normalisation avant envoi (§21.3 CDC)
   - Arrêt auto après 5s de silence (§21.4)
   - Fallback : toast si `SpeechRecognition` absent
2. **`<VoiceInput.vue>`** : bouton micro + affichage transcription dans le champ
3. **Reformulation LLM 40s** : `onReformulation` dans `useInactivity` → appel API → question agrandie avec pictogramme
4. **Export PDF recommandation** : bouton "Télécharger" sur `ViewResultats` → `window.print()`
5. **Export CSV campagne** : blob depuis `GET /api/export/campaign/{id}` → `<a download>`
6. **Multilingue LN/SW** : chargement dynamique depuis `GET /api/i18n/{langue}` → mis en cache sessionStorage
7. **(Bonus) Service Worker** : cache questions + traductions pour mode hors-ligne

---

## Dépendances

- Sprint 02 : `useInactivity` avec slot 40s
- Sprint 04 : terminal formateur
- Backend : `GET /api/i18n/{langue}`, `GET /api/export/campaign/{id}`

---

## Livrables attendus

- `src/composables/useVoice.js`
- `src/components/VoiceInput.vue`
- `src/views/public/ViewResultats.vue` : bouton export PDF
- `src/i18n/loader.js` : chargement FR/EN statique + LN/SW dynamique
- `public/sw.js` (bonus hors-ligne)

---

## Décisions techniques

### Composable `useVoice`

```js
// src/composables/useVoice.js
import { ref } from 'vue'

export function useVoice() {
  const transcript  = ref('')
  const isListening = ref(false)
  const isAvailable = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window

  let rec, silenceTimer

  function normaliser(texte) {
    return texte
      .toLowerCase()
      .replace(/[.,;:!?]/g, '')
      .replace(/\ba-fficher\b/g, 'afficher')
      .trim()
  }

  function start(langue, onFinal) {
    if (!isAvailable) return

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    rec = new SR()
    rec.lang = langue === 'fr' ? 'fr-FR' : `${langue}-${langue.toUpperCase()}`
    rec.continuous       = false
    rec.interimResults   = true
    isListening.value    = true

    rec.onresult = (e) => {
      transcript.value = Array.from(e.results).map(r => r[0].transcript).join('')
      clearTimeout(silenceTimer)
      silenceTimer = setTimeout(() => rec.stop(), 5_000)  // §21.4 — 5s silence
      if (e.results[0].isFinal) onFinal(normaliser(transcript.value))
    }

    rec.onend  = () => { isListening.value = false }
    rec.onerror = () => { isListening.value = false }

    rec.start()
  }

  function stop() { rec?.stop() }

  return { transcript, isListening, isAvailable, start, stop }
}
```

### `<VoiceInput.vue>` — intégration

```vue
<template>
  <div class="voice-input">
    <button
      v-if="voice.isAvailable"
      :class="['btn-micro', { active: voice.isListening.value }]"
      @mousedown="voice.start(store.langue, onFinal)"
      @mouseup="voice.stop()"
    >
      🎤
    </button>
    <span v-if="voice.isListening.value" class="transcript">{{ voice.transcript.value }}</span>
  </div>
</template>

<script setup>
import { useVoice } from '../../composables/useVoice'
import { useAppStore } from '../../stores/app'

const emit  = defineEmits(['resultat'])
const store = useAppStore()
const voice = useVoice()

function onFinal(texte) { emit('resultat', texte) }
</script>
```

### Export PDF — `ViewResultats`

```vue
<template>
  <div class="resultats">
    <!-- ... résultats ... -->
    <AppButton @click="exporter" variant="secondary">Télécharger ma fiche</AppButton>
  </div>
</template>

<script setup>
function exporter() {
  // buildRecoPrint() génère du HTML stylé → styles print de tokens.css
  const html = buildRecoPrint(recommandation)
  const w = window.open('', '_blank')
  w.document.write(html)
  w.print()
  w.close()
}
</script>
```

### Chargement i18n dynamique LN/SW

```js
// src/i18n/loader.js
import fr from './fr.json'
import en from './en.json'

const cache = { fr, en }

export async function chargerLangue(code) {
  if (cache[code]) return cache[code]

  const cacheKey = `keba_i18n_${code}`
  const stored   = sessionStorage.getItem(cacheKey)
  if (stored) return (cache[code] = JSON.parse(stored))

  // LN/SW → API Ollama (backend)
  const data = await fetch(`/api/i18n/${code}`).then(r => r.json())
  sessionStorage.setItem(cacheKey, JSON.stringify(data))
  return (cache[code] = data)
}
```

---

## Étapes de réalisation

1. Écrire `useVoice.js` + tester dans le navigateur (mic activé)
2. Créer `<VoiceInput.vue>` + intégrer dans `ViewEnquete` et `CommandInput`
3. Finaliser `buildRecoPrint()` → bouton export sur `ViewResultats`
4. Implémenter export CSV (fetch blob → `<a download>`)
5. Écrire `i18n/loader.js` avec cache sessionStorage
6. Mettre à jour `useI18n` pour charger LN/SW dynamiquement
7. (Bonus) Écrire `sw.js` + `registerServiceWorker` dans `main.js`

---

## Tests à réaliser

- [ ] Micro disponible : transcription s'affiche en temps réel dans le champ
- [ ] Micro absent : toast fallback, champ texte reste disponible
- [ ] "A-FFICHER" normalisé → "afficher" avant envoi
- [ ] Arrêt auto à 5s de silence
- [ ] Reformulation LLM 40s : question agrandie avec pictogramme
- [ ] Export PDF : fiche s'imprime correctement en A4
- [ ] Export CSV : téléchargement déclenché depuis commande terminal
- [ ] Langue LN : textes chargés depuis API (pas codés en dur)
- [ ] Langue LN deuxième visite : chargée depuis sessionStorage (cache)

---

## Reste à faire (reporté Sprint 06)

- Tests unitaires complets
- Rapport de tests
- Préparation soutenance
