// Analyseur NLP mini-français — Grammaire B (Formateur)
// Grammaire LL(1) côté frontend pour l'affichage live des tokens
// Le vrai analyseur déterministe tourne côté backend (§13.2 CDC)

const LEX = {
  verbe: {
    'montre': 'show', 'montrer': 'show', 'affiche': 'show', 'afficher': 'show', 'voir': 'show',
    'ajoute': 'add',  'ajouter': 'add',  'cree': 'add',    'créer': 'add',   'crée': 'add',
    'liste': 'list',  'lister': 'list',  'list': 'list',
    'efface': 'clear','effacer': 'clear','vide': 'clear',
    'aide': 'help',   'aider': 'help',
    'exporte': 'export', 'exporter': 'export',
    'chercher': 'show', 'cherche': 'show',
    'lancer': 'show',
    'supprimer': 'delete', 'supprimer': 'delete',
    'quitter': 'quit', 'quitte': 'quit',
  },
  article: ['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de'],
  objet: {
    'stats': 'stats', 'statistiques': 'stats', 'statistique': 'stats', 'tableau': 'stats',
    'question': 'question', 'questions': 'question',
    'tout': 'all', 'toutes': 'all', 'tous': 'all',
    'participants': 'participants', 'ville': 'cities', 'villes': 'cities',
    'profils': 'profiles', 'profil': 'profiles',
    'csv': 'csv', 'pdf': 'pdf',
    'session': 'sessions', 'sessions': 'sessions',
    'enquête': 'enquete', 'enquete': 'enquete', 'campagne': 'campagne',
    'adolescents': 'adolescents', 'enfants': 'enfants', 'rapport': 'rapport',
  },
}

// Distance de Levenshtein (§11.4 CDC)
export function lev(a, b) {
  const m = a.length, n = b.length
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 0; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(
        d[i-1][j] + 1, d[i][j-1] + 1,
        d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)
      )
  return d[m][n]
}

function classify(raw) {
  const w = raw.toLowerCase().replace(/[.,;:!?'']/g, '')
  if (LEX.verbe[w])   return { type: 'verbe',   value: w, action: LEX.verbe[w] }
  if (LEX.article.includes(w)) return { type: 'article', value: w }
  if (LEX.objet[w])   return { type: 'objet',   value: w, target: LEX.objet[w] }

  // Correction auto Levenshtein (§11.4 CDC)
  let best = null
  const pool = [
    ...Object.keys(LEX.verbe).map(k => ({ k, type: 'verbe' })),
    ...Object.keys(LEX.objet).map(k => ({ k, type: 'objet' })),
  ]
  for (const c of pool) {
    const dist = lev(w, c.k)
    if (dist <= 2 && (!best || dist < best.dist)) best = { ...c, dist }
  }
  return { type: 'inconnu', value: w, suggest: best?.k ?? null, suggestType: best?.type ?? null }
}

// Tokenise une ligne (Grammaire B — commandes formateur)
export function tokenize(line) {
  return line.split(/\s+/).filter(Boolean).map(classify)
}

// Parse complet d'une commande — retourne { ok, action, target, level, message, suggestion, tokens }
export function parse(line) {
  const tokens = tokenize(line)
  if (!tokens.length) return { ok: false, level: null, tokens, message: '' }

  const verbe   = tokens.find(t => t.type === 'verbe')
  const objet   = tokens.find(t => t.type === 'objet')
  const inconnu = tokens.find(t => t.type === 'inconnu')

  // N2 — correction auto (Levenshtein ≤ 2)
  if (inconnu?.suggest) {
    const fixed = tokens.map(t => t === inconnu ? inconnu.suggest : t.value).join(' ')
    return { ok: false, level: 'info', tokens, message: `Mot inconnu « ${inconnu.value} » — correction proposée :`, suggestion: fixed }
  }

  // N4 — verbe absent
  if (!verbe) {
    return { ok: false, level: 'danger', tokens, message: 'Commande inconnue — veuillez reformuler. Tapez « aide » pour la liste.' }
  }

  if (verbe.action === 'help')  return { ok: true, action: 'help',  level: null, tokens }
  if (verbe.action === 'clear') return { ok: true, action: 'clear', level: null, tokens }
  if (verbe.action === 'quit')  return { ok: true, action: 'quit',  level: null, tokens }

  // N3 — verbe sans objet
  if (!objet) {
    const hint = verbe.action === 'show' ? 'afficher les statistiques'
      : verbe.action === 'list'   ? 'lister tout'
      : verbe.action === 'add'    ? 'ajouter une question'
      : verbe.action === 'export' ? 'exporter csv'
      : 'afficher les statistiques'
    return { ok: false, level: 'warning', tokens, message: `Commande incomplète — vouliez-vous dire « ${hint} » ?`, suggestion: hint }
  }

  return { ok: true, action: verbe.action, target: objet.target, level: null, tokens }
}
