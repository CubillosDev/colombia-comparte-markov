// ────────────────────────────────────────────────
//  App — shell con navegación y estado global
// ────────────────────────────────────────────────
const M2 = window.CC_MARKOV;

const TABS = [
  { id: "inicio",      label: "Inicio" },
  { id: "modelo",      label: "Modelo" },
  { id: "recorridos",  label: "Recorridos" },
  { id: "matrices",    label: "Matrices" },
  { id: "simulacion",  label: "Simulación" },
  { id: "resultados",  label: "Resultados" },
  { id: "diagnostico", label: "Diagnóstico y mejora" },
];

function App() {
  const [tab, setTab] = useState("inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [params, setParams] = useState({
    n: 300, maxPasos: 18, semilla: 42,
  });
  const [sim, setSim] = useState(null);
  const [running, setRunning] = useState(false);

  const goTab = (id) => { setTab(id); setMenuOpen(false); };

  const runSim = () => {
    setRunning(true);
    setTimeout(() => {
      const df = M2.simularMultiples(params.n, M2.matrizProb, {
        maxPasos: params.maxPasos,
        exploracion: 0.08,
        semilla: params.semilla,
      });
      setSim(df);
      setRunning(false);
    }, 80);
  };

  useEffect(() => {
    const df = M2.simularMultiples(params.n, M2.matrizProb, {
      maxPasos: params.maxPasos,
      exploracion: 0.08,
      semilla: params.semilla,
    });
    setSim(df);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  return (
    <div className="shell">
      {/* ─── Topbar ─── */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">C</div>
            <div className="brand-text">
              <span className="brand-name">Colombia Comparte</span>
              <span className="brand-sub">Simulador · Markov</span>
            </div>
          </div>
          <nav className="nav-tabs" data-screen-label="navegación">
            {TABS.map(t => (
              <button key={t.id}
                      className={`nav-tab${tab === t.id ? " active" : ""}`}
                      onClick={() => goTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="topbar-actions">
            {sim && (
              <span className="status-pill">
                <span className="status-dot" />
                {sim.length} usuarios simulados
              </span>
            )}
            <a className="btn btn-soft btn-sm btn-prev"
               href={window.CC_PREV_URL || "#"}
               target="_blank" rel="noopener noreferrer"
               style={window.CC_PREV_URL ? {} : { opacity: 0.4, pointerEvents: "none" }}>
              Versión anterior
            </a>
            <button className="btn btn-soft btn-sm"
                    onClick={() => { setSim(null); goTab("inicio"); }}>
              Nueva simulación
            </button>
          </div>
          {/* Hamburger — solo móvil */}
          <button className="menu-toggle" onClick={() => setMenuOpen(o => !o)}
                  aria-label="Menú">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Drawer móvil */}
        {menuOpen && (
          <nav className="mobile-nav">
            {TABS.map(t => (
              <button key={t.id}
                      className={`mobile-nav-item${tab === t.id ? " active" : ""}`}
                      onClick={() => goTab(t.id)}>
                {t.label}
                {tab === t.id && <span className="mobile-nav-check">✓</span>}
              </button>
            ))}
            <div className="mobile-nav-footer">
              {sim && (
                <span className="status-pill" style={{ marginBottom: 10 }}>
                  <span className="status-dot" />
                  {sim.length} usuarios simulados
                </span>
              )}
              <button className="btn btn-green" style={{ width: "100%" }}
                      onClick={() => { setSim(null); goTab("inicio"); }}>
                Nueva simulación
              </button>
              {window.CC_PREV_URL && (
                <a className="btn btn-soft" style={{ width: "100%", marginTop: 8, textAlign: "center" }}
                   href={window.CC_PREV_URL} target="_blank" rel="noopener noreferrer">
                  Versión anterior
                </a>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* ─── Main ─── */}
      <main style={{ flex: 1 }}>
        {tab === "inicio"      && <TabInicio sim={sim} runSim={runSim}
                                              params={params} setParams={setParams}
                                              running={running} goto={setTab} />}
        {tab === "modelo"      && <TabModelo />}
        {tab === "recorridos"  && <TabRecorridos />}
        {tab === "matrices"    && <TabMatrices />}
        {tab === "simulacion"  && <TabSimulacion sim={sim} runSim={runSim}
                                                  params={params} setParams={setParams}
                                                  running={running} />}
        {tab === "resultados"  && <TabResultados sim={sim} params={params} />}
        {tab === "diagnostico" && <TabDiagnostico sim={sim} params={params} />}
      </main>

      {/* ─── Footer ─── */}
      <footer className="footer">
        <div>
          <b style={{ color: "var(--ink)" }}>Colombia Comparte</b> · Simulador de Cadenas de Markov
        </div>
        <div className="row" style={{ gap: 24 }}>
          <span>{window.CC_DATA.ESTADOS.length} estados</span>
          <span>{window.CC_DATA.RECORRIDOS_BASE.length} recorridos base</span>
          <span>Modelo de navegación web</span>
        </div>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
