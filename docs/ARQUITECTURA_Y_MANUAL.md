# Arquitectura del Sistema y Manual de Usuario — GrafiLearn

Documento técnico y operativo de **GrafiLearn**, laboratorio web interactivo *Zero-Setup* para la asignatura **Graficación (SCC-1010)** del Instituto Tecnológico de Morelia (TecNM).

---

## Índice

- [Parte I — Arquitectura del Sistema (MAP-EDIMC y MEIV-MC)](#parte-i--arquitectura-del-sistema-map-edimc-y-meiv-mc)
  - [1. Modelo Arquitectónico MAP-EDIMC (4 Capas)](#1-modelo-arquitectónico-map-edimc-4-capas)
  - [2. Método Instruccional MEIV-MC (6 Etapas)](#2-método-instruccional-meiv-mc-6-etapas)
  - [3. Referencia Completa de la API Python `fb`](#3-referencia-completa-de-la-api-python-fb)
- [Parte II — Manual de Usuario (Estudiante y Docente)](#parte-ii--manual-de-usuario-estudiante-y-docente)
  - [4. Flujo del Estudiante](#4-flujo-del-estudiante)
  - [5. Flujo del Docente](#5-flujo-del-docente)

---

# Parte I — Arquitectura del Sistema (MAP-EDIMC y MEIV-MC)

GrafiLearn implementa una arquitectura *client-side* pura sin dependencias de servidor backend, sustentada en dos artefactos principales: el modelo arquitectónico de 4 capas **MAP-EDIMC** y el flujo pedagógico de 6 etapas **MEIV-MC**.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  CAPA 4 · Andamiaje Cognitivo, Gamificación MDA y PWA Offline              │
│  Pistas 3 Niveles · Fichas cada 3 retos · XP/Insignias · Service Worker    │
├────────────────────────────────────────────────────────────────────────────┤
│  CAPA 3 · Oráculos Matriciales y Telemetría Algorítmica                    │
│  validateAgainstOracle · Modo Diff · pixelTrace · steps (p_k) · matrixLogs │
├────────────────────────────────────────────────────────────────────────────┤
│  CAPA 2 · Memoria Matricial RGBA y Renderizado Canvas 2D                   │
│  Rejilla discreta 32×32 · Origen (0,0) inf-izq · Alpha Blending · Zoom/PNG │
├────────────────────────────────────────────────────────────────────────────┤
│  CAPA 1 · Aislamiento y Ejecución Determinista (Pyodide WASM Web Worker)   │
│  Dedicated Worker · Watchdog 3s · COOP/COEP · Transferable ArrayBuffer     │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Modelo Arquitectónico MAP-EDIMC (4 Capas)

### Capa 1 — Aislamiento y Ejecución Determinista en Web Worker

* **Archivos clave:** `src/workers/pyodide.worker.ts`, `src/hooks/usePyodideSandbox.ts`, `vite.config.ts`, `render.yaml`.
* **Motor Python en WebAssembly:** El Worker importa dinámicamente **Pyodide `v0.25.0`** (`https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.mjs`) en un hilo dedicado (`type: 'module'`), evitando bloquear el hilo principal de la interfaz de usuario.
* **Protección contra Bucles Infinitos (*Watchdog*):** `usePyodideSandbox` impone un temporizador estricto de **`3000 ms` (`WATCHDOG_TIMEOUT_MS`)**. Si el código del estudiante excede ese límite (por ejemplo, un `while True:` o recursión sin caso base), la plataforma termina el Worker (`worker.terminate()`), notifica el evento en `stderr` y regenera automáticamente un Worker limpio sin congelar el navegador. El alumno también dispone del botón **Detener** durante la ejecución.
* **Aislamiento de Origen Cruzado (`COOP/COEP`) y Respaldo Transferible:**
  * Tanto el servidor de desarrollo/previsualización (`vite.config.ts`) como el despliegue productivo (`render.yaml`) inyectan:
    ```http
    Cross-Origin-Opener-Policy: same-origin
    Cross-Origin-Embedder-Policy: require-corp
    ```
  * El Worker detecta si `self.crossOriginIsolated` y `SharedArrayBuffer` están disponibles (`transferMode: 'shared'`) o si opera en modo de respaldo (`transferMode: 'transferable-arraybuffer'`). En todos los casos codifica el resultado con `TextEncoder` y lo envía al hilo principal mediante el mensaje `RESULT_BUFFER` transfiriendo la propiedad del `ArrayBuffer` (*zero-copy* transfer list), garantizando entrega instantánea y compatibilidad universal.

### Capa 2 — Memoria Matricial RGBA y Renderizado en Canvas 2D

* **Archivos clave:** `src/components/FramebufferCanvas.tsx`, `src/workers/pyodide.worker.ts`.
* **Modelo de Memoria Discreta:** El Framebuffer simula una memoria lineal *row-major* de 4 bytes por píxel (`R, G, B, A`) sobre una matriz por defecto de **`32 × 32`** celdas discretas:
  $$\text{Index}(x, y) = (y \cdot W + x) \cdot 4$$
* **Sistema de Coordenadas Cartesiano:** Para coincidir con los libros de texto de graficación por computadora, el origen `(0, 0)` se ubica en la **esquina inferior izquierda** ($X$ crece hacia la derecha de `0` a `W - 1`, $Y$ crece hacia arriba de `0` a `H - 1`). Al renderizar en HTML5 Canvas 2D (cuyo origen nativo es superior izquierdo), la coordenada vertical se invierte determinísticamente mediante `canvasRow = height - 1 - y`.
* **Renderizado Nítido y Soporte RGBA:**
  * El contexto Canvas desactiva el suavizado interpolado (`ctx.imageSmoothingEnabled = false`) para conservar bordes discretos nítidos en cada celda.
  * Soporta colores en formato hexadecimal (`"#A50076"`, `"#F59E0B"`) y funcional con canal alfa (`"rgba(165, 0, 118, 0.55)"`), aplicando composición sobre el lienzo base para prácticas de mapas de bits RGBA (Reto 2) y antialiasing de Xiaolin Wu (Reto 5).
  * Incluye controles de cuadrícula (`Rejilla`), **Guía** (silueta translúcida de referencia), **Modo Diff**, selector de resolución en Lienzo Libre, controles de zoom (`-` / `100%` / `+`), inspector al pasar el cursor (`(x, y)` y color RGBA) y descarga de imagen en **PNG**.

### Capa 3 — Oráculos Matriciales y Telemetría Algorítmica

* **Archivos clave:** `src/utils/oracleValidator.ts`, `src/components/MathInspector.tsx`, `src/data/challengesUnit1.ts`, `src/data/challengesUnit2.ts`.
* **Oráculos Matriciales (*Golden Framebuffers*):**
  * Cada uno de los 12 retos declara una función pura `expectedPixelsGenerator()` que genera la lista exacta de celdas `PixelCell[]` esperadas.
  * Al ejecutar el código, `validateAgainstOracle(studentPixels, expectedPixels)` indexa ambos conjuntos por coordenada `"x,y"` y clasifica cada celda en:
    * **`match` (Coincidentes — Verde `#10B981`):** Píxel encendido por el estudiante que existe en el Oráculo.
    * **`missing` (Omitidos — Ámbar `#F59E0B`):** Píxel requerido por el Oráculo que el estudiante no encendió.
    * **`extra` (Excedentes — Rojo `#EF4444`):** Píxel encendido por el estudiante fuera del patrón esperado.
  * **Fórmula de Precisión y Aprobación:**
    $$\text{unionTotal} = |\text{Esperados}| + |\text{Excedentes}|, \qquad \text{accuracy} = \text{round}\!\left(\frac{|\text{Coincidentes}|}{\text{unionTotal}} \times 1000\right) \Big/ 10$$
    Un reto se considera **aprobado (`isPassed = true`)** únicamente cuando $|\text{Coincidentes}| = |\text{Esperados}|$, $|\text{Excedentes}| = 0$ y $|\text{Esperados}| > 0$ (es decir, **100.0%** exacto).
* **Telemetría Estructurada:**
  * **`pixelTrace` (hasta 4,000 eventos):** Registra en orden cronológico cada llamada a `fb.put_pixel(x, y, color)` junto con el `stepIndex` vigente, alimentando al reproductor paso a paso.
  * **`steps` (hasta 500 registros):** Captura las tablas de variables matemáticas ($k, x_k, y_k, p_k$, decisión, $t, B_x(t), B_y(t)$, *outcodes* TBRL, etc.) generadas con `fb.log_step(...)`.
  * **`matrixLogs` (hasta 40 registros):** Almacena matrices homogéneas $3 \times 3$ etiquetadas mediante `fb.log_matrix(label, M)` para inspeccionar productos intermedios ($S, R, T, R \cdot S, T \cdot R \cdot S$) y comprobar la no conmutatividad.

### Capa 4 — Andamiaje Cognitivo, Gamificación MDA y Caché Offline PWA

* **Archivos clave:** `src/hooks/useGamification.ts`, `src/components/TheoryPanel.tsx`, `public/manifest.webmanifest`, `public/sw.js`, `src/main.tsx`.
* **Andamiaje en 3 Niveles de Pistas:** Cada reto incluye 3 niveles progresivos (`hintLevels`):
  1. **Nivel 1 · Conceptual:** Orientación geométrica o algorítmica sin revelar código.
  2. **Nivel 2 · Fórmula / Lógica:** Expresión matemática y estructura de control requerida.
  3. **Nivel 3 · Esqueleto Guiado:** Fragmento concreto de código (`codeSkeleton`) listo para adaptar.
* **Economía de Fichas de Pista:** Todo alumno inicia con **`2` fichas**. Desbloquear un nivel cuesta `1` ficha y queda desbloqueado permanentemente para ese reto. Cada **3 retos completados** (hitos **3, 6, 9 y 12**) el sistema otorga automáticamente **`+1` ficha**. En **Modo Demostración Docente**, las pistas se desbloquean sin consumir fichas.
* **Gamificación MDA y Persistencia Local:**
  * Cada nivel de experiencia requiere **`250 XP`**. El XP de cada reto aprobado se multiplica por el **multiplicador docente** activo (`1x`, `1.25x`, `1.5x` o `2x`) y se suma a los puntos extra (`bonusXp`) asignados por el profesor.
  * 5 rangos técnicos progresivos (*Novato del Píxel* → *Operador de Framebuffer* → *Ingeniero de Aritmética Entera* → *Especialista en Pipeline 2D* → *Arquitecto Gráfico MAP-EDIMC*) y **11 insignias** verificables (`BADGE_CATALOG`).
  * Persistencia por usuario en `localStorage` (`grafilearn_progress_by_user_v2` y `grafilearn_classroom_v2`).
* **Soporte PWA y Caché Offline:**
  * `public/manifest.webmanifest` configura el modo `standalone`, color de tema `#A50076` e icono SVG escalable (`/icon.svg`).
  * `public/sw.js` implementa una estrategia *stale-while-revalidate* (`grafilearn-shell-v1`) para el *App Shell* del mismo origen (`/`, `/index.html`, `/manifest.webmanifest`, `/icon.svg`), dejando fluir normalmente el CDN de Pyodide. Se registra automáticamente en producción desde `src/main.tsx`.

---

## 2. Método Instruccional MEIV-MC (6 Etapas)

El flujo de trabajo dentro del **Estudio Interactivo** sigue las 6 etapas del método **MEIV-MC** (*Método de Enseñanza Interactiva y Visual para Modelos Computacionales*):

| Etapa | Nombre | Mecanismo en GrafiLearn |
| :---: | :--- | :--- |
| **1** | **Inicialización Determinista** | Cada ejecución construye un *harness* Python aislado con `fb = Framebuffer(W, H)` limpio y redirige `stdout`/`stderr` a buffers propios; el script inicia con `fb.clear()`. |
| **2** | **Rasterización Explícita** | El alumno programa las ecuaciones del algoritmo y escribe cada píxel con `fb.put_pixel(x, y, color)`, generando tanto el estado final como el historial `pixelTrace`. |
| **3** | **Instrumentación Matemática** | El alumno inserta `fb.log_step({...})` y/o `fb.log_matrix(label, M)` para exponer los cálculos intermedios ($p_k$, pendientes, *outcodes*, productos matriciales). |
| **4** | **Reproducción Paso a Paso** | En el panel **Framebuffer**, la barra de reproducción permite pausar, avanzar (`▶|`), retroceder (`◀`), reproducir automáticamente (`▶`) y arrastrar el *slider* del paso `0` al paso `N`, viendo cómo se construye el dibujo píxel a píxel. |
| **5** | **Contraste Visual (Modo Diff)** | El estudiante activa **Modo Diff** para superponer su matriz contra el Oráculo y detectar de inmediato píxeles **Coincidentes** (verde), **Omitidos** (ámbar) y **Excedentes** (rojo). |
| **6** | **Validación y Consolidación** | Al alcanzar el **100%** de precisión, el sistema registra el logro, suma el XP (ajustado por el multiplicador del docente), desbloquea el siguiente nodo del mapa curricular y recarga fichas de pista al llegar a cada múltiplo de 3 retos. |

---

## 3. Referencia Completa de la API Python `fb`

En todos los retos del Estudio y en el Lienzo Libre, el objeto global **`fb`** (instancia de la clase `Framebuffer`) se inyecta automáticamente antes de ejecutar el código del usuario. Además, los módulos estándar `sys`, `io`, `json` y `math` están disponibles.

| Método | Firma | Descripción y Comportamiento |
| :--- | :--- | :--- |
| **`fb.put_pixel`** | `fb.put_pixel(x, y, color="#A50076")` | **Primitiva principal MEIV-MC.** Redondea `x` e `y` (`int(round(...))`), valida que estén dentro de `[0, W-1] × [0, H-1]`, escribe el color (Hex como `"#A50076"` o RGBA como `"rgba(165, 0, 118, 0.55)"`) en el Framebuffer y añade el evento a `pixelTrace` (máx. 4,000 eventos). |
| **`fb.set_pixel`** | `fb.set_pixel(x, y, color="#A50076")` | Alias retrocompatible de `fb.put_pixel(x, y, color)`. |
| **`fb.get_pixel`** | `fb.get_pixel(x, y) -> str \| None` | Devuelve la cadena de color almacenada en la coordenada discreta `(x, y)`, o `None` si el píxel está apagado. |
| **`fb.clear`** | `fb.clear()` | Limpia todos los píxeles, el historial `pixelTrace`, los registros `steps`, las matrices `matrixLogs` y los vértices transformados. |
| **`fb.get_size`** | `fb.get_size() -> tuple[int, int]` | Retorna la tupla `(width, height)` de la rejilla activa (por defecto `(32, 32)`). |
| **`fb.log_step`** | `fb.log_step(step_info: dict)` | Registra una fila en el **Inspector Matemático** con las variables de la iteración actual (números flotantes redondeados a 4 decimales). Límite: 500 filas por ejecución. |
| **`fb.log_matrix`** | `fb.log_matrix(label: str, matrix_3x3: list[list[float]])` | Registra una matriz homogénea $3 \times 3$ etiquetada en `matrixLogs` (máx. 40 matrices) y actualiza la matriz activa del Inspector Matemático. Ideal para mostrar $S$, $R$, $T$, $R \cdot S$ y $T \cdot R \cdot S$. |
| **`fb.set_matrix`** | `fb.set_matrix(matrix_3x3)` | Alias de conveniencia que invoca `fb.log_matrix("M (Resultante)", matrix_3x3)`. |
| **`fb.set_transformed_polygon`** | `fb.set_transformed_polygon(vertices)` | Registra una lista de vértices 2D `[(x, y), ...]` transformados para mostrar la tabla comparativa de vértices originales vs. transformados en el Inspector Matemático. |

---

# Parte II — Manual de Usuario (Estudiante y Docente)

## 4. Flujo del Estudiante

### 4.1 Registro, Inicio de Sesión y Acceso por Invitación
1. Desde la pantalla de inicio (*Landing Page*), pulsa **EMPIEZA AHORA** o **Iniciar sesión**.
2. En la pestaña **Crear Cuenta de Alumno**, captura:
   * **Nombre completo** (mínimo 3 caracteres).
   * **Número de Control** de exactamente **8 dígitos** (ej. `22120666`).
   * **Correo institucional del TecNM** con dominio `@morelia.tecnm.mx` o `@tecnm.mx` (los correos personales son rechazados para preservar la trazabilidad académica).
   * **Contraseña** (mínimo 6 caracteres) y su confirmación.
   * Si tu docente ya dio de alta tu Número de Control en la lista del grupo, el registro activará automáticamente tu cuenta existente conservando tu grupo y multiplicador.
3. **Acceso por Enlace de Invitación:** Si abres un enlace compartido por el docente (`https://<tu-dominio>/?invite=SCC1010-2026`), GrafiLearn detecta automáticamente el código del grupo y abre el registro prellenado con dicha invitación.
4. **Cuenta Demo Rápida:** También puedes explorar de inmediato con el acceso de prueba **Alumno Demo TecNM** (`22120666` / `l22120666@morelia.tecnm.mx`, contraseña `tecnm2026`).

### 4.2 Navegación por el Mapa Curricular
* En **escritorio (`>= md`)**, la barra superior permite cambiar entre **Aprender**, **Logros**, **Lienzo Libre** y **Docente**, mostrando tu nivel, XP, multiplicador activo y fichas de pista.
* En **móvil y tablet (`< md`)**, la cabecera compacta muestra el logo, tu píldora de **XP + Multiplicador** y tus **Fichas de Pista**, mientras que una **barra de navegación inferior fija** da acceso táctil a las 4 secciones principales.
* El mapa curricular organiza los retos de forma secuencial:
  * **Unidad 1 (7 retos activos):** 5 temas oficiales **SCC-1010** (`1.3`, `1.3b`, `1.4`, `1.5`, `1.6`) + 2 retos de **Profundización** (`Bonus U1-A` Xiaolin Wu y `Bonus U1-B` Cohen-Sutherland).
  * **Unidad 2 (5 retos activos):** 4 temas oficiales **SCC-1010** (`2.1`, `2.1b`, `2.2`, `2.3`) + 1 reto de **Profundización** (`Bonus U2` Triángulo de Sierpinski).
  * **Unidades 3 y 4:** Se muestran como nodos *Próximamente* en el plan oficial SCC-1010.
* Al completar un reto al **100%**, el siguiente nodo se desbloquea automáticamente. Haz clic o toca cualquier nodo desbloqueado para ver su resumen y pulsar **INICIAR RETO**.

### 4.3 Uso del Estudio Interactivo
El Estudio divide el trabajo en **3 paneles** (visibles en columnas en escritorio y mediante **pestañas táctiles** `Guía` | `Código` | `Framebuffer` en pantallas `< lg`):

1. **Panel Guía (`TheoryPanel`):**
   * Muestra la etiqueta del reto (`OFICIAL SCC-1010` o `PROFUNDIZACIÓN`), recompensa de XP, explicación teórica, fórmulas en LaTeX, objetivo exacto y lista de tareas.
   * Al final incluye la sección **Pistas Escalonadas (3 Niveles)** con tu contador actual de fichas y progreso hacia la siguiente recarga automática.
2. **Panel Código (`CodeEditorPanel`):**
   * Editor Monaco con la plantilla inicial del reto (`starterCode`), menú de **Ejemplos rápidos** y consola desplegable para **Salida (`stdout`)** y **Errores (`stderr`)** con el tiempo de ejecución en milisegundos.
   * Barra inferior fija con los botones **REINICIAR** (restaura la plantilla original del reto) y **COMPROBAR / EJECUTAR** (corre tu código Python en el Web Worker y lo valida contra el Oráculo).
3. **Panel Framebuffer e Inspector (`FramebufferCanvas` + `MathInspector`):**
   * **Pestaña Framebuffer (32×32):**
     * **Rejilla:** Muestra u oculta las líneas de separación de píxeles.
     * **Modo Diff:** Activa la comparación visual directa contra el Oráculo (**Verde** = coincidente, **Ámbar** = omitido, **Rojo** = excedente).
     * **Guía:** Superpone una silueta translúcida de la figura objetivo para orientarte mientras programas.
     * **Reproductor Paso a Paso (Etapa 4 MEIV-MC):** Aparece tras ejecutar código con píxeles. Usa **Anterior (`◀`)**, **Play/Pausa (`▶`)**, **Siguiente (`▶|`)** o arrastra el **slider** para observar exactamente en qué orden tu algoritmo encendió cada píxel.
   * **Pestaña Inspector:** Presenta la tabla de pasos registrados con `fb.log_step()`, las matrices $3 \times 3$ registradas con `fb.log_matrix()` (incluyendo comparativa de no conmutatividad en el Reto 10) y los vértices transformados.

### 4.4 Sistema de Pistas en 3 Niveles y Recarga de Fichas
* Al crear tu cuenta recibes **`2` fichas de pista**.
* En cada reto puedes desbloquear progresivamente:
  * **Nivel 1 · Conceptual** (`1` ficha)
  * **Nivel 2 · Fórmula / Lógica** (`1` ficha)
  * **Nivel 3 · Esqueleto Guiado** (`1` ficha — muestra código de apoyo)
* Una vez desbloqueado un nivel en un reto, permanece accesible siempre sin volver a cobrar.
* **Recarga Automática:** Cada **3 retos completados** (al llegar a 3, 6, 9 y 12 retos aprobados) recibes automáticamente **`+1` ficha de pista** adicional.

### 4.5 Lienzo Libre y Logros
* **Lienzo Libre (`PlaygroundView`):** Permite experimentar libremente sin validación de Oráculo, cambiar la resolución de la rejilla y exportar tus creaciones como imagen PNG.
* **Logros (`BadgesView`):** Muestra tu rango técnico actual, barra de progreso al siguiente nivel, precisión promedio, las 11 insignias del catálogo y el historial reciente de ejecuciones.

---

## 5. Flujo del Docente

Accede a la vista **Docente** desde la barra de navegación superior (escritorio) o la barra inferior (móvil), o mediante el botón **Docente** en la *Landing Page*.

### 5.1 Configuración de Grupo y Enlace de Invitación
1. En el módulo de configuración del grupo puedes editar el **Nombre del Grupo** (por defecto `Graficación - Grupo A (SCC-1010)`) y el **Código de Invitación** (por defecto `SCC1010-2026`).
2. GrafiLearn genera automáticamente el **Enlace de Invitación** (`?invite=<CODIGO>`). Usa **Copiar enlace** para compartirlo por Teams, Classroom o correo institucional, o **Probar enlace** para abrir el flujo de registro tal como lo verá el estudiante.

### 5.2 Alta Individual y Carga Masiva de Alumnos
* **Alta Individual:** Captura el **Número de Control (8 dígitos)** y el **Nombre completo**; el sistema sugiere automáticamente el correo institucional `l<num_control>@morelia.tecnm.mx` (editable dentro de `@morelia.tecnm.mx` o `@tecnm.mx`). El alumno aparece en la lista con estado **Pendiente** hasta que complete su registro y contraseña.
* **Carga Masiva:** Pega una lista de alumnos separados por salto de línea, coma o punto y coma con formato:
  ```text
  22120666 - Luis Hafid Hernández Bautista
  22120689 - Leonardo Daniel Martínez Gómez
  22120814
  ```
  El sistema valida automáticamente los números de control de 8 dígitos, ignora duplicados o formatos inválidos y reporta el resumen de altas.

### 5.3 Seguimiento de Avance, Multiplicadores de XP y Puntos Extra
En la tabla de **Lista de Grupo y Seguimiento** cada fila muestra al estudiante, su estado (*Activo* / *Pendiente*), retos completados (`X / 12`) y XP acumulado, además de dos controles pedagógicos directos:

1. **Multiplicador de XP (`1x`, `1.25x`, `1.5x`, `2x`):**
   * Permite premiar a estudiantes destacados o incentivar sesiones de práctica especial.
   * Cuando el alumno aprueba un reto nuevo, la recompensa base se multiplica automáticamente (`round(xpReward * xpMultiplier)`) y el multiplicador activo se muestra en su cabecera (ej. `1.5x · 320 XP`).
2. **Otorgar Puntos Extra (`+ XP`):**
   * Abre un selector rápido con botones **`+25`**, **`+50`**, **`+100`** o una cantidad personalizada, junto con un campo opcional de **Motivo** (por defecto *"Participación destacada en clase"*).
   * Los puntos se suman de inmediato al XP total del estudiante, recalculan su nivel y quedan registrados en su historial de bonificaciones (`bonusHistory`).

### 5.4 Modo Demostración Docente
* Activa el interruptor **Modo Demostración** en el Panel Docente (o desde la barra del Estudio) para:
  * **Desbloquear los 12 retos** de inmediato sin necesidad de completarlos en orden secuencial.
  * **Abrir cualquier nivel de pista sin consumir fichas**, facilitando proyecciones en clase y explicaciones en vivo.
  * Saltar rápidamente entre retos usando el selector desplegable de la cabecera del Estudio.
