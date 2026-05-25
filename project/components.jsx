// ────────────────────────────────────────────────
//  Componentes compartidos
// ────────────────────────────────────────────────
const { useState, useMemo, useEffect, useRef } = React;

const TIPO_META = {
  "Inicial":        { cls: "b-inicial",        color: "#2A4FA6", short: "Inicio"      },
  "Intermedio":     { cls: "b-intermedio",     color: "#5E6168", short: "Intermedio"  },
  "Seguimiento":    { cls: "b-seguimiento",    color: "#2A4FA6", short: "Seguimiento" },
  "Final exitoso":  { cls: "b-final-exitoso",  color: "#186A3B", short: "Éxito"       },
  "Final negativo": { cls: "b-final-negativo", color: "#A4630A", short: "Abandono"    },
  "Error":          { cls: "b-error",          color: "#A5302A", short: "Error"       },
  "Desconocido":    { cls: "b-intermedio",     color: "#5E6168", short: "—"           },
};

function Badge({ tipo, children }) {
  const meta = TIPO_META[tipo] || TIPO_META["Desconocido"];
  return <span className={`badge ${meta.cls}`}>{children || tipo}</span>;
}

function Stat({ label, value, meta, tone }) {
  const cls = tone ? ` v-${tone}` : "";
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className={`stat-value${cls}`}>{value}</div>
      {meta && <div className="stat-meta">{meta}</div>}
    </div>
  );
}

function PathStep({ code, cls }) {
  const [open, setOpen] = useState(false);
  const nombre = window.CC_DATA.NOMBRES[code] || code;
  return (
    <span
      className={cls + (open ? " expanded" : "")}
      onClick={() => setOpen(o => !o)}
      title={nombre}
    >
      <span className="path-code">{code}</span>
      <span className="path-sep">·</span>
      <span className="path-name">{nombre}</span>
    </span>
  );
}

function Path({ codes }) {
  const { TIPOS } = window.CC_DATA;
  const last = codes[codes.length - 1];
  const tipoLast = TIPOS[last];
  const endCls =
    tipoLast === "Final exitoso"  ? "end-success" :
    tipoLast === "Final negativo" ? "end-negative" :
    tipoLast === "Error"          ? "end-error"   : "";
  return (
    <span className="path">
      {codes.map((c, i) => {
        const isStart = i === 0;
        const isEnd   = i === codes.length - 1;
        let cls = "path-step";
        if (isStart) cls += " start";
        if (isEnd && endCls) cls += " " + endCls;
        return (
          <React.Fragment key={i}>
            <PathStep code={c} cls={cls} />
            {i < codes.length - 1 && <span className="path-arrow">→</span>}
          </React.Fragment>
        );
      })}
    </span>
  );
}

function SectionHead({ kicker, title, sub, right }) {
  return (
    <div className="section-head">
      <div>
        {kicker && <div className="section-kicker">{kicker}</div>}
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

function Bar({ value, max = 100, color = "var(--green)" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bar-track">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function Empty({ title, children, icon = "▶" }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

function Chip({ active, onClick, color, children }) {
  return (
    <button className={`chip${active ? " active" : ""}`} onClick={onClick}>
      {color && <span className="chip-dot" style={{ background: color }} />}
      {children}
    </button>
  );
}

Object.assign(window, { TIPO_META, Badge, Stat, Path, SectionHead, Bar, Empty, Chip });
