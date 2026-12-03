# Solucionario Completo de Todos los Niveles — GrafiLearn

Guía de soluciones exactas y verificadas contra los **Oráculos matriciales (*Golden Framebuffers*)** implementados en `src/data/challengesUnit1.ts`, `src/data/challengesUnit2.ts` y `src/utils/oracleValidator.ts`.

> **Nota sobre la validación:** Todos los niveles activos en GrafiLearn (**12 retos jugables** entre Unidades 1 y 2) son retos de programación interactiva en Python sobre una rejilla discreta de **`32 × 32`** píxeles con origen `(0, 0)` en la esquina inferior izquierda (no existen cuestionarios cerrados aparte). Cada bloque de código de este documento coincide al **100.0%** con el Oráculo correspondiente (`0` omitidos y `0` excedentes) e incluye la instrumentación **MEIV-MC** (`fb.log_step()` / `fb.log_matrix()`) para el Reproductor Paso a Paso y el Inspector Matemático.

---

## Resumen General de Niveles

| # | Nivel (Nombre en Interfaz) | Unidad | Clasificación | Dificultad | XP Base |
| :---: | :--- | :---: | :--- | :---: | :---: |
| 1 | `1.3 La Rejilla Discreta y el Framebuffer` | Unidad 1 | Oficial SCC-1010 | Básico | `100 XP` |
| 2 | `1.3b Mapas de Bits RGBA y Espacio de Color` | Unidad 1 | Oficial SCC-1010 | Básico | `120 XP` |
| 3 | `1.4 Trazo de Líneas: Algoritmo DDA` | Unidad 1 | Oficial SCC-1010 | Básico | `150 XP` |
| 4 | `1.5 Trazo de Líneas: Algoritmo de Bresenham` | Unidad 1 | Oficial SCC-1010 | Intermedio | `250 XP` |
| 5 | `Bonus U1-A: Antialiasing de Líneas (Xiaolin Wu)` | Unidad 1 | Profundización | Avanzado | `280 XP` |
| 6 | `1.6 Circunferencia de Punto Medio` | Unidad 1 | Oficial SCC-1010 | Intermedio | `300 XP` |
| 7 | `Bonus U1-B: Recorte de Líneas (Cohen-Sutherland)` | Unidad 1 | Profundización | Avanzado | `320 XP` |
| 8 | `2.1 Traslación y Escalamiento 2D` | Unidad 2 | Oficial SCC-1010 | Intermedio | `220 XP` |
| 9 | `2.1b Rotación, Sesgado (Shear) y Reflexión 2D` | Unidad 2 | Oficial SCC-1010 | Intermedio | `260 XP` |
| 10 | `2.2 Composición de Matrices Homogéneas 3×3` | Unidad 2 | Oficial SCC-1010 | Avanzado | `350 XP` |
| 11 | `2.3 Curvas Paramétricas: Curvas de Bézier Cúbicas` | Unidad 2 | Oficial SCC-1010 | Intermedio | `320 XP` |
| 12 | `Bonus U2: Fractales (Triángulo de Sierpinski)` | Unidad 2 | Profundización | Avanzado | `400 XP` |

> Las **Unidades 3 y 4** (`3.1–3.3` y `4.1–4.3`) aparecen en el mapa curricular marcadas como **Próximamente** (`isPlayable: false`).

---

# UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D

## Reto 1 — 1.3 La Rejilla Discreta y el Framebuffer

* **Identificador y Clasificación:** ID `1` · Tema `1.3` · **Oficial SCC-1010** · Dificultad: Básico · Recompensa: `100 XP` (Insignia: *Primer Píxel*).
* **Parámetros Exactos del Oráculo (`generateChallenge1Oracle`):**
  * 4 esquinas de referencia en color `"#F59E0B"`: `(2, 2)`, `(29, 2)`, `(2, 29)`, `(29, 29)`.
  * Diagonal identidad $y = x$ para $i \in [6, 25]$ inclusive (`range(6, 26)`) en color `"#A50076"`.
  * Direccionamiento registrado en el Inspector: $\text{Index}(i, i) = (i \cdot W + i) \cdot 4$.
  * Total exacto: **24 píxeles**.

### Solución Verificada (100%)
```python
# Solución Reto 1: La Rejilla Discreta y el Framebuffer
fb.clear()
w, h = fb.get_size()

esquinas = [(2, 2), (29, 2), (2, 29), (29, 29)]
for x, y in esquinas:
    fb.put_pixel(x, y, "#F59E0B")

for i in range(6, 26):
    fb.put_pixel(i, i, "#A50076")
    fb.log_step({
        "paso": i - 5,
        "x": i,
        "y": i,
        "indice_rgba": (i * w + i) * 4
    })

print(f"¡Rejilla discreta {w}x{h} completada al 100%!")
```

---

## Reto 2 — 1.3b Mapas de Bits RGBA y Espacio de Color

* **Identificador y Clasificación:** ID `2` · Tema `1.3b` · **Oficial SCC-1010** · Dificultad: Básico · Recompensa: `120 XP` (Insignia: *Artesano RGBA*).
* **Parámetros Exactos del Oráculo (`generateChallenge2RgbaOracle`):**
  * Centro: `(16, 16)`; dominio evaluado: $x, y \in [4, 28]$ (`range(4, 29)`).
  * Métricas discretas: $d_\infty = \max(|x - 16|, |y - 16|)$ (Chebyshev) y $d_1 = |x - 16| + |y - 16|$ (Manhattan).
  * Capa 1 (`chebyshev == 11`): `"rgba(165, 0, 118, 1.0)"` (marco exterior sólido).
  * Capa 2 (`chebyshev == 7`): `"rgba(165, 0, 118, 0.55)"` (marco interior semitransparente).
  * Capa 3 (`manhattan <= 3`): `"rgba(16, 185, 129, 0.9)"` (rombo central verde).

### Solución Verificada (100%)
```python
# Solución Reto 2: Mapas de Bits RGBA y Espacio de Color
fb.clear()

cx, cy = 16, 16

for y in range(4, 29):
    for x in range(4, 29):
        chebyshev = max(abs(x - cx), abs(y - cy))
        manhattan = abs(x - cx) + abs(y - cy)

        if chebyshev == 11:
            fb.put_pixel(x, y, "rgba(165, 0, 118, 1.0)")
            if x == cx or y == cy:
                fb.log_step({"capa": "Marco Ext", "x": x, "y": y, "rgba": "165,0,118,1.0"})
        elif chebyshev == 7:
            fb.put_pixel(x, y, "rgba(165, 0, 118, 0.55)")
            if x == cx or y == cy:
                fb.log_step({"capa": "Marco Alfa", "x": x, "y": y, "rgba": "165,0,118,0.55"})
        elif manhattan <= 3:
            fb.put_pixel(x, y, "rgba(16, 185, 129, 0.9)")
            fb.log_step({"capa": "Rombo", "x": x, "y": y, "rgba": "16,185,129,0.9"})

print("¡Mapa de bits RGBA completado al 100%!")
```

---

## Reto 3 — 1.4 Trazo de Líneas: Algoritmo DDA

* **Identificador y Clasificación:** ID `3` · Tema `1.4` · **Oficial SCC-1010** · Dificultad: Básico · Recompensa: `150 XP` (Insignia: *Precisión Flotante (DDA)*).
* **Parámetros Exactos del Oráculo (`generateDDAOracle`):**
  * Segmento: de `(3, 5)` a `(28, 22)` en color `"#A50076"`.
  * $\Delta x = 25$, $\Delta y = 17$, $\text{steps} = \max(|\Delta x|, |\Delta y|) = 25$.
  * Incrementos: $x_{\text{inc}} = 25 / 25 = 1.0$, $y_{\text{inc}} = 17 / 25 = 0.68$.
  * Bucle de `steps + 1` iteraciones (`k = 0..25`), redondeando con `round(x)` y `round(y)`.

### Solución Verificada (100%)
```python
# Solución Reto 3: Algoritmo DDA
fb.clear()

def draw_line_dda(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    steps = max(abs(dx), abs(dy))

    x_inc = dx / steps
    y_inc = dy / steps

    x = float(x1)
    y = float(y1)

    for k in range(steps + 1):
        px = round(x)
        py = round(y)
        fb.put_pixel(px, py, color)
        fb.log_step({
            "k": k,
            "x_float": round(x, 3),
            "y_float": round(y, 3),
            "x_round": px,
            "y_round": py
        })
        x += x_inc
        y += y_inc

draw_line_dda(3, 5, 28, 22)
print("¡Línea DDA trazada al 100%!")
```

---

## Reto 4 — 1.5 Trazo de Líneas: Algoritmo de Bresenham

* **Identificador y Clasificación:** ID `4` · Tema `1.5` · **Oficial SCC-1010** · Dificultad: Intermedio · Recompensa: `250 XP` (Insignia: *Maestro del Error Entero*).
* **Parámetros Exactos del Oráculo (`generateBresenhamPixels`):**
  * Segmento: de `(2, 4)` a `(29, 21)` en color `"#A50076"`.
  * $\Delta x = 27$, $\Delta y = 17$, parámetro de decisión inicial $p_0 = 2\Delta y - \Delta x = 34 - 27 = 7$.
  * Recurrencia 100% entera: si $p_k \ge 0$, entonces $y \leftarrow y + 1$ y $p_{k+1} = p_k + 2\Delta y - 2\Delta x$; si $p_k < 0$, entonces $p_{k+1} = p_k + 2\Delta y$. En ambos casos $x \leftarrow x + 1$.

### Solución Verificada (100%)
```python
# Solución Reto 4: Algoritmo de Línea de Bresenham
fb.clear()

def draw_line_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    x, y = x1, y1
    pk = 2 * dy - dx

    for k in range(dx + 1):
        decision = "NE (y+1)" if pk >= 0 else "E (y)"
        fb.put_pixel(x, y, color)
        fb.log_step({"k": k, "x": x, "y": y, "pk": pk, "decision": decision})

        if pk >= 0:
            y += 1
            pk = pk + 2 * dy - 2 * dx
        else:
            pk = pk + 2 * dy
        x += 1

draw_line_bresenham(2, 4, 29, 21)
print("¡Bresenham entero completado al 100%!")
```

---

## Reto 5 — Bonus U1-A: Antialiasing de Líneas (Xiaolin Wu)

* **Identificador y Clasificación:** ID `5` · Tema `Bonus U1-A` · **Profundización** · Dificultad: Avanzado · Recompensa: `280 XP` (Insignia: *Especialista en Antialiasing*).
* **Parámetros Exactos del Oráculo (`generateXiaolinWuOracle`):**
  * Segmento suavizado: de `(3, 6)` a `(28, 21)`, pendiente $m = (21 - 6) / (28 - 3) = 0.6$.
  * Para cada $x \in [3, 28]$: $y_{\text{ideal}} = 6 + m(x - 3)$, $y_{\text{floor}} = \lfloor y_{\text{ideal}} \rfloor$, $f = y_{\text{ideal}} - y_{\text{floor}}$.
  * Opacidades complementarias: $\alpha_{\text{inf}} = \text{round}(1 - f, 3)$ y $\alpha_{\text{sup}} = \text{round}(f, 3)$.
  * Se pinta `(x, y_floor)` con `rgba(165, 0, 118, alpha_inf)` si `alpha_inf > 0.01`, y `(x, y_floor + 1)` con `rgba(165, 0, 118, alpha_sup)` si `alpha_sup > 0.01`.

### Solución Verificada (100%)
```python
# Solución Reto 5: Antialiasing de Xiaolin Wu
import math
fb.clear()

def draw_line_wu(x1, y1, x2, y2):
    m = (y2 - y1) / (x2 - x1)
    for x in range(x1, x2 + 1):
        y_ideal = y1 + m * (x - x1)
        y_floor = math.floor(y_ideal)
        frac = y_ideal - y_floor

        alpha_inf = round(1.0 - frac, 3)
        alpha_sup = round(frac, 3)

        if alpha_inf > 0.01:
            fb.put_pixel(x, y_floor, f"rgba(165, 0, 118, {alpha_inf})")
        if alpha_sup > 0.01:
            fb.put_pixel(x, y_floor + 1, f"rgba(165, 0, 118, {alpha_sup})")

        fb.log_step({
            "x": x,
            "y_ideal": round(y_ideal, 2),
            "y_inf": y_floor,
            "alpha_inf": alpha_inf,
            "alpha_sup": alpha_sup
        })

draw_line_wu(3, 6, 28, 21)
print("¡Antialiasing Xiaolin Wu completado al 100%!")
```

---

## Reto 6 — 1.6 Circunferencia de Punto Medio

* **Identificador y Clasificación:** ID `6` · Tema `1.6` · **Oficial SCC-1010** · Dificultad: Intermedio · Recompensa: `300 XP` (Insignia: *Simetría Octante*).
* **Parámetros Exactos del Oráculo (`generateMidpointCircleOracle`):**
  * Centro: `(16, 16)`, radio $r = 11$, color `"#A50076"`.
  * Inicialización: $x = 0$, $y = 11$, $p_0 = 1 - r = -10$.
  * Mientras $x < y$: incrementar $x \leftarrow x + 1$; si $p_k < 0$ entonces $p_{k+1} = p_k + 2x + 1$; si $p_k \ge 0$ entonces $y \leftarrow y - 1$ y $p_{k+1} = p_k + 2x + 1 - 2y$.
  * Simetría de 8 octantes en cada iteración: $(x_c \pm x, y_c \pm y)$ y $(x_c \pm y, y_c \pm x)$.

### Solución Verificada (100%)
```python
# Solución Reto 6: Circunferencia de Punto Medio
fb.clear()

def plot_8_octants(xc, yc, x, y, color="#A50076"):
    puntos = [
        (xc + x, yc + y), (xc - x, yc + y),
        (xc + x, yc - y), (xc - x, yc - y),
        (xc + y, yc + x), (xc - y, yc + x),
        (xc + y, yc - x), (xc - y, yc - x),
    ]
    for px, py in puntos:
        fb.put_pixel(px, py, color)

def draw_midpoint_circle(xc, yc, r, color="#A50076"):
    x, y, pk, paso = 0, r, 1 - r, 0
    plot_8_octants(xc, yc, x, y, color)
    fb.log_step({"paso": paso, "x": x, "y": y, "pk": pk})

    while x < y:
        paso += 1
        x += 1
        if pk < 0:
            pk = pk + 2 * x + 1
        else:
            y -= 1
            pk = pk + 2 * x + 1 - 2 * y
        plot_8_octants(xc, yc, x, y, color)
        fb.log_step({"paso": paso, "x": x, "y": y, "pk": pk})

draw_midpoint_circle(16, 16, 11)
print("¡8 octantes completados al 100%!")
```

---

## Reto 7 — Bonus U1-B: Recorte de Líneas (Cohen-Sutherland)

* **Identificador y Clasificación:** ID `7` · Tema `Bonus U1-B` · **Profundización** · Dificultad: Avanzado · Recompensa: `320 XP` (Insignia: *Guardián del Viewport*).
* **Parámetros Exactos del Oráculo (`generateCohenSutherlandOracle`):**
  * Marco del *viewport*: `[7, 24] × [7, 24]` en color `"#9CA3AF"`.
  * Códigos de región TBRL de 4 bits: `INSIDE = 0`, `LEFT = 1`, `RIGHT = 2`, `BOTTOM = 4`, `TOP = 8`.
  * **Segmento A** `(2, 10) → (29, 22)` (`"#A50076"`): recortado a **`(7, 12) → (24, 20)`**.
  * **Segmento B** `(10, 2) → (22, 29)` (`"#10B981"`): recortado a **`(12, 7) → (20, 24)`**.
  * **Segmento C** `(2, 27) → (29, 28)` (`"#EF4444"`): **rechazado trivialmente** (`out1 & out2 != 0`, ambos comparten bit `TOP = 8`), no se dibuja.

### Solución Verificada (100%)
```python
# Solución Reto 7: Recorte de Líneas Cohen-Sutherland
fb.clear()

XMIN, YMIN, XMAX, YMAX = 7, 7, 24, 24
INSIDE, LEFT, RIGHT, BOTTOM, TOP = 0, 1, 2, 4, 8

def draw_bresenham(x1, y1, x2, y2, color):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0:
                y += sy; pk += 2 * (dy - dx)
            else:
                pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0:
                x += sx; pk += 2 * (dx - dy)
            else:
                pk += 2 * dx
            y += sy

for i in range(XMIN, XMAX + 1):
    fb.put_pixel(i, YMIN, "#9CA3AF"); fb.put_pixel(i, YMAX, "#9CA3AF")
    fb.put_pixel(XMIN, i, "#9CA3AF"); fb.put_pixel(XMAX, i, "#9CA3AF")

def compute_outcode(x, y):
    code = INSIDE
    if x < XMIN: code |= LEFT
    elif x > XMAX: code |= RIGHT
    if y < YMIN: code |= BOTTOM
    elif y > YMAX: code |= TOP
    return code

def cohen_sutherland_clip(x1, y1, x2, y2, seg_name):
    out1 = compute_outcode(x1, y1)
    out2 = compute_outcode(x2, y2)
    fb.log_step({"seg": seg_name, "out1": f"{out1:04b}", "out2": f"{out2:04b}", "accion": "Inicio"})

    while True:
        if (out1 | out2) == 0:
            fb.log_step({"seg": seg_name, "out1": "0000", "out2": "0000", "accion": "Aceptado"})
            return (round(x1), round(y1), round(x2), round(y2))
        elif (out1 & out2) != 0:
            fb.log_step({"seg": seg_name, "out1": f"{out1:04b}", "out2": f"{out2:04b}", "accion": "Rechazado"})
            return None
        else:
            out_out = out1 if out1 != 0 else out2
            if out_out & TOP:
                x = x1 + (x2 - x1) * (YMAX - y1) / (y2 - y1)
                y = YMAX
            elif out_out & BOTTOM:
                x = x1 + (x2 - x1) * (YMIN - y1) / (y2 - y1)
                y = YMIN
            elif out_out & RIGHT:
                y = y1 + (y2 - y1) * (XMAX - x1) / (x2 - x1)
                x = XMAX
            elif out_out & LEFT:
                y = y1 + (y2 - y1) * (XMIN - x1) / (x2 - x1)
                x = XMIN
            else:
                return None

            if out_out == out1:
                x1, y1 = x, y
                out1 = compute_outcode(x1, y1)
            else:
                x2, y2 = x, y
                out2 = compute_outcode(x2, y2)

segmentos = [
    ("Seg A", 2, 10, 29, 22, "#A50076"),
    ("Seg B", 10, 2, 22, 29, "#10B981"),
    ("Seg C", 2, 27, 29, 28, "#EF4444"),
]

for nombre, x1, y1, x2, y2, col in segmentos:
    res = cohen_sutherland_clip(x1, y1, x2, y2, nombre)
    if res:
        draw_bresenham(res[0], res[1], res[2], res[3], col)

print("¡Recorte Cohen-Sutherland completado al 100%!")
```

---

# UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D

## Reto 8 — 2.1 Traslación y Escalamiento 2D

* **Identificador y Clasificación:** ID `8` · Tema `2.1` · **Oficial SCC-1010** · Dificultad: Intermedio · Recompensa: `220 XP`.
* **Parámetros Exactos del Oráculo (`generateChallenge8Oracle`):**
  * Triángulo base: `[(4, 4), (10, 4), (7, 10)]`.
  * Factores de escalamiento y traslación: $s_x = 2$, $s_y = 2$, $t_x = 6$, $t_y = 5$.
  * Ecuación: $(x', y') = (s_x \cdot x + t_x,\; s_y \cdot y + t_y)$.
  * Vértices transformados esperados: **`[(14, 13), (26, 13), (20, 25)]`**.
  * Aristas con Bresenham en `"#A50076"` y vértices resaltados en `"#F59E0B"`.
  * Matriz homogénea equivalente registrada con `fb.log_matrix()`:
    $$M = \begin{bmatrix} 2 & 0 & 6 \\ 0 & 2 & 5 \\ 0 & 0 & 1 \end{bmatrix}$$

### Solución Verificada (100%)
```python
# Solución Reto 8: Traslación y Escalamiento 2D
fb.clear()

def draw_edge(x1, y1, x2, y2, color="#A50076"):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: y += sy; pk += 2 * (dy - dx)
            else: pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: x += sx; pk += 2 * (dx - dy)
            else: pk += 2 * dx
            y += sy

base_triangle = [(4, 4), (10, 4), (7, 10)]

sx, sy = 2, 2
tx, ty = 6, 5

M = [[sx, 0, tx], [0, sy, ty], [0, 0, 1]]
fb.log_matrix(f"T({tx},{ty})·S({sx},{sy})", M)

transformed = []
for i, (x, y) in enumerate(base_triangle):
    xp, yp = sx * x + tx, sy * y + ty
    transformed.append((xp, yp))
    fb.log_step({"vertice": f"V{i}", "x_orig": x, "y_orig": y, "x_new": xp, "y_new": yp})

fb.set_transformed_polygon(transformed)

for i in range(len(transformed)):
    x1, y1 = transformed[i]
    x2, y2 = transformed[(i + 1) % len(transformed)]
    draw_edge(x1, y1, x2, y2, "#A50076")
for vx, vy in transformed:
    fb.put_pixel(vx, vy, "#F59E0B")

print("¡Traslación y escalamiento completados al 100%!", transformed)
```

---

## Reto 9 — 2.1b Rotación, Sesgado (Shear) y Reflexión 2D

* **Identificador y Clasificación:** ID `9` · Tema `2.1b` · **Oficial SCC-1010** · Dificultad: Intermedio · Recompensa: `260 XP`.
* **Parámetros Exactos del Oráculo (`generateChallenge9Oracle`):**
  * Eje de reflexión horizontal: $y = 14$ para $x \in [4, 27]$ en color `"#CBD5E1"`.
  * Triángulo local base: `[(2, 2), (10, 2), (2, 8)]`.
  * Paso 1 — Rotación $90^\circ$ `(-y, x)` → `[(-2, 2), (-2, 10), (-8, 2)]`.
  * Paso 2 — Sesgado horizontal $sh_x = 0.5$ `(round(x + 0.5 * y), y)` → `[(-1, 2), (3, 10), (-7, 2)]`.
  * Paso 3 — Traslación al pivote `(16, 14)`: figura principal **`[(15, 16), (19, 24), (9, 16)]`** con aristas en `"#A50076"` y vértices en `"#F59E0B"`.
  * Paso 4 — Reflexión especular respecto a $y = 14$ `(16 + sx, 14 - sy)`: **`[(15, 12), (19, 4), (9, 12)]`** con aristas en `"#10B981"` y vértices en `"#F59E0B"`.

### Solución Verificada (100%)
```python
# Solución Reto 9: Rotación, Sesgado y Reflexión 2D
fb.clear()

def draw_edge(x1, y1, x2, y2, color):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: y += sy; pk += 2 * (dy - dx)
            else: pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: x += sx; pk += 2 * (dx - dy)
            else: pk += 2 * dx
            y += sy

def draw_polygon(pts, color):
    for i in range(len(pts)):
        draw_edge(pts[i][0], pts[i][1], pts[(i + 1) % len(pts)][0], pts[(i + 1) % len(pts)][1], color)
    for vx, vy in pts:
        fb.put_pixel(vx, vy, "#F59E0B")

cx, cy = 16, 14
for x in range(4, 28):
    fb.put_pixel(x, cy, "#CBD5E1")

base = [(2, 2), (10, 2), (2, 8)]

rotados = [(-y, x) for (x, y) in base]
fb.log_matrix("R(90°)", [[0, -1, 0], [1, 0, 0], [0, 0, 1]])

shx = 0.5
sesgados = [(round(x + shx * y), y) for (x, y) in rotados]
fb.log_matrix(f"Shear(shx={shx})", [[1, shx, 0], [0, 1, 0], [0, 0, 1]])

principal = [(cx + sx, cy + sy) for (sx, sy) in sesgados]
draw_polygon(principal, "#A50076")
for i, (px, py) in enumerate(principal):
    fb.log_step({"etapa": "Rot+Shear", "v": f"V{i}", "x": px, "y": py})

reflejados = [(cx + sx, cy - sy) for (sx, sy) in sesgados]
fb.log_matrix("Reflexión Eje X", [[1, 0, 0], [0, -1, 0], [0, 0, 1]])
draw_polygon(reflejados, "#10B981")
for i, (px, py) in enumerate(reflejados):
    fb.log_step({"etapa": "Reflexión", "v": f"V'{i}", "x": px, "y": py})

fb.set_transformed_polygon(principal)
print("¡Rotación, sesgado y reflexión completados al 100%!")
```

---

## Reto 10 — 2.2 Composición de Matrices Homogéneas 3×3

* **Identificador y Clasificación:** ID `10` · Tema `2.2` · **Oficial SCC-1010** · Dificultad: Avanzado · Recompensa: `350 XP` (Insignia: *Señor de las Matrices 2D*).
* **Parámetros Exactos del Oráculo (`generateChallenge10Oracle`):**
  * Rectángulo base: `[(2, 2), (8, 2), (8, 5), (2, 5)]`.
  * Matrices elementales: $S(2, 2)$, $R(90^\circ)$, $T(24, 8)$.
  * Composición correcta de derecha a izquierda: $M_1 = R \cdot S$ y $M = T \cdot M_1 = T \cdot R \cdot S$:
    $$M = \begin{bmatrix} 0 & -2 & 24 \\ 2 & 0 & 8 \\ 0 & 0 & 1 \end{bmatrix}$$
  * Vértices transformados esperados: **`[(20, 12), (20, 24), (14, 24), (14, 12)]`**.
  * Aristas en `"#A50076"`, vértices en `"#F59E0B"`. Además registra la comparativa no conmutativa $R \cdot T \cdot S$ con `fb.log_matrix()`.

### Solución Verificada (100%)
```python
# Solución Reto 10: Composición de Matrices Homogéneas 3x3
fb.clear()

def matmul_3x3(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

def apply_transform(M, v):
    x, y = v
    return (round(M[0][0]*x + M[0][1]*y + M[0][2]), round(M[1][0]*x + M[1][1]*y + M[1][2]))

def draw_edge(x1, y1, x2, y2, color="#A50076"):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: y += sy; pk += 2 * (dy - dx)
            else: pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0: x += sx; pk += 2 * (dx - dy)
            else: pk += 2 * dx
            y += sy

rect_base = [(2, 2), (8, 2), (8, 5), (2, 5)]

S = [[2, 0, 0], [0, 2, 0], [0, 0, 1]]
R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]
T = [[1, 0, 24], [0, 1, 8], [0, 0, 1]]

fb.log_matrix("1. Escala S(2,2)", S)
fb.log_matrix("2. Rotación R(90°)", R)
fb.log_matrix("3. Traslación T(24,8)", T)

M1 = matmul_3x3(R, S)
fb.log_matrix("4. Intermedia M1 = R·S", M1)

M_no_conmutativa = matmul_3x3(R, matmul_3x3(T, S))
fb.log_matrix("Comparativa R·T·S (Distinta)", M_no_conmutativa)

M = matmul_3x3(T, M1)
fb.log_matrix("5. Final M = T·R·S", M)

transformed = [apply_transform(M, v) for v in rect_base]
fb.set_transformed_polygon(transformed)

for i, (vx, vy) in enumerate(transformed):
    fb.log_step({"vertice": f"V'{i}", "x": vx, "y": vy, "w": 1})

for i in range(len(transformed)):
    draw_edge(transformed[i][0], transformed[i][1], transformed[(i+1)%4][0], transformed[(i+1)%4][1])
for vx, vy in transformed:
    fb.put_pixel(vx, vy, "#F59E0B")

print("¡Composición homogénea 3x3 completada al 100%!", transformed)
```

---

## Reto 11 — 2.3 Curvas Paramétricas: Curvas de Bézier Cúbicas

* **Identificador y Clasificación:** ID `11` · Tema `2.3` · **Oficial SCC-1010** · Dificultad: Intermedio · Recompensa: `320 XP` (Insignia: *Escultor de Bézier*).
* **Parámetros Exactos del Oráculo (`generateChallenge11BezierOracle`):**
  * Puntos de control: $P_0 = (3, 5)$, $P_1 = (8, 27)$, $P_2 = (24, 27)$, $P_3 = (28, 6)$.
  * Muestreo: `samples = 40` ($k \in [0, 40]$, $t = k / 40.0$, $u = 1.0 - t$).
  * Polinomio de Bernstein de grado 3:
    $$B(t) = u^3 P_0 + 3u^2 t P_1 + 3u t^2 P_2 + t^3 P_3$$
  * Discretización: `ix = int(bx + 0.5)`, `iy = int(by + 0.5)` en color `"#A50076"`.
  * Al final se pintan los 4 puntos de control `[P0, P1, P2, P3]` en color `"#F59E0B"`.

### Solución Verificada (100%)
```python
# Solución Reto 11: Curvas de Bézier Cúbicas
fb.clear()

P0 = (3, 5)
P1 = (8, 27)
P2 = (24, 27)
P3 = (28, 6)

samples = 40
for k in range(samples + 1):
    t = k / float(samples)
    u = 1.0 - t

    w0 = u ** 3
    w1 = 3 * (u ** 2) * t
    w2 = 3 * u * (t ** 2)
    w3 = t ** 3

    bx = w0 * P0[0] + w1 * P1[0] + w2 * P2[0] + w3 * P3[0]
    by = w0 * P0[1] + w1 * P1[1] + w2 * P2[1] + w3 * P3[1]

    ix = int(bx + 0.5)
    iy = int(by + 0.5)
    fb.put_pixel(ix, iy, "#A50076")
    if k % 2 == 0:
        fb.log_step({"k": k, "t": round(t, 2), "x": ix, "y": iy})

for pt in [P0, P1, P2, P3]:
    fb.put_pixel(pt[0], pt[1], "#F59E0B")

print("¡Curva de Bézier cúbica completada al 100%!")
```

---

## Reto 12 — Bonus U2: Fractales (Triángulo de Sierpinski)

* **Identificador y Clasificación:** ID `12` · Tema `Bonus U2` · **Profundización** · Dificultad: Avanzado · Recompensa: `400 XP` (Insignia: *Arquitecto Fractal*).
* **Parámetros Exactos del Oráculo (`generateChallenge12SierpinskiOracle`):**
  * Llamada raíz: `sierpinski(8, 6, 16)` (origen `(8, 6)`, tamaño inicial $L = 16 = 2^4$).
  * Caso base (`size == 1`): enciende `(x, y)` en `"#A50076"` y registra el paso.
  * Subdivisión recursiva (`half = size // 2`) en 3 sub-triángulos autosimilares:
    1. Inferior izquierdo: `(x, y, half)`
    2. Inferior derecho: `(x + half, y, half)`
    3. Superior centrado: `(x + half // 2, y + half, half)`
  * Total exacto: $3^4 =$ **81 píxeles**.

### Solución Verificada (100%)
```python
# Solución Reto 12: Triángulo de Sierpinski (Recursión)
fb.clear()

contador = 0

def sierpinski(x, y, size, depth=0):
    global contador
    if size == 1:
        contador += 1
        fb.put_pixel(x, y, "#A50076")
        fb.log_step({"nodo": contador, "x": x, "y": y, "nivel": depth})
        return

    half = size // 2
    sierpinski(x, y, half, depth + 1)
    sierpinski(x + half, y, half, depth + 1)
    sierpinski(x + half // 2, y + half, half, depth + 1)

sierpinski(8, 6, 16)
print(f"¡Triángulo de Sierpinski completado al 100% ({contador} píxeles)!")
```
