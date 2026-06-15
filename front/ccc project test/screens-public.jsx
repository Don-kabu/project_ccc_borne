/* ============================================================
   KebaCode CCC — Écrans publics
   Accueil · Identification · Enquête · Analyse · Recommandation
   ============================================================ */

/* ---------- 01 · ACCUEIL ---------- */
function ScreenAccueil({ t, lang, onStart, onTrainer, savedSession, onResume, onDiscard }) {
  const [ripple, setRipple] = useState(0);
  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column",
      background: "var(--black)", color: "#fff" }} onClick={() => setRipple((r) => r + 1)}>
      <BgTriangles tone="dark" />
      <div className="scroll-y" style={{ position: "relative", zIndex: 1, flex: 1, minHeight: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: "32px 48px", textAlign: "center", gap: 28 }}>

        {/* gros motif triangle animé = invite tactile */}
        <div style={{ position: "relative", width: 150, height: 150, display: "grid", placeItems: "center", marginBottom: 6 }}>
          <span key={ripple} style={{
            position: "absolute", inset: 0, borderRadius: "50%",
            border: "2px solid var(--orange)", animation: "ripple 1.6s ease-out infinite",
          }} />
          <span style={{
            position: "absolute", inset: 18, borderRadius: "50%",
            border: "2px solid rgba(0,174,203,.5)", animation: "ripple 1.6s ease-out .4s infinite",
          }} />
          <div style={{
            width: 0, height: 0, marginLeft: 14,
            borderTop: "34px solid transparent", borderBottom: "34px solid transparent",
            borderLeft: "56px solid var(--orange)",
            filter: "drop-shadow(0 8px 20px rgba(232,119,34,.5))",
          }} />
        </div>

        <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, letterSpacing: ".22em",
          color: "var(--cyan-light)", textTransform: "uppercase" }}>Fondation Children Coding Club</div>
        <h1 style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-.02em", maxWidth: 560 }}>
          {t("welcome")}
        </h1>
        <p style={{ fontSize: 20, color: "rgba(255,255,255,.7)", maxWidth: 460, lineHeight: 1.5 }}>{t("tagline")}</p>

        <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "rgba(255,255,255,.45)",
          marginTop: 4, animation: "pulse 2.4s ease-in-out infinite" }}>
          ▸ {t("tapToStart")}
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1, flex: "none", padding: "0 48px 40px", display: "flex", flexDirection: "column", gap: 14 }}>
        {savedSession && (
          <div onClick={(e) => e.stopPropagation()} style={{ background: "rgba(0,174,203,.12)", border: "1.5px solid rgba(0,174,203,.4)",
            borderRadius: "var(--r-md)", padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, marginBottom: 4 }}>
            <span style={{ width: 38, height: 38, borderRadius: "50%", flex: "none", background: "var(--cyan)", color: "#06343b",
              display: "grid", placeItems: "center", fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 16 }}>
              {(savedSession.name || "?").charAt(0).toUpperCase()}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, color: "var(--cyan-light)" }}>{t("resumeFor")}</div>
              <div style={{ fontSize: 18, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{savedSession.name}</div>
            </div>
            <button className="btn btn-cyan" style={{ minHeight: 48, fontSize: 15, padding: "0 18px" }}
              onClick={(e) => { e.stopPropagation(); onResume(); }}>{t("resumeBtn")} →</button>
            <button className="hb-close" style={{ color: "#fff", opacity: .6 }} aria-label={t("newSession")}
              onClick={(e) => { e.stopPropagation(); onDiscard(); }}>×</button>
          </div>
        )}
        <Btn variant="primary" block lg onClick={(e) => { e.stopPropagation(); onStart(); }}>{t("startSurvey")} →</Btn>
        <Btn variant="secondary" block onClick={(e) => { e.stopPropagation(); onTrainer(); }}
          style={{ background: "rgba(255,255,255,.06)", color: "#fff", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.18)" }}>
          {t("trainerMode")}
        </Btn>
      </div>

      <style>{`
        @keyframes ripple { 0% { transform: scale(.6); opacity: .9; } 100% { transform: scale(1.6); opacity: 0; } }
        @keyframes pulse { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}

/* ---------- 02 · SAISIE DU NOM ---------- */
function ScreenNom({ t, lang, initial, onContinue, onBack }) {
  const [name, setName] = useState(initial || "");
  const rows = [
    ["A","Z","E","R","T","Y","U","I","O","P"],
    ["Q","S","D","F","G","H","J","K","L","M"],
    ["W","X","C","V","B","N","'","-"],
  ];
  const valid = name.trim().length >= 2;
  function tap(k) { setName((s) => (s + (s.length === 0 ? k : k.toLowerCase())).slice(0, 24)); }
  function space() { setName((s) => (s.length && s.length < 24 ? s + " " : s)); }
  function del() { setName((s) => s.slice(0, -1)); }

  const keyStyle = { minWidth: 0, flex: 1, minHeight: 56, borderRadius: 12, background: "var(--white)",
    boxShadow: "0 1px 2px rgba(26,26,26,.12)", fontSize: 20, fontWeight: 600, fontFamily: "var(--font-ui)",
    display: "grid", placeItems: "center", userSelect: "none" };

  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column", background: "var(--white)" }}>
      <BgTriangles tone="light" />
      <div style={{ position: "relative", zIndex: 1, padding: "36px 40px 0", flex: "none" }}>
        <button className="btn btn-ghost" style={{ minHeight: 44, padding: "0 12px 0 8px", marginLeft: -8, fontSize: 16 }} onClick={onBack}>← {t("back")}</button>
        <h1 style={{ fontSize: 30, fontWeight: 600, marginTop: 14, letterSpacing: "-.02em" }}>{t("nameQ")}</h1>
        <p style={{ fontSize: 16, color: "var(--ink-soft)", marginTop: 6 }}>{t("nameHint")}</p>
      </div>

      {/* champ saisie */}
      <div className="scroll-y" style={{ position: "relative", zIndex: 1, flex: 1, padding: "22px 40px 0", display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, border: "2.5px solid var(--orange)", borderRadius: "var(--r-md)",
          padding: "0 18px", minHeight: 76, background: "var(--orange-pale)" }}>
          <span style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent",
            borderLeft: "18px solid var(--orange)", flex: "none" }} />
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 24))}
            placeholder={t("namePlaceholder")} autoFocus
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 26, fontWeight: 600, color: "var(--ink)" }} />
          {name && <button onClick={() => setName("")} className="hb-close" style={{ fontSize: 22, color: "var(--ink-faint)" }} aria-label="Effacer">×</button>}
        </div>
      </div>

      {/* clavier tactile à l'écran */}
      <div style={{ position: "relative", zIndex: 1, flex: "none", padding: "16px 24px 0", display: "flex", flexDirection: "column", gap: 8 }}>
        {rows.map((row, ri) => (
          <div key={ri} style={{ display: "flex", gap: 7, padding: ri === 1 ? "0 18px" : ri === 2 ? "0 40px" : 0 }}>
            {row.map((k) => (
              <button key={k} onClick={() => tap(k)} style={keyStyle}
                onMouseDown={(e) => e.preventDefault()}>{k}</button>
            ))}
          </div>
        ))}
        <div style={{ display: "flex", gap: 7 }}>
          <button onClick={space} style={{ ...keyStyle, flex: 5, fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--ink-soft)" }}
            onMouseDown={(e) => e.preventDefault()}>espace</button>
          <button onClick={del} style={{ ...keyStyle, flex: 2, background: "var(--gray)", fontSize: 22 }}
            onMouseDown={(e) => e.preventDefault()}>⌫</button>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1, flex: "none", padding: "16px 40px 36px", display: "flex", gap: 12 }}>
        <Btn variant="ghost" onClick={() => onContinue("")} style={{ flex: "none", minWidth: 150 }}>{t("skipName")}</Btn>
        <Btn variant={valid ? "primary" : "secondary"} onClick={() => valid && onContinue(name.trim())}
          style={{ flex: 1, ...(valid ? {} : { opacity: .5, cursor: "not-allowed" }) }}>{t("continueBtn")} →</Btn>
      </div>
    </div>
  );
}

/* ---------- 03 · IDENTIFICATION PROFIL ---------- */
function ScreenProfil({ t, lang, onSelect, onBack }) {
  const C = window.CCC;
  const selectLabel = lang === "en" ? "Select" : lang === "sw" ? "Chagua" : lang === "ln" ? "Pona" : "Choisir";
  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column", background: "var(--white)" }}>
      <BgTriangles tone="light" />
      <div style={{ position: "relative", zIndex: 1, padding: "36px 40px 0", flex: "none" }}>
        <button className="btn btn-ghost" style={{ minHeight: 44, padding: "0 12px 0 8px", marginLeft: -8, fontSize: 16 }} onClick={onBack}>← {t("back")}</button>
        <h1 style={{ fontSize: 30, fontWeight: 600, marginTop: 14, letterSpacing: "-.02em" }}>{t("profileQ")}</h1>
        <p style={{ fontSize: 16, color: "var(--ink-soft)", marginTop: 6 }}>{t("profileHint")}</p>
      </div>

      <div className="scroll-y" style={{ position: "relative", zIndex: 1, flex: 1, padding: "22px 40px 32px" }}>
        <div className="profile-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {C.PROFILES.map((p, i) => {
            const accent = i % 2 === 0 ? "var(--orange)" : "var(--cyan)";
            const tint = i % 2 === 0 ? "var(--orange-pale)" : "var(--cyan-pale)";
            return (
              <div key={p.id} className="profile-tile"
                style={{ position: "relative", background: "var(--white)", borderRadius: "var(--r-lg)",
                  boxShadow: "inset 0 0 0 1.5px rgba(26,26,26,.1)", overflow: "hidden",
                  display: "flex", flexDirection: "column", transition: "transform .14s, box-shadow .2s" }}>
                {/* photo de la tranche d'âge — à remplir par glisser-déposer */}
                <image-slot
                  id={`ccc-profile-${p.id}`}
                  shape="rect"
                  placeholder={`Photo · ${p.label.fr}`}
                  style={{ display: "block", width: "100%", height: "152px", flex: "none" }}
                ></image-slot>
                <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 42, height: 42, borderRadius: 12, background: tint, flex: "none",
                      display: "grid", placeItems: "center" }}>
                      <span style={{ width: 0, height: 0, borderLeft: "11px solid transparent", borderRight: "11px solid transparent",
                        borderBottom: `18px solid ${accent}` }} />
                    </span>
                    <span>
                      <span style={{ display: "block", fontSize: 19, fontWeight: 600 }}>{p.label[lang] || p.label.fr}</span>
                      {p.age && <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--ink-faint)", marginTop: 2 }}>{p.age} ans</span>}
                    </span>
                  </div>
                  <Btn variant={i % 2 === 0 ? "primary" : "cyan"} block onClick={() => onSelect(p)}
                    style={{ minHeight: 50, fontSize: 16, marginTop: "auto" }}>{selectLabel} →</Btn>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <style>{`
        .profile-tile:hover { transform: translateY(-3px); box-shadow: inset 0 0 0 2px var(--orange), 0 12px 28px rgba(26,26,26,.1); }
      `}</style>
    </div>
  );
}

/* ---------- 03 · ENQUÊTE ADAPTATIVE ---------- */
function ScreenEnquete({ t, lang, profile, onComplete, onBack }) {
  const C = window.CCC;
  const tone = profile ? profile.tone : "teen";
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [openText, setOpenText] = useState("");
  const [customOn, setCustomOn] = useState(false);   // "autre" sur question fermée
  const [custom, setCustom] = useState("");

  const q = C.QUESTIONS[idx];
  const isOpen = q.kind === "open";
  const total = C.QUESTIONS.length;
  const customValid = customOn && custom.trim().length > 0;
  const canNext = isOpen ? openText.trim().length > 0 : (selected !== null || customValid);

  function commit() {
    let ans;
    if (isOpen) ans = { qid: q.id, value: openText.trim(), free: true };
    else if (customValid) ans = { qid: q.id, value: custom.trim(), free: true, score: {} };
    else ans = { qid: q.id, value: q.options[selected].label[tone] || q.options[selected].label.teen, score: q.options[selected].score };
    const nextAnswers = [...answers, ans];
    if (idx + 1 >= total) { onComplete(nextAnswers); return; }
    setAnswers(nextAnswers);
    setIdx(idx + 1); reset();
  }
  function reset() { setSelected(null); setOpenText(""); setCustomOn(false); setCustom(""); }
  function back() {
    if (idx === 0) { onBack(); return; }
    setIdx(idx - 1); setAnswers(answers.slice(0, -1)); reset();
  }

  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column",
      background: "var(--cyan-pale)" }}>
      <div style={{ padding: "32px 40px 0", display: "flex", alignItems: "center", gap: 16 }}>
        <button className="btn btn-ghost" style={{ minHeight: 44, padding: "0 12px 0 8px", marginLeft: -8, fontSize: 16 }} onClick={back}>← {t("back")}</button>
        <div style={{ flex: 1 }} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--white)",
          padding: "8px 14px", borderRadius: 999, fontSize: 14, fontWeight: 600, color: "var(--cyan)" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--cyan)" }} />{q.theme}
        </span>
      </div>

      <div style={{ padding: "28px 40px 0" }}>
        <ProgressBar current={idx + 1} total={total} label={`Q ${idx + 1}/${total}`} />
      </div>

      {/* carte question */}
      <div style={{ flex: 1, padding: "28px 40px", display: "flex", flexDirection: "column", minHeight: 0 }}>
        <div key={q.id} className="card fade-enter" style={{ flex: 1, minHeight: 0, padding: 0, display: "flex", flexDirection: "column",
          borderLeft: "6px solid var(--cyan)", overflow: "hidden" }}>
          <div style={{ padding: "30px 30px 0", flex: "none" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--cyan)", marginBottom: 14 }}>
              {t("question")} {idx + 1}/{total}
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.25, letterSpacing: "-.01em", textWrap: "pretty" }}>
              {q.text[tone] || q.text.teen}
            </h2>
          </div>

          <div className="scroll-y" style={{ flex: 1, padding: "24px 30px 30px", display: "flex", flexDirection: "column", gap: 12 }}>
            {isOpen ? (
              <textarea value={openText} onChange={(e) => setOpenText(e.target.value)}
                placeholder={t(q.placeholderKey)} autoFocus
                style={{ flex: 1, minHeight: 160, resize: "none", border: "2px solid var(--cyan-light)",
                  borderRadius: "var(--r-md)", padding: 18, fontSize: 19, lineHeight: 1.5, background: "var(--cyan-pale)" }} />
            ) : (
              <React.Fragment>
                {q.options.map((opt, i) => {
                  const on = selected === i && !customOn;
                  return (
                    <button key={i} onClick={() => { setSelected(i); setCustomOn(false); }}
                      style={{ display: "flex", alignItems: "center", gap: 16, width: "100%", textAlign: "left",
                        minHeight: 64, padding: "0 20px", borderRadius: "var(--r-md)", fontSize: 18, fontWeight: 500,
                        background: on ? "var(--orange-pale)" : "var(--gray)",
                        boxShadow: on ? "inset 0 0 0 2.5px var(--orange)" : "inset 0 0 0 1.5px transparent",
                        transition: "background .15s, box-shadow .15s" }}
                      onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = "var(--cyan-pale)"; }}
                      onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = "var(--gray)"; }}>
                      <span style={{ width: 26, height: 26, borderRadius: "50%", flex: "none",
                        border: on ? "8px solid var(--orange)" : "2px solid var(--ink-faint)", transition: "border .15s" }} />
                      {opt.label[tone] || opt.label.teen}
                    </button>
                  );
                })}

                {/* Réponse libre : l'utilisateur écrit la sienne */}
                {!customOn ? (
                  <button onClick={() => { setCustomOn(true); setSelected(null); }}
                    style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", textAlign: "left",
                      minHeight: 60, padding: "0 20px", borderRadius: "var(--r-md)", fontSize: 17, fontWeight: 500,
                      color: "var(--cyan)", background: "transparent", boxShadow: "inset 0 0 0 2px var(--cyan-light)",
                      borderStyle: "dashed" }}>
                    <span style={{ fontSize: 20 }}>✎</span>
                    {lang === "en" ? "Other — write my own answer" : "Autre — j’écris ma réponse"}
                  </button>
                ) : (
                  <div style={{ boxShadow: "inset 0 0 0 2.5px var(--cyan)", borderRadius: "var(--r-md)", padding: 14, background: "var(--cyan-pale)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "var(--cyan)" }}>✎ {lang === "en" ? "Your answer" : "Votre réponse"}</span>
                      <div style={{ flex: 1 }} />
                      <button onClick={() => { setCustomOn(false); setCustom(""); }}
                        style={{ fontSize: 13, color: "var(--ink-soft)", padding: "4px 8px" }}>{lang === "en" ? "cancel" : "annuler"}</button>
                    </div>
                    <textarea value={custom} onChange={(e) => setCustom(e.target.value)} autoFocus
                      placeholder={t("yourAnswer")} rows={3}
                      style={{ width: "100%", resize: "none", border: "none", outline: "none", background: "var(--white)",
                        borderRadius: 12, padding: 14, fontSize: 18, lineHeight: 1.5 }} />
                  </div>
                )}
              </React.Fragment>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 40px 40px" }}>
        <Btn variant={canNext ? "primary" : "secondary"} block lg disabled={!canNext}
          onClick={commit} style={!canNext ? { opacity: .5, cursor: "not-allowed" } : {}}>
          {idx + 1 >= total ? "Terminer →" : t("next") + " →"}
        </Btn>
      </div>
    </div>
  );
}

/* ---------- 04 · ANALYSE DES RÉPONSES ---------- */
function ScreenAnalyse({ t, onDone }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2300);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 30, background: "var(--gray)" }}>
      <BgTriangles tone="light" />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Loader label={t("computing")} />
        <h2 style={{ fontSize: 24, fontWeight: 600 }}>{t("analyzing")}</h2>
      </div>
    </div>
  );
}

/* ---------- 05 · RECOMMANDATION ---------- */
function buildRecoPrint({ reco, profile, answers, lang, tone, userName }) {
  const C = window.CCC;
  const dateStr = new Date().toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const profLabel = profile ? (profile.label[lang] || profile.label.fr) : "Visiteur";
  const who = userName ? `${userName} · ${profLabel}` : profLabel;
  const ansRows = (answers || []).map((a) => {
    const q = C.QUESTIONS.find((x) => x.id === a.qid);
    const qtext = q ? (q.text[tone] || q.text.teen || q.text.adult) : a.qid;
    return `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#5c5a55;width:55%">${qtext}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600">${a.value}</td></tr>`;
  }).join("");
  const steps = reco.steps.map((s, i) => `<li style="margin:6px 0"><b style="color:#E87722">${i + 1}.</b> ${s}</li>`).join("");

  return `
    <div style="max-width:720px;margin:0 auto;font-family:'Space Grotesk',sans-serif;color:#1a1a1a">
      <div style="display:flex;align-items:center;gap:12px;border-bottom:3px solid #E87722;padding-bottom:14px">
        <div style="width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-bottom:22px solid #E87722"></div>
        <div style="font-size:20px;font-weight:700">KebaCode <span style="color:#E87722">CCC</span></div>
        <div style="margin-left:auto;font-family:'Space Mono',monospace;font-size:12px;color:#908d86">${dateStr}</div>
      </div>
      <div style="font-family:'Space Mono',monospace;font-size:12px;letter-spacing:.14em;color:#E87722;margin-top:22px">PARCOURS RECOMMANDÉ</div>
      <h1 style="font-size:28px;margin:6px 0 4px">${reco.track}</h1>
      <div style="display:inline-block;background:#E5F7FB;color:#0a4a55;padding:5px 12px;border-radius:999px;font-size:13px;font-weight:600">${reco.tag}</div>
      <p style="font-family:'Space Mono',monospace;font-size:12px;color:#908d86;margin-top:10px">Profil : ${who}</p>

      <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#5c5a55;margin-top:26px">Étapes recommandées</h2>
      <ol style="list-style:none;padding:0;font-size:15px">${steps}</ol>

      <div style="background:#E5F7FB;color:#0a4a55;border-radius:12px;padding:12px 16px;margin-top:14px;font-size:14px">▸ ${reco.club}</div>

      ${ansRows ? `<h2 style="font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#5c5a55;margin-top:26px">Vos réponses</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px">${ansRows}</table>` : ""}

      <p style="margin-top:30px;font-family:'Space Mono',monospace;font-size:11px;color:#908d86;border-top:1px solid #eee;padding-top:12px">
        Fondation Children Coding Club — Borne KebaCode CCC · Document généré automatiquement.
      </p>
    </div>`;
}

function ScreenRecommandation({ t, lang, profile, answers, userName, onRestart, onJoin }) {
  const C = window.CCC;
  const reco = C.RECOS[profile ? profile.id : "visiteur"];
  const tone = profile ? profile.tone : "teen";
  const dlLabel = lang === "en" ? "Download as PDF" : "Télécharger en PDF";

  function downloadPDF() {
    const region = document.getElementById("print-region");
    if (region) region.innerHTML = buildRecoPrint({ reco, profile, answers, lang, tone, userName });
    window.print();
  }
  return (
    <div className="fade-enter" style={{ flex: 1, position: "relative", display: "flex", flexDirection: "column",
      background: "linear-gradient(165deg, var(--orange-pale) 0%, #fff 42%, var(--cyan-pale) 100%)" }}>
      <BgTriangles tone="light" />
      <div className="scroll-y" style={{ position: "relative", zIndex: 1, flex: 1, padding: "44px 40px 0" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: "var(--font-mono)",
          fontSize: 14, letterSpacing: ".14em", color: "var(--orange)", fontWeight: 700 }}>
          ✦ {t("recommended")}
        </div>

        <div className="card" style={{ marginTop: 20, padding: 30, boxShadow: "var(--shadow-pop)" }}>
          <h1 style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.18, letterSpacing: "-.02em", textWrap: "balance" }}>
            {reco.track}
          </h1>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 14,
            background: "var(--cyan-pale)", color: "#0a4a55", padding: "7px 14px", borderRadius: 999, fontSize: 14, fontWeight: 600 }}>
            {reco.tag}
          </div>
          <p style={{ fontSize: 14, color: "var(--ink-faint)", marginTop: 14, fontFamily: "var(--font-mono)" }}>
            {t("basedOn")} · {profile ? (profile.label[lang] || profile.label.fr) : ""}
          </p>

          <div style={{ marginTop: 26 }}>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-soft)", marginBottom: 14 }}>
              {t("nextSteps")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {reco.steps.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px",
                  background: "var(--gray)", borderRadius: "var(--r-md)" }}>
                  <span style={{ width: 30, height: 30, borderRadius: 9, flex: "none", background: "var(--orange)", color: "#fff",
                    display: "grid", placeItems: "center", fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 14 }}>{i + 1}</span>
                  <span style={{ fontSize: 16 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 22, padding: "14px 16px", borderRadius: "var(--r-md)", background: "var(--cyan-pale)",
            display: "flex", alignItems: "center", gap: 12, fontSize: 15, color: "#0a4a55" }}>
            <TriangleMark size={22} /> {reco.club}
          </div>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1, padding: "20px 40px 40px", display: "flex", flexDirection: "column", gap: 12 }}>
        <Btn variant="primary" block lg onClick={onJoin}>{t("joinCCC")}</Btn>
        <div style={{ display: "flex", gap: 12 }}>
          <Btn variant="secondary" onClick={downloadPDF} style={{ flex: 1 }}>↓ {dlLabel}</Btn>
          <Btn variant="ghost" onClick={onRestart} style={{ flex: "none", minWidth: 130 }}>↺ {t("restart")}</Btn>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  ScreenAccueil, ScreenNom, ScreenProfil, ScreenEnquete, ScreenAnalyse, ScreenRecommandation,
});
