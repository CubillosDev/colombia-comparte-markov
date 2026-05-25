import streamlit as st
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from collections import Counter

st.set_page_config(
    page_title="Colombia Comparte — Simulador",
    page_icon="🔷",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# ─────────────────────────────────────────────
#  DATOS DEL MODELO
# ─────────────────────────────────────────────
ESTADOS = [
    {"Código": "S0",  "Nombre": "Entrar a la página Colombia Comparte",              "Descripción": "El usuario abre la página Colombia Comparte.",                                                              "Tipo": "Inicial"},
    {"Código": "S1",  "Nombre": "Menú principal",                                    "Descripción": "El usuario queda en el menú principal.",                                                                    "Tipo": "Intermedio"},
    {"Código": "S2",  "Nombre": "Sobre Nosotros",                                    "Descripción": "El usuario selecciona en la barra de navegación la opción Sobre Nosotros.",                                 "Tipo": "Intermedio"},
    {"Código": "S3",  "Nombre": "Programa EDIFICA",                                  "Descripción": "El usuario selecciona en la barra de navegación la opción Programa EDIFCA.",                               "Tipo": "Intermedio"},
    {"Código": "S4",  "Nombre": "Programa Top Speakers",                             "Descripción": "El usuario selecciona en la barra de navegación la opción Programa Top Speakers.",                         "Tipo": "Intermedio"},
    {"Código": "S5",  "Nombre": "Actualidad → Noticias",                             "Descripción": "El usuario selecciona en la barra de navegación la opción Actualidad → Noticias.",                         "Tipo": "Intermedio"},
    {"Código": "S6",  "Nombre": "Contacto → ¿Cómo podemos ayudarte?",               "Descripción": "El usuario selecciona en la barra de navegación la opción Contacto → ¿Cómo podemos ayudarte?",           "Tipo": "Intermedio"},
    {"Código": "S7",  "Nombre": "Llenar formulario de contáctanos",                  "Descripción": "El usuario llena el formulario de contáctanos.",                                                           "Tipo": "Seguimiento"},
    {"Código": "S8",  "Nombre": "Tu aula",                                           "Descripción": "El usuario selecciona en la barra de navegación la opción Tu aula.",                                       "Tipo": "Seguimiento"},
    {"Código": "S9",  "Nombre": "Donaciones",                                        "Descripción": "El usuario selecciona en la barra de navegación la opción Donaciones.",                                    "Tipo": "Seguimiento"},
    {"Código": "S10", "Nombre": "Directorio de emprendedores",                       "Descripción": "El usuario se dirige a Directorio de emprendedores.",                                                      "Tipo": "Intermedio"},
    {"Código": "S11", "Nombre": "Contactar a un aliado → Latinoamérica comparte",    "Descripción": "El usuario se dirige a la opción: Contactar a un aliado → Latinoamérica comparte.",                       "Tipo": "Intermedio"},
    {"Código": "S12", "Nombre": "Quiénes somos",                                     "Descripción": "El usuario selecciona en la barra de navegación la opción Quiénes somos.",                                 "Tipo": "Intermedio"},
    {"Código": "S13", "Nombre": "Nuestro impacto",                                   "Descripción": "El usuario selecciona en la barra de navegación la opción Nuestro impacto.",                               "Tipo": "Intermedio"},
    {"Código": "S14", "Nombre": "Equipo",                                            "Descripción": "El usuario selecciona en la barra de navegación la opción Equipo.",                                        "Tipo": "Intermedio"},
    {"Código": "S15", "Nombre": "Noticias",                                          "Descripción": "El usuario selecciona en la barra de navegación la opción Noticias.",                                      "Tipo": "Intermedio"},
    {"Código": "S17", "Nombre": "Enviar mensaje a aliado",                           "Descripción": "El usuario selecciona la opción contacto y puede enviar mensaje a aliado.",                                "Tipo": "Seguimiento"},
    {"Código": "S18", "Nombre": "Iniciar sesión",                                    "Descripción": "El usuario selecciona en la barra de navegación la opción Tu Aula y puede Iniciar sesión.",                "Tipo": "Intermedio"},
    {"Código": "S19", "Nombre": "Error en contraseña",                               "Descripción": "El usuario encuentra un error en contraseña.",                                                             "Tipo": "Error"},
    {"Código": "S20", "Nombre": "Inicio de sesión exitoso",                          "Descripción": "El usuario Inicia sesión de manera exitosa.",                                                               "Tipo": "Final exitoso"},
    {"Código": "S21", "Nombre": "Inicio de sesión fallido",                          "Descripción": "El usuario encuentra un Inicio de sesión fallido.",                                                         "Tipo": "Error"},
    {"Código": "S22", "Nombre": "Ver formulario de solicitudes (emprendedores)",     "Descripción": "El usuario mentor / aliado puede ver formulario de solicitudes (emprendedores).",                          "Tipo": "Intermedio"},
    {"Código": "S23", "Nombre": "Pagar donación",                                    "Descripción": "El usuario puede pagar donación, dirigiéndose a la opción Donación en la barra de navegación.",            "Tipo": "Intermedio"},
    {"Código": "S24", "Nombre": "Cancelar donación",                                 "Descripción": "El usuario puede cancelar donación.",                                                                       "Tipo": "Final negativo"},
    {"Código": "S25", "Nombre": "Inscribirse",                                       "Descripción": "El usuario decide inscribirse al programa EDIFICA.",                                                        "Tipo": "Intermedio"},
    {"Código": "S26", "Nombre": "Ver video para registrarse",                        "Descripción": "El usuario luego de decidir inscribirse puede ver video para registrarse.",                                 "Tipo": "Intermedio"},
    {"Código": "S27", "Nombre": "Responder encuesta para registro",                  "Descripción": "El usuario al decidir inscribirse debe responder encuesta para registro.",                                  "Tipo": "Intermedio"},
    {"Código": "S28", "Nombre": "Enviar encuesta",                                   "Descripción": "El usuario decide enviar encuesta para completar su registro.",                                             "Tipo": "Final exitoso"},
    {"Código": "S29", "Nombre": "No enviar encuesta / encuesta cancelada",           "Descripción": "El usuario decide no enviar encuesta / encuesta cancelada y con esto no se completa el registro.",         "Tipo": "Final negativo"},
    {"Código": "S30", "Nombre": "Formulario incompleto",                             "Descripción": "El usuario no completa el formulario.",                                                                     "Tipo": "Error"},
    {"Código": "S31", "Nombre": "Registro exitoso",                                  "Descripción": "El usuario se registra de forma exitosa.",                                                                  "Tipo": "Final exitoso"},
    {"Código": "S32", "Nombre": "Registro fallido",                                  "Descripción": "El usuario presenta un registro fallido.",                                                                  "Tipo": "Error"},
    {"Código": "S33", "Nombre": "Error de registro",                                 "Descripción": "El usuario presenta un error de registro.",                                                                 "Tipo": "Error"},
    {"Código": "S34", "Nombre": "Borrar formulario",                                 "Descripción": "El usuario le da en borrar formulario.",                                                                    "Tipo": "Final negativo"},
    {"Código": "S35", "Nombre": "Ayudar emprendedor",                                "Descripción": "El usuario mentor / aliado decide ayudar a un emprendedor.",                                               "Tipo": "Final exitoso"},
    {"Código": "S36", "Nombre": "Rechazar emprendedor",                              "Descripción": "El usuario mentor / aliado decide rechazar emprendedor.",                                                   "Tipo": "Final negativo"},
    {"Código": "S37", "Nombre": "Abandonar página",                                  "Descripción": "El usuario abandona la página.",                                                                            "Tipo": "Final negativo"},
]

RECORRIDOS_BASE = [
    # Emprendedor activo (1-10)
    ["S0","S1","S3","S25","S26","S27","S28","S31"],
    ["S0","S1","S3","S25","S26","S27","S29"],
    ["S0","S1","S4","S25","S30"],
    ["S0","S1","S3","S25","S30","S34"],
    ["S0","S1","S4","S25","S26","S27","S28","S32"],
    ["S0","S1","S3","S25","S26","S27","S28","S33"],
    ["S0","S1","S3","S25","S31","S1","S4","S25","S30"],
    ["S0","S1","S4","S25","S29","S1","S3","S25","S31"],
    ["S0","S1","S3","S25","S26","S27","S28","S31","S37"],
    ["S0","S1","S3","S25","S26","S27","S28","S31","S1","S3","S25","S29","S34"],

    # Emprendedor explorador
    ["S0","S1","S6","S7","S30"],
    ["S0","S1","S6","S7","S34"],
    ["S0","S1","S6","S7","S31"],
    ["S0","S1","S11","S17"],
    ["S0","S1","S10","S22","S35"],
    ["S0","S1","S10","S22","S36"],
    ["S0","S1","S5","S15","S1","S10","S22","S35"],
    ["S0","S1","S2","S12","S13","S14","S1","S11","S17"],
    ["S0","S1","S6","S7","S30","S37"],
    ["S0","S1","S5","S15","S1","S6","S7","S30","S1","S10","S22","S36"],

    # Mentor / Aliado
    ["S0","S1","S8","S18","S20"],
    ["S0","S1","S8","S18","S21"],
    ["S0","S1","S8","S18","S19","S18","S20"],
    ["S0","S1","S8","S18","S19","S18","S19","S21"],
    ["S0","S1","S8","S18","S20","S22","S35"],
    ["S0","S1","S8","S18","S20","S22","S36"],
    ["S0","S1","S11","S17","S1","S8","S18","S20","S22","S35"],
    ["S0","S1","S8","S18","S20","S22","S35","S1","S9","S23"],
    ["S0","S1","S8","S18","S21","S37"],
    ["S0","S1","S8","S18","S19","S18","S20","S22","S35","S1","S8","S18","S20","S23"],

    # Visitante general
    ["S0","S1","S9","S23"],
    ["S0","S1","S9","S24"],
    ["S0","S1","S5","S15","S1","S9","S23"],
    ["S0","S1","S3","S25","S26","S27","S28","S31","S1","S9","S24"],
    ["S0","S1","S4","S25","S26","S27","S29"],
    ["S0","S1","S6","S7","S30","S1","S9","S23"],
    ["S0","S1","S2","S3","S25","S31","S1","S10","S22","S35"],
    ["S0","S1","S11","S12","S13","S14","S1","S8","S18","S20"],
    ["S0","S1","S10","S22","S36","S1","S9","S24"],
    ["S0","S1","S5","S15","S1","S4","S25","S34"],
    ["S0","S1","S3","S25","S31","S1","S2","S12","S37"],
    ["S0","S1","S9","S23","S37"],
    ["S0","S1","S2","S12","S13","S14","S1","S9","S23","S1","S4","S25","S34"],

    # Diferentes / Mixtos
    ["S0","S1","S8","S18","S20","S22","S35","S1","S9","S24"],
    ["S0","S1","S9","S24","S1","S6","S7","S31"],
    ["S0","S1","S4","S25","S33","S1","S3","S25","S31"],
    ["S0","S1","S10","S22","S35","S1","S10","S22","S36"],
    ["S0","S1","S11","S17","S1","S8","S18","S21"],
    ["S0","S1","S5","S15","S1","S9","S23","S1","S9","S24"],
    ["S0","S1","S2","S12","S1","S3","S25","S30","S37"],
    ["S0","S1","S6","S7","S34","S1","S6","S7","S30"],
    ["S0","S1","S3","S25","S26","S27","S28","S32","S1","S4","S25","S31"],
    ["S0","S1","S8","S18","S19","S18","S20","S22","S36"],
    ["S0","S1","S9","S23","S1","S5","S15","S1","S4","S25","S29"],
    ["S0","S1","S10","S22","S35","S1","S8","S18","S20","S37"],
    ["S0","S1","S8","S18","S21","S1","S8","S18","S20","S22","S35"],
    ["S0","S1","S2","S3","S25","S31","S1","S11","S17","S1","S9","S23"],
    ["S0","S1","S4","S25","S30","S34","S1","S9","S24"],
    ["S0","S1","S6","S7","S30","S1","S6","S7","S31","S37"],
    ["S0","S1","S11","S12","S9","S23","S1","S4","S5","S6","S1","S10","S3","S37"],
]

CODIGOS  = [e["Código"]      for e in ESTADOS]
NOMBRES  = {e["Código"]: e["Nombre"]      for e in ESTADOS}
DESCR    = {e["Código"]: e["Descripción"] for e in ESTADOS}
TIPOS    = {e["Código"]: e["Tipo"]        for e in ESTADOS}

# ─────────────────────────────────────────────
#  LÓGICA DE SIMULACIÓN
# ─────────────────────────────────────────────
def construir_matriz_conteos(recorridos, codigos):
    m = pd.DataFrame(0, index=codigos, columns=codigos)
    for ruta in recorridos:
        for a, b in zip(ruta, ruta[1:]):
            if a in codigos and b in codigos:
                m.loc[a, b] += 1
    return m

def matriz_a_probabilidades(m):
    return m.div(m.sum(axis=1).replace(0, 1), axis=0).fillna(0)

def simular_un_usuario(matriz_prob, inicio="S0", max_pasos=15, exploracion=0.08):
    actual = inicio
    ruta   = [actual]
    finales_flat = {c for c, t in TIPOS.items() if t.startswith("Final") or t == "Error"}
    for _ in range(max_pasos):
        distrib = matriz_prob.loc[actual].copy()
        if distrib.sum() == 0:
            break
        if np.random.rand() < exploracion:
            opciones = distrib[distrib > 0].index.tolist()
            siguiente = np.random.choice(opciones)
        else:
            siguiente = np.random.choice(distrib.index, p=distrib.values)
        ruta.append(siguiente)
        actual = siguiente
        if actual in finales_flat:
            break
    return ruta

def simular_multiples(n, matriz_prob, inicio="S0", max_pasos=15, exploracion=0.08):
    filas = []
    for i in range(n):
        ruta  = simular_un_usuario(matriz_prob, inicio=inicio, max_pasos=max_pasos, exploracion=exploracion)
        final = ruta[-1]
        filas.append({
            "Usuario":      f"U{i+1}",
            "Recorrido":    " → ".join(ruta),
            "Recorrido traducido": " → ".join([NOMBRES.get(e, e) for e in ruta]),
            "Estado final": final,
            "Tipo final":   TIPOS.get(final, "Desconocido"),
            "Nombre final": NOMBRES.get(final, final),
            "Pasos":        len(ruta),
        })
    return pd.DataFrame(filas)

def identificar_estado_critico(df):
    df_neg = df[df["Tipo final"] == "Final negativo"]
    if df_neg.empty:
        return None
    anteriores = []
    for ruta in df_neg["Recorrido"]:
        pasos = [s.strip() for s in ruta.split("→")]
        if len(pasos) >= 2:
            anteriores.append(pasos[-2])
    if not anteriores:
        return None
    conteo = pd.Series(anteriores).value_counts()
    top    = conteo.idxmax()
    return {
        "código":      top,
        "nombre":      NOMBRES.get(top, top),
        "veces":       int(conteo.max()),
        "porcentaje":  round(conteo.max() / len(df_neg) * 100, 1),
        "total_abandonos": len(df_neg),
        "total_usuarios":  len(df),
    }

def identificar_estado_critico_directo(matriz_prob, estado_abandono="S37"):
    """Identifica qué estado tiene mayor probabilidad directa de ir a S37."""
    if estado_abandono not in matriz_prob.columns:
        return None
    estados_no_finales = [c for c, t in TIPOS.items() if not t.startswith("Final") and t != "Error"]
    col = matriz_prob.loc[estados_no_finales, estado_abandono].dropna()
    if col.empty:
        return None
    top  = col.idxmax()
    prob = col.max()
    return {"estado": top, "probabilidad": prob}

def construir_matriz_mejorada(matriz_prob, estado_critico, estado_abandono="S37", reduccion=0.20):
    m2 = matriz_prob.copy()
    if estado_critico not in m2.index or estado_abandono not in m2.columns:
        return m2
    prob_actual = m2.loc[estado_critico, estado_abandono]
    reduccion_real = min(reduccion, prob_actual)
    if reduccion_real <= 0:
        return m2
    m2.loc[estado_critico, estado_abandono] -= reduccion_real
    otras = m2.loc[estado_critico].drop(estado_abandono)
    destinos = otras[otras > 0].index.tolist()
    if destinos:
        suma = m2.loc[estado_critico, destinos].sum()
        for d in destinos:
            prop = m2.loc[estado_critico, d] / suma
            m2.loc[estado_critico, d] += reduccion_real * prop
    suma_fila = m2.loc[estado_critico].sum()
    if suma_fila > 0:
        m2.loc[estado_critico] = m2.loc[estado_critico] / suma_fila
    return m2

def recomendacion_para_estado(cod):
    """Genera recomendación detallada según el estado crítico."""
    nombre  = NOMBRES.get(cod, "Estado desconocido")
    desc    = DESCR.get(cod, "Sin descripción disponible").lower()
    texto   = (nombre + " " + desc).lower()

    if "formulario" in texto or "encuesta" in texto or "contáctanos" in texto or "contacto" in texto:
        causa  = "El usuario podría estar encontrando formularios largos, confusos o con demasiados pasos para completar."
        mejora = "Simplificar formularios, reducir campos innecesarios, agregar indicaciones visuales y dividir el proceso en pasos cortos."
        accion = "Reducir la transición hacia abandono o cancelación y aumentar la probabilidad de completar el envío o registro."
        indicador = "Tasa de formularios completados exitosamente."
    elif "donación" in texto or "pagar" in texto or "cancelar donación" in texto:
        causa  = "El usuario podría desconfiar del proceso de donación o considerar que el flujo de pago es complejo."
        mejora = "Mejorar la claridad del proceso de pago, mostrar mensajes de seguridad y reducir pasos innecesarios."
        accion = "Reducir la transición hacia cancelación o abandono y aumentar la probabilidad de pago exitoso."
        indicador = "Tasa de donaciones completadas."
    elif "sesión" in texto or "contraseña" in texto or "login" in texto or "iniciar sesión" in texto:
        causa  = "El usuario podría estar teniendo dificultades con el acceso a la plataforma o errores de autenticación."
        mejora = "Agregar recuperación sencilla de contraseña, mensajes claros de error y opciones de inicio de sesión más rápidas."
        accion = "Reducir la transición hacia error o fallo de inicio de sesión y aumentar la probabilidad de acceso exitoso."
        indicador = "Tasa de inicio de sesión exitoso."
    elif "registro" in texto or "inscribirse" in texto or "registrarse" in texto:
        causa  = "El proceso de inscripción podría generar fricción debido a demasiados pasos o poca claridad."
        mejora = "Simplificar el registro, agregar instrucciones visuales y mostrar claramente el progreso del usuario."
        accion = "Reducir la probabilidad de abandono durante el registro y aumentar la transición hacia registro exitoso."
        indicador = "Tasa de registros exitosos."
    elif "programa" in texto or "edifica" in texto or "top speakers" in texto:
        causa  = "El usuario podría no entender claramente los beneficios del programa o cómo participar."
        mejora = "Agregar información resumida, beneficios destacados y botones visibles para inscripción."
        accion = "Reducir abandono desde programas y aumentar transición hacia inscripción."
        indicador = "Tasa de usuarios que pasan del programa al registro."
    elif "directorio" in texto or "emprendedor" in texto:
        causa  = "El usuario podría no encontrar suficiente información para tomar una decisión sobre los emprendedores."
        mejora = "Mostrar perfiles más claros, filtros y descripciones más detalladas de los emprendedores."
        accion = "Reducir abandono en el directorio y aumentar la transición hacia acciones de apoyo."
        indicador = "Tasa de interacción con emprendedores."
    elif "nosotros" in texto or "quiénes somos" in texto or "impacto" in texto or "equipo" in texto or "noticias" in texto:
        causa  = "El usuario podría revisar información institucional sin encontrar una acción clara para continuar."
        mejora = "Agregar llamados a la acción visibles y accesos rápidos hacia programas, contacto o donaciones."
        accion = "Reducir abandono desde información institucional y aumentar la transición hacia acciones concretas."
        indicador = "Tasa de avance desde páginas informativas."
    elif "abandonar" in texto:
        causa  = "El usuario abandona el sitio posiblemente por falta de claridad, demasiados pasos o poca motivación para continuar."
        mejora = "Optimizar la navegación, reducir fricción y agregar mensajes más claros y atractivos."
        accion = "Reducir la probabilidad de transición hacia abandono y aumentar las rutas hacia estados exitosos."
        indicador = "Tasa de retención de usuarios."
    else:
        causa  = "El usuario podría estar encontrando fricción o falta de claridad en este punto del recorrido."
        mejora = "Revisar el contenido y simplificar la experiencia del usuario para facilitar la continuidad del proceso."
        accion = "Reducir la probabilidad de abandono y aumentar la transición hacia estados exitosos."
        indicador = "Tasa de avance desde el estado crítico."

    return {
        "estado": cod,
        "nombre": nombre,
        "descripcion": DESCR.get(cod, "Sin descripción"),
        "causa": causa,
        "mejora": mejora,
        "accion": accion,
        "indicador": indicador,
    }

# ─────────────────────────────────────────────
#  MATRICES BASE (siempre disponibles)
# ─────────────────────────────────────────────
matriz_conteos = construir_matriz_conteos(RECORRIDOS_BASE, CODIGOS)
matriz_prob    = matriz_a_probabilidades(matriz_conteos)

# DataFrame de recorridos base
df_recorridos_base = pd.DataFrame({
    "ID":                  [f"R{i+1}" for i in range(len(RECORRIDOS_BASE))],
    "Recorrido codificado": [" → ".join(r) for r in RECORRIDOS_BASE],
    "Recorrido traducido":  [" → ".join([NOMBRES.get(e, e) for e in r]) for r in RECORRIDOS_BASE],
    "Estado final":        [r[-1] for r in RECORRIDOS_BASE],
    "Resultado":           [NOMBRES.get(r[-1], r[-1]) for r in RECORRIDOS_BASE],
    "Número de pasos":     [len(r) for r in RECORRIDOS_BASE],
})

# ─────────────────────────────────────────────
#  SESSION STATE
# ─────────────────────────────────────────────
for key, val in [
    ("resultados", None),
    ("critical", None),
    ("simulado", False),
    ("modo_claro", False),
    ("recomendacion", None),
    ("df_resultados_mejorado", None),
    ("matriz_mejorada", None),
]:
    if key not in st.session_state:
        st.session_state[key] = val

modo_claro = st.session_state["modo_claro"]

# ─────────────────────────────────────────────
#  PALETA DE COLORES
# ─────────────────────────────────────────────
bg_main        = "#f8fafc"  if modo_claro else "#0f0f13"
bg_panel       = "#ffffff"  if modo_claro else "#141420"
header_bg      = "#ecfdf5"  if modo_claro else "#0f0f13"
text_main      = "#0f172a"  if modo_claro else "#e2e2e9"
text_secondary = "#475569"  if modo_claro else "#6b6b80"
border         = "#d1d5db"  if modo_claro else "#1e1e2e"
accent         = "#16a34a"
accent_light   = "#bbf7d0"  if modo_claro else "#86efac"
logo_gradient  = f"linear-gradient(135deg, {accent}, {accent_light})"
button_gradient= f"linear-gradient(135deg, {accent}, #22c55e)"
table_header   = "#e2e8f0"  if modo_claro else "#1a1a28"
mono_color     = "#15803d"  if modo_claro else "#4ade80"
critical_bg    = "#d1fae5"  if modo_claro else "#052e16"
critical_border= "#16a34a"  if modo_claro else "#166534"
critical_tag   = "#166534"  if modo_claro else "#4ade80"
critical_stat  = "#14532d"  if modo_claro else "#92400e"
reco_border    = "#a7f3d0"  if modo_claro else "#1d4ed8"
reco_tag       = "#16a34a"  if modo_claro else "#60a5fa"
selected_tab   = "#16a34a"
slider_accent  = "#16a34a"
button_text    = "#ffffff"
chart_bg       = "#ffffff"  if modo_claro else "#0f0f13"
axes_bg        = "#f8fafc"  if modo_claro else "#141420"
chart_text     = "#0f172a"  if modo_claro else "#e2e2e9"
chart_subtext  = "#475569"  if modo_claro else "#6b6b80"
chart_edge     = "#d1d5db"  if modo_claro else "#1e1e2e"
panel_alt      = "#f0fdf4"  if modo_claro else "#0c1a12"

# ─────────────────────────────────────────────
#  CSS  — Diseño editorial
# ─────────────────────────────────────────────
st.markdown(f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

:root {{
  --bg-main: {bg_main};
  --bg-panel: {bg_panel};
  --header-bg: {header_bg};
  --text-main: {text_main};
  --text-secondary: {text_secondary};
  --border: {border};
  --accent: {accent};
  --accent-light: {accent_light};
  --logo-gradient: {logo_gradient};
  --button-gradient: {button_gradient};
  --table-header: {table_header};
  --mono-color: {mono_color};
  --critical-bg: {critical_bg};
  --critical-border: {critical_border};
  --critical-tag: {critical_tag};
  --critical-stat: {critical_stat};
  --reco-border: {reco_border};
  --reco-tag: {reco_tag};
  --selected-tab: {selected_tab};
  --slider-accent: {slider_accent};
  --button-text: {button_text};
  --panel-alt: {panel_alt};
}}

html, body, [class*="css"] {{ font-family: 'DM Sans', sans-serif; }}
.stApp {{ background: var(--bg-main); color: var(--text-main); }}
section[data-testid="stSidebar"] {{ display: none !important; }}

/* ── header strip ── */
.cc-header {{
    display: flex; align-items: center; gap: 18px;
    padding: 22px 32px 18px;
    border-bottom: 1px solid var(--border);
    background: var(--header-bg);
}}
.cc-logo {{
    width: 44px; height: 44px; border-radius: 10px;
    background: var(--logo-gradient);
    display: flex; align-items: center; justify-content: center;
    font-family: 'DM Serif Display', serif;
    font-size: 22px; color: #0f172a; font-weight: bold; flex-shrink: 0;
}}
.cc-title  {{ font-family: 'DM Serif Display', serif; font-size: 1.5rem; color: var(--text-main); }}
.cc-sub    {{ font-size: 0.8rem; color: var(--text-secondary); letter-spacing:.05em; text-transform: uppercase; }}

/* ── config bar ── */
.config-bar {{ background: var(--bg-panel); border-bottom: 1px solid var(--border); padding: 14px 32px; }}
.config-label {{ font-size: 0.72rem; letter-spacing:.08em; text-transform: uppercase; color: var(--text-secondary); margin-bottom: 4px; }}

/* ── section titles ── */
.sec-title {{
    font-family: 'DM Serif Display', serif;
    font-size: 1.35rem; color: var(--text-main);
    border-left: 3px solid var(--accent);
    padding-left: 12px; margin: 32px 0 16px;
}}
.sec-subtitle {{ font-size: 0.82rem; color: var(--text-secondary); margin-top: -10px; margin-bottom: 16px; padding-left: 15px; }}

/* ── kpi cards ── */
.kpi-row {{ display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }}
.kpi-card {{
    flex: 1; min-width: 130px;
    background: var(--bg-panel); border: 1px solid var(--border);
    border-radius: 12px; padding: 16px 18px;
}}
.kpi-label    {{ font-size: 0.72rem; text-transform: uppercase; letter-spacing:.07em; color: var(--text-secondary); }}
.kpi-value    {{ font-size: 2rem; font-weight: 600; margin: 2px 0; }}
.kpi-meta     {{ font-size: 0.75rem; color: var(--text-secondary); }}
.kpi-exito    {{ color: #16a34a; }}
.kpi-abandono {{ color: #15803d; }}
.kpi-error    {{ color: #dc2626; }}
.kpi-seguim   {{ color: #0ea5e9; }}
.kpi-pasos    {{ color: #22c55e; }}
.kpi-neutral  {{ color: #6b7280; }}

/* ── estado badges ── */
.badge {{ display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 0.72rem; font-weight: 500; letter-spacing:.03em; }}
.badge-inicial        {{ background:#dbeafe; color:#1e3a8a; }}
.badge-intermedio     {{ background:#e2e8f0; color:#334155; }}
.badge-seguimiento    {{ background:#dbeafe; color:#0369a1; }}
.badge-final-exitoso  {{ background:#d1fae5; color:#166534; }}
.badge-final-negativo {{ background:#fef9c3; color:#5b4700; }}
.badge-error          {{ background:#fee2e2; color:#991b1b; }}

/* ── tables ── */
.cc-table {{ width: 100%; border-collapse: collapse; font-size: 0.83rem; }}
.cc-table th {{
    background: var(--table-header); color: var(--text-secondary);
    font-weight: 500; font-size: 0.72rem; letter-spacing:.07em;
    text-transform: uppercase; padding: 9px 12px;
    border-bottom: 1px solid var(--border); text-align: left;
}}
.cc-table td {{ padding: 8px 12px; border-bottom: 1px solid var(--border); color: var(--text-main); }}
.cc-table tr:hover td {{ background: var(--bg-panel); }}
.cc-table .mono {{ font-family: 'DM Mono', monospace; font-size: 0.78rem; color: var(--mono-color); }}

/* ── recorrido pills ── */
.recorrido-pill {{
    display: inline-block; margin: 3px 2px; padding: 3px 9px;
    background: var(--bg-panel); border-radius: 6px;
    font-family: 'DM Mono', monospace; font-size: 0.72rem; color: var(--text-main);
    border: 1px solid var(--border);
}}
.arrow {{ color: var(--text-secondary); margin: 0 2px; }}

/* ── critical state box ── */
.critical-box {{
    background: var(--critical-bg); border: 1px solid var(--critical-border);
    border-radius: 14px; padding: 20px 24px; margin-top: 8px;
}}
.critical-tag  {{ color: var(--critical-tag); font-size: 0.72rem; text-transform: uppercase; letter-spacing:.1em; }}
.critical-name {{ font-family: 'DM Serif Display', serif; font-size: 1.4rem; color: var(--text-main); margin: 4px 0 2px; }}
.critical-code {{ font-family: 'DM Mono', monospace; color: var(--critical-tag); font-size: 0.9rem; }}
.critical-stat {{ color: var(--critical-stat); font-size: 0.82rem; margin-top: 8px; }}

/* ── recomendación ── */
.reco-box {{
    background: var(--bg-panel); border: 1px solid var(--reco-border);
    border-radius: 14px; padding: 20px 24px; margin-top: 8px;
}}
.reco-tag   {{ color: var(--reco-tag); font-size: 0.72rem; text-transform: uppercase; letter-spacing:.1em; }}
.reco-title {{ font-family: 'DM Serif Display', serif; font-size: 1.2rem; color: var(--text-main); margin: 4px 0 8px; }}
.reco-text  {{ color: var(--text-secondary); font-size: 0.88rem; line-height: 1.6; }}

/* ── panel alternativo ── */
.alt-panel {{
    background: var(--panel-alt); border: 1px solid var(--border);
    border-radius: 14px; padding: 18px 22px; margin: 12px 0;
}}
.alt-panel-title {{
    font-family: 'DM Serif Display', serif; font-size: 1.1rem;
    color: var(--accent); margin-bottom: 8px;
}}

/* ── resumen ejecutivo cards ── */
.status-card {{
    border-radius: 12px; padding: 18px 20px; font-size: 0.85rem; line-height: 1.6;
    border: 1px solid var(--border);
}}
.status-success {{ background: {("#dcfce7" if modo_claro else "#052e16")}; color: {("#166534" if modo_claro else "#86efac")}; }}
.status-warning {{ background: {("#fef9c3" if modo_claro else "#1c1a00")}; color: {("#713f12" if modo_claro else "#fde047")}; }}
.status-danger  {{ background: {("#fee2e2" if modo_claro else "#1a0000")}; color: {("#991b1b" if modo_claro else "#fca5a5")}; }}

.step-box {{
    background: var(--bg-panel); border: 1px solid var(--border);
    border-radius: 12px; padding: 16px; text-align: center;
}}
.step-number {{ font-family: 'DM Mono', monospace; color: var(--accent); font-size: 0.78rem; text-transform: uppercase; letter-spacing:.08em; }}
.step-title  {{ font-family: 'DM Serif Display', serif; font-size: 1rem; color: var(--text-main); margin: 6px 0 4px; }}
.step-text   {{ font-size: 0.8rem; color: var(--text-secondary); line-height: 1.5; }}

/* ── divider ── */
.cc-divider {{ border: none; border-top: 1px solid var(--border); margin: 24px 0; }}

/* ── simulate button ── */
.stButton > button {{
    background: var(--button-gradient) !important;
    color: var(--button-text) !important; font-weight: 600 !important;
    border: none !important; border-radius: 8px !important;
    padding: 8px 24px !important; font-family: 'DM Sans', sans-serif !important;
    font-size: 0.88rem !important; letter-spacing:.02em !important;
    transition: opacity .2s !important;
}}
.stButton > button:hover {{ opacity: 0.88 !important; }}

/* ── streamlit widget overrides ── */
.stNumberInput > div > div > input,
.stSlider {{ accent-color: var(--slider-accent); }}
label {{ color: var(--text-secondary) !important; font-size: 0.82rem !important; }}
.stDataFrame {{ border-radius: 10px; overflow: hidden; }}
.stTabs [data-baseweb="tab"] {{ color: var(--text-secondary) !important; font-size: 0.82rem !important; }}
.stTabs [aria-selected="true"] {{ color: var(--selected-tab) !important; border-bottom-color: var(--selected-tab) !important; }}
.stAlert {{ border-radius: 10px !important; }}
.streamlit-expanderHeader {{ color: var(--text-secondary) !important; font-size: 0.84rem !important; }}
</style>
""", unsafe_allow_html=True)

# ─────────────────────────────────────────────
#  HEADER
# ─────────────────────────────────────────────
st.markdown("""
<div class="cc-header">
  <div class="cc-logo">C</div>
  <div>
    <div class="cc-title">Colombia Comparte</div>
    <div class="cc-sub">Simulador de comportamiento de usuarios · Modelo de Markov</div>
  </div>
</div>
""", unsafe_allow_html=True)

_, mode_col = st.columns([5, 1])
with mode_col:
    st.checkbox("Modo claro", key="modo_claro", help="Cambiar entre tema claro y oscuro.")

# ─────────────────────────────────────────────
#  BARRA DE CONFIGURACIÓN
# ─────────────────────────────────────────────
if not st.session_state["simulado"]:
    st.markdown('<div class="config-bar">', unsafe_allow_html=True)
    cfg1, cfg2, cfg3, cfg4 = st.columns([2, 2, 1, 1])
    with cfg1:
        st.markdown('<div class="config-label">Usuarios a simular</div>', unsafe_allow_html=True)
        n_usuarios = st.number_input("", min_value=10, max_value=5000, value=300, step=10,
                                     label_visibility="collapsed", key="n_usuarios_input")
    with cfg2:
        st.markdown('<div class="config-label">Pasos máximos por usuario</div>', unsafe_allow_html=True)
        max_pasos = st.slider("", min_value=3, max_value=60, value=18,
                              label_visibility="collapsed", key="max_pasos_input")
    with cfg3:
        st.markdown('<div class="config-label">Semilla aleatoria</div>', unsafe_allow_html=True)
        semilla = st.number_input("", min_value=0, value=42, step=1,
                                  label_visibility="collapsed", key="semilla_input",
                                  help="0 = aleatorio")
    with cfg4:
        st.markdown('<div class="config-label">&nbsp;</div>', unsafe_allow_html=True)
        ejecutar = st.button("▶  Iniciar simulación", use_container_width=True)
    st.markdown('</div>', unsafe_allow_html=True)
else:
    n_usuarios = st.session_state.get("cfg_n", 300)
    max_pasos  = st.session_state.get("cfg_p", 18)
    semilla    = st.session_state.get("cfg_s", 42)
    ejecutar   = False

    col_reset, _ = st.columns([1, 5])
    with col_reset:
        if st.button("↩  Nueva simulación"):
            for k in ["simulado", "resultados", "critical", "recomendacion", "df_resultados_mejorado", "matriz_mejorada"]:
                st.session_state[k] = None if k != "simulado" else False
            st.rerun()

# ─────────────────────────────────────────────
#  EJECUTAR SIMULACIÓN
# ─────────────────────────────────────────────
if ejecutar:
    if semilla != 0:
        np.random.seed(int(semilla))
    with st.spinner("Simulando usuarios…"):
        st.session_state["resultados"] = simular_multiples(int(n_usuarios), matriz_prob, max_pasos=int(max_pasos))
        st.session_state["critical"]   = identificar_estado_critico(st.session_state["resultados"])
        st.session_state["recomendacion"] = None
        st.session_state["df_resultados_mejorado"] = None
    st.session_state["simulado"] = True
    st.session_state["cfg_n"] = n_usuarios
    st.session_state["cfg_p"] = max_pasos
    st.session_state["cfg_s"] = semilla
    st.rerun()

# ─────────────────────────────────────────────
#  TABS PRINCIPALES
# ─────────────────────────────────────────────
main = st.container()

with main:
    tab_resumen, tab_modelo, tab_recorridos, tab_matrices, tab_sim, tab_resultados, tab_diagnostico = st.tabs([
        "  Resumen ejecutivo  ",
        "  Modelo  ",
        "  Recorridos  ",
        "  Matrices  ",
        "  Simulación  ",
        "  Resultados  ",
        "  Diagnóstico y mejora  ",
    ])

    # ════════════════════════════════════════
    #  TAB 0 · RESUMEN EJECUTIVO
    # ════════════════════════════════════════
    with tab_resumen:
        st.markdown('<div class="sec-title">Resumen ejecutivo del modelo</div>', unsafe_allow_html=True)
        st.markdown('<div class="sec-subtitle">Esta vista presenta la lógica general del simulador y la utilidad del modelo para apoyar decisiones de mejora en una plataforma digital.</div>', unsafe_allow_html=True)

        col_a, col_b, col_c = st.columns(3)
        with col_a:
            st.markdown("""
            <div class="status-card status-success">
                <b>Resultado exitoso</b><br><br>
                El usuario completa el proceso y alcanza el objetivo definido por el sistema.
            </div>""", unsafe_allow_html=True)
        with col_b:
            st.markdown("""
            <div class="status-card status-warning">
                <b>Abandono</b><br><br>
                El usuario sale antes de terminar el recorrido esperado.
            </div>""", unsafe_allow_html=True)
        with col_c:
            st.markdown("""
            <div class="status-card status-danger">
                <b>Error o bloqueo</b><br><br>
                El usuario encuentra una falla, barrera técnica o dificultad que impide avanzar.
            </div>""", unsafe_allow_html=True)

        st.markdown("<br>", unsafe_allow_html=True)
        st.markdown(f"""
        <div class="alt-panel">
            <div class="alt-panel-title">Flujo analítico del simulador</div>
            <p style="color:var(--text-secondary);font-size:0.87rem;margin:0">
            El sistema parte de recorridos observados o simulados, calcula transiciones entre estados,
            construye una matriz de probabilidades, simula nuevos usuarios e identifica oportunidades de mejora.
            </p>
        </div>
        """, unsafe_allow_html=True)

        c1, c2, c3, c4 = st.columns(4)
        pasos_info = [
            ("Paso 1", "Modelar recorridos",   "Se definen estados y caminos realistas de usuario."),
            ("Paso 2", "Calcular matriz",       "Se transforman transiciones observadas en probabilidades."),
            ("Paso 3", "Simular usuarios",      "Se ejecutan múltiples recorridos posibles bajo el modelo."),
            ("Paso 4", "Recomendar mejora",     "Se detecta el abandono crítico y se propone una acción."),
        ]
        for col, (num, titulo, texto) in zip([c1, c2, c3, c4], pasos_info):
            with col:
                st.markdown(f"""
                <div class="step-box">
                    <div class="step-number">{num}</div>
                    <div class="step-title">{titulo}</div>
                    <div class="step-text">{texto}</div>
                </div>""", unsafe_allow_html=True)

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)

        # KPIs de resumen del modelo
        conteo_tipos = Counter(TIPOS.values())
        kpi_html = '<div class="kpi-row">'
        for tipo, cls in [("Inicial","kpi-neutral"), ("Intermedio","kpi-neutral"),
                          ("Seguimiento","kpi-seguim"), ("Final exitoso","kpi-exito"),
                          ("Final negativo","kpi-abandono"), ("Error","kpi-error")]:
            n = conteo_tipos.get(tipo, 0)
            kpi_html += f"""<div class="kpi-card">
                <div class="kpi-label">{tipo}</div>
                <div class="kpi-value {cls}">{n}</div>
                <div class="kpi-meta">estados</div>
            </div>"""
        kpi_html += f"""<div class="kpi-card">
                <div class="kpi-label">Recorridos base</div>
                <div class="kpi-value kpi-neutral">{len(RECORRIDOS_BASE)}</div>
                <div class="kpi-meta">rutas modeladas</div>
            </div>"""
        kpi_html += '</div>'
        st.markdown(kpi_html, unsafe_allow_html=True)

    # ════════════════════════════════════════
    #  TAB 1 · MODELO (ESTADOS)
    # ════════════════════════════════════════
    with tab_modelo:
        st.markdown('<div class="sec-title">Estados del modelo</div>', unsafe_allow_html=True)
        st.markdown('<div class="sec-subtitle">Definición completa de cada estado, su tipo y descripción</div>', unsafe_allow_html=True)

        conteo_tipos = Counter(TIPOS.values())
        kpi_html2 = '<div class="kpi-row">'
        for tipo, cls in [("Inicial","kpi-neutral"),("Intermedio","kpi-neutral"),
                          ("Seguimiento","kpi-seguim"),("Final exitoso","kpi-exito"),
                          ("Final negativo","kpi-abandono"),("Error","kpi-error")]:
            n = conteo_tipos.get(tipo, 0)
            kpi_html2 += f"""<div class="kpi-card">
                <div class="kpi-label">{tipo}</div>
                <div class="kpi-value {cls}">{n}</div>
                <div class="kpi-meta">estados</div>
            </div>"""
        kpi_html2 += '</div>'
        st.markdown(kpi_html2, unsafe_allow_html=True)

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)

        # Filtro por tipo
        tipos_disponibles = sorted(set(TIPOS.values()))
        filtro_tipo = st.multiselect(
            "Filtrar por tipo de estado",
            options=tipos_disponibles,
            default=tipos_disponibles,
            key="filtro_estados"
        )

        badge_cls = {
            "Inicial": "badge-inicial", "Intermedio": "badge-intermedio",
            "Seguimiento": "badge-seguimiento", "Final exitoso": "badge-final-exitoso",
            "Final negativo": "badge-final-negativo", "Error": "badge-error",
        }
        rows_html = ""
        for e in ESTADOS:
            if e["Tipo"] not in filtro_tipo:
                continue
            bc = badge_cls.get(e["Tipo"], "badge-intermedio")
            rows_html += f"""
            <tr>
              <td class="mono">{e['Código']}</td>
              <td>{e['Nombre']}</td>
              <td style="color:#6b6b80;font-size:0.8rem">{e['Descripción']}</td>
              <td><span class="badge {bc}">{e['Tipo']}</span></td>
            </tr>"""
        st.markdown(f"""
        <table class="cc-table">
          <thead><tr>
            <th>Código</th><th>Nombre</th><th>Descripción</th><th>Tipo</th>
          </tr></thead>
          <tbody>{rows_html}</tbody>
        </table>""", unsafe_allow_html=True)

    # ════════════════════════════════════════
    #  TAB 2 · RECORRIDOS BASE
    # ════════════════════════════════════════
    with tab_recorridos:
        st.markdown('<div class="sec-title">Recorridos base de usuarios</div>', unsafe_allow_html=True)
        st.markdown(f'<div class="sec-subtitle">{len(RECORRIDOS_BASE)} rutas reales de usuarios modeladas · base de la matriz de transición</div>', unsafe_allow_html=True)

        # Filtro por resultado
        resultados_disponibles = df_recorridos_base["Resultado"].unique().tolist()
        filtro_resultado = st.multiselect(
            "Filtrar por resultado final",
            options=resultados_disponibles,
            default=resultados_disponibles,
            key="filtro_recorridos"
        )
        df_rec_filtrado = df_recorridos_base[df_recorridos_base["Resultado"].isin(filtro_resultado)]
        st.dataframe(df_rec_filtrado, use_container_width=True, hide_index=True)

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
        st.markdown('<div class="sec-title" style="font-size:1.1rem;">Vista detallada de un recorrido</div>', unsafe_allow_html=True)

        recorrido_elegido = st.selectbox(
            "Seleccione un recorrido para analizarlo",
            options=df_recorridos_base["ID"],
            key="selector_recorrido"
        )
        fila = df_recorridos_base[df_recorridos_base["ID"] == recorrido_elegido].iloc[0]
        col_ruta1, col_ruta2 = st.columns(2)
        with col_ruta1:
            st.info(f"**Recorrido codificado:** {fila['Recorrido codificado']}")
        with col_ruta2:
            st.success(f"**Recorrido traducido:** {fila['Recorrido traducido']}")

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)

        with st.expander(f"Ver todos los {len(RECORRIDOS_BASE)} recorridos como pills"):
            for i, r in enumerate(RECORRIDOS_BASE):
                pills = "".join(
                    f'<span class="recorrido-pill">{s}</span><span class="arrow">→</span>'
                    if j < len(r)-1 else
                    f'<span class="recorrido-pill">{s}</span>'
                    for j, s in enumerate(r)
                )
                st.markdown(
                    f'<div style="margin-bottom:8px"><span style="color:#374151;font-size:0.75rem;margin-right:8px">#{i+1}</span>{pills}</div>',
                    unsafe_allow_html=True
                )

    # ════════════════════════════════════════
    #  TAB 3 · MATRICES
    # ════════════════════════════════════════
    with tab_matrices:
        st.markdown('<div class="sec-title">Matrices de transición</div>', unsafe_allow_html=True)

        mt1, mt2 = st.tabs(["Matriz de conteos", "Matriz de probabilidades"])

        with mt1:
            st.markdown('<div class="sec-subtitle">Número de transiciones observadas entre estados</div>', unsafe_allow_html=True)
            mask = (matriz_conteos.sum(axis=1) > 0) | (matriz_conteos.sum(axis=0) > 0)
            mc_filtrada = matriz_conteos.loc[mask, mask]
            st.dataframe(mc_filtrada.astype(int), use_container_width=True, height=420)

        with mt2:
            st.markdown('<div class="sec-subtitle">Probabilidad de ir de un estado a otro</div>', unsafe_allow_html=True)
            mask2 = (matriz_prob.sum(axis=1) > 0) | (matriz_prob.sum(axis=0) > 0)
            mp_filtrada = matriz_prob.loc[mask2, mask2]
            st.dataframe(mp_filtrada.round(3), use_container_width=True, height=420)

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
        st.markdown('<div class="sec-title">Mapa de calor — Probabilidades</div>', unsafe_allow_html=True)

        codigos_activos = [c for c in CODIGOS if matriz_prob.loc[c].sum() > 0 or matriz_prob[c].sum() > 0]
        mp_activa = matriz_prob.loc[codigos_activos, codigos_activos].astype(float)
        mp_activa_nan = mp_activa.replace(0, np.nan)

        fig_h, ax_h = plt.subplots(figsize=(14, 6))
        fig_h.patch.set_facecolor(chart_bg)
        ax_h.set_facecolor(axes_bg)
        im = ax_h.imshow(mp_activa_nan.values, cmap="Greens", aspect="auto", vmin=0, vmax=1)
        ax_h.set_xticks(range(len(codigos_activos)))
        ax_h.set_xticklabels(codigos_activos, rotation=90, fontsize=7, color=chart_subtext)
        ax_h.set_yticks(range(len(codigos_activos)))
        ax_h.set_yticklabels(codigos_activos, fontsize=7, color=chart_subtext)
        ax_h.tick_params(colors=chart_subtext)
        for spine in ax_h.spines.values():
            spine.set_edgecolor(chart_edge)
        cbar = fig_h.colorbar(im, ax=ax_h, shrink=0.7, pad=0.02)
        cbar.ax.tick_params(colors=chart_subtext, labelsize=7)
        cbar.outline.set_edgecolor(chart_edge)
        fig_h.tight_layout()
        st.pyplot(fig_h)
        plt.close(fig_h)

        st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
        st.markdown('<div class="sec-title" style="font-size:1.1rem;">Diagnóstico directo desde la matriz</div>', unsafe_allow_html=True)
        diag_directo = identificar_estado_critico_directo(matriz_prob, estado_abandono="S37")
        if diag_directo:
            st.warning(
                f"El estado con mayor probabilidad directa de abandono es "
                f"**{diag_directo['estado']}** — {NOMBRES.get(diag_directo['estado'], '')} "
                f"con una probabilidad de **{diag_directo['probabilidad']:.2%}** hacia S37."
            )
        else:
            st.info("No se detectó un estado crítico claro desde la matriz.")

    # ════════════════════════════════════════
    #  TAB 4 · SIMULACIÓN
    # ════════════════════════════════════════
    with tab_sim:
        if st.session_state["resultados"] is None:
            st.markdown("""
            <div style="text-align:center; padding: 60px 20px;">
              <div style="font-size:3rem; margin-bottom:16px">▶</div>
              <div style="font-family:'DM Serif Display',serif; font-size:1.6rem; color:var(--text-main); margin-bottom:8px">
                La simulación no se ha ejecutado
              </div>
              <div style="color:var(--text-secondary); font-size:0.9rem">
                Ajusta los parámetros en la barra de configuración superior<br>y presiona <strong style="color:var(--accent)">Iniciar simulación</strong>.
              </div>
            </div>
            """, unsafe_allow_html=True)
        else:
            resultados = st.session_state["resultados"]
            cfg_n = st.session_state.get("cfg_n", len(resultados))
            cfg_p = st.session_state.get("cfg_p", 18)

            st.markdown(f"""
            <div style="display:flex; gap:12px; align-items:center; padding:18px 0 6px; flex-wrap:wrap;">
              <div style="font-family:'DM Serif Display',serif; font-size:1.3rem; color:var(--accent);">
                Parámetros de la simulación
              </div>
              <div style="background:#1a1a28; border:1px solid #1e1e2e; border-radius:8px; padding:4px 12px;
                          font-family:'DM Mono',monospace; font-size:0.78rem; color:#6b6b80;">
                {cfg_n} usuarios · {cfg_p} pasos máx.
              </div>
            </div>
            """, unsafe_allow_html=True)

            c1, c2, c3 = st.columns(3)
            c1.metric("Usuarios configurados", cfg_n)
            c2.metric("Pasos máximos", cfg_p)
            c3.metric("Semilla usada", st.session_state.get("cfg_s", 42))

            st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
            st.markdown('<div class="sec-title">Vista previa — Usuarios simulados</div>', unsafe_allow_html=True)
            st.markdown('<div class="sec-subtitle">Primeros 15 usuarios con su recorrido y resultado</div>', unsafe_allow_html=True)

            preview = resultados.head(15)
            type_badge = {
                "Final exitoso":  "badge-final-exitoso",
                "Final negativo": "badge-final-negativo",
                "Error":          "badge-error",
                "Seguimiento":    "badge-seguimiento",
                "Desconocido":    "badge-intermedio",
            }
            rows_p = ""
            for _, row in preview.iterrows():
                bc   = type_badge.get(row["Tipo final"], "badge-intermedio")
                path = row["Recorrido"].replace("→", '<span class="arrow">→</span>')
                rows_p += f"""<tr>
                  <td class="mono">{row['Usuario']}</td>
                  <td style="font-family:'DM Mono',monospace;font-size:0.75rem;color:#6366f1">{path}</td>
                  <td class="mono">{row['Estado final']}</td>
                  <td style="font-size:0.8rem;color:#a1a1b5">{row['Nombre final']}</td>
                  <td><span class="badge {bc}">{row['Tipo final']}</span></td>
                  <td style="color:#6b6b80;font-size:0.82rem">{row['Pasos']}</td>
                </tr>"""
            st.markdown(f"""
            <table class="cc-table">
              <thead><tr>
                <th>Usuario</th><th>Recorrido</th><th>Estado final</th>
                <th>Nombre</th><th>Tipo</th><th>Pasos</th>
              </tr></thead>
              <tbody>{rows_p}</tbody>
            </table>""", unsafe_allow_html=True)

    # ════════════════════════════════════════
    #  TAB 5 · RESULTADOS
    # ════════════════════════════════════════
    with tab_resultados:
        st.markdown('<div class="sec-title">Resultados de la simulación</div>', unsafe_allow_html=True)
        st.markdown('<div class="sec-subtitle">Los resultados permiten observar tendencias generales del sistema: éxito, abandono, error y rutas más frecuentes.</div>', unsafe_allow_html=True)

        if st.session_state["resultados"] is None:
            st.info("Ejecuta la simulación primero para ver los resultados.")
        else:
            resultados = st.session_state["resultados"]
            resumen    = resultados["Tipo final"].value_counts().to_dict()
            total      = len(resultados)

            n_exito    = resumen.get("Final exitoso",  0)
            n_abandono = resumen.get("Final negativo", 0)
            n_error    = resumen.get("Error",          0)
            n_seguim   = resumen.get("Seguimiento",    0)
            n_interm   = total - n_exito - n_abandono - n_error - n_seguim

            pct_exito    = round(n_exito    / total * 100, 1)
            pct_abandono = round(n_abandono / total * 100, 1)
            pct_error    = round(n_error    / total * 100, 1)
            pct_seguim   = round(n_seguim   / total * 100, 1)
            pct_interm   = round(n_interm   / total * 100, 1)
            pasos_prom   = round(resultados["Pasos"].mean(), 1)

            # KPIs
            st.markdown(f"""
            <div class="kpi-row">
              <div class="kpi-card">
                <div class="kpi-label">Éxito</div>
                <div class="kpi-value kpi-exito">{pct_exito}%</div>
                <div class="kpi-meta">{n_exito} usuarios</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Abandono</div>
                <div class="kpi-value kpi-abandono">{pct_abandono}%</div>
                <div class="kpi-meta">{n_abandono} usuarios</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Error</div>
                <div class="kpi-value kpi-error">{pct_error}%</div>
                <div class="kpi-meta">{n_error} usuarios</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Seguimiento</div>
                <div class="kpi-value kpi-seguim">{pct_seguim}%</div>
                <div class="kpi-meta">{n_seguim} usuarios</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Indefinido</div>
                <div class="kpi-value kpi-neutral">{pct_interm}%</div>
                <div class="kpi-meta">{n_interm} usuarios</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Prom. pasos</div>
                <div class="kpi-value kpi-pasos">{pasos_prom}</div>
                <div class="kpi-meta">por usuario</div>
              </div>
            </div>
            """, unsafe_allow_html=True)

            st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
            st.markdown('<div class="sec-title">Visualización de resultados</div>', unsafe_allow_html=True)

            gc1, gc2 = st.columns([1, 1])

            with gc1:
                labels  = ["Éxito", "Abandono", "Error", "Seguimiento", "Indefinido"]
                sizes   = [pct_exito, pct_abandono, pct_error, pct_seguim, pct_interm]
                colors  = ["#16a34a", "#22c55e", "#ef4444", "#0ea5e9", "#64748b"]
                sizes_f  = [s for s in sizes if s > 0]
                labels_f = [l for l, s in zip(labels, sizes) if s > 0]
                colors_f = [c for c, s in zip(colors, sizes) if s > 0]

                fig1, ax1 = plt.subplots(figsize=(5, 4))
                fig1.patch.set_facecolor(chart_bg)
                ax1.set_facecolor(axes_bg)
                wedges, texts, autotexts = ax1.pie(
                    sizes_f, labels=None, colors=colors_f,
                    autopct="%1.1f%%", startangle=90,
                    wedgeprops=dict(width=0.55, edgecolor=axes_bg, linewidth=2),
                    pctdistance=0.75
                )
                for at in autotexts:
                    at.set(color=chart_text, fontsize=8, fontweight="600")
                ax1.legend(wedges, labels_f, loc="lower center",
                           ncol=3, frameon=False,
                           labelcolor=chart_subtext, fontsize=8,
                           bbox_to_anchor=(0.5, -0.08))
                ax1.set_title("Distribución de resultados", color=chart_subtext, fontsize=10, pad=12)
                fig1.tight_layout()
                st.pyplot(fig1)
                plt.close(fig1)

            with gc2:
                fig2, ax2 = plt.subplots(figsize=(5, 4))
                fig2.patch.set_facecolor(chart_bg)
                ax2.set_facecolor(axes_bg)
                ax2.hist(resultados["Pasos"], bins=20, color=accent, edgecolor=axes_bg, linewidth=0.8, alpha=0.85)
                ax2.axvline(pasos_prom, color=accent_light, linewidth=1.5, linestyle="--", label=f"Promedio: {pasos_prom}")
                ax2.set_xlabel("Pasos por usuario", color=chart_subtext, fontsize=9)
                ax2.set_ylabel("Frecuencia",        color=chart_subtext, fontsize=9)
                ax2.set_title("Distribución de pasos por usuario", color=chart_subtext, fontsize=10)
                ax2.tick_params(colors=chart_subtext, labelsize=8)
                for spine in ax2.spines.values():
                    spine.set_edgecolor(chart_edge)
                ax2.legend(frameon=False, labelcolor=accent_light, fontsize=8)
                fig2.tight_layout()
                st.pyplot(fig2)
                plt.close(fig2)

            # Barras horizontales por categoría
            st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
            fig3, ax3 = plt.subplots(figsize=(10, 2.5))
            fig3.patch.set_facecolor(chart_bg)
            ax3.set_facecolor(axes_bg)
            categorias = ["Éxito", "Abandono", "Error", "Seguimiento", "Indefinido"]
            valores    = [pct_exito, pct_abandono, pct_error, pct_seguim, pct_interm]
            colores    = ["#16a34a", "#22c55e", "#ef4444", "#0ea5e9", "#64748b"]
            bars = ax3.barh(categorias, valores, color=colores, height=0.55, edgecolor=axes_bg)
            for bar, val in zip(bars, valores):
                ax3.text(val + 0.5, bar.get_y() + bar.get_height()/2,
                         f"{val}%", va="center", ha="left", color=chart_text, fontsize=8.5)
            ax3.set_xlim(0, 105)
            ax3.set_xlabel("Porcentaje (%)", color="#6b6b80", fontsize=8)
            ax3.tick_params(colors="#6b6b80", labelsize=8.5)
            for spine in ax3.spines.values():
                spine.set_edgecolor("#1e1e2e")
            ax3.invert_yaxis()
            fig3.tight_layout()
            st.pyplot(fig3)
            plt.close(fig3)

            st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)

            # Tabla resumen de resultados
            col_tabla, col_rutas = st.columns(2)
            with col_tabla:
                st.markdown('<div class="sec-title" style="font-size:1.1rem;">Tabla resumen por resultado</div>', unsafe_allow_html=True)
                conteo_res = resultados["Nombre final"].value_counts()
                pct_res    = resultados["Nombre final"].value_counts(normalize=True) * 100
                df_resumen_tab = pd.DataFrame({
                    "Resultado":    conteo_res.index,
                    "Cantidad":     conteo_res.values,
                    "Porcentaje %": pct_res.values.round(2),
                })
                st.dataframe(df_resumen_tab, use_container_width=True, hide_index=True)

            with col_rutas:
                st.markdown('<div class="sec-title" style="font-size:1.1rem;">Recorridos más frecuentes</div>', unsafe_allow_html=True)
                rutas_freq = resultados["Recorrido"].value_counts().head(5).reset_index()
                rutas_freq.columns = ["Recorrido", "Frecuencia"]
                st.dataframe(rutas_freq, use_container_width=True, hide_index=True)

            st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)
            csv_data = resultados.to_csv(index=False).encode("utf-8")
            st.download_button(
                label="⬇  Descargar resultados completos (CSV)",
                data=csv_data,
                file_name="simulacion_colombia_comparte.csv",
                mime="text/csv",
            )

    # ════════════════════════════════════════
    #  TAB 6 · DIAGNÓSTICO Y MEJORA
    # ════════════════════════════════════════
    with tab_diagnostico:
        st.markdown('<div class="sec-title">Diagnóstico y mejora del abandono</div>', unsafe_allow_html=True)
        st.markdown('<div class="sec-subtitle">Esta sección convierte la simulación en una herramienta de decisión: identifica el estado más asociado al abandono y genera una recomendación de mejora, incluyendo simulación de escenario mejorado.</div>', unsafe_allow_html=True)

        if st.session_state["resultados"] is None:
            st.info("Ejecuta la simulación primero para ver el diagnóstico.")
        else:
            resultados    = st.session_state["resultados"]
            critical      = st.session_state["critical"]

            if critical is None:
                st.success("No se detectaron abandonos en la simulación actual.")
                st.write("Esto puede indicar que el flujo tiene una alta probabilidad de éxito o que el estado de abandono no está configurado correctamente.")
            else:
                cod_critico   = critical["código"]
                nom_critico   = critical["nombre"]
                desc_critico  = DESCR.get(cod_critico, "Sin descripción disponible")

                # Métricas del estado crítico
                col_a, col_b, col_c, col_d = st.columns(4)
                col_a.metric("Estado crítico", cod_critico)
                col_b.metric("Nombre del estado", nom_critico)
                col_c.metric("Abandonos asociados", critical["veces"])
                col_d.metric("Participación en abandonos", f"{critical['porcentaje']}%")

                st.markdown(f"""
                <div class="critical-box">
                  <div class="critical-tag">⚠ Estado crítico detectado</div>
                  <div class="critical-name">{nom_critico}</div>
                  <div class="critical-code">{cod_critico}</div>
                  <div style="color:var(--text-secondary);font-size:0.84rem;margin:6px 0 0">{desc_critico}</div>
                  <div class="critical-stat">
                    De todos los usuarios que abandonaron, el <strong>{critical['porcentaje']}%</strong>
                    lo hizo después de pasar por este estado.
                    Esto lo convierte en un punto prioritario para revisar y mejorar.
                  </div>
                </div>
                """, unsafe_allow_html=True)

                st.markdown("<br>", unsafe_allow_html=True)

                # Recomendación
                st.markdown('<div class="sec-title" style="font-size:1.1rem;">Recomendación de mejora</div>', unsafe_allow_html=True)
                st.write("Presione el botón para generar una recomendación basada en el estado crítico detectado por la simulación.")

                if st.button("Generar recomendación ejecutiva", key="btn_reco"):
                    st.session_state["recomendacion"] = recomendacion_para_estado(cod_critico)

                if st.session_state["recomendacion"] is not None:
                    reco = st.session_state["recomendacion"]
                    prob_abandono = 0.0
                    if cod_critico in matriz_prob.index and "S37" in matriz_prob.columns:
                        prob_abandono = matriz_prob.loc[cod_critico, "S37"]

                    st.markdown(f"""
                    <div class="reco-box">
                      <div class="reco-tag">💡 Propuesta de intervención</div>
                      <div class="reco-title">{reco['mejora']}</div>
                      <br>
                      <b style="color:var(--text-main)">Estado analizado:</b>
                      <span style="color:var(--text-secondary)"> {reco['estado']} — {reco['nombre']}</span><br>
                      <b style="color:var(--text-main)">Probabilidad directa de abandono desde este estado:</b>
                      <span style="color:var(--text-secondary)"> {prob_abandono:.2%}</span><br><br>
                      <b style="color:var(--text-main)">Posible causa:</b><br>
                      <span class="reco-text">{reco['causa']}</span><br><br>
                      <b style="color:var(--text-main)">Mejora recomendada:</b><br>
                      <span class="reco-text">{reco['mejora']}</span><br><br>
                      <b style="color:var(--text-main)">Ajuste sugerido en la matriz:</b><br>
                      <span class="reco-text">{reco['accion']}</span><br><br>
                      <b style="color:var(--text-main)">Indicador de validación:</b><br>
                      <span class="reco-text">{reco['indicador']}</span>
                    </div>
                    """, unsafe_allow_html=True)

                st.markdown("<hr class='cc-divider'>", unsafe_allow_html=True)

                # Escenario mejorado
                st.markdown('<div class="sec-title" style="font-size:1.1rem;">Evaluación de escenario mejorado</div>', unsafe_allow_html=True)
                st.write(
                    "Reduzca la probabilidad de abandono desde el estado crítico y ejecute una nueva simulación "
                    "para comparar el escenario inicial contra el mejorado."
                )

                reduccion = st.slider(
                    "Reducción de probabilidad de abandono desde el estado crítico",
                    min_value=0.05, max_value=0.50, value=0.20, step=0.05,
                    key="slider_reduccion"
                )

                if st.button("Simular escenario mejorado", key="btn_mejorado"):
                    m_mejorada = construir_matriz_mejorada(
                        matriz_prob,
                        cod_critico,
                        estado_abandono="S37",
                        reduccion=reduccion
                    )
                    cfg_n = st.session_state.get("cfg_n", 300)
                    cfg_p = st.session_state.get("cfg_p", 18)
                    df_mejorado = simular_multiples(int(cfg_n), m_mejorada, max_pasos=int(cfg_p))
                    st.session_state["matriz_mejorada"]         = m_mejorada
                    st.session_state["df_resultados_mejorado"]  = df_mejorado
                    st.success("Escenario mejorado simulado correctamente.")

                if st.session_state["df_resultados_mejorado"] is not None:
                    st.markdown('<div class="sec-title" style="font-size:1.1rem;">Comparación de escenarios</div>', unsafe_allow_html=True)

                    df_mejorado = st.session_state["df_resultados_mejorado"]
                    total_i = len(resultados)
                    total_m = len(df_mejorado)

                    # Calcular porcentajes por tipo
                    tipos_orden = ["Final exitoso", "Final negativo", "Error", "Seguimiento", "Desconocido"]
                    pct_ini  = resultados["Tipo final"].value_counts(normalize=True) * 100
                    pct_mej  = df_mejorado["Tipo final"].value_counts(normalize=True) * 100
                    todos    = sorted(set(pct_ini.index) | set(pct_mej.index))

                    df_comp = pd.DataFrame({
                        "Tipo de resultado":        todos,
                        "Escenario inicial (%)":    [round(pct_ini.get(t, 0), 2) for t in todos],
                        "Escenario mejorado (%)":   [round(pct_mej.get(t, 0), 2) for t in todos],
                    })
                    df_comp["Cambio (%)"] = (df_comp["Escenario mejorado (%)"] - df_comp["Escenario inicial (%)"]).round(2)

                    st.dataframe(df_comp, use_container_width=True, hide_index=True)

                    fig_c, ax_c = plt.subplots(figsize=(9, 4))
                    fig_c.patch.set_facecolor(chart_bg)
                    ax_c.set_facecolor(axes_bg)
                    x = range(len(todos))
                    width = 0.35
                    bars_i = ax_c.bar([xi - width/2 for xi in x], df_comp["Escenario inicial (%)"],  width, label="Inicial",  color=accent,       alpha=0.85, edgecolor=axes_bg)
                    bars_m = ax_c.bar([xi + width/2 for xi in x], df_comp["Escenario mejorado (%)"], width, label="Mejorado", color=accent_light,  alpha=0.85, edgecolor=axes_bg)
                    ax_c.set_xticks(list(x))
                    ax_c.set_xticklabels(todos, rotation=25, ha="right", fontsize=8, color=chart_subtext)
                    ax_c.set_ylabel("Porcentaje (%)", color=chart_subtext, fontsize=9)
                    ax_c.set_title("Comparación: Escenario inicial vs Escenario mejorado", color=chart_subtext, fontsize=10)
                    ax_c.tick_params(colors=chart_subtext, labelsize=8)
                    for spine in ax_c.spines.values():
                        spine.set_edgecolor(chart_edge)
                    ax_c.legend(frameon=False, labelcolor=chart_subtext, fontsize=9)
                    fig_c.tight_layout()
                    st.pyplot(fig_c)
                    plt.close(fig_c)

                    st.info(
                        "Esta comparación permite justificar si la mejora propuesta realmente reduce el abandono "
                        "o aumenta el éxito dentro del modelo simulado."
                    )

                    # Descarga CSV del escenario mejorado
                    csv_mej = df_mejorado.to_csv(index=False).encode("utf-8")
                    st.download_button(
                        label="⬇  Descargar resultados del escenario mejorado (CSV)",
                        data=csv_mej,
                        file_name="simulacion_escenario_mejorado.csv",
                        mime="text/csv",
                    )

# ─────────────────────────────────────────────
#  FOOTER
# ─────────────────────────────────────────────
st.markdown("""
<div style="border-top:1px solid #1e1e2e; margin-top:40px; padding:18px 32px;
            display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
  <div style="font-size:0.75rem; color:#374151;">
    Colombia Comparte · Simulador de Cadenas de Markov
  </div>
  <div style="font-size:0.75rem; color:#374151;">
    {estados} estados · {recorridos} recorridos · Modelo de navegación web
  </div>
</div>
""".format(estados=len(ESTADOS), recorridos=len(RECORRIDOS_BASE)), unsafe_allow_html=True)