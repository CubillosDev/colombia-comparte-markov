// ────────────────────────────────────────────────
//  Pestañas — contenido principal
// ────────────────────────────────────────────────
const { ESTADOS, RECORRIDOS_BASE, CODIGOS, NOMBRES, DESCR, TIPOS } = window.CC_DATA;
const M = window.CC_MARKOV;

const TIPO_COLOR = {
  "Final exitoso":  "#0F6E3A",
  "Final negativo": "#9F6500",
  "Error":          "#A23434",
  "Seguimiento":    "#2A4FA6",
  "Intermedio":     "#93939B",
  "Inicial":        "#2A4FA6",
  "Desconocido":    "#93939B",
};

// ─── TAB 0 · ACERCA DE (dashboard compacto) ────
function TabResumen({ goto }) {
  const conteoTipos = ESTADOS.reduce((acc, e) => {
    acc[e.t] = (acc[e.t] || 0) + 1; return acc;
  }, {});
  const tipoList = ["Inicial", "Intermedio", "Seguimiento", "Final exitoso", "Final negativo", "Error"];
  const transUnicas = Object.values(M.matrizConteos).reduce(
    (s, row) => s + Object.values(row).filter(v => v > 0).length, 0
  );

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Acerca del simulador</div>
            <h1 className="page-title">Modelo de Markov · Colombia Comparte</h1>
            <p className="page-sub">
              Simulamos el comportamiento de usuarios sobre el sitio para identificar el punto crítico de abandono y proponer una mejora medible.
            </p>
          </div>
          <div className="row">
            <button className="btn btn-green" onClick={() => goto("simulacion")}>Ir al simulador →</button>
          </div>
        </div>
      </div>

      <div className="container">
        <section className="section">
          <SectionHead title="Composición del modelo" sub="Inventario completo del sistema y sus tipos de estado." />
          <div className="kpi-grid">
            <Stat label="Estados" value={ESTADOS.length} meta="total" />
            <Stat label="Recorridos base" value={RECORRIDOS_BASE.length} meta="rutas modeladas" />
            <Stat label="Transiciones" value={transUnicas} meta="únicas observadas" />
            {tipoList.slice(0, 3).map(t => (
              <Stat key={t} label={t} value={conteoTipos[t] || 0} meta="estados" />
            ))}
          </div>
          <div className="spacer-sm" />
          <div className="kpi-grid">
            {tipoList.slice(3).map(t => (
              <Stat key={t} label={t} value={conteoTipos[t] || 0} meta="estados" />
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Cómo se usa" sub="Cuatro pasos para convertir datos de navegación en una intervención." />
          <div className="grid grid-4">
            {[
              ["01", "Modelar recorridos", "Se definen estados y caminos realistas que un usuario puede tomar."],
              ["02", "Calcular matriz",    "Las transiciones observadas se transforman en probabilidades."],
              ["03", "Simular usuarios",   "Se ejecutan cientos o miles de recorridos sobre el modelo."],
              ["04", "Recomendar mejora",  "Se detecta el abandono crítico y se propone una intervención."],
            ].map(([n, t, d]) => (
              <div key={n} className="card">
                <div className="mono" style={{ color: "var(--green)", fontSize: 11, letterSpacing: "0.06em" }}>{n}</div>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 500 }}>{t}</div>
                <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.55, margin: "6px 0 0" }}>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Tipos de desenlace" sub="Toda simulación termina en uno de estos resultados." />
          <div className="grid grid-3">
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Final exitoso">Final exitoso</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>El usuario completa el proceso</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Alcanza el objetivo: registro, donación, sesión o apoyo a emprendedor.
              </p>
            </div>
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Final negativo">Abandono</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>El usuario sale antes de terminar</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Cancela una donación, no envía la encuesta o sale del sitio.
              </p>
            </div>
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Error">Error o bloqueo</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Una barrera técnica impide avanzar</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Falla de contraseña, error de registro, formulario incompleto.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── TAB 1 · MODELO ────────────────────────────
function TabModelo() {
  const [filtros, setFiltros] = useState(new Set(["Inicial","Intermedio","Seguimiento","Final exitoso","Final negativo","Error"]));
  const [q, setQ] = useState("");
  const lista = ESTADOS.filter(e => filtros.has(e.t) && (
    q === "" || e.c.toLowerCase().includes(q.toLowerCase()) ||
    e.n.toLowerCase().includes(q.toLowerCase())
  ));
  const tipos = ["Inicial","Intermedio","Seguimiento","Final exitoso","Final negativo","Error"];
  const toggle = (t) => {
    const next = new Set(filtros);
    next.has(t) ? next.delete(t) : next.add(t);
    setFiltros(next);
  };

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Estados</div>
            <h1 className="page-title">Mapa del modelo</h1>
            <p className="page-sub">{ESTADOS.length} estados modelados. Filtra y busca para explorar.</p>
          </div>
          <input
            type="text" className="input" placeholder="Buscar código o nombre…"
            value={q} onChange={(e) => setQ(e.target.value)}
            style={{ maxWidth: 280, fontFamily: "var(--sans)" }}
          />
        </div>
      </div>

      <div className="container">
        <section className="section">
          <div className="chips" style={{ marginBottom: 16 }}>
            {tipos.map(t => (
              <Chip key={t} active={filtros.has(t)} onClick={() => toggle(t)} color={TIPO_COLOR[t]}>
                {t}
              </Chip>
            ))}
          </div>

        <div className="tbl-wrap">
          <div className="tbl-scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 70 }}>Código</th>
                  <th style={{ width: 260 }}>Nombre</th>
                  <th>Descripción</th>
                  <th style={{ width: 150 }}>Tipo</th>
                </tr>
              </thead>
              <tbody>
                {lista.map(e => (
                  <tr key={e.c}>
                    <td className="mono" style={{ color: "var(--green)" }}>{e.c}</td>
                    <td style={{ fontWeight: 500 }}>{e.n}</td>
                    <td style={{ color: "var(--muted)" }}>{e.d}</td>
                    <td><Badge tipo={e.t} /></td>
                  </tr>
                ))}
                {!lista.length && (
                  <tr><td colSpan={4} className="tbl-empty">No hay estados que coincidan con los filtros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}

// ─── TAB 2 · RECORRIDOS ────────────────────────
function TabRecorridos() {
  const dfBase = useMemo(() => RECORRIDOS_BASE.map((r, i) => ({
    id: `R${i+1}`, ruta: r, codStr: r.join(" → "),
    tradStr: r.map(c => NOMBRES[c]).join(" → "),
    final: r[r.length - 1], tipoFinal: TIPOS[r[r.length - 1]],
    pasos: r.length,
  })), []);

  const resultados = [...new Set(dfBase.map(r => r.tipoFinal))];
  const [filtros, setFiltros] = useState(new Set(resultados));
  const [selected, setSelected] = useState("R1");
  const filtrados = dfBase.filter(r => filtros.has(r.tipoFinal));
  const fila = dfBase.find(r => r.id === selected) || dfBase[0];

  const toggle = (t) => {
    const next = new Set(filtros);
    next.has(t) ? next.delete(t) : next.add(t);
    setFiltros(next);
  };

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Recorridos base</div>
            <h1 className="page-title">{RECORRIDOS_BASE.length} rutas modeladas</h1>
            <p className="page-sub">Cada recorrido es una secuencia de estados observada por un tipo de usuario. Estos datos alimentan la matriz de transición.</p>
          </div>
        </div>
      </div>

      <div className="container">
      <section className="section">
        <div className="chips" style={{ marginBottom: 14 }}>
          {resultados.map(t => (
            <Chip key={t} active={filtros.has(t)} onClick={() => toggle(t)} color={TIPO_COLOR[t]}>
              {t} <span className="mono" style={{ opacity: 0.6, marginLeft: 4 }}>
                {dfBase.filter(r => r.tipoFinal === t).length}
              </span>
            </Chip>
          ))}
        </div>

        <div className="tbl-wrap">
          <div className="tbl-scroll" style={{ maxHeight: 520 }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 50 }}>ID</th>
                  <th>Recorrido</th>
                  <th style={{ width: 180 }}>Resultado</th>
                  <th style={{ width: 70 }} className="num">Pasos</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map(r => (
                  <tr key={r.id} style={{ cursor: "pointer", background: r.id === selected ? "rgba(24,106,59,0.04)" : undefined }}
                      onClick={() => setSelected(r.id)}>
                    <td className="mono" style={{ color: "var(--muted)" }}>{r.id}</td>
                    <td><Path codes={r.ruta} /></td>
                    <td><Badge tipo={r.tipoFinal}>{NOMBRES[r.final]}</Badge></td>
                    <td className="num">{r.pasos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHead
          kicker="Detalle"
          title="Vista del recorrido seleccionado"
          sub={`Mostrando ${fila.id} — selecciona otro en la tabla para inspeccionarlo.`}
          right={
            <select className="select" value={selected} onChange={(e) => setSelected(e.target.value)} style={{ width: 120 }}>
              {dfBase.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
            </select>
          }
        />
        <div className="grid grid-2">
          <div className="card">
            <div className="card-eyebrow">Recorrido codificado</div>
            <div style={{ marginTop: 10 }}>
              <Path codes={fila.ruta} />
            </div>
            <div className="divider" />
            <div className="card-eyebrow">Recorrido traducido</div>
            <div style={{ marginTop: 8, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
              {fila.ruta.map((c, i) => (
                <React.Fragment key={i}>
                  <span style={{ color: i === 0 ? "var(--info)" : i === fila.ruta.length - 1 ? TIPO_COLOR[fila.tipoFinal] : "var(--ink-2)" }}>
                    {NOMBRES[c]}
                  </span>
                  {i < fila.ruta.length - 1 && <span className="path-arrow"> → </span>}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-eyebrow">Resumen</div>
            <div style={{ display: "grid", gap: 14, marginTop: 12 }}>
              <div className="row-between">
                <span className="muted">Estado final</span>
                <span className="mono" style={{ color: "var(--green)" }}>{fila.final}</span>
              </div>
              <div className="row-between">
                <span className="muted">Tipo de resultado</span>
                <Badge tipo={fila.tipoFinal} />
              </div>
              <div className="row-between">
                <span className="muted">Pasos del recorrido</span>
                <span className="mono">{fila.pasos}</span>
              </div>
              <div className="row-between">
                <span className="muted">Estados únicos visitados</span>
                <span className="mono">{new Set(fila.ruta).size}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}

// ─── TAB 3 · MATRICES ──────────────────────────
function TabMatrices() {
  const [vista, setVista] = useState("prob"); // prob | conteo
  const codigosActivos = useMemo(() => CODIGOS.filter(c =>
    M.rowSum(M.matrizProb, c, "row") > 0 || M.rowSum(M.matrizProb, c, "column") > 0
  ), []);
  const diagDirecto = useMemo(() => M.identificarEstadoCriticoDirecto(M.matrizProb, "S37"), []);

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Matrices</div>
            <h1 className="page-title">Transiciones entre estados</h1>
            <p className="page-sub">La matriz cuantifica cómo los usuarios pasan de un estado a otro. La versión normalizada es el corazón del modelo de Markov.</p>
          </div>
          <div className="chips">
            <Chip active={vista === "prob"} onClick={() => setVista("prob")}>Probabilidades</Chip>
            <Chip active={vista === "conteo"} onClick={() => setVista("conteo")}>Conteos</Chip>
          </div>
        </div>
      </div>

      <div className="container">
      <section className="section">
        <div className="card-flush card">
          <div className="card-head">
            <div>
              <div className="card-eyebrow">{vista === "prob" ? "P(siguiente | actual)" : "Frecuencia observada"}</div>
              <div className="card-title">
                {vista === "prob" ? "Matriz de probabilidades" : "Matriz de conteos"}
              </div>
            </div>
            <div className="muted mono" style={{ fontSize: 11 }}>
              {codigosActivos.length} × {codigosActivos.length}
            </div>
          </div>
          <Heatmap
            matrix={vista === "prob" ? M.matrizProb : M.matrizConteos}
            codes={codigosActivos}
            mode={vista}
          />
        </div>
        <div className="muted" style={{ fontSize: 11.5, marginTop: 12, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <span>Escala</span>
          <div style={{ display: "flex", gap: 0, height: 8, width: 160, borderRadius: 4, overflow: "hidden", border: "1px solid var(--line)" }}>
            {Array.from({ length: 20 }).map((_, i) => {
              const t = i / 19;
              const r = Math.round(250 - 235 * t);
              const g = Math.round(250 - 140 * t);
              const b = Math.round(252 - 194 * t);
              return <div key={i} style={{ flex: 1, background: `rgb(${r},${g},${b})` }} />;
            })}
          </div>
          <span className="mono">{vista === "prob" ? "0.00 → 1.00" : "0 → máx."}</span>
        </div>
      </section>

      <section className="section">
        <SectionHead
          title="Punto de fuga más probable"
          sub="Estado con mayor probabilidad de saltar directamente a abandono (S37) según la matriz."
        />
        {diagDirecto ? (
          <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, alignItems: "center" }}>
            <div>
              <div className="card-eyebrow">Estado origen</div>
              <div className="serif" style={{ fontSize: 22, marginTop: 4, fontWeight: 500 }}>
                {NOMBRES[diagDirecto.estado]}
              </div>
              <div className="mono" style={{ color: "var(--green)", fontSize: 13, marginTop: 2 }}>{diagDirecto.estado}</div>
            </div>
            <div>
              <div className="card-eyebrow">Probabilidad → S37</div>
              <div className="serif" style={{ fontSize: 36, marginTop: 4, fontWeight: 500, color: "var(--warning)" }}>
                {(diagDirecto.probabilidad * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <Bar value={diagDirecto.probabilidad * 100} max={100} color="var(--warning)" />
              <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                Una vez en este estado, esta es la probabilidad de que el usuario abandone directamente.
              </div>
            </div>
          </div>
        ) : (
          <div className="alert alert-info">No se detectó un estado crítico claro desde la matriz.</div>
        )}
      </section>
      </div>
    </div>
  );
}

// ─── TAB INICIO · combinado: descripción + config + acerca de ──
function TabInicio({ sim, runSim, params, setParams, running, goto }) {
  const [expandedParams, setExpandedParams] = useState(!sim);

  useEffect(() => { setExpandedParams(!sim); }, [sim]);

  const conteoTipos = ESTADOS.reduce((acc, e) => {
    acc[e.t] = (acc[e.t] || 0) + 1; return acc;
  }, {});
  const tipoList = ["Inicial","Intermedio","Seguimiento","Final exitoso","Final negativo","Error"];
  const transUnicas = Object.values(M.matrizConteos).reduce(
    (s, row) => s + Object.values(row).filter(v => v > 0).length, 0
  );

  return (
    <div className="fade-in">
      <div className="page-head">
        <div className="container">
          <div>
            <div className="page-eyebrow">Simulador</div>
            <h1 className="page-title">Modelo de Markov · Colombia Comparte</h1>
            <p className="page-sub">
              Simulamos el comportamiento de usuarios sobre el sitio para identificar el punto crítico de abandono y proponer una mejora medible.
            </p>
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
          <SectionHead
            kicker="Configuración"
            title="Parámetros de simulación"
            right={
              sim && !expandedParams && (
                <button className="btn btn-soft btn-sm" onClick={() => setExpandedParams(true)}>
                  ▼ Cambiar parámetros
                </button>
              )
            }
          />
          {sim && !expandedParams && (
            <div className="alert alert-success">
              Simulación completada: <b>{sim.length}</b> usuarios · semilla {params.semilla} ·{" "}
              <button className="btn btn-soft btn-sm" style={{ marginLeft: 8 }} onClick={() => goto("resultados")}>
                Ver resultados →
              </button>
            </div>
          )}
          {expandedParams && (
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
              <div className="run-cta">
                <button className="btn btn-green btn-lg" onClick={runSim} disabled={running} style={{ width: "100%" }}>
                  {running ? <><span className="spin" /> Simulando…</> : <>▶ Ejecutar</>}
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="section">
          <SectionHead title="Composición del modelo" sub="Inventario completo del sistema y sus tipos de estado." />
          <div className="kpi-grid">
            <Stat label="Estados" value={ESTADOS.length} meta="total" />
            <Stat label="Recorridos base" value={RECORRIDOS_BASE.length} meta="rutas modeladas" />
            <Stat label="Transiciones" value={transUnicas} meta="únicas observadas" />
            {tipoList.slice(0, 3).map(t => (
              <Stat key={t} label={t} value={conteoTipos[t] || 0} meta="estados" />
            ))}
          </div>
          <div className="spacer-sm" />
          <div className="kpi-grid">
            {tipoList.slice(3).map(t => (
              <Stat key={t} label={t} value={conteoTipos[t] || 0} meta="estados" />
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Cómo se usa" sub="Cuatro pasos para convertir datos de navegación en una intervención." />
          <div className="grid grid-4">
            {[
              ["01", "Modelar recorridos", "Se definen estados y caminos realistas que un usuario puede tomar."],
              ["02", "Calcular matriz",    "Las transiciones observadas se transforman en probabilidades."],
              ["03", "Simular usuarios",   "Se ejecutan cientos o miles de recorridos sobre el modelo."],
              ["04", "Recomendar mejora",  "Se detecta el abandono crítico y se propone una intervención."],
            ].map(([n, t, d]) => (
              <div key={n} className="card">
                <div className="mono" style={{ color: "var(--green)", fontSize: 11, letterSpacing: "0.06em" }}>{n}</div>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 500 }}>{t}</div>
                <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.55, margin: "6px 0 0" }}>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <SectionHead title="Tipos de desenlace" sub="Toda simulación termina en uno de estos resultados." />
          <div className="grid grid-3">
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Final exitoso">Final exitoso</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>El usuario completa el proceso</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Alcanza el objetivo: registro, donación, sesión o apoyo a emprendedor.
              </p>
            </div>
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Final negativo">Abandono</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>El usuario sale antes de terminar</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Cancela una donación, no envía la encuesta o sale del sitio.
              </p>
            </div>
            <div className="card">
              <div className="row" style={{ marginBottom: 6 }}>
                <Badge tipo="Error">Error o bloqueo</Badge>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Una barrera técnica impide avanzar</div>
              <p className="muted" style={{ fontSize: 12.5, margin: "6px 0 0" }}>
                Falla de contraseña, error de registro, formulario incompleto.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

window.TabResumen = TabResumen;
window.TabModelo = TabModelo;
window.TabRecorridos = TabRecorridos;
window.TabMatrices = TabMatrices;
window.TabInicio = TabInicio;
