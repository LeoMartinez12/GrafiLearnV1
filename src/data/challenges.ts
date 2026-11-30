import { ChallengeDefinition } from '../types/challenge';
import { PixelCell } from '../types/framebuffer';

function generateChallenge1Oracle(): PixelCell[] {
  const pixels: PixelCell[] = [];
  const corners: [number, number][] = [
    [2, 2],
    [29, 2],
    [2, 29],
    [29, 29],
  ];
  for (const [x, y] of corners) {
    pixels.push({ x, y, color: '#F59E0B' });
  }
  for (let i = 6; i <= 25; i++) {
    pixels.push({ x: i, y: i, color: '#A50076' });
  }
  return pixels;
}

function generateDDAOracle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = '#A50076'
): PixelCell[] {
  const pixels: PixelCell[] = [];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  if (steps === 0) {
    return [{ x: Math.round(x1), y: Math.round(y1), color }];
  }
  const xInc = dx / steps;
  const yInc = dy / steps;
  let x = x1;
  let y = y1;
  for (let k = 0; k <= steps; k++) {
    pixels.push({ x: Math.round(x), y: Math.round(y), color });
    x += xInc;
    y += yInc;
  }
  return pixels;
}

function generateBresenhamOracle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = '#A50076'
): PixelCell[] {
  const pixels: PixelCell[] = [];
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1;
  const sy = y1 < y2 ? 1 : -1;

  let x = x1;
  let y = y1;

  if (dx >= dy) {
    let pk = 2 * dy - dx;
    for (let k = 0; k <= dx; k++) {
      pixels.push({ x, y, color });
      if (pk >= 0) {
        y += sy;
        pk += 2 * (dy - dx);
      } else {
        pk += 2 * dy;
      }
      x += sx;
    }
  } else {
    let pk = 2 * dx - dy;
    for (let k = 0; k <= dy; k++) {
      pixels.push({ x, y, color });
      if (pk >= 0) {
        x += sx;
        pk += 2 * (dx - dy);
      } else {
        pk += 2 * dx;
      }
      y += sy;
    }
  }
  return pixels;
}

function generateMidpointCircleOracle(
  xc: number,
  yc: number,
  r: number,
  color = '#A50076'
): PixelCell[] {
  const map = new Map<string, PixelCell>();
  const plot8 = (x: number, y: number) => {
    const pts: [number, number][] = [
      [xc + x, yc + y],
      [xc - x, yc + y],
      [xc + x, yc - y],
      [xc - x, yc - y],
      [xc + y, yc + x],
      [xc - y, yc + x],
      [xc + y, yc - x],
      [xc - y, yc - x],
    ];
    for (const [px, py] of pts) {
      map.set(`${px},${py}`, { x: px, y: py, color });
    }
  };

  let x = 0;
  let y = r;
  let p = 1 - r;
  plot8(x, y);

  while (x < y) {
    x += 1;
    if (p < 0) {
      p = p + 2 * x + 1;
    } else {
      y -= 1;
      p = p + 2 * x + 1 - 2 * y;
    }
    plot8(x, y);
  }

  return Array.from(map.values());
}

function generateChallenge5Oracle(): PixelCell[] {
  const v0: [number, number] = [14, 13];
  const v1: [number, number] = [26, 13];
  const v2: [number, number] = [20, 25];

  const map = new Map<string, PixelCell>();
  const edges: [[number, number], [number, number]][] = [
    [v0, v1],
    [v1, v2],
    [v2, v0],
  ];

  for (const [start, end] of edges) {
    const linePixels = generateBresenhamOracle(start[0], start[1], end[0], end[1], '#A50076');
    for (const px of linePixels) {
      map.set(`${px.x},${px.y}`, px);
    }
  }

  for (const [vx, vy] of [v0, v1, v2]) {
    map.set(`${vx},${vy}`, { x: vx, y: vy, color: '#F59E0B' });
  }

  return Array.from(map.values());
}

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: 1,
    unitId: 1,
    unitTitle: 'UNIDAD 1: INTRODUCCIÓN A LA GRAFICACIÓN POR COMPUTADORA',
    topicCode: '1.3',
    slug: 'discrete-grid',
    title: '1.3 La Rejilla Discreta y el Framebuffer',
    subtitle: 'Mapeo Continuo a Discreto en el Framebuffer 32×32',
    category: 'Fundamentos de Rasterización',
    difficulty: 'Básico',
    xpReward: 100,
    badgeId: 'first-pixel',
    badgeTitle: 'Primer Píxel',
    badgeDescription: 'Dominaste el direccionamiento cartesiano discreto en el Framebuffer 2D.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'paso', label: 'Iteración' },
      { key: 'x', label: 'Coord X', highlight: true },
      { key: 'y', label: 'Coord Y', highlight: true },
      { key: 'indice_rgba', label: 'Índice Lineal RGBA' },
    ],
    theoryMarkdown: [
      'Una pantalla digital no es un plano continuo sino una matriz bidimensional finita de celdas discretas llamadas píxeles. El bloque de memoria que almacena el color de cada celda se denomina Framebuffer.',
      'En GrafiLearn trabajamos con un sistema cartesiano discreto cuyo origen (0, 0) se ubica en la esquina inferior izquierda, donde X crece hacia la derecha e Y crece hacia arriba.',
      'Con la función fb.set_pixel(x, y, color) encendemos celdas discretas en el Canvas HTML5 y con fb.log_step({...}) enviamos variables al Inspector Matemático.'
    ],
    formulas: [
      {
        label: 'Direccionamiento Lineal en Memoria (Row-Major RGBA)',
        latex: '\\text{Index}(x, y) = (y \\cdot W + x) \\cdot 4',
        expression: 'Index(x, y) = (y · Width + x) · 4',
        explanation: 'Cada píxel ocupa 4 bytes consecutivos (R, G, B, A) dentro del arreglo ImageData.'
      },
      {
        label: 'Trazo Diagonal Discreto (45°)',
        latex: 'y = x \\quad \\forall x \\in [6, 25] \\subset \\mathbb{Z}',
        expression: 'y = x   ∀ x ∈ [6, 25] ⊂ ℤ',
        explanation: 'En una pendiente unitaria m = 1, ambas coordenadas enteras incrementan al unísono.'
      }
    ],
    objective:
      'Enciende los 4 píxeles de referencia en las esquinas (2,2), (29,2), (2,29) y (29,29) con color "#F59E0B", y traza la diagonal principal desde (6,6) hasta (25,25) inclusive con color "#A50076".',
    tasks: [
      'Enciende los 4 marcadores de esquina en (2,2), (29,2), (2,29) y (29,29) usando color="#F59E0B".',
      'Usa un ciclo for desde i = 6 hasta 25 (inclusive) para encender el píxel (i, i) con color="#A50076".',
      'Registra cada paso en fb.log_step({"paso": i - 5, "x": i, "y": i, "indice_rgba": (i * 32 + i) * 4}).'
    ],
    hints: [
      'En Python range(6, 26) genera todos los enteros desde 6 hasta 25 inclusive.',
      'Puedes consultar las dimensiones del lienzo activo con w, h = fb.get_size().'
    ],
    starterCode: `# Reto 1: La Rejilla Discreta (Framebuffer 32x32)
# Origen Cartesiano (0,0) en la esquina inferior izquierda.

fb.clear()
w, h = fb.get_size()

# 1. Enciende los 4 marcadores de esquina con color "#F59E0B"
esquinas = [(2, 2), (29, 2), (2, 29), (29, 29)]
for x, y in esquinas:
    fb.set_pixel(x, y, "#F59E0B")

# 2. TODO: Traza la diagonal desde (6, 6) hasta (25, 25) inclusive con color "#A50076"
for i in range(6, 18):  # <-- Ajusta el límite superior para llegar hasta 25 inclusive
    fb.set_pixel(i, i, "#A50076")
    fb.log_step({
        "paso": i - 5,
        "x": i,
        "y": i,
        "indice_rgba": (i * w + i) * 4
    })

print(f"Framebuffer {w}x{h} actualizado.")
`,
    solutionCode: `# Solución Reto 1: La Rejilla Discreta (Framebuffer 32x32)
fb.clear()
w, h = fb.get_size()

esquinas = [(2, 2), (29, 2), (2, 29), (29, 29)]
for x, y in esquinas:
    fb.set_pixel(x, y, "#F59E0B")

for i in range(6, 26):
    fb.set_pixel(i, i, "#A50076")
    fb.log_step({
        "paso": i - 5,
        "x": i,
        "y": i,
        "indice_rgba": (i * w + i) * 4
    })

print(f"¡Rejilla discreta {w}x{h} completada al 100%!")
`,
    quickExamples: [
      {
        title: 'Plantilla del Reto',
        description: 'Restaurar código inicial del Reto 1',
        code: `# Reto 1: La Rejilla Discreta (Framebuffer 32x32)
fb.clear()
w, h = fb.get_size()

esquinas = [(2, 2), (29, 2), (2, 29), (29, 29)]
for x, y in esquinas:
    fb.set_pixel(x, y, "#F59E0B")

for i in range(6, 18):  # <-- Corrige hasta 26
    fb.set_pixel(i, i, "#A50076")
    fb.log_step({"paso": i - 5, "x": i, "y": i, "indice_rgba": (i * w + i) * 4})
`,
      },
      {
        title: 'Ejemplo: Cruz Cartesiana',
        description: 'Muestra ejes horizontal y vertical en el centro del Framebuffer',
        code: `# Ejemplo de exploración: Cruz Cartesiana en el centro
fb.clear()
w, h = fb.get_size()
cx, cy = w // 2, h // 2

for i in range(4, w - 4):
    fb.set_pixel(i, cy, "#A50076")
    fb.set_pixel(cx, i, "#10B981")
fb.set_pixel(cx, cy, "#F59E0B")
print("Cruz central renderizada.")
`,
      },
    ],
    expectedPixelsGenerator: generateChallenge1Oracle,
  },
  {
    id: 2,
    unitId: 1,
    unitTitle: 'UNIDAD 1: INTRODUCCIÓN A LA GRAFICACIÓN POR COMPUTADORA',
    topicCode: '1.4',
    slug: 'dda-line',
    title: '1.4 Trazo de líneas: Algoritmo DDA',
    subtitle: 'Digital Differential Analyzer (Incrementos en Punto Flotante)',
    category: 'Rasterización de Líneas',
    difficulty: 'Básico',
    xpReward: 150,
    badgeId: 'float-precision-dda',
    badgeTitle: 'Precisión Flotante (DDA)',
    badgeDescription: 'Implementaste el Analizador Diferencial Digital con muestreo y redondeo exacto.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'k', label: 'Paso k' },
      { key: 'x_float', label: 'x (float)' },
      { key: 'y_float', label: 'y (float)' },
      { key: 'x_round', label: 'round(x)', highlight: true },
      { key: 'y_round', label: 'round(y)', highlight: true },
    ],
    theoryMarkdown: [
      'El algoritmo DDA (Digital Differential Analyzer) rasteriza un segmento de recta integrando la pendiente mediante incrementos constantes en punto flotante a lo largo del eje dominante.',
      'Dado un punto inicial (x1, y1) y un punto final (x2, y2), determinamos el número total de pasos como steps = max(|Δx|, |Δy|) para evitar huecos en la línea.',
      'En cada iteración k sumamos x_inc = Δx / steps e y_inc = Δy / steps a los acumuladores flotantes y redondeamos al entero más cercano con round(x) y round(y).'
    ],
    formulas: [
      {
        label: 'Cálculo del Eje Dominante (Pasos)',
        latex: '\\text{steps} = \\max(|x_2 - x_1|, |y_2 - y_1|)',
        expression: 'steps = max(|x₂ - x₁|, |y₂ - y₁|)',
        explanation: 'Garantiza un muestreo unitario sobre la coordenada de mayor desplazamiento.'
      },
      {
        label: 'Ecuación Recursiva Diferencial DDA',
        latex: 'x_{k+1} = x_k + \\frac{\\Delta x}{\\text{steps}}, \\quad y_{k+1} = y_k + \\frac{\\Delta y}{\\text{steps}}',
        expression: 'x_{k+1} = x_k + Δx / steps,   y_{k+1} = y_k + Δy / steps',
        explanation: 'El píxel discreto se obtiene aplicando round(x_k) y round(y_k).'
      }
    ],
    objective:
      'Implementa la función draw_line_dda(x1, y1, x2, y2) y traza el segmento desde (3, 5) hasta (28, 22) en color "#A50076".',
    tasks: [
      'Calcula dx = x2 - x1, dy = y2 - y1 y steps = max(abs(dx), abs(dy)).',
      'Calcula los incrementos diferenciales x_inc = dx / steps e y_inc = dy / steps.',
      'En un ciclo de steps + 1 iteraciones, enciende fb.set_pixel(round(x), round(y), "#A50076") y registra cada paso en fb.log_step().'
    ],
    hints: [
      'Usa round(x) y round(y) para redondear al entero más cercano antes de encender el píxel.',
      'El ciclo debe iterar for k in range(steps + 1): para incluir ambos extremos del segmento.'
    ],
    starterCode: `# Reto 2: Algoritmo DDA (Digital Differential Analyzer)
# Traza la línea desde (3, 5) hasta (28, 22) en el Framebuffer 32x32.

fb.clear()

def draw_line_dda(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    steps = max(abs(dx), abs(dy))
    
    # TODO: Calcula los incrementos flotantes x_inc e y_inc
    x_inc = dx / steps
    y_inc = 0.0  # <-- Corrige el incremento diferencial en Y: dy / steps
    
    x = float(x1)
    y = float(y1)
    
    for k in range(steps + 1):
        px = round(x)
        py = round(y)
        fb.set_pixel(px, py, color)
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
print("Ejecución DDA finalizada.")
`,
    solutionCode: `# Solución Reto 2: Algoritmo DDA (Digital Differential Analyzer)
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
        fb.set_pixel(px, py, color)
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
print("¡Línea DDA trazada con 100% de precisión!")
`,
    quickExamples: [
      {
        title: 'Plantilla del Reto DDA',
        description: 'Código base para el segmento (3,5) -> (28,22)',
        code: `# Reto 2: Algoritmo DDA
fb.clear()

def draw_line_dda(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    steps = max(abs(dx), abs(dy))
    x_inc = dx / steps
    y_inc = 0.0 # <-- Corrige a dy / steps
    x, y = float(x1), float(y1)
    for k in range(steps + 1):
        fb.set_pixel(round(x), round(y), color)
        fb.log_step({"k": k, "x_float": round(x, 3), "y_float": round(y, 3), "x_round": round(x), "y_round": round(y)})
        x += x_inc
        y += y_inc

draw_line_dda(3, 5, 28, 22)
`,
      },
    ],
    expectedPixelsGenerator: () => generateDDAOracle(3, 5, 28, 22, '#A50076'),
  },
  {
    id: 3,
    unitId: 1,
    unitTitle: 'UNIDAD 1: INTRODUCCIÓN A LA GRAFICACIÓN POR COMPUTADORA',
    topicCode: '1.5',
    slug: 'bresenham-line',
    title: '1.5 Trazo de líneas: Algoritmo de Bresenham',
    subtitle: 'Rasterización con Aritmética Entera y Parámetro de Decisión p_k',
    category: 'Rasterización de Líneas',
    difficulty: 'Intermedio',
    xpReward: 250,
    badgeId: 'integer-error-master',
    badgeTitle: 'Maestro del Error Entero (Bresenham)',
    badgeDescription: 'Trazaste líneas con aritmética 100% entera y registro iterativo del parámetro p_k.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'k', label: 'Paso k' },
      { key: 'x', label: 'x_k', highlight: true },
      { key: 'y', label: 'y_k', highlight: true },
      { key: 'pk', label: 'Parámetro p_k', highlight: true },
      { key: 'decision', label: 'Candidato Elegido' },
    ],
    theoryMarkdown: [
      'Jack Elton Bresenham (1962) desarrolló un algoritmo de rasterización que elimina por completo las divisiones y el punto flotante, empleando únicamente sumas y restas enteras.',
      'Para una recta en el primer octante (0 ≤ m ≤ 1), tras encender (x_k, y_k) evaluamos el signo del parámetro entero p_k para decidir entre el píxel Este (x_k + 1, y_k) y el píxel Noreste (x_k + 1, y_k + 1).',
      'Si p_k ≥ 0 avanzamos en diagonal (y_k + 1) y hacemos p_{k+1} = p_k + 2Δy - 2Δx. Si p_k < 0 mantenemos y_k y hacemos p_{k+1} = p_k + 2Δy.'
    ],
    formulas: [
      {
        label: 'Parámetro de Decisión Inicial (k = 0)',
        latex: 'p_0 = 2\\Delta y - \\Delta x',
        expression: 'p₀ = 2·Δy - Δx',
        explanation: 'Multiplica el error de punto medio por 2·Δx para trabajar únicamente con enteros.'
      },
      {
        label: 'Recurrencia Entera de Bresenham',
        latex: 'p_{k+1} = \\begin{cases} p_k + 2\\Delta y & \\text{si } p_k < 0 \\\\ p_k + 2\\Delta y - 2\\Delta x & \\text{si } p_k \\ge 0 \\end{cases}',
        expression: 'p_{k+1} = p_k + 2·Δy (si p_k < 0)  |  p_k + 2·Δy - 2·Δx (si p_k ≥ 0)',
        explanation: 'Cada píxel se decide consultando únicamente el signo de p_k.'
      }
    ],
    objective:
      'Implementa el Algoritmo de Línea de Bresenham con aritmética entera pura para trazar el segmento desde (2, 4) hasta (29, 21) en color "#A50076", registrando p_k en cada iteración.',
    tasks: [
      'Calcula dx = x2 - x1, dy = y2 - y1 y el parámetro inicial pk = 2 * dy - dx.',
      'En cada paso k (de 0 a dx inclusive), enciende fb.set_pixel(x, y, "#A50076") y registra {"k": k, "x": x, "y": y, "pk": pk, "decision": decision} con fb.log_step().',
      'Actualiza y y pk según el signo de pk (pk >= 0 vs pk < 0) e incrementa x += 1.'
    ],
    hints: [
      'Cuando pk >= 0, además de incrementar y += 1 debes restar 2 * dx: pk = pk + 2 * dy - 2 * dx.',
      'Cuando pk < 0, la coordenada y no cambia y pk aumenta en 2 * dy.'
    ],
    starterCode: `# Reto 3: Algoritmo de Línea de Bresenham (Aritmética 100% Entera)
# Traza la línea desde (2, 4) hasta (29, 21) con color "#A50076"

fb.clear()

def draw_line_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    
    x = x1
    y = y1
    
    # Parámetro de decisión inicial p_0
    pk = 2 * dy - dx
    
    for k in range(dx + 1):
        decision = "NE (y+1)" if pk >= 0 else "E (y)"
        fb.set_pixel(x, y, color)
        fb.log_step({
            "k": k,
            "x": x,
            "y": y,
            "pk": pk,
            "decision": decision
        })
        
        # TODO: Completa la actualización entera de p_k cuando pk >= 0
        if pk >= 0:
            y += 1
            pk = pk  # <-- Corrige a: pk + 2 * dy - 2 * dx
        else:
            pk = pk + 2 * dy
            
        x += 1

draw_line_bresenham(2, 4, 29, 21)
print("Bresenham ejecutado. Inspecciona la tabla de p_k en el Inspector Matemático.")
`,
    solutionCode: `# Solución Reto 3: Algoritmo de Línea de Bresenham
fb.clear()

def draw_line_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    
    x = x1
    y = y1
    pk = 2 * dy - dx
    
    for k in range(dx + 1):
        decision = "NE (y+1)" if pk >= 0 else "E (y)"
        fb.set_pixel(x, y, color)
        fb.log_step({
            "k": k,
            "x": x,
            "y": y,
            "pk": pk,
            "decision": decision
        })
        
        if pk >= 0:
            y += 1
            pk = pk + 2 * dy - 2 * dx
        else:
            pk = pk + 2 * dy
            
        x += 1

draw_line_bresenham(2, 4, 29, 21)
print("¡Bresenham entero completado al 100%!")
`,
    quickExamples: [
      {
        title: 'Plantilla del Reto Bresenham',
        description: 'Restaurar código inicial del Reto 3',
        code: `# Reto 3: Algoritmo de Línea de Bresenham
fb.clear()

def draw_line_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    x, y = x1, y1
    pk = 2 * dy - dx
    for k in range(dx + 1):
        decision = "NE (y+1)" if pk >= 0 else "E (y)"
        fb.set_pixel(x, y, color)
        fb.log_step({"k": k, "x": x, "y": y, "pk": pk, "decision": decision})
        if pk >= 0:
            y += 1
            pk = pk # <-- Corrige a: pk + 2 * dy - 2 * dx
        else:
            pk = pk + 2 * dy
        x += 1

draw_line_bresenham(2, 4, 29, 21)
`,
      },
      {
        title: 'Prueba Watchdog (Bucle Infinito)',
        description: 'Simula un while True para probar el aislamiento del Web Worker',
        code: `# Prueba de Seguridad del Sandbox (Watchdog 3 segundos / Kill Worker)
while True:
    pass
`,
      },
    ],
    expectedPixelsGenerator: () => generateBresenhamOracle(2, 4, 29, 21, '#A50076'),
  },
  {
    id: 4,
    unitId: 1,
    unitTitle: 'UNIDAD 1: INTRODUCCIÓN A LA GRAFICACIÓN POR COMPUTADORA',
    topicCode: '1.6',
    slug: 'midpoint-circle',
    title: '1.6 Circunferencia de Punto Medio',
    subtitle: 'Trazo de primitivas curvas con Simetría de 8 Octantes',
    category: 'Rasterización de Cónicas',
    difficulty: 'Intermedio',
    xpReward: 300,
    badgeId: 'octant-symmetry',
    badgeTitle: 'Simetría Octante (Punto Medio)',
    badgeDescription: 'Proyectaste los 8 octantes simultáneamente con el discriminante de punto medio.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'paso', label: 'Iteración' },
      { key: 'x', label: 'x (Octante)', highlight: true },
      { key: 'y', label: 'y (Octante)', highlight: true },
      { key: 'pk', label: 'Discriminante p_k', highlight: true },
    ],
    theoryMarkdown: [
      'Una circunferencia definida por f(x, y) = x² + y² - r² = 0 posee simetría de 8 octantes. Basta con rasterizar el arco de 90° a 45° en el segundo octante y reflejar cada coordenada en las 8 permutaciones de signo.',
      'El Algoritmo de Punto Medio evalúa el signo de la función implícita usando una variable entera p_k inicializada en p₀ = 1 - r en el punto (0, r).',
      'En cada paso incrementamos x += 1: si p_k < 0 hacemos p_{k+1} = p_k + 2x + 1; si p_k ≥ 0 decrementamos y -= 1 y hacemos p_{k+1} = p_k + 2x + 1 - 2y.'
    ],
    formulas: [
      {
        label: 'Proyección Simétrica de 8 Octantes',
        latex: 'P_8(x, y) = \\{(x_c \\pm x, y_c \\pm y)\\} \\cup \\{(x_c \\pm y, y_c \\pm x)\\}',
        expression: '(xc ± x, yc ± y)  ∪  (xc ± y, yc ± x)',
        explanation: 'Cada iteración del bucle principal enciende hasta 8 píxeles simétricos.'
      },
      {
        label: 'Actualización del Discriminante de Punto Medio',
        latex: 'p_0 = 1 - r, \\quad p_{k+1} = p_k + 2x_{k+1} + 1 - \\begin{cases} 0 & p_k < 0 \\\\ 2y_{k+1} & p_k \\ge 0 \\end{cases}',
        expression: 'p₀ = 1 - r   |   p_{k+1} = p_k + 2x + 1 - (2y si p_k ≥ 0)',
        explanation: 'Elimina el cálculo de raíces cuadradas y funciones trigonométricas.'
      }
    ],
    objective:
      'Traza una circunferencia centrada en (xc = 16, yc = 16) de radio r = 11 con color "#A50076" proyectando los 8 octantes en cada paso.',
    tasks: [
      'Completa la función plot_8_octants(xc, yc, x, y, color) agregando los 4 puntos simétricos donde se intercambian x e y.',
      'Inicializa x = 0, y = r, pk = 1 - r y grafica la posición inicial.',
      'Mientras x < y, incrementa x += 1, actualiza y y pk según el signo de pk, y proyecta los 8 octantes.'
    ],
    hints: [
      'Los 4 puntos que faltan en plot_8_octants son: (xc + y, yc + x), (xc - y, yc + x), (xc + y, yc - x) y (xc - y, yc - x).',
      'Recuerda incrementar x += 1 antes de evaluar pk = pk + 2 * x + 1.'
    ],
    starterCode: `# Reto 4: Circunferencia de Punto Medio (Simetría de 8 Octantes)
# Centro: (16, 16), Radio: r = 11, Color: "#A50076"

fb.clear()

def plot_8_octants(xc, yc, x, y, color="#A50076"):
    puntos = [
        (xc + x, yc + y),
        (xc - x, yc + y),
        (xc + x, yc - y),
        (xc - x, yc - y),
        # TODO: Agrega los 4 octantes simétricos intercambiando x e y: (xc ± y, yc ± x)
    ]
    for px, py in puntos:
        fb.set_pixel(px, py, color)

def draw_midpoint_circle(xc, yc, r, color="#A50076"):
    x = 0
    y = r
    pk = 1 - r
    paso = 0
    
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
print("Circunferencia renderizada.")
`,
    solutionCode: `# Solución Reto 4: Circunferencia de Punto Medio
fb.clear()

def plot_8_octants(xc, yc, x, y, color="#A50076"):
    puntos = [
        (xc + x, yc + y),
        (xc - x, yc + y),
        (xc + x, yc - y),
        (xc - x, yc - y),
        (xc + y, yc + x),
        (xc - y, yc + x),
        (xc + y, yc - x),
        (xc - y, yc - x),
    ]
    for px, py in puntos:
        fb.set_pixel(px, py, color)

def draw_midpoint_circle(xc, yc, r, color="#A50076"):
    x = 0
    y = r
    pk = 1 - r
    paso = 0
    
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
print("¡8 octantes proyectados al 100%!")
`,
    quickExamples: [
      {
        title: 'Plantilla Circunferencia',
        description: 'Restaurar código inicial del Reto 4',
        code: `# Reto 4: Circunferencia de Punto Medio
fb.clear()

def plot_8_octants(xc, yc, x, y, color="#A50076"):
    puntos = [
        (xc + x, yc + y), (xc - x, yc + y),
        (xc + x, yc - y), (xc - x, yc - y),
        # TODO: Agrega (xc ± y, yc ± x)
    ]
    for px, py in puntos:
        fb.set_pixel(px, py, color)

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
`,
      },
    ],
    expectedPixelsGenerator: () => generateMidpointCircleOracle(16, 16, 11, '#A50076'),
  },
  {
    id: 5,
    unitId: 2,
    unitTitle: 'UNIDAD 2: GRAFICACIÓN 2D',
    topicCode: '2.1 - 2.2',
    slug: 'homogeneous-transforms-2d',
    title: '2.1 y 2.2 Transformaciones 2D y Matrices',
    subtitle: 'Traslación, Escalamiento, Rotación y Representación Matricial 3×3',
    category: 'Álgebra Geométrica 2D',
    difficulty: 'Avanzado',
    xpReward: 350,
    badgeId: 'matrix-lord-2d',
    badgeTitle: 'Señor de las Matrices 2D',
    badgeDescription: 'Aplicaste transformaciones compuestas mediante matrices homogéneas 3×3.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'matrix',
    expectedMatrix: [
      [2, 0, 6],
      [0, 2, 5],
      [0, 0, 1],
    ],
    basePolygon: [
      { x: 4, y: 4 },
      { x: 10, y: 4 },
      { x: 7, y: 10 },
    ],
    theoryMarkdown: [
      'Al representar un punto 2D en coordenadas homogéneas como un vector [x, y, 1]ᵀ, la traslación, el escalamiento y la rotación se expresan de forma unificada mediante matrices 3×3.',
      'Esto nos permite concatenar múltiples transformaciones en una sola matriz compuesta M = T(tx, ty) · S(sx, sy) antes de transformar los vértices de un polígono.',
      'En este reto transformarás el triángulo base [(4, 4), (10, 4), (7, 10)] aplicando un escalamiento S(2, 2) seguido de una traslación T(6, 5), y registrarás la matriz resultante con fb.set_matrix(M).'
    ],
    formulas: [
      {
        label: 'Producto Matricial Homogéneo M = T(t_x, t_y) · S(s_x, s_y)',
        latex: 'M = \\begin{bmatrix} 1 & 0 & t_x \\\\ 0 & 1 & t_y \\\\ 0 & 0 & 1 \\end{bmatrix} \\begin{bmatrix} s_x & 0 & 0 \\\\ 0 & s_y & 0 \\\\ 0 & 0 & 1 \\end{bmatrix} = \\begin{bmatrix} s_x & 0 & t_x \\\\ 0 & s_y & t_y \\\\ 0 & 0 & 1 \\end{bmatrix}',
        expression: 'M = T(tx, ty) · S(sx, sy) = [[sx, 0, tx], [0, sy, ty], [0, 0, 1]]',
        explanation: 'Transforma cada vértice mediante [x\', y\', 1]ᵀ = M · [x, y, 1]ᵀ.'
      }
    ],
    objective:
      'Construye la matriz compuesta M = T(6, 5) · S(2, 2), regístrala con fb.set_matrix(M) y transforma el triángulo base [(4, 4), (10, 4), (7, 10)] para rasterizarlo en el Framebuffer.',
    tasks: [
      'Configura los parámetros de traslación tx = 6, ty = 5 y escalamiento sx = 2, sy = 2.',
      'Calcula la matriz compuesta M = matmul_3x3(T, S) y regístrala con fb.set_matrix(M).',
      'Aplica M a cada vértice del triángulo y rasteriza sus 3 aristas en el Framebuffer.'
    ],
    hints: [
      'Cambia tx, ty = 0, 0 por tx, ty = 6, 5 para que la matriz T traslade el polígono escalado a su posición final.',
      'Los vértices transformados esperados son (14, 13), (26, 13) y (20, 25).'
    ],
    starterCode: `# Reto 5: Transformaciones Geométricas 2D (Matrices Homogéneas 3x3)
# Triángulo base: [(4, 4), (10, 4), (7, 10)]
# Objetivo: Escalar por S(2, 2) y trasladar por T(6, 5) -> M = T * S

fb.clear()

def matmul_3x3(A, B):
    """Multiplica dos matrices homogéneas 3x3 A y B."""
    C = [[0.0, 0.0, 0.0] for _ in range(3)]
    for i in range(3):
        for j in range(3):
            C[i][j] = sum(A[i][k] * B[k][j] for k in range(3))
    return C

def apply_transform(M, vertex):
    """Multiplica la matriz 3x3 M por el vector homogéneo [x, y, 1]."""
    x, y = vertex
    xp = round(M[0][0] * x + M[0][1] * y + M[0][2] * 1)
    yp = round(M[1][0] * x + M[1][1] * y + M[1][2] * 1)
    return (xp, yp)

def draw_edge_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                y += sy
                pk += 2 * (dy - dx)
            else:
                pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                x += sx
                pk += 2 * (dx - dy)
            else:
                pk += 2 * dx
            y += sy

base_triangle = [(4, 4), (10, 4), (7, 10)]

# TODO: Configura S(sx=2, sy=2) y T(tx=6, ty=5)
sx, sy = 2, 2
tx, ty = 0, 0  # <-- Corrige tx, ty a 6, 5

S = [
    [sx, 0,  0],
    [0,  sy, 0],
    [0,  0,  1]
]

T = [
    [1, 0, tx],
    [0, 1, ty],
    [0, 0, 1]
]

# Matriz compuesta M = T * S
M = matmul_3x3(T, S)
fb.set_matrix(M)

transformed = [apply_transform(M, v) for v in base_triangle]
fb.set_transformed_polygon(transformed)

for idx, (vx, vy) in enumerate(transformed):
    fb.log_step({"vertice": f"V'{idx}", "x": vx, "y": vy, "w": 1})

n = len(transformed)
for i in range(n):
    x1, y1 = transformed[i]
    x2, y2 = transformed[(i + 1) % n]
    draw_edge_bresenham(x1, y1, x2, y2, "#A50076")

for vx, vy in transformed:
    fb.set_pixel(vx, vy, "#F59E0B")

print("Vértices transformados:", transformed)
`,
    solutionCode: `# Solución Reto 5: Transformaciones Geométricas 2D (Matrices Homogéneas 3x3)
fb.clear()

def matmul_3x3(A, B):
    C = [[0.0, 0.0, 0.0] for _ in range(3)]
    for i in range(3):
        for j in range(3):
            C[i][j] = sum(A[i][k] * B[k][j] for k in range(3))
    return C

def apply_transform(M, vertex):
    x, y = vertex
    xp = round(M[0][0] * x + M[0][1] * y + M[0][2] * 1)
    yp = round(M[1][0] * x + M[1][1] * y + M[1][2] * 1)
    return (xp, yp)

def draw_edge_bresenham(x1, y1, x2, y2, color="#A50076"):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                y += sy
                pk += 2 * (dy - dx)
            else:
                pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                x += sx
                pk += 2 * (dx - dy)
            else:
                pk += 2 * dx
            y += sy

base_triangle = [(4, 4), (10, 4), (7, 10)]

sx, sy = 2, 2
tx, ty = 6, 5

S = [
    [sx, 0,  0],
    [0,  sy, 0],
    [0,  0,  1]
]

T = [
    [1, 0, tx],
    [0, 1, ty],
    [0, 0, 1]
]

M = matmul_3x3(T, S)
fb.set_matrix(M)

transformed = [apply_transform(M, v) for v in base_triangle]
fb.set_transformed_polygon(transformed)

for idx, (vx, vy) in enumerate(transformed):
    fb.log_step({"vertice": f"V'{idx}", "x": vx, "y": vy, "w": 1})

n = len(transformed)
for i in range(n):
    x1, y1 = transformed[i]
    x2, y2 = transformed[(i + 1) % n]
    draw_edge_bresenham(x1, y1, x2, y2, "#A50076")

for vx, vy in transformed:
    fb.set_pixel(vx, vy, "#F59E0B")

print("¡Transformación homogénea 3x3 completada!", transformed)
`,
    quickExamples: [
      {
        title: 'Plantilla Transformaciones 2D',
        description: 'Restaurar código inicial del Reto 5',
        code: `# Reto 5: Transformaciones Geométricas 2D
fb.clear()
# (Pulsa "Reiniciar" abajo a la izquierda para restaurar la plantilla completa)
`,
      },
    ],
    expectedPixelsGenerator: generateChallenge5Oracle,
  },
];

export const SCC1010_SYLLABUS_UNITS = [
  {
    unitId: 1,
    unitNumberLabel: 'UNIDAD 1 · SCC-1010',
    title: 'UNIDAD 1: INTRODUCCIÓN A LA GRAFICACIÓN POR COMPUTADORA',
    description:
      'Evolución histórica, modelos de color, direccionamiento en Framebuffer y algoritmos fundamentales de rasterización de líneas y curvas.',
    nodes: [
      {
        id: 'u1-1.1',
        unitId: 1,
        topicCode: '1.1',
        title: '1.1 Historia, evolución y áreas de aplicación',
        subtitle: 'De Ivan Sutherland (Sketchpad, 1963) a los pipelines de GPU actuales',
        isPlayable: false,
        quickTheoryNote:
          'Ficha Teórica: La computación gráfica evolucionó desde pantallas vectoriales de rayos catódicos (CRT) en los años 60 hasta el estándar de barrido raster (Framebuffer) utilizado hoy en CAD, simuladores médicos, videojuegos y visualización científica.',
      },
      {
        id: 'u1-1.2',
        unitId: 1,
        topicCode: '1.2',
        title: '1.2 Modelos de color: RGB, CMY, HSV y HSL',
        subtitle: 'Espacios aditivos para pantallas y sustractivos para impresión',
        isPlayable: false,
        quickTheoryNote:
          'Ficha Teórica: El Framebuffer opera con el modelo aditivo RGB (Red, Green, Blue). Los modelos perceptuales HSV y HSL separan matiz, saturación y brillo.',
      },
      {
        id: 'u1-1.3',
        unitId: 1,
        topicCode: '1.3',
        title: '1.3 La Rejilla Discreta y el Framebuffer',
        subtitle: 'Mapeo continuo a discreto y direccionamiento de píxeles',
        isPlayable: true,
        challengeId: 1,
      },
      {
        id: 'u1-1.4',
        unitId: 1,
        topicCode: '1.4',
        title: '1.4 Trazo de líneas: Algoritmo DDA',
        subtitle: 'Analizador Diferencial Digital con incrementos flotantes',
        isPlayable: true,
        challengeId: 2,
      },
      {
        id: 'u1-1.5',
        unitId: 1,
        topicCode: '1.5',
        title: '1.5 Trazo de líneas: Algoritmo de Bresenham',
        subtitle: 'Aritmética 100% entera y parámetro de decisión p_k',
        isPlayable: true,
        challengeId: 3,
      },
      {
        id: 'u1-1.6',
        unitId: 1,
        topicCode: '1.6',
        title: '1.6 Circunferencia de Punto Medio',
        subtitle: 'Trazo de primitivas curvas con simetría de 8 octantes',
        isPlayable: true,
        challengeId: 4,
      },
    ],
  },
  {
    unitId: 2,
    unitNumberLabel: 'UNIDAD 2 · SCC-1010',
    title: 'UNIDAD 2: GRAFICACIÓN 2D',
    description:
      'Transformaciones afines bidimensionales en coordenadas homogéneas, curvas paramétricas Bézier/B-spline, fractales y tipografía digital.',
    nodes: [
      {
        id: 'u2-2.1',
        unitId: 2,
        topicCode: '2.1 - 2.2',
        title: '2.1 y 2.2 Transformaciones 2D y Representación Matricial',
        subtitle: 'Traslación, Escalamiento, Rotación y Sesgado mediante Matrices 3×3',
        isPlayable: true,
        challengeId: 5,
      },
      {
        id: 'u2-2.3',
        unitId: 2,
        topicCode: '2.3',
        title: '2.3 Trazo de curvas: Bézier y B-spline',
        subtitle: 'Polinomios de Bernstein y puntos de control paramétricos',
        isPlayable: false,
      },
      {
        id: 'u2-2.4',
        unitId: 2,
        topicCode: '2.4 - 2.5',
        title: '2.4 Fractales y 2.5 Fuentes de texto',
        subtitle: 'Autosimilitud recursiva (Koch, Mandelbrot) y glifos vectoriales',
        isPlayable: false,
      },
    ],
  },
  {
    unitId: 3,
    unitNumberLabel: 'UNIDAD 3 · SCC-1010',
    title: 'UNIDAD 3: GRAFICACIÓN 3D',
    description:
      'Representación de mallas poligonales y superficies en el espacio tridimensional, matrices homogéneas 4×4 y proyecciones.',
    nodes: [
      {
        id: 'u3-3.1',
        unitId: 3,
        topicCode: '3.1',
        title: '3.1 Representación y superficies 3D',
        subtitle: 'Mallas de polígonos, normales y superficies cuádricas',
        isPlayable: false,
      },
      {
        id: 'u3-3.2',
        unitId: 3,
        topicCode: '3.2',
        title: '3.2 Transformaciones tridimensionales y Perspectiva',
        subtitle: 'Proyección paralela, ortográfica y frustum de perspectiva',
        isPlayable: false,
      },
    ],
  },
  {
    unitId: 4,
    unitNumberLabel: 'UNIDAD 4 · SCC-1010',
    title: 'UNIDAD 4: RELLENO, ILUMINACIÓN Y SOMBREADO',
    description:
      'Algoritmos Scan-Line y Flood-Fill, modelos de reflexión ambiental/difusa/especular y técnicas de sombreado.',
    nodes: [
      {
        id: 'u4-4.1',
        unitId: 4,
        topicCode: '4.1',
        title: '4.1 Relleno de polígonos (Homogéneo, Degradado, Textura)',
        subtitle: 'Algoritmo Scan-Line, Flood-Fill y mapeo UV de texturas',
        isPlayable: false,
      },
      {
        id: 'u4-4.2',
        unitId: 4,
        topicCode: '4.2',
        title: '4.2 Modelos de iluminación y Sombreado',
        subtitle: 'Sombreado constante, interpolado de Gouraud y especular de Phong',
        isPlayable: false,
      },
    ],
  },
  {
    unitId: 5,
    unitNumberLabel: 'UNIDAD 5 · SCC-1010',
    title: 'UNIDAD 5: INTRODUCCIÓN A LA ANIMACIÓN POR COMPUTADORA',
    description:
      'Interpolación de cuadros clave, deformación progresiva de formas y control cinemático en 2D y 3D.',
    nodes: [
      {
        id: 'u5-5.1',
        unitId: 5,
        topicCode: '5.1',
        title: '5.1 Técnicas de animación 2D',
        subtitle: 'Tweening (interpolación), Morphing y Onion Skinning',
        isPlayable: false,
      },
      {
        id: 'u5-5.2',
        unitId: 5,
        topicCode: '5.2',
        title: '5.2 Animación 3D y controlada por el usuario',
        subtitle: 'Keyframing tridimensional, esqueletos y bucle de eventos en tiempo real',
        isPlayable: false,
      },
    ],
  },
];

export const DEFAULT_PLAYGROUND_CODE = `# Lienzo Libre de GrafiLearn
# Práctica abierta sin reglas para experimentar con píxeles y algoritmos.

import math

fb.clear()
w, h = fb.get_size()
cx, cy = w // 2, h // 2

def draw_line(x1, y1, x2, y2, color):
    dx, dy = abs(x2 - x1), abs(y2 - y1)
    sx = 1 if x1 < x2 else -1
    sy = 1 if y1 < y2 else -1
    x, y = x1, y1
    if dx >= dy:
        pk = 2 * dy - dx
        for _ in range(dx + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                y += sy
                pk += 2 * (dy - dx)
            else:
                pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.set_pixel(x, y, color)
            if pk >= 0:
                x += sx
                pk += 2 * (dx - dy)
            else:
                pk += 2 * dx
            y += sy

# Estrella geométrica con el color de marca #A50076
paleta = ["#A50076", "#10B981", "#F59E0B", "#8C0064", "#EC4899"]
radio = min(w, h) // 2 - 3
rayos = 12

for i in range(rayos):
    angulo = (2 * math.pi * i) / rayos
    tx = int(round(cx + radio * math.cos(angulo)))
    ty = int(round(cy + radio * math.sin(angulo)))
    color = paleta[i % len(paleta)]
    draw_line(cx, cy, tx, ty, color)
    fb.log_step({"rayo": i + 1, "x_fin": tx, "y_fin": ty, "color": color})

fb.set_pixel(cx, cy, "#333333")
print(f"Arte algorítmico renderizado sobre rejilla {w}x{h}.")
`;
