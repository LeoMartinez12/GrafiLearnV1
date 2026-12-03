# GrafiLearn

**Laboratorio Web Interactivo y Gamificado Zero-Setup para la Enseñanza de Graficación por Computadora**

[![TecNM · ITM](https://img.shields.io/badge/TecNM-Instituto%20Tecnol%C3%B3gico%20de%20Morelia-A50076)](#)
[![Asignatura](https://img.shields.io/badge/Asignatura-Graficaci%C3%B3n%20(SCC--1010)-333333)](#)
[![Arquitectura](https://img.shields.io/badge/Modelo-MAP--EDIMC%20%2B%20MEIV--MC-10B981)](#)
[![Runtime](https://img.shields.io/badge/Python%203.11-Pyodide%20WASM%20Web%20Worker-F59E0B)](#)

---

## Descripción General

**GrafiLearn** es la instanciación experimental de una plataforma web educativa *Zero-Setup* diseñada para la asignatura **Graficación (Clave: SCC-1010)** de la carrera de Ingeniería en Sistemas Computacionales del **Instituto Tecnológico de Morelia (TecNM)**.

Su propósito es eliminar la fricción técnica de configuración de compiladores y librerías gráficas nativas (como OpenGL/C++ en escritorio), permitiendo que el estudiantado programe algoritmos de graficación en **Python directamente desde el navegador** (escritorio, tablet o móvil), visualizando cada píxel encendido sobre un **Framebuffer discreto `32×32`**, inspeccionando el estado matemático interno (parámetros de decisión $p_k$, trazas de ejecución y matrices homogéneas $3 \times 3$) y recibiendo retroalimentación visual determinista píxel a píxel contra un **Oráculo matricial**.

Actualmente incluye **12 retos interactivos funcionales** distribuidos en las **Unidades 1 y 2** (combinando temas oficiales de **SCC-1010** con nodos de **Profundización** en computación gráfica), un **Lienzo Libre** para experimentación abierta, un sistema de **Logros e Insignias** y un **Panel Docente** con gestión de grupo, multiplicadores de XP y puntos extra.

---

## Artefactos Científicos Implementados

GrafiLearn materializa dos artefactos de diseño instruccional y arquitectura de software desarrollados en el marco de la investigación:

### 1. Modelo Arquitectónico **MAP-EDIMC** (4 Capas)
* **Capa 1 — Aislamiento y Ejecución Determinista:** Motor **Pyodide (Python 3.11 en WebAssembly)** encapsulado en un *Dedicated Web Worker* con *Watchdog* automático de `3 s` contra bucles infinitos (`while True`), cabeceras de aislamiento `COOP/COEP` y transporte *zero-copy* mediante `ArrayBuffer` transferible.
* **Capa 2 — Memoria Matricial RGBA y Renderizado 2D:** Framebuffer virtual `32×32` mapeado a memoria RGBA (`Index(x, y) = (y · W + x) · 4`), renderizado nítido en HTML5 Canvas 2D (`imageSmoothingEnabled = false`) con origen cartesiano `(0, 0)` en la esquina inferior izquierda, soporte completo de transparencia alfa (`rgba(...)`), zoom y exportación PNG.
* **Capa 3 — Oráculos Matriciales y Telemetría Algorítmica:** Validación determinista contra *Golden Framebuffers* (`validateAgainstOracle`), cálculo de precisión sobre la unión de píxeles, visualización en **Modo Diff** (Coincidentes, Omitidos y Excedentes) y captura estructurada de trazas de `put_pixel`, variables $p_k$ y productos intermedios de matrices $3 \times 3$.
* **Capa 4 — Andamiaje Cognitivo, Gamificación MDA y PWA Offline:** Pistas progresivas en 3 niveles (Conceptual, Fórmula/Lógica y Esqueleto Guiado) con economía de fichas recargables cada 3 retos completados, progresión de XP/rangos técnicos/insignias y *Service Worker* PWA (`manifest.webmanifest` + `sw.js`) para caché del *App Shell*.

### 2. Método Instruccional **MEIV-MC** (6 Etapas)
1. **Inicialización Determinista:** Limpieza controlada del espacio de ejecución y del Framebuffer (`fb.clear()`).
2. **Escritura Atómica sobre Rejilla Discreta:** Trazado explícito mediante `fb.put_pixel(x, y, color)` con captura cronológica (`pixelTrace`).
3. **Instrumentación Matemática Explícita:** Registro de variables intermedias ($x_k, y_k, p_k, t$) con `fb.log_step({...})` y matrices homogéneas con `fb.log_matrix(label, M)`.
4. **Reproducción Paso a Paso:** Control interactivo en el Framebuffer (**Anterior**, **Play/Pausa**, **Siguiente** y *slider* de paso `0..N`) sincronizado con el Inspector Matemático.
5. **Contraste Visual en Modo Diff:** Superposición directa entre el resultado del estudiante y el *Golden Framebuffer* del Oráculo (verde = coincidente, ámbar = omitido, rojo = excedente).
6. **Consolidación y Andamiaje Adaptativo:** Desbloqueo progresivo de pistas, otorgamiento de XP (con multiplicador docente), recarga automática de fichas y desbloqueo de insignias técnicas.

---

## Stack Tecnológico

| Capa | Tecnología | Uso en GrafiLearn |
| :--- | :--- | :--- |
| **Frontend / UI** | React 18 + TypeScript 5.5 | Arquitectura de vistas (*Landing*, Mapa Curricular, Estudio, Logros, Lienzo Libre, Panel Docente) y estado reactivo. |
| **Estilos** | TailwindCSS 3.4 + Lucide React | Sistema visual luminoso *Mobile-First* (`#A50076` guinda institucional, `#F7F7F7`, `#FFFFFF`, bordes `2px solid #E5E5E5`). |
| **Editor de Código** | Monaco Editor (`@monaco-editor/react`) | Edición de Python con resaltado de sintaxis, autocompletado y consola `stdout`/`stderr`. |
| **Renderizado Matemático** | KaTeX (vía CDN en `index.html`) | Despliegue de fórmulas en LaTeX para DDA, Bresenham, Xiaolin Wu, Punto Medio, matrices $3 \times 3$, Bézier y Sierpinski. |
| **Motor Python en Navegador** | Pyodide `v0.25.0` (WebAssembly) | Ejecución real de Python en un *Dedicated Web Worker* (`src/workers/pyodide.worker.ts`) sin servidor backend. |
| **Renderizado Gráfico** | HTML5 Canvas 2D API | Visualización exacta de la rejilla discreta `32×32`, trazas paso a paso y capas Diff/Guía. |
| **Empaquetado y PWA** | Vite 5.3 + Service Worker (`public/sw.js`) | Compilación ES2020, bundling de Worker en formato ES y soporte instalable PWA. |

---

## Instalación Local y Scripts

### Requisitos Previos
* **Node.js** `>= 18` (recomendado **Node 20**, igual que en `render.yaml`)
* **npm** `>= 9`

### 1. Clonar e Instalar Dependencias
```bash
git clone https://github.com/LeoMartinez12/GrafiLearnV1.git
cd GrafiLearnV1
npm install
```

### 2. Ejecutar en Modo Desarrollo
```bash
npm run dev
```
Vite levantará el servidor local (por defecto en `http://localhost:5173`) inyectando automáticamente las cabeceras `Cross-Origin-Opener-Policy: same-origin` y `Cross-Origin-Embedder-Policy: require-corp` definidas en `vite.config.ts`.

### 3. Compilar para Producción y Previsualizar
```bash
npm run build
npm run preview
```
El comando `npm run build` ejecuta primero la verificación de tipos con TypeScript (`tsc`) y posteriormente genera el paquete estático optimizado en `dist/`.

---

## Despliegue en Render

El repositorio incluye un manifiesto declarativo **`render.yaml`** listo para despliegue como **Static Site** en Render:

* **Build Command:** `npm ci && npm run build`
* **Publish Directory:** `dist`
* **Node Version:** `20`
* **Enrutamiento SPA:** Rewrite `/*` → `/index.html`
* **Cabeceras de Seguridad y Aislamiento:**
  * `Cross-Origin-Opener-Policy: same-origin`
  * `Cross-Origin-Embedder-Policy: require-corp`
  * `X-Content-Type-Options: nosniff`
  * Caché inmutable (`max-age=31536000`) para `/assets/*` y `no-cache` para `/index.html`.

Para desplegar, conecta el repositorio en Render como **Blueprint** o **Static Site**; las cabeceras y reglas de caché se aplican automáticamente desde `render.yaml`.

---

## Documentación Detallada (`docs/`)

Consulta las guías técnicas, operativas y académicas completas en la carpeta `docs/`:

* [**Arquitectura del Sistema (MAP-EDIMC / MEIV-MC) y Manual de Usuario**](./docs/ARQUITECTURA_Y_MANUAL.md) — Detalle de las 4 capas arquitectónicas, las 6 etapas de MEIV-MC, referencia completa de la API Python `fb` y manual operativo para **Estudiantes** y **Docentes**.
* [**Solucionario Completo de Todos los Niveles (Unidades 1 y 2)**](./docs/SOLUCIONARIO_TODOS_LOS_NIVELES.md) — Parámetros exactos evaluados por cada Oráculo y soluciones en Python verificadas al **100%** para los **12 retos activos** (oficiales SCC-1010 y nodos de profundización).

---

## Créditos Institucionales

* **Institución:** Tecnológico Nacional de México (TecNM) — Instituto Tecnológico de Morelia
* **Departamento:** Sistemas y Computación
* **Asignatura:** Graficación (`SCC-1010`)
* **Autores:** Leonardo Daniel Martínez Gómez · Luis Hafid Hernández Bautista
* **Asesor:** M.C. José Omar Hernández Esquivel
