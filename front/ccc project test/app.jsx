/* ============================================================
   KebaCode CCC — App + moteur d'états + borne
   ============================================================ */
const C = window.CCC;

const PUBLIC_IDLE_STATES = ["ACCUEIL", "SAISIE_NOM", "IDENTIFICATION_PROFIL", "ENQUETE", "RECOMMANDATION"];
const DARK_STATES = ["ACCUEIL", "MODE_FORMATEUR", "FIN_SESSION"];
const SESSION_KEY = "ccc_session_v1";
const RESUMABLE = ["IDENTIFICATION_PROFIL", "ENQUETE", "RECOMMANDATION"];

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && s.name && RESUMABLE.includes(s.state)) return s;
  } catch (e) {}
  return null;
}

function App() {
  const [lang, setLang] = useState("fr");
  const [state, setState] = useState("ACCUEIL");
  const [profile, setProfile] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [userName, setUserName] = useState("");
  const [savedSession, setSavedSession] = useState(() => loadSession());
  const [toasts, setToasts] = useState([]);
  const [helpLevel, setHelpLevel] = useState(0); // 0 none, 1 aide(20s), 2 reformulation(40s)
  const t = (k) => C.t(lang, k);
  const activityNonce = useRef(0);
  const [nonce, setNonce] = useState(0);

  /* --- toasts --- */
  function pushToast(toast) {
    const id = Math.random().toString(36).slice(2);
    setToasts((ts) => [...ts, { ...toast, id }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3400);
  }
  const dismissToast = (id) => setToasts((ts) => ts.filter((x) => x.id !== id));

  /* --- navigation moteur d'états --- */
  function goTo(next) { setState(next); setHelpLevel(0); bump(); }
  function bump() { activityNonce.current++; setNonce((n) => n + 1); }

  function resetSession() {
    setProfile(null); setAnswers([]); setUserName(""); setState("ACCUEIL"); setHelpLevel(0); bump();
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    setSavedSession(null);
  }

  /* --- persistance de session (pour la reprise) --- */
  useEffect(() => {
    if (RESUMABLE.includes(state) && userName) {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          name: userName, profile, answers, state, lang, ts: Date.now(),
        }));
      } catch (e) {}
    }
  }, [state, profile, answers, userName, lang]);

  function resumeSession() {
    const s = savedSession;
    if (!s) return;
    setUserName(s.name); setProfile(s.profile || null); setAnswers(s.answers || []);
    if (s.lang) setLang(s.lang);
    setSavedSession(null);
    setState(s.state); setHelpLevel(0); bump();
  }
  function discardSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    setSavedSession(null);
  }

  /* --- hook d'export PPTX : navigation directe vers un écran --- */
  useEffect(() => {
    window.__cccGoto = (target) => {
      const demoProfile = C.PROFILES[1]; // Adolescent (questions au ton "teen")
      if (["ENQUETE", "RECOMMANDATION"].includes(target)) setProfile(demoProfile);
      setHelpLevel(0);
      setState(target);
      bump();
    };
    return () => { delete window.__cccGoto; };
  }, []);

  /* --- inactivité progressive : 20s aide · 40s reformulation · 60s save · 90s close --- */
  useEffect(() => {
    if (!PUBLIC_IDLE_STATES.includes(state)) { setHelpLevel(0); return; }
    const timers = [
      setTimeout(() => setHelpLevel(1), 20000),
      setTimeout(() => setHelpLevel(2), 40000),
      setTimeout(() => pushToast({ level: "save", msg: t("sessionSaved") }), 60000),
      setTimeout(() => resetSession(), 90000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [state, nonce, lang]);

  // toute interaction repousse l'inactivité
  useEffect(() => {
    const reset = () => { if (helpLevel !== 0) setHelpLevel(0); bump(); };
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => { window.removeEventListener("pointerdown", reset); window.removeEventListener("keydown", reset); };
  }, [helpLevel]);

  const dark = DARK_STATES.includes(state);
  const showProfile = profile && ["ENQUETE", "RECOMMANDATION"].includes(state);
  const showTopbar = state !== "FIN_SESSION";

  /* --- rendu de l'écran courant --- */
  function renderScreen() {
    switch (state) {
      case "ACCUEIL":
        return <ScreenAccueil t={t} lang={lang} onStart={() => goTo("SAISIE_NOM")} onTrainer={() => goTo("MODE_FORMATEUR")}
          savedSession={savedSession} onResume={resumeSession} onDiscard={discardSession} />;
      case "SAISIE_NOM":
        return <ScreenNom t={t} lang={lang} initial={userName} onBack={() => goTo("ACCUEIL")}
          onContinue={(n) => { setUserName(n); goTo("IDENTIFICATION_PROFIL"); }} />;
      case "IDENTIFICATION_PROFIL":
        return <ScreenProfil t={t} lang={lang} onBack={() => goTo("SAISIE_NOM")}
          onSelect={(p) => { setProfile(p); goTo("ENQUETE"); }} />;
      case "ENQUETE":
        return <ScreenEnquete t={t} lang={lang} profile={profile} onBack={() => goTo("IDENTIFICATION_PROFIL")}
          onComplete={(a) => { setAnswers(a); goTo("ANALYSE_REPONSES"); }} />;
      case "ANALYSE_REPONSES":
        return <ScreenAnalyse t={t} onDone={() => goTo("RECOMMANDATION")} />;
      case "RECOMMANDATION":
        return <ScreenRecommandation t={t} lang={lang} profile={profile} answers={answers} userName={userName}
          onRestart={resetSession} onJoin={() => { pushToast({ level: "info", msg: "Bravo ! Un formateur va vous accueillir." }); goTo("FIN_SESSION"); }} />;
      case "MODE_FORMATEUR":
        return <ScreenFormateur t={t} onHome={() => goTo("ACCUEIL")} onOpenStats={() => goTo("STATISTIQUES")} pushToast={pushToast} />;
      case "STATISTIQUES":
        return <ScreenStatistiques t={t} onBack={() => goTo("MODE_FORMATEUR")} pushToast={pushToast} />;
      case "FIN_SESSION":
        return <ScreenFin t={t} onDone={resetSession} />;
      default:
        return null;
    }
  }

  return (
    <div className="stage">
      <div className="app-frame">
        <div className={`screen${dark ? " dark" : ""}`}>
          {showTopbar && (
            <TopBar dark={dark} lang={lang} setLang={setLang} t={t}
              userName={["SAISIE_NOM", "IDENTIFICATION_PROFIL", "ENQUETE", "RECOMMANDATION"].includes(state) ? userName : ""}
              profile={showProfile ? profile : null}
              onClearProfile={() => goTo("IDENTIFICATION_PROFIL")} online={true} />
          )}
          <div className="screen-body">
            {renderScreen()}

            {/* aide contextuelle (inactivité) */}
            {helpLevel > 0 && PUBLIC_IDLE_STATES.includes(state) && (
              <div className="help-bubble">
                <TriangleMark size={24} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{helpLevel === 1 ? t("needHelp") : t("inactivity40")}</div>
                </div>
                <button className="btn btn-cyan" style={{ minHeight: 44, fontSize: 14, padding: "0 16px" }}
                  onClick={() => setHelpLevel(0)}>{t("yesHelp")}</button>
                <button className="hb-close" onClick={() => setHelpLevel(0)} aria-label="Fermer">×</button>
              </div>
            )}

            <ToastStack toasts={toasts} onDismiss={dismissToast} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 07 · FIN DE SESSION ---------- */
function ScreenFin({ t, onDone }) {
  useEffect(() => { const id = setTimeout(onDone, 3600); return () => clearTimeout(id); }, []);
  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 22, background: "var(--black)", color: "#fff" }}>
      <BgTriangles tone="dark" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center", padding: "0 48px" }}>
        <TriangleMark size={56} />
        <h1 style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-.02em", maxWidth: 480, lineHeight: 1.15 }}>{t("finTitle")}</h1>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: 15, color: "rgba(255,255,255,.5)" }}>{t("finSub")}</p>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
