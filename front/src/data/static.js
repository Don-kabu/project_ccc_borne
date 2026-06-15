// Données statiques — utilisées en fallback si le backend n'est pas disponible
export const STATIC = {
  PROFILES: [
    { id: 'enfant',   label: { fr: 'Enfant',         en: 'Child',            ln: 'Mwana',  sw: 'Mtoto'  }, age: '6–12',  initial: 'E', tone: 'child' },
    { id: 'ado',      label: { fr: 'Adolescent',      en: 'Teen',             ln: 'Elenge', sw: 'Kijana' }, age: '13–17', initial: 'A', tone: 'teen'  },
    { id: 'parent',   label: { fr: 'Parent / Tuteur', en: 'Parent / Guardian',ln: 'Moboti', sw: 'Mzazi'  }, age: '',      initial: 'P', tone: 'adult' },
    { id: 'visiteur', label: { fr: 'Visiteur',        en: 'Visitor',          ln: 'Mopaya', sw: 'Mgeni'  }, age: '',      initial: 'V', tone: 'adult' },
  ],

  QUESTIONS: [
    {
      id: 'q1', theme: 'Découverte', kind: 'closed',
      text: {
        child: 'As-tu déjà utilisé un ordinateur ou une tablette ?',
        teen:  'Utilises-tu un ordinateur ou un téléphone régulièrement ?',
        adult: 'À quelle fréquence utilisez-vous un appareil numérique ?',
      },
      options: [
        { label: { child: 'Oui, souvent !', teen: 'Oui, tous les jours', adult: 'Tous les jours' }, score: { tech: 2 } },
        { label: { child: 'Un peu', teen: 'Parfois', adult: 'Quelques fois par semaine' }, score: { tech: 1 } },
        { label: { child: 'Presque jamais', teen: 'Rarement', adult: 'Rarement' }, score: { tech: 0 } },
      ],
    },
    {
      id: 'q2', theme: 'Cybersécurité', kind: 'closed',
      text: {
        child: 'Sais-tu garder ton mot de passe secret ?',
        teen:  'As-tu déjà utilisé un mot de passe sécurisé ?',
        adult: 'Utilisez-vous des mots de passe sécurisés et uniques ?',
      },
      options: [
        { label: { child: 'Oui, toujours', teen: 'Oui, toujours', adult: 'Oui, toujours' }, score: { secu: 2 } },
        { label: { child: 'Des fois', teen: 'Parfois', adult: 'Parfois' }, score: { secu: 1 } },
        { label: { child: 'Je ne sais pas comment', teen: 'Non, je ne sais pas comment', adult: 'Non, pas vraiment' }, score: { secu: 0 } },
      ],
    },
    {
      id: 'q3', theme: 'Logique', kind: 'closed',
      text: {
        child: 'Aimes-tu résoudre des énigmes et des puzzles ?',
        teen:  'Aimes-tu résoudre des problèmes logiques ?',
        adult: 'Êtes-vous à l\'aise avec la résolution de problèmes logiques ?',
      },
      options: [
        { label: { child: 'J\'adore !', teen: 'Beaucoup', adult: 'Tout à fait' }, score: { logic: 2 } },
        { label: { child: 'Ça va', teen: 'Un peu', adult: 'Moyennement' }, score: { logic: 1 } },
        { label: { child: 'Pas trop', teen: 'Pas vraiment', adult: 'Pas vraiment' }, score: { logic: 0 } },
      ],
    },
    {
      id: 'q4', theme: 'Création', kind: 'closed',
      text: {
        child: 'Qu\'aimerais-tu fabriquer avec le code ?',
        teen:  'Quel type de projet t\'intéresse le plus ?',
        adult: 'Quel domaine souhaitez-vous explorer ?',
      },
      options: [
        { label: { child: 'Un jeu vidéo', teen: 'Un jeu ou une animation', adult: 'Jeux & multimédia' }, score: { create: 2, logic: 1 } },
        { label: { child: 'Un dessin animé', teen: 'Un site web', adult: 'Web & applications' }, score: { create: 2 } },
        { label: { child: 'Un robot', teen: 'Un robot / objet connecté', adult: 'Robotique & matériel' }, score: { create: 1, logic: 2 } },
      ],
    },
    {
      id: 'q5', theme: 'Rythme', kind: 'closed',
      text: {
        child: 'Préfères-tu apprendre seul·e ou en groupe ?',
        teen:  'Préfères-tu apprendre seul ou en groupe ?',
        adult: 'Quel format d\'apprentissage privilégiez-vous ?',
      },
      options: [
        { label: { child: 'En groupe', teen: 'En groupe', adult: 'Ateliers en groupe' }, score: { social: 2 } },
        { label: { child: 'Tout seul·e', teen: 'Seul, à mon rythme', adult: 'En autonomie' }, score: { social: 0 } },
        { label: { child: 'Les deux', teen: 'Les deux', adult: 'Format hybride' }, score: { social: 1 } },
      ],
    },
    {
      id: 'q6', theme: 'Motivation', kind: 'open',
      text: {
        child: 'En un mot : que veux-tu faire plus tard ?',
        teen:  'En quelques mots, qu\'aimerais-tu créer un jour ?',
        adult: 'Quel est votre objectif principal en explorant le code ?',
      },
      placeholderKey: 'yourAnswer',
    },
  ],

  RECOS: {
    enfant:   { track: 'Scratch Junior → Blockly Games', tag: 'Enfant curieux · apprentissage par le jeu', steps: ['Atelier Scratch Junior (6 séances)', 'Défis Blockly en groupe', 'Mini-projet : ton premier jeu'], club: 'Club CCC Kids — mercredi après-midi' },
    ado:      { track: 'Scratch avancé → Python débutant', tag: 'Adolescent motivé · logique & création', steps: ['Projet jeu sur Scratch avancé', 'Initiation Python (algorithmes)', 'Hackathon junior CCC'], club: 'Club CCC Teens — samedi matin' },
    parent:   { track: 'Découverte CCC → Atelier parents', tag: 'Accompagnant · comprendre le numérique', steps: ['Visite guidée des parcours CCC', 'Atelier « coder avec son enfant »', 'Sensibilisation cybersécurité famille'], club: 'Sessions familles — un samedi par mois' },
    visiteur: { track: 'Parcours Découverte CCC', tag: 'Visiteur · première approche', steps: ['Démo interactive des langages', 'Rencontre avec un formateur', 'Inscription à une séance d\'essai'], club: 'Portes ouvertes CCC — chaque vendredi' },
  },

  STATS: {
    campaign: 'Cybersécurité',
    participants: 48, dropouts: 12, completionRate: 75, avgTime: '4m 12s',
    cities:   [{ label: 'Kinshasa', value: 22 }, { label: 'Lubumbashi', value: 11 }, { label: 'Goma', value: 8 }, { label: 'Bukavu', value: 4 }, { label: 'Matadi', value: 3 }],
    profiles: [{ label: 'Adolescent', value: 20, color: 'var(--orange)' }, { label: 'Enfant', value: 18, color: 'var(--cyan)' }, { label: 'Parent', value: 6, color: 'var(--orange-light)' }, { label: 'Visiteur', value: 4, color: 'var(--cyan-light)' }],
    perDay:   [{ d: 'Lun', v: 4 }, { d: 'Mar', v: 7 }, { d: 'Mer', v: 11 }, { d: 'Jeu', v: 6 }, { d: 'Ven', v: 9 }, { d: 'Sam', v: 8 }, { d: 'Dim', v: 3 }],
  },

  SUGGESTED_COMMANDS: ['afficher les statistiques', 'lister tout', 'ajouter une question', 'aide'],
}

const PROFILE_ICONS = { enfant: '🧒', ado: '🧑', parent: '👨‍👩‍👧', visiteur: '👤' }
const RECO_ICONS    = { enfant: '🧒', ado: '🚀', parent: '👨‍👩‍👧', visiteur: '🌐' }

export const PROFILES = STATIC.PROFILES.map(p => ({
  id:    p.id,
  label: p.label.fr,
  icon:  PROFILE_ICONS[p.id] ?? '👤',
  ages:  p.age ? p.age + ' ans' : '',
}))

export const QUESTIONS = STATIC.QUESTIONS.map(q => ({
  id:      q.id,
  type:    q.kind,
  text:    typeof q.text === 'object' ? (q.text.child ?? q.text.adult ?? '') : q.text,
  choices: (q.options ?? []).map(o => typeof o.label === 'object' ? o.label.child : o.label),
  profil:  null,
}))

export const RECOS = Object.entries(STATIC.RECOS).map(([id, r]) => ({
  id,
  titre:       r.track,
  description: r.tag,
  etapes:      r.steps,
  icon:        RECO_ICONS[id] ?? '🎯',
}))

export const STATS = {
  campagne:        STATIC.STATS.campaign,
  total:           STATIC.STATS.participants,
  scoreMoyen:      68,
  tauxCompletion:  STATIC.STATS.completionRate,
  periode:         'Campagne 2025',
  villes:          STATIC.STATS.cities.map(c => ({ nom: c.label, count: c.value })),
  parProfil:       STATIC.STATS.profiles.map(p => ({ label: p.label, count: p.value })),
  perDay:          STATIC.STATS.perDay.map(d => ({ date: d.d, count: d.v })),
}

export const SUGGESTED_COMMANDS = STATIC.SUGGESTED_COMMANDS
