import { ChallengeDefinition } from '../types/challenge';
import { PixelCell } from '../types/framebuffer';
import { generateBresenhamPixels } from './challengesUnit1';

// Exact Oracle Generators for Unit 2 (Challenges 8 to 12)

function rasterizePolygon(
  vertices: [number, number][],
  edgeColor = '#A50076',
  vertexColor = '#F59E0B',
  targetMap?: Map<string, PixelCell>
): PixelCell[] {
  const map = targetMap || new Map<string, PixelCell>();
  for (let i = 0; i < vertices.length; i++) {
    const start = vertices[i];
    const end = vertices[(i + 1) % vertices.length];
    for (const px of generateBresenhamPixels(start[0], start[1], end[0], end[1], edgeColor)) {
      map.set(`${px.x},${px.y}`, px);
    }
  }
  for (const [vx, vy] of vertices) {
    map.set(`${vx},${vy}`, { x: vx, y: vy, color: vertexColor });
  }
  return Array.from(map.values());
}

// Reto 8: 2.1 Traslación y Escalamiento 2D
function generateChallenge8Oracle(): PixelCell[] {
  // Base [(4,4), (10,4), (7,10)] -> Scale(2,2) + Translate(6,5) -> [(14,13), (26,13), (20,25)]
  return rasterizePolygon(
    [
      [14, 13],
      [26, 13],
      [20, 25],
    ],
    '#A50076',
    '#F59E0B'
  );
}

// Reto 9: 2.1b Rotación, Sesgado (Shear) y Reflexión 2D
function generateChallenge9Oracle(): PixelCell[] {
  // Base local: [(2, 2), (10, 2), (2, 8)]
  // 1) Rotación 90°: (-y, x) -> [(-2, 2), (-2, 10), (-8, 2)]
  // 2) Sesgado horizontal shx=0.5: (x + 0.5*y, y) -> [(-1, 2), (3, 10), (-7, 2)]
  // 3) Centrado en (16, 14): [(15, 16), (19, 24), (9, 16)]
  // 4) Reflexión respecto a y = 14: [(15, 12), (19, 4), (9, 12)]
  const map = new Map<string, PixelCell>();
  // Eje de reflexión y = 14
  for (let x = 4; x <= 27; x++) {
    map.set(`${x},14`, { x, y: 14, color: '#CBD5E1' });
  }
  rasterizePolygon(
    [
      [15, 16],
      [19, 24],
      [9, 16],
    ],
    '#A50076',
    '#F59E0B',
    map
  );
  rasterizePolygon(
    [
      [15, 12],
      [19, 4],
      [9, 12],
    ],
    '#10B981',
    '#F59E0B',
    map
  );
  return Array.from(map.values());
}

// Reto 10: 2.2 Composición de Matrices Homogéneas 3x3
function generateChallenge10Oracle(): PixelCell[] {
  // Base rect: [(2,2), (8,2), (8,5), (2,5)]
  // M = T(24, 8) * R(90°) * S(2, 2) = [[0, -2, 24], [2, 0, 8], [0, 0, 1]]
  // Transformed: [(20, 12), (20, 24), (14, 24), (14, 12)]
  return rasterizePolygon(
    [
      [20, 12],
      [20, 24],
      [14, 24],
      [14, 12],
    ],
    '#A50076',
    '#F59E0B'
  );
}

// Reto 11: 2.3 Curvas Paramétricas: Curvas de Bézier Cúbicas
function generateChallenge11BezierOracle(): PixelCell[] {
  const map = new Map<string, PixelCell>();
  const p0 = { x: 3, y: 5 };
  const p1 = { x: 8, y: 27 };
  const p2 = { x: 24, y: 27 };
  const p3 = { x: 28, y: 6 };

  const samples = 40;
  for (let k = 0; k <= samples; k++) {
    const t = k / samples;
    const u = 1 - t;
    const bx =
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x;
    const by =
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y;
    const ix = Math.floor(bx + 0.5);
    const iy = Math.floor(by + 0.5);
    map.set(`${ix},${iy}`, { x: ix, y: iy, color: '#A50076' });
  }

  // Control points
  for (const pt of [p0, p1, p2, p3]) {
    map.set(`${pt.x},${pt.y}`, { x: pt.x, y: pt.y, color: '#F59E0B' });
  }
  return Array.from(map.values());
}

// Reto 12: Bonus U2: Geometría Procedural y Fractales (Triángulo de Sierpinski)
function generateChallenge12SierpinskiOracle(): PixelCell[] {
  const map = new Map<string, PixelCell>();
  const subdivide = (x: number, y: number, size: number) => {
    if (size === 1) {
      map.set(`${x},${y}`, { x, y, color: '#A50076' });
      return;
    }
    const half = Math.floor(size / 2);
    subdivide(x, y, half);
    subdivide(x + half, y, half);
    subdivide(x + Math.floor(half / 2), y + half, half);
  };
  subdivide(8, 6, 16);
  return Array.from(map.values());
}

export const UNIT2_CHALLENGES: ChallengeDefinition[] = [
  // 8. 2.1 Traslación y Escalamiento 2D
  {
    id: 8,
    unitId: 2,
    unitTitle: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    topicCode: '2.1',
    track: 'official',
    slug: 'translation-scaling-2d',
    title: '2.1 Traslación y Escalamiento 2D',
    subtitle: 'Vectores de Desplazamiento (tx, ty) y Factores de Escala (sx, sy)',
    category: 'Unidad 2 · Oficial SCC-1010',
    difficulty: 'Básico',
    xpReward: 220,
    badgeId: 'affine-mover',
    badgeTitle: 'Geómetra Afín 2D',
    badgeDescription: 'Aplicaste traslación y escalamiento exactos a los vértices de polígonos 2D.',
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
    stepColumns: [
      { key: 'vertice', label: 'Vértice' },
      { key: 'x_orig', label: 'x' },
      { key: 'y_orig', label: 'y' },
      { key: 'x_new', label: "x'", highlight: true },
      { key: 'y_new', label: "y'", highlight: true },
    ],
    theoryMarkdown: [
      'Una transformación geométrica altera la posición o el tamaño de un polígono actuando directamente sobre sus vértices antes de rasterizar las aristas.',
      'El escalamiento multiplica cada coordenada por factores (s_x, s_y): x_s = s_x · x, y_s = s_y · y. La traslación suma un vector de desplazamiento (t_x, t_y): x\' = x_s + t_x, y\' = y_s + t_y.',
      'Recuerda que escalar y después trasladar no produce el mismo resultado que trasladar y después escalar.'
    ],
    formulas: [
      {
        label: 'Escalamiento seguido de Traslación',
        latex: "x' = s_x \\cdot x + t_x, \\quad y' = s_y \\cdot y + t_y",
        expression: "x' = sx·x + tx,  y' = sy·y + ty",
        explanation: 'Aplica primero la dilatación (sx, sy) y luego desplaza (+tx, +ty).'
      }
    ],
    objective:
      'Escala el triángulo base [(4, 4), (10, 4), (7, 10)] por (sx=2, sy=2) y trasládalo por (tx=6, ty=5), registrando la transformación con fb.log_matrix() y rasterizando sus aristas.',
    tasks: [
      'Define sx = 2, sy = 2 y tx = 6, ty = 5.',
      'Calcula los vértices transformados (xp, yp) = (sx * x + tx, sy * y + ty).',
      'Registra la matriz equivalente con fb.log_matrix("T(6,5)·S(2,2)", M) y dibuja el polígono.'
    ],
    hints: [
      'Ajusta tx, ty = 6, 5 para llevar el triángulo escalado a [(14,13), (26,13), (20,25)].',
      'Usa fb.log_matrix() para visualizar la matriz 3×3 en el Inspector Matemático.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'El código inicial ya escala el triángulo al doble de tamaño, pero el vector de traslación (tx, ty) está en (0, 0), por lo que la figura queda en la parte inferior izquierda.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Asigna tx, ty = 6, 5. Así V0(4,4) pasa a (4*2+6, 4*2+5) = (14, 13), V1(10,4) a (26, 13) y V2(7,10) a (20, 25).',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Actualiza los parámetros de traslación:',
        codeSkeleton: `sx, sy = 2, 2\ntx, ty = 6, 5`,
      },
    ],
    starterCode: `# Reto 8 (2.1 Oficial SCC-1010): Traslación y Escalamiento 2D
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

# TODO: Configura sx=2, sy=2 y tx=6, ty=5
sx, sy = 2, 2
tx, ty = 0, 0  # <-- Cambia a 6, 5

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

print("Vértices transformados:", transformed)
`,
    solutionCode: `# Solución Reto 8: Traslación y Escalamiento 2D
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
`,
    quickExamples: [
      {
        title: 'Plantilla Reto 8',
        description: 'Restaurar plantilla inicial',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar el código inicial.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge8Oracle,
  },

  // 9. 2.1b Rotación, Sesgado (Shear) y Reflexión 2D
  {
    id: 9,
    unitId: 2,
    unitTitle: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    topicCode: '2.1b',
    track: 'official',
    slug: 'rotation-shear-reflection-2d',
    title: '2.1b Rotación, Sesgado (Shear) y Reflexión 2D',
    subtitle: 'Giro θ = 90°, Sesgado Horizontal sh_x = 0.5 y Reflexión en Eje X',
    category: 'Unidad 2 · Oficial SCC-1010',
    difficulty: 'Intermedio',
    xpReward: 260,
    badgeId: 'shear-mirror-master',
    badgeTitle: 'Maestro de Simetrías',
    badgeDescription: 'Combinaste rotación, sesgado y reflexión 2D sobre un polígono.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'matrix',
    basePolygon: [
      { x: 2, y: 2 },
      { x: 10, y: 2 },
      { x: 2, y: 8 },
    ],
    stepColumns: [
      { key: 'etapa', label: 'Operación' },
      { key: 'v', label: 'Vértice' },
      { key: 'x', label: 'X', highlight: true },
      { key: 'y', label: 'Y', highlight: true },
    ],
    theoryMarkdown: [
      'La rotación 2D por un ángulo θ transforma un vector mediante x\' = x·cos(θ) - y·sin(θ), y\' = x·sin(θ) + y·cos(θ). Para θ = 90° esto se simplifica exactamente a (-y, x).',
      'El sesgado horizontal (shear) inclina la figura desplazando X proporcionalmente a Y: x_sh = x + sh_x · y.',
      'La reflexión respecto al eje horizontal invierte el signo de la coordenada vertical: (x, -y), creando una imagen especular perfecta.'
    ],
    formulas: [
      {
        label: 'Rotación 90°, Sesgado Horizontal y Reflexión en X',
        latex: 'R(90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}, \\; Sh_x = \\begin{bmatrix} 1 & sh_x \\\\ 0 & 1 \\end{bmatrix}, \\; Ref_x = \\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}',
        expression: 'R(90°): (-y, x) | Shear: (x + sh_x·y, y) | Reflexión X: (x, -y)',
        explanation: 'Cada transformación lineal se combina secuencialmente antes de centrar en (16, 14).'
      }
    ],
    objective:
      'Aplica al triángulo local [(2, 2), (10, 2), (2, 8)] una rotación de 90°, un sesgado horizontal sh_x = 0.5, trasládalo al pivote (16, 14) en "#A50076" y dibuja su reflexión especular respecto a y = 14 en "#10B981".',
    tasks: [
      'Aplica rotación 90°: rx, ry = -y, x.',
      'Aplica sesgado horizontal sh_x = 0.5: sx, sy = round(rx + 0.5 * ry), ry.',
      'Dibuja la figura principal en (16 + sx, 14 + sy) en "#A50076" y su reflexión vertical en (16 + sx, 14 - sy) en "#10B981".'
    ],
    hints: [
      'En el código inicial falta calcular el reflejo vertical (16 + sx, 14 - sy) y dibujarlo en verde "#10B981".',
      'Verifica también que el factor de sesgado shx sea 0.5.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Una reflexión respecto a la recta horizontal y = 14 mantiene intacta la distancia horizontal (+sx), pero invierte la altura relativa cambiando +sy por -sy.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Fija shx = 0.5 y genera la lista reflejados = [(cx + sx, cy - sy) for (sx, sy) in sesgados], luego dibuja sus aristas con color "#10B981".',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa el sesgado y la reflexión especular:',
        codeSkeleton: `shx = 0.5\n...\nreflejados = [(cx + sx, cy - sy) for (sx, sy) in sesgados]\ndraw_polygon(reflejados, "#10B981")`,
      },
    ],
    starterCode: `# Reto 9 (2.1b Oficial SCC-1010): Rotación, Sesgado y Reflexión 2D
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

# Dibuja el eje horizontal de reflexión y = 14
cx, cy = 16, 14
for x in range(4, 28):
    fb.put_pixel(x, cy, "#CBD5E1")

base = [(2, 2), (10, 2), (2, 8)]

# 1. Rotación 90°: (-y, x)
rotados = [(-y, x) for (x, y) in base]
fb.log_matrix("R(90°)", [[0, -1, 0], [1, 0, 0], [0, 0, 1]])

# 2. Sesgado horizontal shx = 0.5
shx = 0.0  # <-- TODO: Cambia a 0.5
sesgados = [(round(x + shx * y), y) for (x, y) in rotados]
fb.log_matrix(f"Shear(shx={shx})", [[1, shx, 0], [0, 1, 0], [0, 0, 1]])

# 3. Trasladar al centro (16, 14)
principal = [(cx + sx, cy + sy) for (sx, sy) in sesgados]
draw_polygon(principal, "#A50076")
for i, (px, py) in enumerate(principal):
    fb.log_step({"etapa": "Rot+Shear", "v": f"V{i}", "x": px, "y": py})

# 4. TODO: Calcula la reflexión respecto a y = 14: (cx + sx, cy - sy) y dibújala en "#10B981"

print("Transformaciones aplicadas.")
`,
    solutionCode: `# Solución Reto 9: Rotación, Sesgado y Reflexión 2D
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
`,
    quickExamples: [
      {
        title: 'Plantilla Reto 9',
        description: 'Restaurar plantilla inicial',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar el código inicial.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge9Oracle,
  },

  // 10. 2.2 Composición de Matrices Homogéneas 3x3
  {
    id: 10,
    unitId: 2,
    unitTitle: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    topicCode: '2.2',
    track: 'official',
    slug: 'homogeneous-matrix-composition',
    title: '2.2 Composición de Matrices Homogéneas 3×3',
    subtitle: 'Multiplicación M = T · R · S, Productos Intermedios y No Conmutatividad',
    category: 'Unidad 2 · Oficial SCC-1010',
    difficulty: 'Avanzado',
    xpReward: 350,
    badgeId: 'matrix-lord-2d',
    badgeTitle: 'Señor de las Matrices 2D',
    badgeDescription: 'Compusiste matrices homogéneas 3×3 verificando productos intermedios y no conmutatividad.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'matrix',
    expectedMatrix: [
      [0, -2, 24],
      [2, 0, 8],
      [0, 0, 1],
    ],
    basePolygon: [
      { x: 2, y: 2 },
      { x: 8, y: 2 },
      { x: 8, y: 5 },
      { x: 2, y: 5 },
    ],
    stepColumns: [
      { key: 'vertice', label: 'Vértice' },
      { key: 'x', label: "x'", highlight: true },
      { key: 'y', label: "y'", highlight: true },
      { key: 'w', label: 'w' },
    ],
    theoryMarkdown: [
      'En coordenadas homogéneas 2D [x, y, 1]ᵀ podemos concatenar múltiples transformaciones en una sola matriz M = T · R · S antes de transformar cada vértice.',
      'La multiplicación matricial NO es conmutativa: T · R · S (primero escalar, luego rotar y al final trasladar) produce un resultado distinto a R · T · S.',
      'Con fb.log_matrix(etiqueta, matriz) puedes registrar las matrices intermedias (S, R, T, R·S y T·R·S) e inspeccionarlas paso a paso en el Inspector Matemático.'
    ],
    formulas: [
      {
        label: 'Composición Homogénea No Conmutativa',
        latex: 'M = T(24, 8) \\cdot R(90^\\circ) \\cdot S(2, 2) = \\begin{bmatrix} 0 & -2 & 24 \\\\ 2 & 0 & 8 \\\\ 0 & 0 & 1 \\end{bmatrix} \\neq R \\cdot T \\cdot S',
        expression: 'M = T(24,8) · R(90°) · S(2,2) ≠ R · T · S',
        explanation: 'Las transformaciones se aplican de derecha a izquierda sobre el vector columna.'
      }
    ],
    objective:
      'Compone la matriz M = T(24, 8) · R(90°) · S(2, 2) multiplicando primero M1 = matmul(R, S) y luego M = matmul(T, M1), registra cada producto intermedio con fb.log_matrix() y transforma el rectángulo [(2,2), (8,2), (8,5), (2,5)].',
    tasks: [
      'Calcula el producto intermedio M1 = matmul_3x3(R, S) y regístralo con fb.log_matrix("M1 = R · S", M1).',
      'Calcula M = matmul_3x3(T, M1) (NO matmul_3x3(M1, T)) y regístralo con fb.log_matrix("M = T · R · S", M).',
      'Aplica M a los 4 vértices y rasteriza el rectángulo transformado.'
    ],
    hints: [
      'En el código inicial M está calculado en el orden invertido matmul_3x3(M1, T) — cámbialo a matmul_3x3(T, M1).',
      'Registra también M_alt = matmul_3x3(R, matmul_3x3(T, S)) para comparar en el Inspector cómo cambia la traslación.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Al multiplicar por un vector columna M · v, la matriz más a la derecha actúa primero. Para trasladar AL FINAL, la matriz T debe quedar a la izquierda: M = T · (R · S).',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'Calcula M1 = matmul_3x3(R, S) y después M = matmul_3x3(T, M1). Los vértices resultantes deben ser [(20, 12), (20, 24), (14, 24), (14, 12)].',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Corrige el orden de multiplicación de M:',
        codeSkeleton: `M1 = matmul_3x3(R, S)\nfb.log_matrix("M1 = R · S", M1)\nM = matmul_3x3(T, M1)\nfb.log_matrix("M = T · R · S", M)`,
      },
    ],
    starterCode: `# Reto 10 (2.2 Oficial SCC-1010): Composición de Matrices Homogéneas 3x3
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
R = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]   # Rotación 90°
T = [[1, 0, 24], [0, 1, 8], [0, 0, 1]]   # Traslación (24, 8)

fb.log_matrix("1. Escala S(2,2)", S)
fb.log_matrix("2. Rotación R(90°)", R)
fb.log_matrix("3. Traslación T(24,8)", T)

M1 = matmul_3x3(R, S)
fb.log_matrix("4. Intermedia M1 = R·S", M1)

# TODO: ¡Cuidado con la no conmutatividad! Corrige el orden a T · M1
M = matmul_3x3(M1, T)  # <-- Orden invertido: cámbialo a matmul_3x3(T, M1)
fb.log_matrix("5. Final M = T·R·S", M)

transformed = [apply_transform(M, v) for v in rect_base]
fb.set_transformed_polygon(transformed)

for i, (vx, vy) in enumerate(transformed):
    fb.log_step({"vertice": f"V'{i}", "x": vx, "y": vy, "w": 1})

for i in range(len(transformed)):
    draw_edge(transformed[i][0], transformed[i][1], transformed[(i+1)%4][0], transformed[(i+1)%4][1])
for vx, vy in transformed:
    fb.put_pixel(vx, vy, "#F59E0B")

print("Vértices resultantes:", transformed)
`,
    solutionCode: `# Solución Reto 10: Composición de Matrices Homogéneas 3x3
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
`,
    quickExamples: [
      {
        title: 'Plantilla Composición 3x3',
        description: 'Restaurar plantilla inicial',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar el código inicial.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge10Oracle,
  },

  // 11. 2.3 Curvas Paramétricas: Curvas de Bézier Cúbicas
  {
    id: 11,
    unitId: 2,
    unitTitle: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    topicCode: '2.3',
    track: 'official',
    slug: 'cubic-bezier-curves',
    title: '2.3 Curvas Paramétricas: Curvas de Bézier Cúbicas',
    subtitle: 'Polinomio de Bernstein B(t) con 4 Puntos de Control',
    category: 'Unidad 2 · Oficial SCC-1010',
    difficulty: 'Intermedio',
    xpReward: 320,
    badgeId: 'bezier-sculptor',
    badgeTitle: 'Escultor de Bézier',
    badgeDescription: 'Evaluaste polinomios cúbicos de Bernstein para rasterizar curvas paramétricas suaves.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'k', label: 'Muestra' },
      { key: 't', label: 'Parámetro t', highlight: true },
      { key: 'x', label: 'B_x(t)', highlight: true },
      { key: 'y', label: 'B_y(t)', highlight: true },
    ],
    theoryMarkdown: [
      'Una curva de Bézier cúbica está definida por 4 puntos de control: dos extremos (P₀, P₃) por los que pasa la curva, y dos manejadores intermedios (P₁, P₂) que moldean su tangente.',
      'Para cada parámetro t ∈ [0, 1], el punto sobre la curva es la combinación ponderada por los polinomios base de Bernstein de grado 3.',
      'Observa que la curva siempre queda contenida dentro de la envolvente convexa formada por los 4 puntos de control.'
    ],
    formulas: [
      {
        label: 'Ecuación Cúbica de Bézier (Bernstein)',
        latex: 'B(t) = (1-t)^3 P_0 + 3(1-t)^2 t P_1 + 3(1-t) t^2 P_2 + t^3 P_3, \\quad t \\in [0, 1]',
        expression: 'B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃',
        explanation: 'Con u = 1 - t, los 4 pesos suman exactamente 1 para cualquier valor de t.'
      }
    ],
    objective:
      'Evalúa la curva de Bézier cúbica para P0=(3,5), P1=(8,27), P2=(24,27), P3=(28,6) con 40 pasos (k=0..40, t=k/40) y enciende los píxeles de la curva en "#A50076" y los 4 puntos de control en "#F59E0B".',
    tasks: [
      'Para cada k en range(41), calcula t = k / 40.0 y u = 1.0 - t.',
      'Evalúa bx y by con los 4 términos cúbicos de Bernstein.',
      'Enciende fb.put_pixel(int(bx + 0.5), int(by + 0.5), "#A50076") y registra t, x, y en fb.log_step().'
    ],
    hints: [
      'Los pesos cúbicos son: u**3, 3*(u**2)*t, 3*u*(t**2) y t**3.',
      'Recuerda pintar los 4 puntos de control P0..P3 al final en "#F59E0B".'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'En el código inicial solo se está interpolando linealmente entre P0 y P3 (ignorando P1 y P2). Debes incluir la influencia de los 4 puntos usando las potencias cúbicas de u=(1-t) y t.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'w0 = u**3, w1 = 3*(u**2)*t, w2 = 3*u*(t**2), w3 = t**3. Luego bx = w0*P0[0] + w1*P1[0] + w2*P2[0] + w3*P3[0] y análogo para by.',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Completa la evaluación de los 4 pesos de Bernstein:',
        codeSkeleton: `w0, w1, w2, w3 = u**3, 3*(u**2)*t, 3*u*(t**2), t**3\nbx = w0*P0[0] + w1*P1[0] + w2*P2[0] + w3*P3[0]\nby = w0*P0[1] + w1*P1[1] + w2*P2[1] + w3*P3[1]`,
      },
    ],
    starterCode: `# Reto 11 (2.3 Oficial SCC-1010): Curvas de Bézier Cúbicas
fb.clear()

P0 = (3, 5)
P1 = (8, 27)
P2 = (24, 27)
P3 = (28, 6)

samples = 40
for k in range(samples + 1):
    t = k / float(samples)
    u = 1.0 - t

    # TODO: Reemplaza la interpolación lineal por el polinomio cúbico de Bernstein
    bx = u * P0[0] + t * P3[0]
    by = u * P0[1] + t * P3[1]

    ix = int(bx + 0.5)
    iy = int(by + 0.5)
    fb.put_pixel(ix, iy, "#A50076")
    if k % 2 == 0:
        fb.log_step({"k": k, "t": round(t, 2), "x": ix, "y": iy})

for pt in [P0, P1, P2, P3]:
    fb.put_pixel(pt[0], pt[1], "#F59E0B")

print("Curva de Bézier muestreada.")
`,
    solutionCode: `# Solución Reto 11: Curvas de Bézier Cúbicas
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
`,
    quickExamples: [
      {
        title: 'Plantilla Bézier Cúbica',
        description: 'Restaurar plantilla inicial',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar el código inicial.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge11BezierOracle,
  },

  // 12. Bonus U2: Geometría Procedural y Fractales (Triángulo de Sierpinski)
  {
    id: 12,
    unitId: 2,
    unitTitle: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    topicCode: 'Bonus U2',
    track: 'deepening',
    slug: 'sierpinski-fractal',
    title: 'Bonus U2: Fractales (Triángulo de Sierpinski)',
    subtitle: 'Subdivisión Recursiva Autosimilar en Rejilla Discreta 32×32',
    category: 'Unidad 2 · Profundización',
    difficulty: 'Avanzado',
    xpReward: 400,
    badgeId: 'fractal-architect',
    badgeTitle: 'Arquitecto Fractal',
    badgeDescription: 'Generaste geometría procedural autosimilar mediante recursión en el Framebuffer.',
    gridWidth: 32,
    gridHeight: 32,
    inspectorMode: 'steps',
    stepColumns: [
      { key: 'nodo', label: 'Píxel #' },
      { key: 'x', label: 'X', highlight: true },
      { key: 'y', label: 'Y', highlight: true },
      { key: 'nivel', label: 'Profundidad' },
    ],
    theoryMarkdown: [
      'Un fractal es una estructura geométrica autosimilar cuya complejidad emerge al aplicar recursivamente una regla de subdivisión simple.',
      'El Triángulo de Sierpinski parte de una región triangular de tamaño L = 16 y se divide en 3 sub-triángulos de tamaño L/2 (inferior izquierdo, inferior derecho y superior central), omitiendo el triángulo central invertido.',
      'Al alcanzar el caso base size == 1, encendemos el píxel discreto (x, y) —generando exactamente 3⁴ = 81 píxeles con estructura autosimilar perfecta.'
    ],
    formulas: [
      {
        label: 'Dimensión Fractal de Hausdorff (Sierpinski)',
        latex: 'D = \\frac{\\ln(3)}{\\ln(2)} \\approx 1.585, \\quad N(k) = 3^k',
        expression: 'D = ln(3)/ln(2) ≈ 1.585 | Píxeles = 3⁴ = 81',
        explanation: 'Al dividir el tamaño a la mitad (factor 2) generamos 3 copias autosimilares.'
      }
    ],
    objective:
      'Completa la función recursiva sierpinski(x, y, size) iniciando en (8, 6) con size = 16 para generar los 3 sub-triángulos autosimilares en color "#A50076".',
    tasks: [
      'Define el caso base: cuando size == 1, enciende fb.put_pixel(x, y, "#A50076") y retorna.',
      'Calcula half = size // 2.',
      'Invoca recursivamente las 3 copias: (x, y, half), (x + half, y, half) y (x + half // 2, y + half, half).'
    ],
    hints: [
      'Agrega la tercera llamada recursiva para el sub-triángulo superior centrado: sierpinski(x + half // 2, y + half, half).',
      'Usa el Reproductor Paso a Paso para observar el orden recursivo de generación.'
    ],
    hintLevels: [
      {
        level: 1,
        title: 'Nivel 1 · Conceptual',
        content:
          'Cada triángulo se compone de 3 copias más pequeñas: dos en la base (izquierda y derecha) y una centrada arriba. Al código inicial le falta construir la copia superior.',
      },
      {
        level: 2,
        title: 'Nivel 2 · Fórmula / Lógica',
        content:
          'La copia superior comienza desplazada half // 2 unidades a la derecha y half unidades hacia arriba: sierpinski(x + half // 2, y + half, half, depth + 1).',
      },
      {
        level: 3,
        title: 'Nivel 3 · Esqueleto Guiado',
        content: 'Agrega la tercera llamada recursiva:',
        codeSkeleton: `sierpinski(x, y, half, depth + 1)\nsierpinski(x + half, y, half, depth + 1)\nsierpinski(x + half // 2, y + half, half, depth + 1)`,
      },
    ],
    starterCode: `# Reto 12 (Bonus U2 Profundización): Triángulo de Sierpinski (Recursión)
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
    sierpinski(x, y, half, depth + 1)            # Sub-triángulo inferior izquierdo
    sierpinski(x + half, y, half, depth + 1)     # Sub-triángulo inferior derecho
    # TODO: Agrega la llamada recursiva del sub-triángulo superior centrado:
    # sierpinski(x + half // 2, y + half, half, depth + 1)

sierpinski(8, 6, 16)
print(f"Fractal renderizado con {contador} píxeles.")
`,
    solutionCode: `# Solución Reto 12: Triángulo de Sierpinski (Recursión)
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
`,
    quickExamples: [
      {
        title: 'Plantilla Sierpinski',
        description: 'Restaurar plantilla inicial',
        code: `# Pulsa Reiniciar en la barra inferior para restaurar el código inicial.\nfb.clear()\n`,
      },
    ],
    expectedPixelsGenerator: generateChallenge12SierpinskiOracle,
  },
];
