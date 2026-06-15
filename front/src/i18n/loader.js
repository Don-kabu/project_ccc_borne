import fr from './fr.json'
import en from './en.json'
import ln from './ln.json'
import sw from './sw.json'

const CACHE = { fr, en, ln, sw }

export async function chargerLangue(code) {
  if (CACHE[code]) return CACHE[code]

  // Langues supplémentaires via API Ollama (v2 — §4 CDC)
  const cacheKey = `keba_i18n_${code}`
  const stored   = sessionStorage.getItem(cacheKey)
  if (stored) {
    try { return (CACHE[code] = JSON.parse(stored)) } catch {}
  }

  try {
    const res  = await fetch(`/api/i18n/${code}`)
    const data = await res.json()
    sessionStorage.setItem(cacheKey, JSON.stringify(data))
    return (CACHE[code] = data)
  } catch {
    return fr  // fallback français
  }
}

export function t(dictionnaire, cle) {
  return dictionnaire?.[cle] ?? fr[cle] ?? cle
}

export { fr, en, ln, sw }
