# Sprint 06 — Tests, Robustesse & Documentation (Vue 3)

**Durée :** 0,5 jour  
**Statut :** À faire  
**Dépend de :** Sprints 01–05 complétés

---

## Objectifs

- Écrire et passer les tests unitaires avec Vitest + Vue Test Utils
- Tester les 5 phrases valides et 3 phrases invalides de la Grammaire B (§10 CDC)
- Tester tous les cas de récupération d'erreur (N0–N5)
- Vérifier la reprise de session (§23.3 CDC)
- Préparer la démonstration de soutenance selon les livrables §19 CDC
- Finaliser la documentation Agile

---

## Cas de test obligatoires CDC §10

### Phrases valides — Grammaire B

| # | Phrase | Tokens attendus | Résultat attendu |
|---|---|---|---|
| 1 | `afficher les statistiques` | ACTION ART OBJET | ✓ → `ViewStatistiques` |
| 2 | `lancer enquête cybersécurité` | ACTION OBJET VALEUR | ✓ → lancement campagne |
| 3 | `chercher adolescents de Kinshasa` | ACTION OBJET PREP VALEUR | ✓ → résultats filtrés |
| 4 | `supprimer question 4` | ACTION OBJET NUM | ✓ → confirmation + désactivation |
| 5 | `quitter` | ACTION | ✓ → retour `ViewAccueil` |

### Phrases invalides — Grammaire B

| # | Phrase | Erreur | Récupération affichée |
|---|---|---|---|
| 1 | `statistiques afficher` | OBJET avant ACTION | N4 "Voulez-vous dire : afficher les statistiques ?" |
| 2 | `afficher stat` | Token INCONNU 'stat' | N3 suggestions cliquables |
| 3 | `lancer de Kinshasa` | OBJET manquant | N4 "Que voulez-vous lancer ? (enquête / campagne)" |

---

## Livrables attendus

- `src/__tests__/CorrectionDisplay.test.js`
- `src/__tests__/TokenDisplay.test.js`
- `src/__tests__/QuestionCard.test.js`
- `src/__tests__/useInactivity.test.js`
- `src/__tests__/VoiceInput.test.js`
- `src/__tests__/stores/session.test.js`
- `docs/Sprint-06/rapport-tests.md`
- `docs/Sprint-06/journal-execution.md`

---

## Décisions techniques

### Configuration Vitest

```js
// vite.config.js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

```bash
npm install -D vitest @vue/test-utils jsdom @pinia/testing
```

### Exemple de test — `CorrectionDisplay`

```js
// src/__tests__/CorrectionDisplay.test.js
import { mount } from '@vue/test-utils'
import CorrectionDisplay from '../components/CorrectionDisplay.vue'

describe('CorrectionDisplay', () => {
  it('N1 — affiche bulle aide', () => {
    const w = mount(CorrectionDisplay, { props: { correction: { niveau: 1, message: 'Voulez-vous dire : afficher ?' } } })
    expect(w.find('.help-bubble').text()).toContain('afficher')
  })

  it('N3 — affiche boutons suggestions', () => {
    const w = mount(CorrectionDisplay, {
      props: { correction: { niveau: 3, candidats: ['afficher les stats', 'afficher les erreurs'] } }
    })
    expect(w.findAll('button')).toHaveLength(2)
  })

  it('N4 — affiche message erreur', () => {
    const w = mount(CorrectionDisplay, { props: { correction: { niveau: 4, message: 'Je n\'ai pas compris.' } } })
    expect(w.find('.error-message').exists()).toBe(true)
  })
})
```

### Exemple de test — `useInactivity` (fake timers)

```js
// src/__tests__/useInactivity.test.js
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('useInactivity', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('déclenche onAide après 20s', async () => {
    const onAide = vi.fn()
    // monter un composant qui utilise useInactivity...
    vi.advanceTimersByTime(20_000)
    expect(onAide).toHaveBeenCalledOnce()
  })

  it('déclenche onFermeture après 90s', async () => {
    const onFermeture = vi.fn()
    vi.advanceTimersByTime(90_000)
    expect(onFermeture).toHaveBeenCalledOnce()
  })
})
```

### Exemple de test — store Pinia

```js
// src/__tests__/stores/session.test.js
import { setActivePinia, createPinia } from 'pinia'
import { useSessionStore } from '../../stores/session'
import { vi } from 'vitest'

beforeEach(() => setActivePinia(createPinia()))

it('stocke le session_id dans sessionStorage', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ session_id: 'uuid-123', reprise: false }),
  }))
  const store = useSessionStore()
  await store.creerSession('Jean')
  expect(sessionStorage.getItem('keba_session_id')).toBe('uuid-123')
})
```

---

## Équivalences React Testing Library → Vue Test Utils

| React Testing Library | Vue Test Utils |
|---|---|
| `render(<C />)` | `mount(C)` |
| `screen.getByText(...)` | `wrapper.find(...).text()` |
| `fireEvent.click(...)` | `wrapper.trigger('click')` |
| `waitFor(...)` | `await nextTick()` |
| `jest.fn()` | `vi.fn()` |
| `jest.useFakeTimers()` | `vi.useFakeTimers()` |

---

## Étapes de réalisation

1. Configurer Vitest dans `vite.config.js`
2. Écrire tests `CorrectionDisplay` (N1–N5)
3. Écrire tests `TokenDisplay` (8 types de tokens)
4. Écrire tests `QuestionCard` (fermée/libre/échelle)
5. Écrire tests `useInactivity` avec fake timers
6. Écrire tests `VoiceInput` — fallback si `SpeechRecognition` absent
7. Écrire tests store `session.js` avec Pinia testing
8. `npm run test` → corriger les régressions
9. Rédiger `rapport-tests.md`
10. Rédiger `journal-execution.md` (transitions pour la démo)
11. Revue finale de tous les README.md de sprints

---

## Tests à réaliser

- [ ] `npm run test` → 0 échec
- [ ] Couverture > 70% sur les composants NLP
- [ ] 5 phrases valides Grammaire B → `✓` dans terminal
- [ ] 3 phrases invalides → corrections N3/N4 affichées
- [ ] Reprise de session → toast "Session reprise" + lecture seule
- [ ] JWT absent → guard router → redirect login
- [ ] XSS `<script>alert(1)</script>` dans champ nom → rendu sans exécution (Vue échappe par défaut)
- [ ] Performance : réponse < 1s hors LLM (DevTools Network)

---

## Rapport de tests

*À compléter après exécution.*

| Suite | Tests | Passés | Échoués | Couverture |
|---|---|---|---|---|
| CorrectionDisplay | — | — | — | — |
| TokenDisplay | — | — | — | — |
| QuestionCard | — | — | — | — |
| useInactivity | — | — | — | — |
| VoiceInput | — | — | — | — |
| stores/session | — | — | — | — |

---

## Reste à faire (post-soutenance)

- Déploiement production (Nginx + Gunicorn)
- Empreinte digitale WebAuthn (v2 — §23.4 CDC)
- Langues Kikongo et Tshiluba (v2 — §4.1 CDC)
- Anonymisation avancée (bonus +5 CDC)
