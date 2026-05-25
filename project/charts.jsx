// ────────────────────────────────────────────────
//  Gráficos SVG — Donut, Histograma, Barras, Heatmap, Comparativa
// ────────────────────────────────────────────────

function Donut({ data, size = 220, thickness = 36 }) {
  // data: [{label, value, color}]
  const r = (size - thickness) / 2;
  const cx = size / 2, cy = size / 2;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const arcs = data.filter(d => d.value > 0).map((d, i) => {
    const start = acc / total * Math.PI * 2 - Math.PI / 2;
    acc += d.value;
    const end = acc / total * Math.PI * 2 - Math.PI / 2;
    const large = (end - start) > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end),   y2 = cy + r * Math.sin(end);
    return { d, path: `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`, key: i };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
      {arcs.map(a => (
        <path key={a.key} d={a.path} fill="none" stroke={a.d.color}
              strokeWidth={thickness} strokeLinecap="butt" />
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle" fontFamily="var(--serif)"
            fontSize="28" fill="var(--ink)" fontWeight="500">
        {total.toFixed(0)}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontFamily="var(--mono)"
            fontSize="10" fill="var(--muted)" letterSpacing="0.08em">
        TOTAL
      </text>
    </svg>
  );
}

function Histogram({ values, bins = 16, color = "var(--green)", height = 200 }) {
  if (!values.length) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const range = Math.max(1, max - min);
  const counts = new Array(bins).fill(0);
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.floor(((v - min) / range) * bins));
    counts[idx] += 1;
  }
  const maxCount = Math.max(...counts);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const meanPct = ((mean - min) / range) * 100;
  const W = 400, H = height, pad = 22;
  const innerW = W - pad * 2, innerH = H - pad * 2;
  const barW = innerW / bins;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height }}>
      {/* Y axis ticks */}
      {[0, 0.5, 1].map((t, i) => {
        const y = pad + innerH * (1 - t);
        return (
          <g key={i}>
            <line x1={pad} y1={y} x2={W - pad} y2={y}
                  stroke="var(--line)" strokeDasharray="2 4" />
            <text x={pad - 6} y={y + 3} textAnchor="end" fontSize="9"
                  fill="var(--muted)" fontFamily="var(--mono)">
              {Math.round(maxCount * t)}
            </text>
          </g>
        );
      })}
      {counts.map((c, i) => {
        const h = (c / Math.max(1, maxCount)) * innerH;
        const x = pad + i * barW + 1;
        const y = pad + innerH - h;
        return (
          <rect key={i} x={x} y={y} width={Math.max(1, barW - 2)} height={h}
                rx={2} fill={color} opacity={0.85} />
        );
      })}
      {/* Mean line */}
      <line x1={pad + (innerW * meanPct / 100)} y1={pad - 4}
            x2={pad + (innerW * meanPct / 100)} y2={pad + innerH}
            stroke="var(--ink)" strokeDasharray="3 3" strokeWidth="1" />
      <text x={pad + (innerW * meanPct / 100) + 4} y={pad + 4}
            fontSize="10" fill="var(--ink)" fontFamily="var(--mono)">
        x̄ = {mean.toFixed(1)}
      </text>
      {/* X labels */}
      <text x={pad} y={H - 5} fontSize="9" fill="var(--muted)" fontFamily="var(--mono)">
        {min}
      </text>
      <text x={W - pad} y={H - 5} textAnchor="end" fontSize="9" fill="var(--muted)" fontFamily="var(--mono)">
        {max} pasos
      </text>
    </svg>
  );
}

function HorizontalBars({ items, max, height = 180 }) {
  // items: [{label, value, color}]
  const m = max ?? Math.max(...items.map(i => i.value), 1);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "140px 1fr 60px", gap: 12, alignItems: "center" }}>
          <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{it.label}</div>
          <Bar value={it.value} max={m} color={it.color} />
          <div className="mono" style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "right" }}>
            {typeof it.value === "number" ? it.value.toFixed(1) : it.value}%
          </div>
        </div>
      ))}
    </div>
  );
}

function ComparisonBars({ items }) {
  // items: [{label, a, b, colorA, colorB}]
  const max = Math.max(...items.flatMap(i => [i.a, i.b]), 1);
  return (
    <div style={{ display: "grid", gap: 18 }}>
      {items.map((it, i) => (
        <div key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{it.label}</span>
            <span className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              {it.a.toFixed(1)}% → {it.b.toFixed(1)}%
            </span>
          </div>
          <div style={{ display: "grid", gap: 4 }}>
            <div style={{ display: "grid", gridTemplateColumns: "60px 1fr", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>Inicial</span>
              <Bar value={it.a} max={max} color="var(--muted-2)" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "60px 1fr", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "var(--green)" }}>Mejorado</span>
              <Bar value={it.b} max={max} color="var(--green)" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Heatmap({ matrix, codes, mode = "prob" }) {
  // matrix[from][to], codes: filtered list to show
  const cell = (v) => {
    if (!v) return { bg: "var(--surface)", text: "" };
    const t = Math.min(1, mode === "prob" ? v : v / 30);
    // Near-white → deep green
    const r = Math.round(250 - 235 * t);
    const g = Math.round(250 - 140 * t);
    const b = Math.round(252 - 194 * t);
    const bg = `rgb(${r}, ${g}, ${b})`;
    const text = t > 0.55 ? "#fff" : "var(--ink-2)";
    return { bg, text, label: mode === "prob" ? (v >= 0.99 ? "1" : v.toFixed(2).slice(1)) : String(v) };
  };
  return (
    <div className="heatmap-wrap">
      <table className="heatmap">
        <thead>
          <tr>
            <th className="corner"></th>
            {codes.map(c => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {codes.map((from, i) => (
            <tr key={from}>
              <td className="rowhead">{from}</td>
              {codes.map(to => {
                const v = matrix[from]?.[to] || 0;
                const s = cell(v);
                return (
                  <td key={to} className="heat-cell"
                      style={{ background: s.bg, color: s.text, fontSize: 9 }}
                      title={`${from} → ${to}: ${s.label || 0}`}>
                    {s.label}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

Object.assign(window, { Donut, Histogram, HorizontalBars, ComparisonBars, Heatmap });
