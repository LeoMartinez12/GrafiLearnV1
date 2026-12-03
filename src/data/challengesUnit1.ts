import { ChallengeDefinition } from '../types/challenge';
import { PixelCell } from '../types/framebuffer';

// Exact Oracle Generators for Unit 1 (Challenges 1 to 7)

export function generateBresenhamPixels(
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

function generateChallenge2RgbaOracle(): PixelCell[] {
  const map = new Map<string, PixelCell>();
  for (let y = 4; y <= 28; y++) {
    for (let x = 4; x <= 28; x++) {
      const chebyshev = Math.max(Math.abs(x - 16), Math.abs(y - 16));
      const manhattan = Math.abs(x - 16) + Math.abs(y - 16);
      if (chebyshev === 11) {
        map.set(`${x},${y}`, { x, y, color: 'rgba(165, 0, 118, 1.0)' });
      } else if (chebyshev === 7) {
        map.set(`${x},${y}`, { x, y, color: 'rgba(165, 0, 118, 0.55)' });
      } else if (manhattan <= 3) {
        map.set(`${x},${y}`, { x, y, color: 'rgba(16, 185, 129, 0.9)' });
      }
    }
  }
  return Array.from(map.values());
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

function generateXiaolinWuOracle(): PixelCell[] {
  const map = new Map<string, PixelCell>();
  const x1 = 3;
  const y1 = 6;
  const x2 = 28;
  const y2 = 21;
  const m = (y2 - y1) / (x2 - x1); // 0.6

  for (let x = x1; x <= x2; x++) {
    const yIdeal = y1 + m * (x - x1);
    const yFloor = Math.floor(yIdeal);
    const frac = yIdeal - yFloor;
    const alphaLow = Math.round((1 - frac) * 1000) / 1000;
    const alphaHigh = Math.round(frac * 1000) / 1000;

    if (alphaLow > 0.01) {
      map.set(`${x},${yFloor}`, {
        x,
        y: yFloor,
        color: `rgba(165, 0, 118, ${alphaLow})`,
      });
    }
    if (alphaHigh > 0.01) {
      map.set(`${x},${yFloor + 1}`, {
        x,
        y: yFloor + 1,
        color: `rgba(165, 0, 118, ${alphaHigh})`,
      });
    }
  }
  return Array.from(map.values());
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

function generateCohenSutherlandOracle(): PixelCell[] {
  const map = new Map<string, PixelCell>();
  const xmin = 7;
  const ymin = 7;
  const xmax = 24;
  const ymax = 24;

  // Viewport frame
  for (let x = xmin; x <= xmax; x++) {
    map.set(`${x},${ymin}`, { x, y: ymin, color: '#9CA3AF' });
    map.set(`${x},${ymax}`, { x, y: ymax, color: '#9CA3AF' });
  }
  for (let y = ymin; y <= ymax; y++) {
    map.set(`${xmin},${y}`, { x: xmin, y, color: '#9CA3AF' });
    map.set(`${xmax},${y}`, { x: xmax, y, color: '#9CA3AF' });
  }

  // Clipped Segment A: (2, 10) -> (29, 22) clipped to (7, 12) -> (24, 20)
  for (const px of generateBresenhamPixels(7, 12, 24, 20, '#A50076')) {
    map.set(`${px.x},${px.y}`, px);
  }
  // Clipped Segment B: (10, 2) -> (22, 29) clipped to (12, 7) -> (20, 24)
  for (const px of generateBresenhamPixels(12, 7, 20, 24, '#10B981')) {
    map.set(`${px.x},${px.y}`, px);
  }
  // Segment C: (2, 27) -> (29, 28) trivially rejected (outside viewport)

  return Array.from(map.values());
}

export const UNIT1_CHALLENGES: ChallengeDefinition[] = [
  // 1. 1.3 La Rejilla Discreta y el Framebuffer
  {
    id: 1,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: '1.3',
    track: 'official',
    slug: 'discrete-grid',
    title: '1.3 La Rejilla Discreta y el Framebuffer',
    subtitle: 'Mapeo Continuo a Discreto con fb.put_pixel(x, y)',
    category: 'Unidad 1 · Oficial SCC-1010',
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
      { key: 'indice_rgba', label: 'Índice RGBA' },
    ],
    theoryMarkdown: [
      'Una pantalla digital no es un plano continuo sino una matriz finita de celdas discretas llamadas píxeles. La región de memoria que guarda el color de cada píxel es el Framebuffer.',
      'En GrafiLearn el origen (0, 0) está en la esquina inferior izquierda: X crece a la derecha e Y crece hacia arriba.',
      'Con fb.put_pixel(x, y, color) escribes directamente sobre el arreglo Uint8ClampedArray del lienzo, y con fb.log_step({...}) registras cada paso para el reproductor MEIV-MC.'
    ],
    formulas: [
      {
        label: 'Direccionamiento Lineal en Memoria (Row-Major RGBA)',
        latex: '\\text{Index}(x, y) = (y \\cdot W + x) \\cdot 4',
        expression: 'Index(x, y) = (y · Width + x) · 4',
        explanation: 'Cada píxel ocupa 4 bytes consecutivos (R, G, B, A) en el ImageData.'
      },
      {
        label: 'Recta Identidad Discreta (45°)',
        latex: 'y = x \\quad \\forall x \\in [6, 25] \\subset \\mathbb{Z}',
        expression: 'y = x ∀ x ∈ [6, 25]',
        explanation: 'Con pendiente unitaria m = 1, X e Y avanzan en 1 unidad discreta.'
      }
    ],
    objective:
      'Enciende las 4 esquinas (2,2), (29,2), (2,29), (29,29) con "#F59E0B" y traza la diagonal desde (6,6) hasta (25,25) inclusive usando fb.put_pixel(i, i, "#A50076").',
    tasks: [
      'Dibuja los 4 vértices de referencia en (2,2), (29,2), (2,29) y (29,29) en color "#F59E0B".',
      'Recorre con un ciclo for desde i = 6 hasta 25 inclusive y llama a fb.put_pixel(i, i, "#A50076").',
      'Registra cada iteración con fb.log_step() para poder reproducirla paso a paso.'
    ],
    hints: [
      'Recuerda que range(6, 26) en Python llega hasta 25 inclusive.',
      'Usa fb.put_pixel(i, i, "#A50076") dentro del bucle.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Una diagonal a 45° tiene coordenadas idénticas (x = y). Verifica que tu rango abarque desde el píxel inicial (6,6) hasta el píxel final (25,25), incluyendo ambos extremos.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'En Python la función range(inicio, fin) excluye el límite superior. Para incluir el entero 25 debes usar fin = 26, y calcular el índice lineal como (i * w + i) * 4.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa el límite superior del bucle for:',
        codeSkeleton: `for i in range(6, 26):\n    fb.put_pixel(i, i, "#A50076")\n    fb.log_step({"paso": i - 5, "x": i, "y": i, "indice_rgba": (i * w + i) * 4})`,
      },
    ],
    starterCode: `# Reto 1 (1.3 Oficial SCC-1010): La Rejilla Discreta y el Framebuffer
fb.clear()
w, h = fb.get_size()

# 1. Marcadores de esquina
esquinas = [(2, 2), (29, 2), (2, 29), (29, 29)]
for x, y in esquinas:
    fb.put_pixel(x, y, "#F59E0B")

# 2. TODO: Traza la diagonal completa desde (6, 6) hasta (25, 25) inclusive
for i in range(6, 18):  # <-- Corrige el límite superior
    fb.put_pixel(i, i, "#A50076")
    fb.log_step({
        "paso": i - 5,
        "x": i,
        "y": i,
        "indice_rgba": (i * w + i) * 4
    })

print(f"Framebuffer {w}x{h} actualizado.")
`,
    solutionCode: `# Solución Reto 1: La Rejilla Discreta y el Framebuffer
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
`,
    quickExamples: [
      {
        title: 'Plantilla Inicial',
        description: 'Código base del Reto 1',
        code: `fb.clear()\nw, h = fb.get_size()\nfor x, y in [(2, 2), (29, 2), (2, 29), (29, 29)]:\n    fb.put_pixel(x, y, "#F59E0B")\nfor i in range(6, 18):\n    fb.put_pixel(i, i, "#A50076")\n    fb.log_step({"paso": i - 5, "x": i, "y": i, "indice_rgba": (i * w + i) * 4})\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge1Oracle,
  },

  // 2. 1.3b Mapas de Bits RGBA y Espacio de Color
  {
    id: 2,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: '1.3b',
    track: 'official',
    slug: 'rgba-bitmaps-color',
    title: '1.3b Mapas de Bits RGBA y Espacio de Color',
    subtitle: 'Composición de Canales R, G, B y Transparencia Alfa (α)',
    category: 'Unidad 1 · Oficial SCC-1010',
    difficulty: 'Básico',
    xpReward: 120,
    badgeId: 'rgba-artisan',
    badgeTitle: 'Artesano RGBA',
    badgeDescription: 'Dominaste el espacio de color RGBA y la composición con canal alfa en el Framebuffer.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'capa', label: 'Capa' },
      { key: 'x', label: 'X', highlight: true },
      { key: 'y', label: 'Y', highlight: true },
      { key: 'rgba', label: 'Color RGBA' },
    ],
    theoryMarkdown: [
      'Un mapa de bits RGBA representa cada píxel con 4 canales: Rojo (R), Verde (G), Azul (B) en [0, 255] y Alfa (α) en [0.0, 1.0], que controla la opacidad al mezclar el píxel con el fondo.',
      'La composición alfa lineal (Alpha Blending) calcula el color final como C_final = α · C_origen + (1 - α) · C_fondo.',
      'Usando distancias discretas desde el centro (16, 16) —distancia de Chebyshev max(|x-16|, |y-16|) para marcos cuadrados y distancia de Manhattan |x-16| + |y-16| para rombos— puedes generar patrones geométricos multicolores.'
    ],
    formulas: [
      {
        label: 'Composición de Color con Canal Alfa (Alpha Blending)',
        latex: 'C_{\\text{final}} = \\alpha \\cdot C_{\\text{píxel}} + (1 - \\alpha) \\cdot C_{\\text{fondo}}',
        expression: 'C_final = α·C_pixel + (1 - α)·C_fondo',
        explanation: 'Un canal α = 0.55 mezcla 55% del tono magenta con 45% del lienzo claro.'
      },
      {
        label: 'Métricas Discretas (Chebyshev y Manhattan)',
        latex: 'd_\\infty = \\max(|x - 16|, |y - 16|), \\quad d_1 = |x - 16| + |y - 16|',
        expression: 'd_∞ = max(|x-16|, |y-16|),  d_1 = |x-16| + |y-16|',
        explanation: 'd_∞ constante genera cuadrados concéntricos; d_1 ≤ 3 genera un rombo central.'
      }
    ],
    objective:
      'Construye el patrón geométrico RGBA centrado en (16, 16): marco exterior en d_∞ == 11 con "rgba(165, 0, 118, 1.0)", marco translúcido en d_∞ == 7 con "rgba(165, 0, 118, 0.55)" y rombo central en d_1 <= 3 con "rgba(16, 185, 129, 0.9)".',
    tasks: [
      'Itera sobre x e y en el rango [4, 28] inclusive.',
      'Calcula chebyshev = max(abs(x - 16), abs(y - 16)) y manhattan = abs(x - 16) + abs(y - 16).',
      'Enciende las 3 capas RGBA correspondientes usando fb.put_pixel(x, y, "rgba(...)").'
    ],
    hints: [
      'Agrega la condición elif chebyshev == 7 para el marco semitransparente.',
      'Agrega la condición elif manhattan <= 3 para el rombo verde central.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'El patrón consta de 3 regiones concéntricas alrededor de (16, 16): un cuadrado exterior a distancia 11, un cuadrado interior translúcido a distancia 7 y un rombo central con distancia Manhattan menor o igual a 3.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Para cada (x, y) en range(4, 29): calcula d_inf = max(abs(x - 16), abs(y - 16)) y d_1 = abs(x - 16) + abs(y - 16). Evalúa if d_inf == 11, elif d_inf == 7 y elif d_1 <= 3.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa las ramas elif del patrón RGBA:',
        codeSkeleton: `elif chebyshev == 7:\n    fb.put_pixel(x, y, "rgba(165, 0, 118, 0.55)")\nelif manhattan <= 3:\n    fb.put_pixel(x, y, "rgba(16, 185, 129, 0.9)")`,
      },
    ],
    starterCode: `# Reto 2 (1.3b Oficial SCC-1010): Mapas de Bits RGBA y Espacio de Color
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
        # TODO: Agrega la capa intermedia (chebyshev == 7) con "rgba(165, 0, 118, 0.55)"
        # TODO: Agrega el rombo central (manhattan <= 3) con "rgba(16, 185, 129, 0.9)"

print("Mapa de bits RGBA renderizado.")
`,
    solutionCode: `# Solución Reto 2: Mapas de Bits RGBA y Espacio de Color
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
`,
    quickExamples: [
      {
        title: 'Plantilla RGBA',
        description: 'Código inicial del Reto 2',
        code: `fb.clear()\ncx, cy = 16, 16\nfor y in range(4, 29):\n    for x in range(4, 29):\n        chebyshev = max(abs(x - cx), abs(y - cy))\n        manhattan = abs(x - cx) + abs(y - cy)\n        if chebyshev == 11:\n            fb.put_pixel(x, y, "rgba(165, 0, 118, 1.0)")\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge2RgbaOracle,
  },

  // 3. 1.4 Trazo de Líneas: Algoritmo DDA
  {
    id: 3,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: '1.4',
    track: 'official',
    slug: 'dda-line',
    title: '1.4 Trazo de Líneas: Algoritmo DDA',
    subtitle: 'Digital Differential Analyzer (Incrementos Fraccionarios)',
    category: 'Unidad 1 · Oficial SCC-1010',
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
      'El algoritmo DDA (Digital Differential Analyzer) rasteriza un segmento muestreando a razón unitaria sobre el eje dominante: steps = max(|Δx|, |Δy|).',
      'En cada iteración k sumamos los incrementos fraccionarios x_inc = Δx / steps e y_inc = Δy / steps, y redondeamos al entero más próximo con round(x) y round(y).',
      'Usa el Reproductor Paso a Paso en el Framebuffer para observar cómo crece el error acumulado en punto flotante.'
    ],
    formulas: [
      {
        label: 'Número de Pasos sobre el Eje Dominante',
        latex: '\\text{steps} = \\max(|x_2 - x_1|, |y_2 - y_1|)',
        expression: 'steps = max(|x₂ - x₁|, |y₂ - y₁|)',
        explanation: 'Evita discontinuidades garantizando al menos un píxel por columna o fila.'
      },
      {
        label: 'Recurrencia Diferencial DDA',
        latex: 'x_{k+1} = x_k + \\frac{\\Delta x}{\\text{steps}}, \\quad y_{k+1} = y_k + \\frac{\\Delta y}{\\text{steps}}',
        expression: 'x_{k+1} = x_k + Δx / steps,  y_{k+1} = y_k + Δy / steps',
        explanation: 'Requiere redondeo explícito round(x_k), round(y_k) en cada paso.'
      }
    ],
    objective:
      'Implementa draw_line_dda(x1, y1, x2, y2) y traza el segmento desde (3, 5) hasta (28, 22) en color "#A50076".',
    tasks: [
      'Calcula dx = x2 - x1, dy = y2 - y1 y steps = max(abs(dx), abs(dy)).',
      'Calcula x_inc = dx / steps e y_inc = dy / steps.',
      'En el bucle de steps + 1 pasos, llama a fb.put_pixel(round(x), round(y), "#A50076") y fb.log_step().'
    ],
    hints: [
      'Corrige y_inc = dy / steps en lugar de 0.0.',
      'El bucle range(steps + 1) asegura pintar ambos extremos.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Si el incremento vertical y_inc vale 0, la línea queda completamente horizontal. Cada paso debe avanzar una fracción constante del desplazamiento vertical total dy.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Divide el cambio vertical entre la cantidad de pasos: y_inc = dy / steps. Luego, tras redondear y pintar el píxel, suma x += x_inc y y += y_inc.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Reemplaza la línea de y_inc por:',
        codeSkeleton: `x_inc = dx / steps\ny_inc = dy / steps`,
      },
    ],
    starterCode: `# Reto 3 (1.4 Oficial SCC-1010): Algoritmo DDA
fb.clear()

def draw_line_dda(x1, y1, x2, y2, color="#A50076"):
    dx = x2 - x1
    dy = y2 - y1
    steps = max(abs(dx), abs(dy))

    # TODO: Calcula los incrementos diferenciales
    x_inc = dx / steps
    y_inc = 0.0  # <-- Corrige a: dy / steps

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
print("Ejecución DDA finalizada.")
`,
    solutionCode: `# Solución Reto 3: Algoritmo DDA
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
`,
    quickExamples: [
      {
        title: 'Plantilla DDA',
        description: 'Código base del Reto 3',
        code: `fb.clear()\ndef draw_line_dda(x1, y1, x2, y2, color="#A50076"):\n    dx, dy = x2 - x1, y2 - y1\n    steps = max(abs(dx), abs(dy))\n    x_inc, y_inc = dx / steps, 0.0\n    x, y = float(x1), float(y1)\n    for k in range(steps + 1):\n        fb.put_pixel(round(x), round(y), color)\n        fb.log_step({"k": k, "x_float": round(x, 3), "y_float": round(y, 3), "x_round": round(x), "y_round": round(y)})\n        x += x_inc; y += y_inc\ndraw_line_dda(3, 5, 28, 22)\n`,
      },
    ],
    expectedPixelsGenerator: () => generateDDAOracle(3, 5, 28, 22, '#A50076'),
  },

  // 4. 1.5 Trazo de Líneas: Algoritmo de Bresenham
  {
    id: 4,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: '1.5',
    track: 'official',
    slug: 'bresenham-line',
    title: '1.5 Trazo de Líneas: Algoritmo de Bresenham',
    subtitle: 'Aritmética 100% Entera y Parámetro de Decisión p_k',
    category: 'Unidad 1 · Oficial SCC-1010',
    difficulty: 'Intermedio',
    xpReward: 250,
    badgeId: 'integer-error-master',
    badgeTitle: 'Maestro del Error Entero',
    badgeDescription: 'Trazaste líneas con aritmética entera pura y parámetro de decisión p_k.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'k', label: 'Paso k' },
      { key: 'x', label: 'x_k', highlight: true },
      { key: 'y', label: 'y_k', highlight: true },
      { key: 'pk', label: 'Parámetro p_k', highlight: true },
      { key: 'decision', label: 'Decisión' },
    ],
    theoryMarkdown: [
      'El algoritmo de Bresenham elimina las divisiones y el punto flotante mediante un parámetro de decisión entero p_k que mide qué candidato —Este (x+1, y) o Noreste (x+1, y+1)— está más cerca de la recta ideal.',
      'Con p_0 = 2·Δy - Δx, si p_k ≥ 0 avanzamos en diagonal (y += 1) y actualizamos p_{k+1} = p_k + 2·Δy - 2·Δx; si p_k < 0 mantenemos y y sumamos 2·Δy.',
      'Usa el Reproductor Paso a Paso para recorrer cada valor de p_k sincronizado con el píxel encendido.'
    ],
    formulas: [
      {
        label: 'Parámetro Inicial (k = 0)',
        latex: 'p_0 = 2\\Delta y - \\Delta x',
        expression: 'p₀ = 2·Δy - Δx',
        explanation: 'Escala el error por 2·Δx para operar exclusivamente en ℤ.'
      },
      {
        label: 'Recurrencia Entera de Bresenham',
        latex: 'p_{k+1} = \\begin{cases} p_k + 2\\Delta y & \\text{si } p_k < 0 \\\\ p_k + 2\\Delta y - 2\\Delta x & \\text{si } p_k \\ge 0 \\end{cases}',
        expression: 'p_{k+1} = p_k + 2Δy (p_k < 0) | p_k + 2Δy - 2Δx (p_k ≥ 0)',
        explanation: 'Solo usa sumas, restas y comparación de signo.'
      }
    ],
    objective:
      'Implementa Bresenham entero para trazar el segmento de (2, 4) a (29, 21) en "#A50076", registrando cada p_k con fb.log_step().',
    tasks: [
      'Calcula dx = x2 - x1, dy = y2 - y1 y pk = 2 * dy - dx.',
      'En cada paso k de 0 a dx, enciende fb.put_pixel(x, y, "#A50076") y registra {"k": k, "x": x, "y": y, "pk": pk, "decision": decision}.',
      'Si pk >= 0, incrementa y += 1 y actualiza pk = pk + 2 * dy - 2 * dx; de lo contrario, pk = pk + 2 * dy.'
    ],
    hints: [
      'Cuando pk >= 0 debes restar 2 * dx para compensar el salto vertical de y += 1.',
      'Verifica que x += 1 se ejecute en todas las iteraciones.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Cada vez que el error acumulado p_k cruza cero y subimos una fila (y + 1), debemos descontar 2·Δx del error acumulado para reflejar que ya compensamos el desplazamiento vertical.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Dentro de la rama if pk >= 0: incrementa y += 1 y asigna pk = pk + 2 * dy - 2 * dx.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa el bloque condicional de Bresenham:',
        codeSkeleton: `if pk >= 0:\n    y += 1\n    pk = pk + 2 * dy - 2 * dx\nelse:\n    pk = pk + 2 * dy`,
      },
    ],
    starterCode: `# Reto 4 (1.5 Oficial SCC-1010): Algoritmo de Línea de Bresenham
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
            pk = pk  # <-- TODO: Corrige a pk + 2 * dy - 2 * dx
        else:
            pk = pk + 2 * dy
        x += 1

draw_line_bresenham(2, 4, 29, 21)
print("Bresenham ejecutado. Usa el reproductor paso a paso para revisar p_k.")
`,
    solutionCode: `# Solución Reto 4: Algoritmo de Línea de Bresenham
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
`,
    quickExamples: [
      {
        title: 'Plantilla Bresenham',
        description: 'Código base del Reto 4',
        code: `fb.clear()\ndef draw_line_bresenham(x1, y1, x2, y2, color="#A50076"):\n    dx, dy = x2 - x1, y2 - y1\n    x, y, pk = x1, y1, 2 * dy - dx\n    for k in range(dx + 1):\n        fb.put_pixel(x, y, color)\n        fb.log_step({"k": k, "x": x, "y": y, "pk": pk, "decision": "NE" if pk >= 0 else "E"})\n        if pk >= 0:\n            y += 1\n            pk = pk\n        else:\n            pk = pk + 2 * dy\n        x += 1\ndraw_line_bresenham(2, 4, 29, 21)\n`,
      },
      {
        title: 'Prueba Watchdog (Bucle Infinito)',
        description: 'Demuestra el aislamiento del Web Worker ante while True',
        code: `# Prueba de seguridad Watchdog (3s) / Detener Worker\nwhile True:\n    pass\n`,
      },
    ],
    expectedPixelsGenerator: () => generateBresenhamPixels(2, 4, 29, 21, '#A50076'),
  },

  // 5. Bonus U1-A: Antialiasing de Líneas (Algoritmo de Xiaolin Wu) - Profundización
  {
    id: 5,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: 'Bonus U1-A',
    track: 'deepening',
    slug: 'xiaolin-wu-antialiasing',
    title: 'Bonus U1-A: Antialiasing de Líneas (Xiaolin Wu)',
    subtitle: 'Suavizado de Escalonamiento con Pares de Píxeles RGBA',
    category: 'Unidad 1 · Profundización',
    difficulty: 'Avanzado',
    xpReward: 280,
    badgeId: 'antialiasing-specialist',
    badgeTitle: 'Especialista en Antialiasing',
    badgeDescription: 'Eliminaste el efecto escalera (jaggies) aplicando el algoritmo de Xiaolin Wu.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'x', label: 'Columna X', highlight: true },
      { key: 'y_ideal', label: 'y ideal' },
      { key: 'y_inf', label: '⌊y⌋' },
      { key: 'alpha_inf', label: 'α(⌊y⌋)', highlight: true },
      { key: 'alpha_sup', label: 'α(⌊y⌋+1)', highlight: true },
    ],
    theoryMarkdown: [
      'Tanto DDA como Bresenham encienden un solo píxel sólido por columna, produciendo el artefacto visual conocido como aliasing (efecto sierra o jaggies).',
      'El algoritmo de Xiaolin Wu (1991) suaviza el borde pintando dos píxeles verticales adyacentes —en ⌊y⌋ y ⌊y⌋ + 1— con opacidades complementarias proporcionales a la cercanía de la recta ideal.',
      'Si la parte fraccionaria es f = y - ⌊y⌋, el píxel inferior recibe opacidad (1 - f) y el superior recibe opacidad f, manteniendo brillo constante a lo largo del trazo.'
    ],
    formulas: [
      {
        label: 'Distribución de Intensidad Alfa de Xiaolin Wu',
        latex: 'f = y - \\lfloor y \\rfloor, \\quad \\alpha_{\\text{inf}} = 1 - f, \\quad \\alpha_{\\text{sup}} = f',
        expression: 'f = y - floor(y),  α_inf = 1 - f,  α_sup = f',
        explanation: 'La suma de intensidades α_inf + α_sup = 1 conserva el peso visual del trazo.'
      }
    ],
    objective:
      'Traza el segmento suavizado de (3, 6) a (28, 21) usando Xiaolin Wu: para cada x calcula y_ideal, pinta (x, floor(y)) con opacidad 1 - f y (x, floor(y) + 1) con opacidad f cuando sean mayores a 0.01.',
    tasks: [
      'Calcula la pendiente m = (y2 - y1) / (x2 - x1) y recorre x desde 3 hasta 28 inclusive.',
      'Obtén y_floor = math.floor(y_ideal), frac = y_ideal - y_floor, alpha_inf = round(1 - frac, 3) y alpha_sup = round(frac, 3).',
      'Si alpha_inf > 0.01 enciende (x, y_floor) con rgba(165, 0, 118, alpha_inf); si alpha_sup > 0.01 enciende (x, y_floor + 1) con rgba(165, 0, 118, alpha_sup).'
    ],
    hints: [
      'Agrega la segunda llamada fb.put_pixel(x, y_floor + 1, f"rgba(165, 0, 118, {alpha_sup})") cuando alpha_sup > 0.01.',
      'Cuando frac == 0.0 (en múltiplos de 5 en x), alpha_sup es 0 y solo se pinta el píxel inferior.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'El suavizado necesita encender el píxel superior (y_floor + 1) siempre que la línea no pase exactamente por el centro entero (es decir, cuando la fracción f > 0.01).',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Calcula alpha_sup = round(frac, 3). Si alpha_sup > 0.01, llama a fb.put_pixel(x, y_floor + 1, f"rgba(165, 0, 118, {alpha_sup})").',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa el trazado del segundo píxel suavizado:',
        codeSkeleton: `if alpha_sup > 0.01:\n    fb.put_pixel(x, y_floor + 1, f"rgba(165, 0, 118, {alpha_sup})")`,
      },
    ],
    starterCode: `# Reto 5 (Bonus U1-A Profundización): Antialiasing de Xiaolin Wu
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

        # TODO: Enciende el píxel superior (x, y_floor + 1) con opacidad alpha_sup si alpha_sup > 0.01

        fb.log_step({
            "x": x,
            "y_ideal": round(y_ideal, 2),
            "y_inf": y_floor,
            "alpha_inf": alpha_inf,
            "alpha_sup": alpha_sup
        })

draw_line_wu(3, 6, 28, 21)
print("Trazo Xiaolin Wu finalizado.")
`,
    solutionCode: `# Solución Reto 5: Antialiasing de Xiaolin Wu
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
`,
    quickExamples: [
      {
        title: 'Plantilla Xiaolin Wu',
        description: 'Código base del Reto 5',
        code: `import math\nfb.clear()\nm = (21 - 6) / (28 - 3)\nfor x in range(3, 29):\n    y_ideal = 6 + m * (x - 3)\n    y_floor = math.floor(y_ideal)\n    frac = y_ideal - y_floor\n    fb.put_pixel(x, y_floor, f"rgba(165, 0, 118, {round(1-frac,3)})")\n`,
      },
    ],
    expectedPixelsGenerator: generateXiaolinWuOracle,
  },

  // 6. 1.6 Primitivas Curvas: Circunferencia de Punto Medio
  {
    id: 6,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: '1.6',
    track: 'official',
    slug: 'midpoint-circle',
    title: '1.6 Circunferencia de Punto Medio',
    subtitle: 'Discriminante Entero y Simetría de 8 Octantes',
    category: 'Unidad 1 · Oficial SCC-1010',
    difficulty: 'Intermedio',
    xpReward: 300,
    badgeId: 'octant-symmetry',
    badgeTitle: 'Simetría Octante',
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
      'La circunferencia f(x, y) = x² + y² - r² = 0 posee simetría de 8 octantes: basta rasterizar el arco donde 0 ≤ x ≤ y y reflejar cada punto en sus 8 permutaciones de signo.',
      'El algoritmo de Punto Medio inicia en (0, r) con p_0 = 1 - r y actualiza p_k usando solo enteros, evitando raíces cuadradas y trigonometría.'
    ],
    formulas: [
      {
        label: 'Simetría de 8 Octantes',
        latex: 'P_8(x, y) = \\{(x_c \\pm x, y_c \\pm y)\\} \\cup \\{(x_c \\pm y, y_c \\pm x)\\}',
        expression: '(xc ± x, yc ± y) ∪ (xc ± y, yc ± x)',
        explanation: 'Cada paso enciende 8 píxeles simétricos a la vez.'
      },
      {
        label: 'Discriminante Entero de Punto Medio',
        latex: 'p_0 = 1 - r, \\quad p_{k+1} = p_k + 2x_{k+1} + 1 - \\begin{cases} 0 & p_k < 0 \\\\ 2y_{k+1} & p_k \\ge 0 \\end{cases}',
        expression: 'p₀ = 1 - r | p_{k+1} = p_k + 2x + 1 - (2y si p_k ≥ 0)',
        explanation: 'Determina si el punto medio queda dentro o fuera del radio ideal.'
      }
    ],
    objective:
      'Traza una circunferencia centrada en (16, 16) de radio r = 11 en "#A50076" proyectando los 8 octantes simétricos.',
    tasks: [
      'Completa plot_8_octants(xc, yc, x, y, color) añadiendo los 4 puntos donde se intercambian x e y.',
      'Inicializa x = 0, y = r, pk = 1 - r y ejecuta mientras x < y.',
      'Registra cada paso en fb.log_step() para explorar la simetría en el Reproductor Paso a Paso.'
    ],
    hints: [
      'Faltan (xc + y, yc + x), (xc - y, yc + x), (xc + y, yc - x) y (xc - y, yc - x).',
      'Incrementa x += 1 antes de actualizar pk.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Los primeros 4 puntos cubren los octantes verticales superior e inferior; para cerrar los arcos laterales debes reflejar respecto a la diagonal y = x intercambiando x por y.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Agrega a la lista puntos las 4 combinaciones (xc ± y, yc ± x): (+y,+x), (-y,+x), (+y,-x) y (-y,-x).',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa la lista de 8 puntos simétricos:',
        codeSkeleton: `puntos = [\n    (xc + x, yc + y), (xc - x, yc + y),\n    (xc + x, yc - y), (xc - x, yc - y),\n    (xc + y, yc + x), (xc - y, yc + x),\n    (xc + y, yc - x), (xc - y, yc - x),\n]`,
      },
    ],
    starterCode: `# Reto 6 (1.6 Oficial SCC-1010): Circunferencia de Punto Medio
fb.clear()

def plot_8_octants(xc, yc, x, y, color="#A50076"):
    puntos = [
        (xc + x, yc + y),
        (xc - x, yc + y),
        (xc + x, yc - y),
        (xc - x, yc - y),
        # TODO: Agrega los 4 octantes simétricos (xc ± y, yc ± x)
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
print("Circunferencia trazada.")
`,
    solutionCode: `# Solución Reto 6: Circunferencia de Punto Medio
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
`,
    quickExamples: [
      {
        title: 'Plantilla Punto Medio',
        description: 'Código base del Reto 6',
        code: `fb.clear()\ndef plot_8_octants(xc, yc, x, y, color="#A50076"):\n    for px, py in [(xc+x,yc+y),(xc-x,yc+y),(xc+x,yc-y),(xc-x,yc-y)]:\n        fb.put_pixel(px, py, color)\nx, y, pk = 0, 11, -10\nplot_8_octants(16, 16, x, y)\n`,
      },
    ],
    expectedPixelsGenerator: () => generateMidpointCircleOracle(16, 16, 11, '#A50076'),
  },

  // 7. Bonus U1-B: Recorte de Líneas (Cohen-Sutherland) - Profundización
  {
    id: 7,
    unitId: 1,
    unitTitle: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    topicCode: 'Bonus U1-B',
    track: 'deepening',
    slug: 'cohen-sutherland-clipping',
    title: 'Bonus U1-B: Recorte de Líneas (Cohen-Sutherland)',
    subtitle: 'Códigos de Región de 4 Bits (Outcodes) y Recorte contra Viewport',
    category: 'Unidad 1 · Profundización',
    difficulty: 'Avanzado',
    xpReward: 320,
    badgeId: 'viewport-clipper',
    badgeTitle: 'Guardián del Viewport',
    badgeDescription: 'Implementaste el recorte analítico de segmentos con outcodes de Cohen-Sutherland.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'seg', label: 'Segmento' },
      { key: 'out1', label: 'Outcode 1', highlight: true },
      { key: 'out2', label: 'Outcode 2', highlight: true },
      { key: 'accion', label: 'Resultado' },
    ],
    theoryMarkdown: [
      'Antes de rasterizar una escena, el pipeline gráfico recorta cualquier segmento que sobresalga de la ventana visible (viewport) para ahorrar cómputo y evitar escrituras fuera de memoria.',
      'Cohen-Sutherland divide el plano en 9 regiones y asigna a cada extremo un código binario de 4 bits (TBRL: Arriba=8, Abajo=4, Derecha=2, Izquierda=1).',
      'Si (out1 | out2) == 0 el segmento se acepta por completo; si (out1 & out2) != 0 se rechaza trivialmente; en otro caso se calcula la intersección con el borde violado y se repite.'
    ],
    formulas: [
      {
        label: 'Pruebas Rápidas Bit a Bit (Outcodes TBRL)',
        latex: '(c_1 \\lor c_2) = 0 \\Rightarrow \\text{Aceptar}, \\quad (c_1 \\land c_2) \\neq 0 \\Rightarrow \\text{Rechazar}',
        expression: '(out1 | out2) == 0 -> Aceptar | (out1 & out2) != 0 -> Rechazar',
        explanation: 'Descarta instantáneamente líneas completamente fuera del viewport.'
      }
    ],
    objective:
      'Completa compute_outcode(x, y) y cohen_sutherland_clip(...) para recortar 3 segmentos contra el viewport [7, 24]×[7, 24]: aceptar y recortar A y B, y rechazar trivialmente C.',
    tasks: [
      'Completa los 4 bits de outcode en compute_outcode(x, y) (LEFT=1, RIGHT=2, BOTTOM=4, TOP=8).',
      'Implementa la aceptación trivial (out1 | out2) == 0 y el rechazo trivial (out1 & out2) != 0.',
      'Calcula la intersección en cada borde violado y rasteriza solo los segmentos aceptados dentro de la ventana.'
    ],
    hints: [
      'Si y < ymin activa BOTTOM (4); si y > ymax activa TOP (8).',
      'Cuando (out1 & out2) != 0 debes retornar None para no dibujar el segmento C.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'El código de región tiene 4 bits independientes: Izquierda (x < xmin), Derecha (x > xmax), Abajo (y < ymin) y Arriba (y > ymax). Si ambos extremos comparten un bit (AND != 0), toda la línea está fuera del mismo lado.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'En compute_outcode agrega: if y < YMIN: code |= BOTTOM y if y > YMAX: code |= TOP. En el bucle while: if (out1 & out2) != 0: return None.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa los bits verticales y la prueba de rechazo trivial:',
        codeSkeleton: `if y < YMIN: code |= BOTTOM\nelif y > YMAX: code |= TOP\n...\nelif (out1 & out2) != 0:\n    return None`,
      },
    ],
    starterCode: `# Reto 7 (Bonus U1-B Profundización): Recorte de Líneas Cohen-Sutherland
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

# Dibuja el marco del viewport [7, 24] x [7, 24]
for i in range(XMIN, XMAX + 1):
    fb.put_pixel(i, YMIN, "#9CA3AF"); fb.put_pixel(i, YMAX, "#9CA3AF")
    fb.put_pixel(XMIN, i, "#9CA3AF"); fb.put_pixel(XMAX, i, "#9CA3AF")

def compute_outcode(x, y):
    code = INSIDE
    if x < XMIN: code |= LEFT
    elif x > XMAX: code |= RIGHT
    # TODO: Agrega las pruebas verticales para BOTTOM (y < YMIN) y TOP (y > YMAX)
    return code

def cohen_sutherland_clip(x1, y1, x2, y2, seg_name):
    out1 = compute_outcode(x1, y1)
    out2 = compute_outcode(x2, y2)
    fb.log_step({"seg": seg_name, "out1": f"{out1:04b}", "out2": f"{out2:04b}", "accion": "Inicio"})

    while True:
        if (out1 | out2) == 0:
            fb.log_step({"seg": seg_name, "out1": "0000", "out2": "0000", "accion": "Aceptado"})
            return (round(x1), round(y1), round(x2), round(y2))
        elif False:  # <-- TODO: Reemplaza False por (out1 & out2) != 0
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

print("Recorte Cohen-Sutherland ejecutado.")
`,
    solutionCode: `# Solución Reto 7: Recorte de Líneas Cohen-Sutherland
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
`,
    quickExamples: [
      {
        title: 'Plantilla Cohen-Sutherland',
        description: 'Código base del Reto 7',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar la plantilla completa.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateCohenSutherlandOracle,
  },
];
