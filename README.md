
# Colombia Comparte — Simulador de Markov

Simulador interactivo de recorridos de usuarios sobre el sitio **Colombia Comparte**, basado en cadenas de Markov.

## ¿Qué hace?

- Modela el comportamiento de usuarios navegando el sitio mediante una matriz de transición
- Simula cientos de recorridos sintéticos con parámetros configurables
- Identifica el estado crítico de abandono
- Propone intervenciones de mejora y permite comparar escenarios

## Tecnologías

- React 18 (vía CDN, sin build)
- Babel Standalone (JSX en el navegador)
- CSS variables + diseño propio

## Estructura

```
project/
  index.html       # Punto de entrada
  styles.css       # Sistema de diseño
  data.js          # Estados y recorridos base
  markov.js        # Motor de simulación
  components.jsx   # Componentes reutilizables
  charts.jsx       # Visualizaciones SVG
  tabs-info.jsx    # Tabs: Inicio, Modelo, Recorridos, Matrices
  tabs-sim.jsx     # Tabs: Simulación, Resultados, Diagnóstico
  App.jsx          # Shell principal y navegación
```

## Despliegue en Vercel

1. Importar el repositorio en [vercel.com](https://vercel.com)
2. Vercel detecta el `vercel.json` automáticamente y sirve los archivos desde `project/`
3. No requiere build — se sirve estático

## Desarrollo local

```bash
cd project
python -m http.server 8080
# Abrir http://localhost:8080
```
