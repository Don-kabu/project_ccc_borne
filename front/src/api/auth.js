const API_BASE = 'http://localhost:8000/api'

// §25.2 CDC — JWT dans sessionStorage UNIQUEMENT, JAMAIS localStorage
export const getToken   = () => sessionStorage.getItem('keba_jwt')
export const getRefresh = () => sessionStorage.getItem('keba_jwt_refresh')

export const setToken = (access, refresh) => {
  sessionStorage.setItem('keba_jwt', access)
  if (refresh) sessionStorage.setItem('keba_jwt_refresh', refresh)
}

export const clearAuth = () => {
  sessionStorage.removeItem('keba_jwt')
  sessionStorage.removeItem('keba_jwt_refresh')
}

function bearerHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  }
}

/**
 * Connexion formateur (§ /api/auth/login)
 * Retourne JWTResponse : { access, refresh, login, droits }
 */
export async function loginFormateur(login, mot_de_passe) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, mot_de_passe }),
  })
  if (!res.ok) throw new Error('Identifiants incorrects')
  const data = await res.json()
  setToken(data.access, data.refresh)
  return data
}

export async function refreshToken() {
  const refresh = getRefresh()
  if (!refresh) throw new Error('Pas de refresh token')
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!res.ok) throw new Error('Session expirée')
  const data = await res.json()
  setToken(data.access)
  return data.access
}

// Wrapper avec retry 401 → refresh → retry
export async function fetchFormateur(url, opts = {}) {
  let res = await fetch(url, { ...opts, headers: { ...bearerHeaders(), ...(opts.headers ?? {}) } })
  if (res.status === 401) {
    try {
      await refreshToken()
      res = await fetch(url, { ...opts, headers: { ...bearerHeaders(), ...(opts.headers ?? {}) } })
    } catch {
      clearAuth()
      throw new Error('Session expirée — reconnectez-vous')
    }
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
