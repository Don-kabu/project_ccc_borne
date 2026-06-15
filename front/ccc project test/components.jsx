/* ============================================================
   KebaCode CCC — Composants partagés
   ============================================================ */
const { useState, useEffect, useRef } = React;

/* ---------- Marque triangle (motif structurant) ---------- */
function TriangleMark({ size = 30 }) {
  // deux triangles décalés orange + cyan = le geste "KebaCode"
  const h = size, w = size * 0.92;
  return (
    <span style={{ position: "relative", display: "inline-block", width: w, height: h, flex: "none" }}>
      <span style={{
        position: "absolute", left: 0, top: 0,
        width: 0, height: 0,
        borderLeft: `${w * 0.5}px solid transparent`,
        borderRight: `${w * 0.5}px solid transparent`,
        borderBottom: `${h}px solid var(--cyan)`,
        opacity: .9,
      }} />
      <span style={{
        position: "absolute", left: w * 0.22, top: h * 0.18,
        width: 0, height: 0,
        borderLeft: `${w * 0.36}px solid transparent`,
        borderRight: `${w * 0.36}px solid transparent`,
        borderBottom: `${h * 0.72}px solid var(--orange)`,
      }} />
    </span>
  );
}

/* ---------- Triangle décoratif de fond ---------- */
function BgTriangles({ tone = "light" }) {
  const c1 = tone === "dark" ? "rgba(232,119,34,.10)" : "rgba(232,119,34,.06)";
  const c2 = tone === "dark" ? "rgba(0,174,203,.10)" : "rgba(0,174,203,.06)";
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div style={{
        position: "absolute", right: -120, top: -80,
        width: 0, height: 0,
        borderLeft: "230px solid transparent",
        borderRight: "230px solid transparent",
        borderBottom: `400px solid ${c1}`,
        transform: "rotate(18deg)",
      }} />
      <div style={{
        position: "absolute", left: -140, bottom: -120,
        width: 0, height: 0,
        borderLeft: "190px solid transparent",
        borderRight: "190px solid transparent",
        borderBottom: `330px solid ${c2}`,
        transform: "rotate(-24deg)",
      }} />
    </div>
  );
}

/* ---------- Bouton ---------- */
function Btn({ variant = "primary", block, lg, children, className = "", ...rest }) {
  const cls = `btn btn-${variant}${block ? " btn-block" : ""}${lg ? " btn-lg" : ""} ${className}`;
  return <button className={cls} {...rest}>{children}</button>;
}

/* ---------- Sélecteur de langue ---------- */
function LangSelector({ lang, setLang }) {
  const langs = ["fr", "en", "ln", "sw"];
  return (
    <div className="lang-sel" role="group" aria-label="Langue">
      {langs.map((l) => (
        <button key={l} className={l === lang ? "active" : ""} onClick={() => setLang(l)} aria-pressed={l === lang}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* ---------- Badge profil ---------- */
function ProfileBadge({ profile, lang, onClear }) {
  if (!profile) return null;
  return (
    <span className="profile-badge">
      <span className="pb-dot">{profile.initial}</span>
      {profile.label[lang] || profile.label.fr}
      {onClear && <button className="pb-x" onClick={onClear} aria-label="Changer de profil">×</button>}
    </span>
  );
}

/* ---------- Topbar ---------- */
function TopBar({ dark, lang, setLang, profile, onClearProfile, online = true, t, userName }) {
  return (
    <div className={`topbar${dark ? " dark" : ""}`}>
      <div className="brand">
        <TriangleMark size={26} />
        <span className="brand-name">KebaCode <b>CCC</b></span>
      </div>
      <div className="spacer" />
      {userName && (
        <span style={{ fontSize: 14, fontWeight: 600, color: dark ? "var(--cyan-light)" : "var(--cyan)", whiteSpace: "nowrap" }}>
          {t("hello")}, {userName}
        </span>
      )}
      {profile && <ProfileBadge profile={profile} lang={lang} onClear={onClearProfile} />}
      <span className="status-pill">
        <span className={`status-dot${online ? "" : " off"}`} />
        {t(online ? "online" : "offline")}
      </span>
      <LangSelector lang={lang} setLang={setLang} />
    </div>
  );
}

/* ---------- Barre de progression ---------- */
function ProgressBar({ current, total, label }) {
  const pct = Math.max(0, Math.min(100, (current / total) * 100));
  return (
    <div className="progress">
      <div className="progress-track"><div className="progress-fill" style={{ width: pct + "%" }} /></div>
      <span className="progress-label">{label}</span>
    </div>
  );
}

/* ---------- Toasts ---------- */
function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-wrap">
      {toasts.map((tt) => (
        <div key={tt.id} className={`toast ${tt.level || "info"}`} onClick={() => onDismiss(tt.id)}>
          <span className="t-ico">
            {tt.level === "warning" ? "⚠" : tt.level === "danger" ? "✕" : tt.level === "save" ? "⬇" : "ℹ"}
          </span>
          <span>{tt.msg}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Loader triangle ---------- */
function Loader({ label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <div className="ring" />
      {label && <div style={{ fontSize: 17, color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}>{label}</div>}
    </div>
  );
}

/* ============================================================
   Graphiques (orange + cyan)
   ============================================================ */
function BarChart({ data, accent = "var(--orange)" }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {data.map((d) => (
        <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 92, fontSize: 14, color: "var(--ink-soft)", textAlign: "right", flex: "none" }}>{d.label}</span>
          <div style={{ flex: 1, height: 22, background: "var(--gray)", borderRadius: 999, overflow: "hidden" }}>
            <div style={{
              width: (d.value / max * 100) + "%", height: "100%",
              background: accent, borderRadius: 999,
              transition: "width .8s cubic-bezier(.3,.8,.3,1)",
            }} />
          </div>
          <span style={{ width: 28, fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700 }}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}

function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  const stops = data.map((d) => {
    const start = acc / total * 360;
    acc += d.value;
    const end = acc / total * 360;
    return `${d.color} ${start}deg ${end}deg`;
  }).join(", ");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <div style={{
        width: 132, height: 132, borderRadius: "50%", flex: "none",
        background: `conic-gradient(${stops})`,
        display: "grid", placeItems: "center",
      }}>
        <div style={{ width: 74, height: 74, borderRadius: "50%", background: "var(--white)", display: "grid", placeItems: "center" }}>
          <div style={{ textAlign: "center", lineHeight: 1 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 700 }}>{total}</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>total</div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 14 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: d.color, flex: "none" }} />
            <span style={{ color: "var(--ink-soft)" }}>{d.label}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineChart({ data }) {
  const w = 560, h = 150, pad = 24;
  const max = Math.max(...data.map((d) => d.v));
  const stepX = (w - pad * 2) / (data.length - 1);
  const pts = data.map((d, i) => [pad + i * stepX, h - pad - (d.v / max) * (h - pad * 2)]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = `${line} L ${pts[pts.length - 1][0].toFixed(1)} ${h - pad} L ${pad} ${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="lc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#lc-fill)" />
      <path d={line} fill="none" stroke="var(--cyan)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="4.5" fill="var(--white)" stroke="var(--cyan)" strokeWidth="3" />
          <text x={p[0]} y={h - 6} textAnchor="middle" fontSize="13" fill="var(--ink-faint)" fontFamily="var(--font-mono)">{data[i].d}</text>
        </g>
      ))}
    </svg>
  );
}

function Metric({ value, label, accent = "var(--orange)" }) {
  return (
    <div style={{ background: "var(--gray)", borderRadius: "var(--r-md)", padding: "18px 20px" }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 30, fontWeight: 700, color: accent, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 8 }}>{label}</div>
    </div>
  );
}

Object.assign(window, {
  TriangleMark, BgTriangles, Btn, LangSelector, ProfileBadge,
  TopBar, ProgressBar, ToastStack, Loader,
  BarChart, Donut, LineChart, Metric,
});
