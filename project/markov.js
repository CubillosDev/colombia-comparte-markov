// ────────────────────────────────────────────────
//  LÓGICA DE SIMULACIÓN — Cadenas de Markov
// ────────────────────────────────────────────────
(function () {
  const { ESTADOS, RECORRIDOS_BASE, CODIGOS, NOMBRES, DESCR, TIPOS } = window.CC_DATA;

  // ── PRNG sembrable (Mulberry32) ────────────────
  function makeRng(seed) {
    let s = (seed >>> 0) || ((Math.random() * 1e9) >>> 0);
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── Construye matriz de conteos: { from: { to: n } } ──
  function construirMatrizConteos(recorridos) {
    const m = {};
    CODIGOS.forEach(c => { m[c] = {}; CODIGOS.forEach(d => { m[c][d] = 0; }); });
    for (const ruta of recorridos) {
      for (let i = 0; i < ruta.length - 1; i++) {
        const a = ruta[i], b = ruta[i + 1];
        if (m[a] && b in m[a]) m[a][b] += 1;
      }
    }
    return m;
  }

  // ── Normaliza filas a probabilidades ──
  function matrizAProbabilidades(m) {
    const p = {};
    for (const from of CODIGOS) {
      const row = m[from];
      const suma = Object.values(row).reduce((s, v) => s + v, 0);
      p[from] = {};
      for (const to of CODIGOS) {
        p[from][to] = suma > 0 ? row[to] / suma : 0;
      }
    }
    return p;
  }

  // ── Helpers ──
  function rowSum(matrix, code, axis = "row") {
    if (axis === "row") return Object.values(matrix[code] || {}).reduce((s, v) => s + v, 0);
    // column
    let s = 0;
    for (const k of CODIGOS) s += (matrix[k]?.[code] || 0);
    return s;
  }

  function pickIndex(probArr, rnd) {
    // probArr aligned with CODIGOS
    const r = rnd();
    let acc = 0;
    for (let i = 0; i < probArr.length; i++) {
      acc += probArr[i];
      if (r <= acc) return i;
    }
    return probArr.length - 1;
  }

  // ── Simula un usuario ──
  function simularUnUsuario(probMatrix, rnd, opts = {}) {
    const { inicio = "S0", maxPasos = 15, exploracion = 0.08 } = opts;
    const finales = new Set(CODIGOS.filter(c => TIPOS[c].startsWith("Final") || TIPOS[c] === "Error"));
    let actual = inicio;
    const ruta = [actual];
    for (let i = 0; i < maxPasos; i++) {
      const row = probMatrix[actual];
      const vals = CODIGOS.map(c => row[c]);
      const total = vals.reduce((s, v) => s + v, 0);
      if (total === 0) break;
      let next;
      if (rnd() < exploracion) {
        const opciones = CODIGOS.filter((_, idx) => vals[idx] > 0);
        next = opciones[Math.floor(rnd() * opciones.length)];
      } else {
        next = CODIGOS[pickIndex(vals, rnd)];
      }
      ruta.push(next);
      actual = next;
      if (finales.has(actual)) break;
    }
    return ruta;
  }

  // ── Simula múltiples usuarios ──
  function simularMultiples(n, probMatrix, opts = {}) {
    const rnd = makeRng(opts.semilla || 0);
    const filas = [];
    for (let i = 0; i < n; i++) {
      const ruta = simularUnUsuario(probMatrix, rnd, opts);
      const final = ruta[ruta.length - 1];
      filas.push({
        Usuario: `U${i + 1}`,
        Recorrido: ruta.join(" → "),
        RecorridoArr: ruta,
        RecorridoTrad: ruta.map(e => NOMBRES[e] || e).join(" → "),
        EstadoFinal: final,
        TipoFinal: TIPOS[final] || "Desconocido",
        NombreFinal: NOMBRES[final] || final,
        Pasos: ruta.length,
      });
    }
    return filas;
  }

  // ── Identifica el estado crítico (penúltimo antes de final negativo) ──
  function identificarEstadoCritico(df) {
    const negativos = df.filter(r => r.TipoFinal === "Final negativo");
    if (!negativos.length) return null;
    const cuentas = {};
    for (const row of negativos) {
      const arr = row.RecorridoArr;
      if (arr.length >= 2) {
        const prev = arr[arr.length - 2];
        cuentas[prev] = (cuentas[prev] || 0) + 1;
      }
    }
    const entries = Object.entries(cuentas);
    if (!entries.length) return null;
    entries.sort((a, b) => b[1] - a[1]);
    const [top, veces] = entries[0];
    return {
      codigo: top,
      nombre: NOMBRES[top] || top,
      veces,
      porcentaje: Math.round((veces / negativos.length) * 1000) / 10,
      totalAbandonos: negativos.length,
      totalUsuarios: df.length,
    };
  }

  // ── Estado con más probabilidad directa de ir a S37 ──
  function identificarEstadoCriticoDirecto(probMatrix, estadoAbandono = "S37") {
    const noFinales = CODIGOS.filter(c => !TIPOS[c].startsWith("Final") && TIPOS[c] !== "Error");
    let best = null;
    for (const c of noFinales) {
      const p = probMatrix[c]?.[estadoAbandono] || 0;
      if (p > 0 && (!best || p > best.probabilidad)) {
        best = { estado: c, probabilidad: p };
      }
    }
    return best;
  }

  // ── Construye matriz mejorada redistribuyendo probabilidad de abandono ──
  function construirMatrizMejorada(probMatrix, estadoCritico, opts = {}) {
    const { estadoAbandono = "S37", reduccion = 0.20 } = opts;
    const m2 = {};
    for (const c of CODIGOS) m2[c] = { ...probMatrix[c] };
    const probActual = m2[estadoCritico]?.[estadoAbandono] || 0;
    const reduccionReal = Math.min(reduccion, probActual);
    if (reduccionReal <= 0) return m2;
    m2[estadoCritico][estadoAbandono] -= reduccionReal;
    const otras = CODIGOS.filter(c => c !== estadoAbandono && m2[estadoCritico][c] > 0);
    if (otras.length) {
      const suma = otras.reduce((s, c) => s + m2[estadoCritico][c], 0);
      for (const d of otras) {
        const prop = m2[estadoCritico][d] / suma;
        m2[estadoCritico][d] += reduccionReal * prop;
      }
    }
    // Renormalizar
    const sumaFila = CODIGOS.reduce((s, c) => s + m2[estadoCritico][c], 0);
    if (sumaFila > 0) {
      for (const c of CODIGOS) m2[estadoCritico][c] /= sumaFila;
    }
    return m2;
  }

  // ── Recomendación heurística por estado ──
  function recomendacionParaEstado(cod) {
    const nombre = NOMBRES[cod] || "Estado desconocido";
    const texto = (nombre + " " + (DESCR[cod] || "")).toLowerCase();
    let causa, mejora, accion, indicador;

    if (/(formulario|encuesta|contáctanos|contacto)/.test(texto)) {
      causa  = "El usuario podría estar encontrando formularios largos, confusos o con demasiados pasos para completar.";
      mejora = "Simplificar formularios, reducir campos innecesarios, agregar indicaciones visuales y dividir el proceso en pasos cortos.";
      accion = "Reducir la transición hacia abandono o cancelación y aumentar la probabilidad de completar el envío o registro.";
      indicador = "Tasa de formularios completados exitosamente.";
    } else if (/(donación|pagar|cancelar donación)/.test(texto)) {
      causa  = "El usuario podría desconfiar del proceso de donación o considerar que el flujo de pago es complejo.";
      mejora = "Mejorar la claridad del proceso de pago, mostrar mensajes de seguridad y reducir pasos innecesarios.";
      accion = "Reducir la transición hacia cancelación o abandono y aumentar la probabilidad de pago exitoso.";
      indicador = "Tasa de donaciones completadas.";
    } else if (/(sesión|contraseña|login|iniciar sesión)/.test(texto)) {
      causa  = "El usuario podría estar teniendo dificultades con el acceso a la plataforma o errores de autenticación.";
      mejora = "Agregar recuperación sencilla de contraseña, mensajes claros de error y opciones de inicio de sesión más rápidas.";
      accion = "Reducir la transición hacia error o fallo de inicio de sesión y aumentar la probabilidad de acceso exitoso.";
      indicador = "Tasa de inicio de sesión exitoso.";
    } else if (/(registro|inscribirse|registrarse)/.test(texto)) {
      causa  = "El proceso de inscripción podría generar fricción debido a demasiados pasos o poca claridad.";
      mejora = "Simplificar el registro, agregar instrucciones visuales y mostrar claramente el progreso del usuario.";
      accion = "Reducir la probabilidad de abandono durante el registro y aumentar la transición hacia registro exitoso.";
      indicador = "Tasa de registros exitosos.";
    } else if (/(programa|edifica|top speakers)/.test(texto)) {
      causa  = "El usuario podría no entender claramente los beneficios del programa o cómo participar.";
      mejora = "Agregar información resumida, beneficios destacados y botones visibles para inscripción.";
      accion = "Reducir abandono desde programas y aumentar transición hacia inscripción.";
      indicador = "Tasa de usuarios que pasan del programa al registro.";
    } else if (/(directorio|emprendedor)/.test(texto)) {
      causa  = "El usuario podría no encontrar suficiente información para tomar una decisión sobre los emprendedores.";
      mejora = "Mostrar perfiles más claros, filtros y descripciones más detalladas de los emprendedores.";
      accion = "Reducir abandono en el directorio y aumentar la transición hacia acciones de apoyo.";
      indicador = "Tasa de interacción con emprendedores.";
    } else if (/(nosotros|quiénes somos|impacto|equipo|noticias)/.test(texto)) {
      causa  = "El usuario podría revisar información institucional sin encontrar una acción clara para continuar.";
      mejora = "Agregar llamados a la acción visibles y accesos rápidos hacia programas, contacto o donaciones.";
      accion = "Reducir abandono desde información institucional y aumentar la transición hacia acciones concretas.";
      indicador = "Tasa de avance desde páginas informativas.";
    } else if (/abandonar/.test(texto)) {
      causa  = "El usuario abandona el sitio posiblemente por falta de claridad, demasiados pasos o poca motivación para continuar.";
      mejora = "Optimizar la navegación, reducir fricción y agregar mensajes más claros y atractivos.";
      accion = "Reducir la probabilidad de transición hacia abandono y aumentar las rutas hacia estados exitosos.";
      indicador = "Tasa de retención de usuarios.";
    } else {
      causa  = "El usuario podría estar encontrando fricción o falta de claridad en este punto del recorrido.";
      mejora = "Revisar el contenido y simplificar la experiencia del usuario para facilitar la continuidad del proceso.";
      accion = "Reducir la probabilidad de abandono y aumentar la transición hacia estados exitosos.";
      indicador = "Tasa de avance desde el estado crítico.";
    }
    return { estado: cod, nombre, descripcion: DESCR[cod] || "Sin descripción", causa, mejora, accion, indicador };
  }

  // Construcción inicial de matrices base
  const matrizConteos = construirMatrizConteos(RECORRIDOS_BASE);
  const matrizProb    = matrizAProbabilidades(matrizConteos);

  window.CC_MARKOV = {
    construirMatrizConteos,
    matrizAProbabilidades,
    simularMultiples,
    identificarEstadoCritico,
    identificarEstadoCriticoDirecto,
    construirMatrizMejorada,
    recomendacionParaEstado,
    rowSum,
    matrizConteos,
    matrizProb,
  };
})();
