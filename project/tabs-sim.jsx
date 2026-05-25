// ────────────────────────────────────────────────
//  Pestañas — Simulación, Resultados, Diagnóstico
//  (ESTADOS/CODIGOS/NOMBRES/DESCR/TIPOS y M ya están
//   en scope desde tabs-info.jsx)
// ────────────────────────────────────────────────

// ─── TAB 4 · SIMULACIÓN ────────────────────────
function TabSimulacion({ sim, runSim, params, setParams, running }) {

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Simulación</div>
            <h1 className="page-title">Ejecutar el modelo</h1>
            <p className="page-sub">Configura los parámetros y proyecta el comportamiento de N usuarios sobre la matriz de probabilidades.</p>
          </div>
          {sim && (
            <div className="row">
              <span className="tag">Última corrida: {sim.length} usuarios</span>
            </div>
          )}
        </div>
      </div>

      <div className="container">
      <section className="section">
        <div className="run-console">
            <div className="field">
              <label className="field-label">Usuarios a simular</label>
              <input className="input" type="number" min={10} max={5000} step={10}
                     value={params.n} onChange={(e) => setParams({ ...params, n: +e.target.value })} />
              <span className="field-help">Entre 10 y 5 000</span>
            </div>
            <div className="field">
              <label className="field-label">Pasos máximos · {params.maxPasos}</label>
              <input className="range" type="range" min={3} max={60} step={1}
                     value={params.maxPasos}
                     onChange={(e) => setParams({ ...params, maxPasos: +e.target.value })} />
              <span className="field-help">Profundidad de cada recorrido</span>
            </div>
            <div className="field">
              <label className="field-label">Semilla</label>
              <input className="input" type="number" min={0} value={params.semilla}
                     onChange={(e) => setParams({ ...params, semilla: +e.target.value })} />
              <span className="field-help">0 = aleatoria</span>
            </div>
            <div className="field">
              <label className="field-label">Exploración</label>
              <input className="input" type="number" step={0.01} min={0} max={0.5}
                     value={params.exploracion}
                     onChange={(e) => setParams({ ...params, exploracion: +e.target.value })} />
              <span className="field-help">Aleatoriedad fuera de matriz</span>
            </div>
            <div className="run-cta">
              <button className="btn btn-green btn-lg" onClick={runSim} disabled={running} style={{ width: "100%" }}>
                {running ? <><span className="spin" /> Simulando…</> : <>▶ Ejecutar</>}
              </button>
            </div>
        </div>
      </section>

      {sim ? (
        <section className="section">
          <SectionHead
            kicker="Vista previa"
            title="Primeros 15 usuarios simulados"
            sub={`${sim.length} usuarios simulados con éxito · ${params.maxPasos} pasos máx. · semilla ${params.semilla}`}
            right={
              <div className="row mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                <span>Total: <b style={{ color: "var(--ink)" }}>{sim.length}</b></span>
                <span>·</span>
                <span>Promedio de pasos: <b style={{ color: "var(--ink)" }}>
                  {(sim.reduce((s, r) => s + r.Pasos, 0) / sim.length).toFixed(1)}
                </b></span>
              </div>
            }
          />
          {/* Desktop */}
          <div className="tbl-wrap users-desktop">
            <div className="tbl-scroll" style={{ maxHeight: 600 }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>Usuario</th>
                    <th>Recorrido</th>
                    <th style={{ width: 100 }}>Final</th>
                    <th style={{ width: 200 }}>Resultado</th>
                    <th style={{ width: 70 }} className="num">Pasos</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.slice(0, 15).map(r => (
                    <tr key={r.Usuario}>
                      <td className="mono" style={{ color: "var(--muted)" }}>{r.Usuario}</td>
                      <td><Path codes={r.RecorridoArr} /></td>
                      <td className="mono" style={{ color: "var(--green)" }}>{r.EstadoFinal}</td>
                      <td><Badge tipo={r.TipoFinal}>{r.NombreFinal}</Badge></td>
                      <td className="num">{r.Pasos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Móvil — cards */}
          <div className="users-mobile">
            {sim.slice(0, 15).map(r => (
              <div key={r.Usuario} className="user-card">
                <div className="user-card-header">
                  <span className="user-card-id">{r.Usuario}</span>
                  <Badge tipo={r.TipoFinal}>{r.NombreFinal}</Badge>
                </div>
                <div className="user-card-path">
                  <Path codes={r.RecorridoArr} />
                </div>
                <div className="user-card-footer">
                  <span className="mono" style={{ color: "var(--green)", fontSize: 12 }}>
                    {r.EstadoFinal}
                  </span>
                  <span className="mono" style={{ color: "var(--muted)", fontSize: 12 }}>
                    {r.Pasos} pasos
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="section">
          <Empty title="Aún no se ha ejecutado la simulación" icon="▶">
            Configura los parámetros arriba y presiona <b>Ejecutar</b> para generar los recorridos.
          </Empty>
        </section>
      )}
      </div>
    </div>
  );
}

// ─── TAB 5 · RESULTADOS ────────────────────────
function TabResultados({ sim, params }) {
  if (!sim) {
    return (
      <div className="container fade-in">
        <section className="section">
          <Empty title="No hay resultados todavía">
            Ejecuta la simulación desde la pestaña <b>Simulación</b> para ver el desglose por tipo, distribución de pasos y rutas más frecuentes.
          </Empty>
        </section>
      </div>
    );
  }

  const total = sim.length;
  const counts = {};
  for (const r of sim) counts[r.TipoFinal] = (counts[r.TipoFinal] || 0) + 1;
  const buckets = [
    { k: "Final exitoso",  label: "Éxito",       color: "#0F6E3A", tone: "success" },
    { k: "Final negativo", label: "Abandono",    color: "#9F6500", tone: "warning" },
    { k: "Error",          label: "Error",       color: "#A23434", tone: "danger"  },
    { k: "Seguimiento",    label: "Seguimiento", color: "#2A4FA6", tone: "info"    },
  ];
  const indef = total - buckets.reduce((s, b) => s + (counts[b.k] || 0), 0);
  const pct = (n) => (n / total * 100);
  const promPasos = sim.reduce((s, r) => s + r.Pasos, 0) / total;

  const donutData = buckets.map(b => ({
    label: b.label, value: counts[b.k] || 0, color: b.color
  })).concat(indef > 0 ? [{ label: "Indefinido", value: indef, color: "#9494A0" }] : []);

  const barItems = donutData.map(d => ({
    label: d.label, value: pct(d.value), color: d.color
  }));

  // Frecuencias por nombre final
  const finales = {};
  for (const r of sim) finales[r.NombreFinal] = (finales[r.NombreFinal] || 0) + 1;
  const finalesArr = Object.entries(finales).sort((a,b) => b[1] - a[1]);

  // Rutas más frecuentes
  const rutas = {};
  for (const r of sim) rutas[r.Recorrido] = (rutas[r.Recorrido] || 0) + 1;
  const rutasArr = Object.entries(rutas).sort((a,b) => b[1] - a[1]).slice(0, 6);

  // Download CSV
  const downloadCSV = () => {
    const headers = ["Usuario", "Recorrido", "Estado final", "Nombre final", "Tipo final", "Pasos"];
    const lines = [headers.join(",")];
    for (const r of sim) {
      lines.push([
        r.Usuario, `"${r.Recorrido}"`, r.EstadoFinal,
        `"${r.NombreFinal}"`, r.TipoFinal, r.Pasos
      ].join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "simulacion_colombia_comparte.csv";
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Resultados</div>
            <h1 className="page-title">Distribución de la simulación</h1>
            <p className="page-sub">{total} recorridos sintéticos · qué proporción de usuarios alcanza cada tipo de desenlace.</p>
          </div>
          <button className="btn btn-soft" onClick={downloadCSV}>↓ Descargar CSV</button>
        </div>
      </div>

      <div className="container">
      <section className="section">
        <div className="kpi-grid">
          {buckets.map(b => (
            <Stat key={b.k} label={b.label}
                  value={`${pct(counts[b.k] || 0).toFixed(1)}%`}
                  meta={`${counts[b.k] || 0} usuarios`}
                  tone={b.tone} />
          ))}
          {indef > 0 && (
            <Stat label="Indefinido" value={`${pct(indef).toFixed(1)}%`} meta={`${indef} usuarios`} />
          )}
          <Stat label="Promedio pasos" value={promPasos.toFixed(1)} meta="por usuario" />
        </div>
      </section>

      <section className="section">
        <SectionHead title="Distribución por tipo de resultado" sub="Donut de proporciones y barras de comparación." />
        <div className="grid grid-2">
          <div className="card">
            <div className="card-eyebrow">Donut</div>
            <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 24, alignItems: "center", marginTop: 14 }}>
              <Donut data={donutData} />
              <div className="legend">
                {donutData.map((d, i) => (
                  <div key={i} className="legend-item">
                    <span className="legend-swatch" style={{ background: d.color }} />
                    <span className="legend-name">{d.label}</span>
                    <span className="legend-val">{d.value} · {pct(d.value).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-eyebrow">Comparación por categoría</div>
            <div style={{ marginTop: 18 }}>
              <HorizontalBars items={barItems} />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHead title="Distribución de pasos por usuario" sub="Histograma. La línea vertical marca el promedio." />
        <div className="card">
          <Histogram values={sim.map(r => r.Pasos)} />
        </div>
      </section>

      <section className="section">
        <SectionHead title="Detalle por resultado y rutas frecuentes" />
        <div className="grid grid-2">
          <div className="card card-flush">
            <div className="card-head">
              <div className="card-title">Por resultado final</div>
              <div className="card-eyebrow">{finalesArr.length} estados</div>
            </div>
            <div className="tbl-scroll" style={{ maxHeight: 420 }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Resultado</th>
                    <th className="num">Cantidad</th>
                    <th className="num">%</th>
                  </tr>
                </thead>
                <tbody>
                  {finalesArr.map(([nombre, n]) => (
                    <tr key={nombre}>
                      <td>{nombre}</td>
                      <td className="num">{n}</td>
                      <td className="num">{pct(n).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card card-flush">
            <div className="card-head">
              <div className="card-title">Recorridos más frecuentes</div>
              <div className="card-eyebrow">Top 6</div>
            </div>
            <div className="tbl-scroll" style={{ maxHeight: 420 }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Recorrido</th>
                    <th className="num">Frec.</th>
                  </tr>
                </thead>
                <tbody>
                  {rutasArr.map(([ruta, n]) => (
                    <tr key={ruta}>
                      <td><Path codes={ruta.split(" → ")} /></td>
                      <td className="num">{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}

// ─── TAB 6 · DIAGNÓSTICO ──────────────────────
function TabDiagnostico({ sim, params }) {
  const [reco, setReco] = useState(null);
  const [reduccion, setReduccion] = useState(0.20);
  const [mejorado, setMejorado] = useState(null);
  const [running2, setRunning2] = useState(false);
  const critical = useMemo(() => sim ? M.identificarEstadoCritico(sim) : null, [sim]);

  // Limpiar resultados anteriores cuando cambia la simulación
  useEffect(() => {
    setReco(null);
    setMejorado(null);
  }, [critical]);

  if (!sim) {
    return (
      <div className="container fade-in">
        <section className="section">
          <Empty title="Ejecuta la simulación primero">
            El diagnóstico necesita resultados para detectar el estado crítico y proponer una mejora.
          </Empty>
        </section>
      </div>
    );
  }

  const generarReco = () => {
    if (!critical) return;
    const base = M.recomendacionParaEstado(critical.codigo);
    setReco({
      ...base,
      contexto: `En esta simulación, ${critical.veces} de ${critical.totalAbandonos} usuarios que abandonaron (${critical.porcentaje}%) pasaron por ${critical.codigo} — ${critical.nombre} antes de salir del sitio. La probabilidad directa de abandono desde este estado es ${(probDirecta * 100).toFixed(1)}%.`,
    });
  };

  const simularMejorado = () => {
    if (!critical) return;
    setRunning2(true);
    setTimeout(() => {
      const m2 = M.construirMatrizMejorada(M.matrizProb, critical.codigo, {
        estadoAbandono: "S37", reduccion
      });
      const df = M.simularMultiples(params.n, m2, {
        maxPasos: params.maxPasos,
        exploracion: 0.08,
        semilla: params.semilla,
      });
      setMejorado({ df, m2 });
      setRunning2(false);
    }, 60);
  };

  if (!critical) {
    return (
      <div className="container fade-in">
        <section className="section">
          <SectionHead kicker="Diagnóstico" title="Sin abandonos detectados" />
          <div className="alert alert-success">
            No se detectaron abandonos en esta simulación. El modelo actual no tiene un punto crítico claro;
            esto puede deberse a una semilla afortunada o a parámetros muy permisivos.
          </div>
        </section>
      </div>
    );
  }

  const probDirecta = M.matrizProb[critical.codigo]?.["S37"] || 0;

  // Comparativa
  const calcDist = (df) => {
    const c = {};
    for (const r of df) c[r.TipoFinal] = (c[r.TipoFinal] || 0) + 1;
    const t = df.length;
    return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v / t * 100]));
  };
  const distA = calcDist(sim);
  const distB = mejorado ? calcDist(mejorado.df) : null;
  const tipos = ["Final exitoso","Final negativo","Error","Seguimiento","Intermedio"];

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Diagnóstico</div>
            <h1 className="page-title">El punto donde se pierden los usuarios</h1>
            <p className="page-sub">Identificamos qué estado precede a la mayor parte de los abandonos y proponemos cómo intervenir.</p>
          </div>
        </div>
      </div>

      <div className="container">
      <section className="section">
        <div className="grid grid-4" style={{ marginBottom: 22 }}>
          <Stat label="Estado crítico" value={critical.codigo} meta={NOMBRES[critical.codigo]} tone="warning" />
          <Stat label="Abandonos asociados" value={critical.veces} meta={`de ${critical.totalAbandonos} totales`} />
          <Stat label="Participación" value={`${critical.porcentaje}%`} meta="entre abandonos" tone="warning" />
          <Stat label="Prob. directa → S37" value={`${(probDirecta * 100).toFixed(1)}%`} meta="desde este estado" />
        </div>

        <div className="critical-frame">
          <div className="label">⚠ Estado crítico detectado en esta simulación</div>
          <div className="name">{critical.nombre}</div>
          <div className="code">{critical.codigo}</div>
          <div className="desc">{DESCR[critical.codigo]}</div>
          <div className="stat-line">
            De los <b>{critical.totalUsuarios}</b> usuarios simulados, <b>{critical.totalAbandonos}</b> terminaron en abandono.
            De esos, <b>{critical.veces}</b> ({critical.porcentaje}%) pasaron por <b>{critical.nombre}</b> justo antes de salir —
            la mayor concentración de abandono en un solo punto del recorrido.
            {probDirecta > 0 && (
              <> Además, la probabilidad directa de ir a abandono desde este estado es <b>{(probDirecta * 100).toFixed(1)}%</b>.</>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHead
          kicker="Recomendación"
          title="Qué intervención proponer"
          sub="Basada en el estado crítico detectado en esta simulación. Acompáñala con investigación cualitativa."
          right={!reco && (
            <button className="btn btn-green" onClick={generarReco}>
              Generar recomendación
            </button>
          )}
        />
        {reco ? (
          <div className="reco-frame">
            <div className="label">💡 Propuesta para {reco.estado} — {reco.nombre}</div>
            <h3>{reco.mejora}</h3>
            <div className="reco-list">
              <div className="reco-item">
                <div className="reco-item-k">Contexto de esta simulación</div>
                <div className="reco-item-v">{reco.contexto}</div>
              </div>
              <div className="reco-item">
                <div className="reco-item-k">Causa probable</div>
                <div className="reco-item-v">{reco.causa}</div>
              </div>
              <div className="reco-item">
                <div className="reco-item-k">Mejora recomendada</div>
                <div className="reco-item-v">{reco.mejora}</div>
              </div>
              <div className="reco-item">
                <div className="reco-item-k">Ajuste en la matriz</div>
                <div className="reco-item-v">{reco.accion}</div>
              </div>
              <div className="reco-item">
                <div className="reco-item-k">Indicador de validación</div>
                <div className="reco-item-v">{reco.indicador}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="alert alert-info" style={{ color: "var(--ink-2)" }}>
            Presiona <b>Generar recomendación</b> para obtener una propuesta basada en los resultados de esta simulación.
          </div>
        )}
      </section>

      <section className="section">
        <SectionHead
          kicker="Escenario mejorado"
          title="Simula el efecto de la intervención"
          sub="Reduce la probabilidad de abandono desde el estado crítico y compara la nueva distribución con la original."
        />

        <div className="card" style={{ padding: 28 }}>
          <div className="grid" style={{ gridTemplateColumns: "1fr auto", gap: 28, alignItems: "end" }}>
            <div className="field">
              <label className="field-label">Reducción de probabilidad de abandono · {(reduccion * 100).toFixed(0)}%</label>
              <input className="range" type="range" min={0.05} max={0.5} step={0.05}
                     value={reduccion} onChange={(e) => setReduccion(+e.target.value)} />
              <div style={{ display: "flex", justifyContent: "space-between" }} className="muted">
                <span style={{ fontSize: 11 }}>5%</span>
                <span style={{ fontSize: 11 }}>50%</span>
              </div>
            </div>
            <button className="btn btn-green btn-lg" onClick={simularMejorado} disabled={running2}>
              {running2 ? <><span className="spin" /> Simulando…</> : "Simular escenario mejorado"}
            </button>
          </div>
        </div>

        {mejorado && (
          <div style={{ marginTop: 28 }}>
            <SectionHead title="Comparación de escenarios" sub={`${params.n} usuarios en cada escenario.`} />
            <div className="grid grid-2">
              <div className="card">
                <div className="card-eyebrow">Cambio por tipo</div>
                <div style={{ marginTop: 16 }}>
                  <ComparisonBars items={tipos.map(t => ({
                    label: t,
                    a: distA[t] || 0,
                    b: distB[t] || 0,
                  }))} />
                </div>
              </div>
              <div className="card card-flush">
                <div className="card-head">
                  <div className="card-title">Tabla comparativa</div>
                  <div className="card-eyebrow">Δ = cambio absoluto</div>
                </div>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th className="num">Inicial</th>
                      <th className="num">Mejorado</th>
                      <th className="num">Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tipos.map(t => {
                      const a = distA[t] || 0, b = distB[t] || 0;
                      const delta = b - a;
                      const color = delta > 0.1 ? "var(--success)" : delta < -0.1 ? "var(--danger)" : "var(--muted)";
                      return (
                        <tr key={t}>
                          <td><Badge tipo={t} /></td>
                          <td className="num">{a.toFixed(2)}%</td>
                          <td className="num">{b.toFixed(2)}%</td>
                          <td className="num" style={{ color, fontWeight: 500 }}>
                            {delta > 0 ? "+" : ""}{delta.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="alert alert-info" style={{ marginTop: 20 }}>
              Esta comparación permite justificar si la mejora propuesta realmente reduce el abandono
              y aumenta el éxito dentro del modelo simulado. Acompaña los hallazgos con pruebas en producción.
            </div>
          </div>
        )}
      </section>
      </div>
    </div>
  );
}

window.TabSimulacion = TabSimulacion;
window.TabResultados = TabResultados;
window.TabDiagnostico = TabDiagnostico;
