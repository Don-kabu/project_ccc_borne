/* ============================================================
   KebaCode CCC — Données & logique métier
   (script plain, expose window.CCC pour les scripts Babel)
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Profils ---------- */
  const PROFILES = [
    { id: "enfant",   label: { fr: "Enfant", en: "Child",  ln: "Mwana", sw: "Mtoto" },  age: "6–12", initial: "E", tone: "child" },
    { id: "ado",      label: { fr: "Adolescent", en: "Teen", ln: "Elenge", sw: "Kijana" }, age: "13–17", initial: "A", tone: "teen" },
    { id: "parent",   label: { fr: "Parent / Tuteur", en: "Parent / Guardian", ln: "Moboti", sw: "Mzazi" }, age: "", initial: "P", tone: "adult" },
    { id: "visiteur", label: { fr: "Visiteur", en: "Visitor", ln: "Mopaya", sw: "Mgeni" }, age: "", initial: "V", tone: "adult" },
  ];

  /* ---------- Internationalisation ---------- */
  const I18N = {
    fr: {
      online: "En ligne", offline: "Hors ligne",
      welcome: "Bienvenue à la Borne CCC",
      tagline: "Trouve ton parcours pour apprendre à coder.",
      tapToStart: "Touchez l'écran pour commencer",
      startSurvey: "Commencer l'enquête",
      trainerMode: "Mode Formateur",
      nameQ: "Comment vous appelez-vous ?",
      nameHint: "Votre prénom nous aide à reprendre votre session si vous revenez.",
      namePlaceholder: "Votre prénom",
      continueBtn: "Continuer",
      skipName: "Passer cette étape",
      resumeTitle: "Reprendre votre session ?",
      resumeFor: "Session de",
      resumeBtn: "Reprendre",
      newSession: "Nouvelle session",
      hello: "Bonjour",
      profileQ: "Quel est votre profil ?",
      profileHint: "Sélectionnez pour adapter les questions.",
      back: "Retour", next: "Suivant", restart: "Recommencer",
      question: "Question", theme: "Thème",
      yourAnswer: "Votre réponse…",
      analyzing: "Analyse de vos réponses…",
      computing: "Calcul du parcours recommandé",
      recommended: "PARCOURS RECOMMANDÉ",
      basedOn: "Basé sur vos réponses",
      nextSteps: "Étapes suivantes",
      joinCCC: "Rejoindre un club CCC",
      sessionSaved: "Session sauvegardée",
      needHelp: "Besoin d'aide pour continuer ?",
      yesHelp: "Oui, aidez-moi", noThanks: "Non merci",
      inactivity40: "Je peux reformuler la question si besoin.",
      participants: "Participants", dropouts: "Abandons",
      completion: "Taux de complétion", avgTime: "Durée moyenne",
      stats: "Statistiques", campaign: "Campagne",
      byCity: "Participants par ville", byProfile: "Répartition par profil",
      perDay: "Sessions par jour", export: "Exporter",
      openStats: "Ouvrir le tableau de bord", typeCommand: "Tapez une commande…",
      suggestions: "Suggestions",
      finTitle: "Merci d'avoir utilisé la Borne CCC", finSub: "Retour à l'accueil…",
    },
    en: {
      online: "Online", offline: "Offline",
      welcome: "Welcome to the CCC Kiosk",
      tagline: "Find your path to learn how to code.",
      tapToStart: "Touch the screen to start",
      startSurvey: "Start the survey",
      trainerMode: "Trainer mode",
      nameQ: "What is your name?",
      nameHint: "Your first name lets us resume your session if you come back.",
      namePlaceholder: "Your first name",
      continueBtn: "Continue",
      skipName: "Skip this step",
      resumeTitle: "Resume your session?",
      resumeFor: "Session of",
      resumeBtn: "Resume",
      newSession: "New session",
      hello: "Hello",
      profileQ: "What is your profile?",
      profileHint: "Select to adapt the questions.",
      back: "Back", next: "Next", restart: "Restart",
      question: "Question", theme: "Theme",
      yourAnswer: "Your answer…",
      analyzing: "Analyzing your answers…",
      computing: "Computing recommended path",
      recommended: "RECOMMENDED PATH",
      basedOn: "Based on your answers",
      nextSteps: "Next steps",
      joinCCC: "Join a CCC club",
      sessionSaved: "Session saved",
      needHelp: "Need help to continue?",
      yesHelp: "Yes, help me", noThanks: "No thanks",
      inactivity40: "I can rephrase the question if needed.",
      participants: "Participants", dropouts: "Dropouts",
      completion: "Completion rate", avgTime: "Average time",
      stats: "Statistics", campaign: "Campaign",
      byCity: "Participants by city", byProfile: "Split by profile",
      perDay: "Sessions per day", export: "Export",
      openStats: "Open dashboard", typeCommand: "Type a command…",
      suggestions: "Suggestions",
      finTitle: "Thanks for using the CCC Kiosk", finSub: "Returning to home…",
    },
    ln: {
      online: "Na ligne", welcome: "Boyei malamu na Borne CCC",
      tagline: "Luka nzela na yo ya koyekola coder.",
      tapToStart: "Simba ekran mpo na kobanda",
      startSurvey: "Banda motuna", trainerMode: "Mode Molakisi",
      nameQ: "Kombo na yo nani ?", namePlaceholder: "Kombo na yo", continueBtn: "Koba",
      resumeTitle: "Zongisa session na yo ?", resumeFor: "Session ya", resumeBtn: "Zongisa", newSession: "Session ya sika", hello: "Mbote",
      profileQ: "Profil na yo nini ?", profileHint: "Pona mpo na kobongisa mituna.",
    },
    sw: {
      online: "Mtandaoni", welcome: "Karibu kwenye Kiosk ya CCC",
      tagline: "Tafuta njia yako ya kujifunza kupanga programu.",
      tapToStart: "Gusa skrini kuanza",
      startSurvey: "Anza utafiti", trainerMode: "Hali ya Mkufunzi",
      nameQ: "Jina lako ni nani ?", namePlaceholder: "Jina lako", continueBtn: "Endelea",
      resumeTitle: "Endelea kipindi chako ?", resumeFor: "Kipindi cha", resumeBtn: "Endelea", newSession: "Kipindi kipya", hello: "Habari",
      profileQ: "Wasifu wako ni upi ?", profileHint: "Chagua ili kurekebisha maswali.",
    },
  };

  // t(): retourne la chaîne dans la langue, fallback FR
  function t(lang, key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || key;
  }

  /* ---------- Enquête (thème Cybersécurité) ----------
     Les questions s'adaptent au profil (formulation par ton).         */
  const QUESTIONS = [
    {
      id: "q1", theme: "Découverte", kind: "closed",
      text: {
        child: "As-tu déjà utilisé un ordinateur ou une tablette ?",
        teen:  "Utilises-tu un ordinateur ou un téléphone régulièrement ?",
        adult: "À quelle fréquence utilisez-vous un appareil numérique ?",
      },
      options: [
        { label: { child: "Oui, souvent !", teen: "Oui, tous les jours", adult: "Tous les jours" }, score: { tech: 2 } },
        { label: { child: "Un peu", teen: "Parfois", adult: "Quelques fois par semaine" }, score: { tech: 1 } },
        { label: { child: "Presque jamais", teen: "Rarement", adult: "Rarement" }, score: { tech: 0 } },
      ],
    },
    {
      id: "q2", theme: "Cybersécurité", kind: "closed",
      text: {
        child: "Sais-tu garder ton mot de passe secret ?",
        teen:  "As-tu déjà utilisé un mot de passe sécurisé ?",
        adult: "Utilisez-vous des mots de passe sécurisés et uniques ?",
      },
      options: [
        { label: { child: "Oui, toujours", teen: "Oui, toujours", adult: "Oui, toujours" }, score: { secu: 2 } },
        { label: { child: "Des fois", teen: "Parfois", adult: "Parfois" }, score: { secu: 1 } },
        { label: { child: "Je ne sais pas comment", teen: "Non, je ne sais pas comment", adult: "Non, pas vraiment" }, score: { secu: 0 } },
      ],
    },
    {
      id: "q3", theme: "Logique", kind: "closed",
      text: {
        child: "Aimes-tu résoudre des énigmes et des puzzles ?",
        teen:  "Aimes-tu résoudre des problèmes logiques ?",
        adult: "Êtes-vous à l'aise avec la résolution de problèmes logiques ?",
      },
      options: [
        { label: { child: "J'adore !", teen: "Beaucoup", adult: "Tout à fait" }, score: { logic: 2 } },
        { label: { child: "Ça va", teen: "Un peu", adult: "Moyennement" }, score: { logic: 1 } },
        { label: { child: "Pas trop", teen: "Pas vraiment", adult: "Pas vraiment" }, score: { logic: 0 } },
      ],
    },
    {
      id: "q4", theme: "Création", kind: "closed",
      text: {
        child: "Qu'aimerais-tu fabriquer avec le code ?",
        teen:  "Quel type de projet t'intéresse le plus ?",
        adult: "Quel domaine souhaitez-vous explorer ?",
      },
      options: [
        { label: { child: "Un jeu vidéo", teen: "Un jeu ou une animation", adult: "Jeux & multimédia" }, score: { create: 2, logic: 1 } },
        { label: { child: "Un dessin animé", teen: "Un site web", adult: "Web & applications" }, score: { create: 2 } },
        { label: { child: "Un robot", teen: "Un robot / objet connecté", adult: "Robotique & matériel" }, score: { create: 1, logic: 2 } },
      ],
    },
    {
      id: "q5", theme: "Rythme", kind: "closed",
      text: {
        child: "Préfères-tu apprendre seul·e ou en groupe ?",
        teen:  "Préfères-tu apprendre seul ou en groupe ?",
        adult: "Quel format d'apprentissage privilégiez-vous ?",
      },
      options: [
        { label: { child: "En groupe", teen: "En groupe", adult: "Ateliers en groupe" }, score: { social: 2 } },
        { label: { child: "Tout seul·e", teen: "Seul, à mon rythme", adult: "En autonomie" }, score: { social: 0 } },
        { label: { child: "Les deux", teen: "Les deux", adult: "Format hybride" }, score: { social: 1 } },
      ],
    },
    {
      id: "q6", theme: "Motivation", kind: "open",
      text: {
        child: "En un mot : que veux-tu faire plus tard ?",
        teen:  "En quelques mots, qu'aimerais-tu créer un jour ?",
        adult: "Quel est votre objectif principal en explorant le code ?",
      },
      placeholderKey: "yourAnswer",
    },
  ];

  /* ---------- Recommandations (par profil + score) ---------- */
  const RECOS = {
    enfant: {
      track: "Scratch Junior → Blockly Games",
      tag: "Enfant curieux · apprentissage par le jeu",
      steps: ["Atelier Scratch Junior (6 séances)", "Défis Blockly en groupe", "Mini-projet : ton premier jeu"],
      club: "Club CCC Kids — mercredi après-midi",
    },
    ado: {
      track: "Scratch avancé → Python débutant",
      tag: "Adolescent motivé · logique & création",
      steps: ["Projet jeu sur Scratch avancé", "Initiation Python (algorithmes)", "Hackathon junior CCC"],
      club: "Club CCC Teens — samedi matin",
    },
    parent: {
      track: "Découverte CCC → Atelier parents",
      tag: "Accompagnant · comprendre le numérique",
      steps: ["Visite guidée des parcours CCC", "Atelier « coder avec son enfant »", "Sensibilisation cybersécurité famille"],
      club: "Sessions familles — un samedi par mois",
    },
    visiteur: {
      track: "Parcours Découverte CCC",
      tag: "Visiteur · première approche",
      steps: ["Démo interactive des langages", "Rencontre avec un formateur", "Inscription à une séance d'essai"],
      club: "Portes ouvertes CCC — chaque vendredi",
    },
  };

  /* ---------- Données statistiques (campagne Cybersécurité) ---------- */
  const STATS = {
    campaign: "Cybersécurité",
    participants: 48,
    dropouts: 12,
    completionRate: 75,
    avgTime: "4m 12s",
    cities: [
      { label: "Kinshasa", value: 22 },
      { label: "Lubumbashi", value: 11 },
      { label: "Goma", value: 8 },
      { label: "Bukavu", value: 4 },
      { label: "Matadi", value: 3 },
    ],
    profiles: [
      { label: "Adolescent", value: 20, color: "var(--orange)" },
      { label: "Enfant", value: 18, color: "var(--cyan)" },
      { label: "Parent", value: 6, color: "var(--orange-light)" },
      { label: "Visiteur", value: 4, color: "var(--cyan-light)" },
    ],
    perDay: [
      { d: "Lun", v: 4 }, { d: "Mar", v: 7 }, { d: "Mer", v: 11 },
      { d: "Jeu", v: 6 }, { d: "Ven", v: 9 }, { d: "Sam", v: 8 }, { d: "Dim", v: 3 },
    ],
  };

  /* ============================================================
     Analyseur mini-français — grammaire LL(1) simplifiée
     PHRASE := VERBE (ARTICLE)? (OBJET)?
     ============================================================ */
  const LEX = {
    verbe: {
      "montre": "show", "montrer": "show", "affiche": "show", "afficher": "show", "voir": "show",
      "ajoute": "add", "ajouter": "add", "cree": "add", "créer": "add", "crée": "add",
      "liste": "list", "lister": "list", "list": "list",
      "efface": "clear", "effacer": "clear", "vide": "clear",
      "aide": "help", "aider": "help",
      "exporte": "export", "exporter": "export",
    },
    article: ["le", "la", "les", "l", "un", "une", "des", "du", "de"],
    objet: {
      "stats": "stats", "statistiques": "stats", "statistique": "stats", "tableau": "stats",
      "question": "question", "questions": "question",
      "tout": "all", "toutes": "all", "tous": "all",
      "participants": "participants", "ville": "cities", "villes": "cities",
      "profils": "profiles", "profil": "profiles",
      "csv": "csv", "pdf": "pdf",
      "session": "sessions", "sessions": "sessions",
    },
  };

  // distance de Levenshtein (pour la correction auto)
  function lev(a, b) {
    const m = a.length, n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(
          d[i - 1][j] + 1, d[i][j - 1] + 1,
          d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
    return d[m][n];
  }

  function classify(raw) {
    const w = raw.toLowerCase().replace(/[.,;:!?'’]/g, "");
    if (LEX.verbe[w]) return { type: "verbe", value: w, action: LEX.verbe[w] };
    if (LEX.article.includes(w)) return { type: "article", value: w };
    if (LEX.objet[w]) return { type: "objet", value: w, target: LEX.objet[w] };
    // correction auto : mot proche d'un verbe ou objet connu ?
    let best = null;
    const pool = [
      ...Object.keys(LEX.verbe).map((k) => ({ k, type: "verbe" })),
      ...Object.keys(LEX.objet).map((k) => ({ k, type: "objet" })),
    ];
    for (const c of pool) {
      const dist = lev(w, c.k);
      if (dist <= 2 && (!best || dist < best.dist)) best = { ...c, dist };
    }
    return { type: "inconnu", value: w, suggest: best ? best.k : null, suggestType: best ? best.type : null };
  }

  // Tokenise (pour l'affichage live des tokens colorés)
  function tokenize(line) {
    return line.split(/\s+/).filter(Boolean).map(classify);
  }

  /* Analyse complète d'une commande.
     Renvoie { ok, action, target, level, message, suggestion } */
  function parse(line) {
    const tokens = tokenize(line);
    if (!tokens.length) return { ok: false, level: null, tokens, message: "" };

    const verbe = tokens.find((tk) => tk.type === "verbe");
    const objet = tokens.find((tk) => tk.type === "objet");
    const inconnu = tokens.find((tk) => tk.type === "inconnu");

    // niveau 1 : correction auto possible
    if (inconnu && inconnu.suggest) {
      const fixed = tokens.map((tk) => (tk === inconnu ? inconnu.suggest : tk.value)).join(" ");
      return {
        ok: false, level: "info", tokens,
        message: `Mot inconnu « ${inconnu.value} » — correction proposée :`,
        suggestion: fixed,
      };
    }
    // niveau 3 : verbe absent / totalement inconnu
    if (!verbe) {
      return {
        ok: false, level: "danger", tokens,
        message: "Commande inconnue — veuillez reformuler. Tapez « aide » pour la liste des commandes.",
      };
    }
    // help / clear ne nécessitent pas d'objet
    if (verbe.action === "help")  return { ok: true, action: "help", level: null, tokens };
    if (verbe.action === "clear") return { ok: true, action: "clear", level: null, tokens };

    // niveau 2 : verbe sans objet → commande incomplète + suggestion
    if (!objet) {
      const hint = verbe.action === "show" ? "afficher les statistiques"
        : verbe.action === "list" ? "lister tout"
        : verbe.action === "add" ? "ajouter une question"
        : verbe.action === "export" ? "exporter csv"
        : "afficher les statistiques";
      return {
        ok: false, level: "warning", tokens,
        message: `Commande incomplète — vouliez-vous dire « ${hint} » ?`,
        suggestion: hint,
      };
    }
    return { ok: true, action: verbe.action, target: objet.target, level: null, tokens };
  }

  const SUGGESTED_COMMANDS = ["afficher les statistiques", "lister tout", "ajouter une question", "aide"];

  window.CCC = {
    PROFILES, I18N, t, QUESTIONS, RECOS, STATS,
    LEX, tokenize, parse, classify, lev, SUGGESTED_COMMANDS,
  };
})();
