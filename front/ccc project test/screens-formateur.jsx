/* ============================================================
   KebaCode CCC — Écrans formateur
   Terminal mini-français (analyseur LL(1)) + Statistiques
   ============================================================ */

/* token coloré pour l'analyse visible (état ANALYSE_COMMANDE) */
function Tok({ tk }) {
  const map = {
    verbe:   { color: "var(--term-orange)", title: "verbe" },
    objet:   { color: "var(--term-cyan)", title: "objet" },
    article: { color: "var(--term-muted)", title: "article" },
    inconnu: { color: "var(--term-red)", title: "inconnu" },
  };
  const s = map[tk.type] || map.inconnu;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <span style={{ color: s.color, fontWeight: 700,
        textDecoration: tk.type === "inconnu" ? "underline wavy var(--term-red)" : "none" }}>{tk.value}</span>
      <span style={{ fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: "rgba(255,255,255,.3)" }}>{s.title}</span>
    </span>
  );
}

/* ---------- Tableau de bord compact rendu dans le terminal ---------- */
function MiniDash({ onOpen, t }) {
  const S = window.CCC.STATS;
  return (
    <div style={{ marginTop: 8, border: "1px solid var(--term-line)", borderRadius: 12, padding: 16, background: "#121212" }}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 14 }}>
        {[["participants", S.participants, "var(--term-orange)"], ["dropouts", S.dropouts, "var(--term-cyan)"],
          ["completion", S.completionRate + "%", "var(--term-orange)"], ["avgTime", S.avgTime, "var(--term-cyan)"]].map(([k, v, c]) => (
          <div key={k}>
            <div style={{ color: c, fontWeight: 700, fontSize: 22 }}>{v}</div>
            <div style={{ color: "var(--term-muted)", fontSize: 11 }}>{t(k)}</div>
          </div>
        ))}
      </div>
      <button onClick={onOpen} style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--term-cyan)",
        border: "1px solid var(--term-cyan)", borderRadius: 8, padding: "8px 14px", background: "transparent" }}>
        ▸ {t("openStats")}
      </button>
    </div>
  );
}

/* ---------- Formulaire "ajouter une question" inline ---------- */
function AddQuestionForm({ onDone }) {
  const [theme, setTheme] = useState("Cybersécurité");
  const [text, setText] = useState("");
  const themes = ["Cybersécurité", "Logique", "Création", "Découverte"];
  return (
    <div style={{ marginTop: 8, border: "1px solid var(--term-line)", borderRadius: 12, padding: 16, background: "#121212" }}>
      <div style={{ color: "var(--term-muted)", fontSize: 12, marginBottom: 10 }}>// nouvelle question · thème + intitulé</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        {themes.map((th) => (
          <button key={th} onClick={() => setTheme(th)} style={{ fontFamily: "var(--font-mono)", fontSize: 12,
            padding: "6px 12px", borderRadius: 999, border: "1px solid " + (theme === th ? "var(--term-cyan)" : "var(--term-line)"),
            color: theme === th ? "var(--term-cyan)" : "var(--term-muted)", background: "transparent" }}>{th}</button>
        ))}
      </div>
      <input value={text} onChange={(e) => setText(e.target.value)} autoFocus
        placeholder="Intitulé de la question…"
        style={{ width: "100%", background: "#0A0A0A", border: "1px solid var(--term-line)", borderRadius: 8,
          color: "#fff", fontFamily: "var(--font-mono)", fontSize: 14, padding: "12px 14px" }} />
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button onClick={() => text.trim() && onDone({ theme, text: text.trim() })}
          style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "#06343b", background: "var(--term-cyan)",
            border: "none", borderRadius: 8, padding: "9px 16px", fontWeight: 700, opacity: text.trim() ? 1 : .5 }}>+ enregistrer</button>
        <button onClick={() => onDone(null)} style={{ fontFamily: "var(--font-mono)", fontSize: 13,
          color: "var(--term-muted)", background: "transparent", border: "none", padding: "9px 8px" }}>annuler</button>
      </div>
    </div>
  );
}

/* ============================================================
   MODE FORMATEUR — Terminal
   ============================================================ */
function ScreenFormateur({ t, onHome, onOpenStats, pushToast }) {
  const C = window.CCC;
  const [input, setInput] = useState("");
  const [history, setHistory] = useState(() => ([
    { kind: "system", node: "KebaCode Terminal v1.0 — moteur d'analyse mini-français (LL1)" },
    { kind: "system", node: "Tapez « aide » pour voir les commandes disponibles." },
  ]));
  const [addMode, setAddMode] = useState(false);
  const [lastCmd, setLastCmd] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const liveTokens = input.trim() ? C.tokenize(input) : [];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history, addMode]);

  function append(entry) { setHistory((h) => [...h, entry]); }

  function execute(action, target) {
    if (action === "help") {
      append({ kind: "out", node: (
        <div>
          <div style={{ color: "var(--term-muted)", marginBottom: 6 }}>// commandes disponibles</div>
          {[["afficher les statistiques", "tableau de bord de la campagne"],
            ["lister tout", "questions & campagnes actives"],
            ["ajouter une question", "créer une question d'enquête"],
            ["exporter csv", "export des données"],
            ["effacer", "vider le terminal"]].map(([c, d]) => (
            <div key={c} style={{ display: "flex", gap: 14 }}>
              <span style={{ color: "var(--term-orange)", minWidth: 220 }}>{c}</span>
              <span style={{ color: "var(--term-muted)" }}>{d}</span>
            </div>
          ))}
        </div>
      ) });
      return;
    }
    if (action === "clear") { setHistory([]); return; }
    if (action === "show") {
      if (target === "cities" || target === "participants") {
        append({ kind: "out", node: (
          <div style={{ marginTop: 8, padding: 16, background: "#121212", borderRadius: 12, border: "1px solid var(--term-line)" }}>
            <div style={{ color: "var(--term-muted)", fontSize: 12, marginBottom: 12 }}>// participants par ville</div>
            <div style={{ filter: "saturate(1.1)" }}><BarChart data={C.STATS.cities} accent="var(--term-orange)" /></div>
          </div>
        ) });
      } else if (target === "profiles") {
        append({ kind: "out", node: (
          <div style={{ marginTop: 8, padding: 16, background: "#121212", borderRadius: 12, border: "1px solid var(--term-line)", color: "#fff" }}>
            <div style={{ color: "var(--term-muted)", fontSize: 12, marginBottom: 12 }}>// répartition par profil</div>
            <Donut data={C.STATS.profiles} />
          </div>
        ) });
      } else {
        append({ kind: "out", node: <span>Campagne : <b style={{ color: "var(--term-orange)" }}>{C.STATS.campaign}</b> · {C.STATS.participants} participants · {C.STATS.dropouts} abandons</span> });
        append({ kind: "out", node: <MiniDash onOpen={onOpenStats} t={t} /> });
      }
      return;
    }
    if (action === "list") {
      append({ kind: "out", node: (
        <div>
          <div style={{ color: "var(--term-muted)", marginBottom: 6 }}>// 6 questions · 1 campagne active</div>
          {C.QUESTIONS.map((q, i) => (
            <div key={q.id} style={{ display: "flex", gap: 12 }}>
              <span style={{ color: "var(--term-cyan)" }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ color: "var(--term-orange)", minWidth: 130 }}>{q.theme}</span>
              <span style={{ color: "rgba(255,255,255,.75)" }}>{(q.text.teen || q.text.adult).slice(0, 42)}…</span>
            </div>
          ))}
        </div>
      ) });
      return;
    }
    if (action === "add") { setAddMode(true); return; }
    if (action === "export") {
      append({ kind: "out", node: <span style={{ color: "var(--term-cyan)" }}>✓ Export {target === "pdf" ? "PDF" : "CSV"} généré — campagne_cybersecurite.{target === "pdf" ? "pdf" : "csv"}</span> });
      pushToast({ level: "save", msg: t("sessionSaved") });
      return;
    }
  }

  function submit(raw) {
    const line = (raw !== undefined ? raw : input).trim();
    if (!line) return;
    setLastCmd(line);
    append({ kind: "input", text: line });
    const res = C.parse(line);
    // affichage de l'analyse (tokens) — état ANALYSE_COMMANDE
    append({ kind: "analyse", tokens: res.tokens });
    if (res.ok) {
      execute(res.action, res.target);
    } else if (res.level) {
      append({ kind: "error", level: res.level, message: res.message, suggestion: res.suggestion });
      if (res.level === "warning") pushToast({ level: "warning", msg: "Commande incomplète" });
      if (res.level === "danger") pushToast({ level: "danger", msg: "Commande inconnue" });
    }
    setInput("");
  }

  function onKey(e) {
    if (e.key === "Enter") submit();
    else if (e.key === "ArrowUp" && lastCmd) { e.preventDefault(); setInput(lastCmd); }
  }

  return (
    <div className="fade-enter dark" style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--term-bg)", color: "#fff" }}>
      {/* barre formateur */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 28px", borderBottom: "1px solid var(--term-line)" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--term-orange)", display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--term-orange)", boxShadow: "0 0 8px var(--term-orange)" }} />
          MODE_FORMATEUR
        </span>
        <div style={{ flex: 1 }} />
        <button onClick={onOpenStats} style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--term-cyan)",
          border: "1px solid var(--term-line)", borderRadius: 8, padding: "8px 14px" }}>▦ {t("stats")}</button>
        <button onClick={onHome} style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--term-muted)",
          border: "1px solid var(--term-line)", borderRadius: 8, padding: "8px 14px" }}>✕ Quitter</button>
      </div>

      {/* sortie terminal */}
      <div ref={scrollRef} className="scroll-y" style={{ flex: 1, padding: 28, fontFamily: "var(--font-mono)", fontSize: 15, lineHeight: 1.65 }}>
        {history.map((e, i) => {
          if (e.kind === "system") return <div key={i} style={{ color: "var(--term-muted)" }}>{e.node}</div>;
          if (e.kind === "input") return (
            <div key={i} style={{ marginTop: 10 }}>
              <span style={{ color: "var(--term-orange)" }}>kebacode&gt;</span> <span style={{ color: "#fff" }}>{e.text}</span>
            </div>
          );
          if (e.kind === "analyse") return (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 14, margin: "8px 0 4px", padding: "8px 12px",
              background: "rgba(0,174,203,.06)", borderRadius: 8, border: "1px dashed rgba(79,216,240,.25)" }}>
              <span style={{ color: "var(--term-muted)", fontSize: 11, paddingTop: 2 }}>analyse&nbsp;LL(1)&nbsp;▸</span>
              <span style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>{e.tokens.map((tk, j) => <Tok key={j} tk={tk} />)}</span>
            </div>
          );
          if (e.kind === "out") return <div key={i} style={{ color: "rgba(255,255,255,.9)", marginTop: 2 }}>{e.node}</div>;
          if (e.kind === "error") {
            const col = e.level === "danger" ? "var(--term-red)" : e.level === "warning" ? "var(--term-orange)" : "var(--term-cyan)";
            const ico = e.level === "danger" ? "✕" : e.level === "warning" ? "⚠" : "ℹ";
            return (
              <div key={i} style={{ marginTop: 6, padding: "10px 14px", borderLeft: `3px solid ${col}`,
                background: "rgba(255,255,255,.03)", borderRadius: "0 8px 8px 0" }}>
                <span style={{ color: col }}>{ico} {e.message}</span>
                {e.suggestion && (
                  <button onClick={() => submit(e.suggestion)} style={{ marginLeft: 10, color: "#06343b", background: "var(--term-cyan)",
                    border: "none", borderRadius: 6, padding: "4px 10px", fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700 }}>
                    ↵ {e.suggestion}
                  </button>
                )}
              </div>
            );
          }
          return null;
        })}

        {addMode && (
          <AddQuestionForm onDone={(data) => {
            setAddMode(false);
            if (data) {
              append({ kind: "out", node: <span style={{ color: "var(--term-cyan)" }}>✓ Question ajoutée — [{data.theme}] « {data.text} »</span> });
              pushToast({ level: "save", msg: t("sessionSaved") });
            } else {
              append({ kind: "out", node: <span style={{ color: "var(--term-muted)" }}>// ajout annulé</span> });
            }
            inputRef.current && inputRef.current.focus();
          }} />
        )}
      </div>

      {/* ligne de saisie + analyse live */}
      {!addMode && (
        <div style={{ borderTop: "1px solid var(--term-line)", padding: "16px 28px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--term-orange)", fontSize: 16 }}>kebacode&gt;</span>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
              placeholder={t("typeCommand")} autoFocus spellCheck={false}
              style={{ flex: 1, background: "transparent", border: "none", color: "#fff",
                fontFamily: "var(--font-mono)", fontSize: 16, outline: "none", caretColor: "var(--term-orange)" }} />
            <span style={{ width: 10, height: 20, background: "var(--term-orange)", animation: "blink 1s steps(1) infinite" }} />
          </div>

          {/* analyse live des tokens */}
          {liveTokens.length > 0 && (
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 12, paddingLeft: 4 }}>
              {liveTokens.map((tk, j) => <Tok key={j} tk={tk} />)}
            </div>
          )}

          {/* suggestions tappables */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--term-muted)", alignSelf: "center" }}>{t("suggestions")} :</span>
            {C.SUGGESTED_COMMANDS.map((c) => (
              <button key={c} onClick={() => submit(c)} style={{ fontFamily: "var(--font-mono)", fontSize: 12.5,
                color: "var(--term-cyan)", border: "1px solid var(--term-line)", borderRadius: 999, padding: "6px 13px", background: "transparent" }}>{c}</button>
            ))}
          </div>
        </div>
      )}
      <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
    </div>
  );
}

/* ============================================================
   STATISTIQUES — tableau de bord (blanc, graphiques orange/cyan)
   ============================================================ */
function ScreenStatistiques({ t, onBack, pushToast }) {
  const S = window.CCC.STATS;
  return (
    <div className="fade-enter" style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--white)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "26px 36px 0" }}>
        <button className="btn btn-ghost" style={{ minHeight: 44, padding: "0 12px 0 8px", marginLeft: -8, fontSize: 16 }} onClick={onBack}>← Terminal</button>
        <div style={{ flex: 1 }} />
        <button className="btn btn-secondary" style={{ minHeight: 44, fontSize: 14 }} onClick={() => pushToast({ level: "save", msg: "Export CSV généré" })}>↓ CSV</button>
        <button className="btn btn-secondary" style={{ minHeight: 44, fontSize: 14 }} onClick={() => pushToast({ level: "save", msg: "Export PDF généré" })}>↓ PDF</button>
      </div>

      <div className="scroll-y" style={{ flex: 1, padding: "22px 36px 40px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <h1 style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-.02em" }}>{t("stats")}</h1>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--ink-faint)" }}>{t("campaign")} · {S.campaign}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 22 }}>
          <Metric value={S.participants} label={t("participants")} accent="var(--orange)" />
          <Metric value={S.dropouts} label={t("dropouts")} accent="var(--cyan)" />
          <Metric value={S.completionRate + "%"} label={t("completion")} accent="var(--orange)" />
          <Metric value={S.avgTime} label={t("avgTime")} accent="var(--cyan)" />
        </div>

        <div className="card" style={{ marginTop: 18, padding: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 18 }}>{t("byCity")}</h2>
          <BarChart data={S.cities} accent="var(--orange)" />
        </div>

        <div className="card" style={{ marginTop: 14, padding: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 18 }}>{t("byProfile")}</h2>
          <Donut data={S.profiles} />
        </div>

        <div className="card" style={{ marginTop: 14, padding: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>{t("perDay")}</h2>
          <LineChart data={S.perDay} />
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ScreenFormateur, ScreenStatistiques });
