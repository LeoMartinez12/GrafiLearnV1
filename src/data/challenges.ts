import { ChallengeDefinition, SyllabusUnit } from '../types/challenge';
import { UNIT1_CHALLENGES } from './challengesUnit1';
import { UNIT2_CHALLENGES } from './challengesUnit2';

export const CHALLENGES: ChallengeDefinition[] = [
  ...UNIT1_CHALLENGES,
  ...UNIT2_CHALLENGES,
];

export const SCC1010_SYLLABUS_UNITS: SyllabusUnit[] = [
  {
    unitId: 1,
    unitNumberLabel: 'UNIDAD 1 · 7 RETOS ACTIVOS (SCC-1010 + PROFUNDIZACIÓN)',
    title: 'UNIDAD 1: PRIMITIVAS GRÁFICAS, RASTERIZACIÓN Y PIPELINE 2D',
    description:
      'Mapeo continuo-discreto en Framebuffer, mapas de bits RGBA, trazado de líneas (DDA, Bresenham, Xiaolin Wu), circunferencias de Punto Medio y recorte Cohen-Sutherland.',
    nodes: [
      {
        id: 'u1-1.3',
        unitId: 1,
        topicCode: '1.3',
        title: '1.3 La Rejilla Discreta y el Framebuffer',
        subtitle: 'Mapeo continuo-discreto con fb.put_pixel(x, y)',
        isPlayable: true,
        track: 'official',
        challengeId: 1,
      },
      {
        id: 'u1-1.3b',
        unitId: 1,
        topicCode: '1.3b',
        title: '1.3b Mapas de Bits RGBA y Espacio de Color',
        subtitle: 'Canales R, G, B y transparencia alfa en matriz discreta',
        isPlayable: true,
        track: 'official',
        challengeId: 2,
      },
      {
        id: 'u1-1.4',
        unitId: 1,
        topicCode: '1.4',
        title: '1.4 Trazo de Líneas: Algoritmo DDA',
        subtitle: 'Muestreo incremental con pendiente m y redondeo explícito',
        isPlayable: true,
        track: 'official',
        challengeId: 3,
      },
      {
        id: 'u1-1.5',
        unitId: 1,
        topicCode: '1.5',
        title: '1.5 Trazo de Líneas: Algoritmo de Bresenham',
        subtitle: 'Aritmética entera y parámetro de decisión p_k',
        isPlayable: true,
        track: 'official',
        challengeId: 4,
      },
      {
        id: 'u1-bonus-a',
        unitId: 1,
        topicCode: 'Bonus U1-A',
        title: 'Bonus U1-A: Antialiasing de Líneas (Xiaolin Wu)',
        subtitle: 'Suavizado de escalonamiento con pares de píxeles RGBA',
        isPlayable: true,
        track: 'deepening',
        challengeId: 5,
      },
      {
        id: 'u1-1.6',
        unitId: 1,
        topicCode: '1.6',
        title: '1.6 Circunferencia de Punto Medio',
        subtitle: 'Discriminante entero y simetría de 8 octantes',
        isPlayable: true,
        track: 'official',
        challengeId: 6,
      },
      {
        id: 'u1-bonus-b',
        unitId: 1,
        topicCode: 'Bonus U1-B',
        title: 'Bonus U1-B: Recorte de Líneas (Cohen-Sutherland)',
        subtitle: 'Códigos de región de 4 bits (outcodes) contra viewport',
        isPlayable: true,
        track: 'deepening',
        challengeId: 7,
      },
    ],
  },
  {
    unitId: 2,
    unitNumberLabel: 'UNIDAD 2 · 5 RETOS ACTIVOS (SCC-1010 + PROFUNDIZACIÓN)',
    title: 'UNIDAD 2: TRANSFORMACIONES GEOMÉTRICAS Y CURVAS 2D',
    description:
      'Traslación, escalamiento, rotación, sesgado, reflexión, composición matricial 3×3 no conmutativa, curvas de Bézier cúbicas y fractales recursivos.',
    nodes: [
      {
        id: 'u2-2.1',
        unitId: 2,
        topicCode: '2.1',
        title: '2.1 Traslación y Escalamiento 2D',
        subtitle: 'Vectores (tx, ty) y factores de escala (sx, sy)',
        isPlayable: true,
        track: 'official',
        challengeId: 8,
      },
      {
        id: 'u2-2.1b',
        unitId: 2,
        topicCode: '2.1b',
        title: '2.1b Rotación, Sesgado (Shear) y Reflexión 2D',
        subtitle: 'Giro θ, sesgado horizontal y simetría especular',
        isPlayable: true,
        track: 'official',
        challengeId: 9,
      },
      {
        id: 'u2-2.2',
        unitId: 2,
        topicCode: '2.2',
        title: '2.2 Composición de Matrices Homogéneas 3×3',
        subtitle: 'M = T · R · S vs R · T · S con fb.log_matrix()',
        isPlayable: true,
        track: 'official',
        challengeId: 10,
      },
      {
        id: 'u2-2.3',
        unitId: 2,
        topicCode: '2.3',
        title: '2.3 Curvas Paramétricas: Bézier Cúbicas',
        subtitle: 'Polinomio de Bernstein B(t) con 4 puntos de control',
        isPlayable: true,
        track: 'official',
        challengeId: 11,
      },
      {
        id: 'u2-bonus',
        unitId: 2,
        topicCode: 'Bonus U2',
        title: 'Bonus U2: Fractales (Triángulo de Sierpinski)',
        subtitle: 'Geometría procedural autosimilar en rejilla 32×32',
        isPlayable: true,
        track: 'deepening',
        challengeId: 12,
      },
    ],
  },
  {
    unitId: 3,
    unitNumberLabel: 'UNIDAD 3 · PRÓXIMAMENTE',
    title: 'UNIDAD 3 (3.1–3.3): TRANSFORMACIONES 3D, PERSPECTIVA Y CARAS OCULTAS',
    description:
      'Matrices homogéneas 4×4, transformación de cámara, proyección en perspectiva (frustum) y eliminación de caras ocultas (Back-Face Culling).',
    nodes: [
      {
        id: 'u3-3.1',
        unitId: 3,
        topicCode: '3.1',
        title: '3.1 Matrices Homogéneas 4×4 y Transformaciones 3D',
        subtitle: 'Rotación en ejes X, Y, Z y traslación en el espacio tridimensional',
        isPlayable: false,
      },
      {
        id: 'u3-3.2',
        unitId: 3,
        topicCode: '3.2 - 3.3',
        title: '3.2 Proyección en Perspectiva y 3.3 Back-Face Culling',
        subtitle: 'División de perspectiva (x/z, y/z) y producto punto con normales',
        isPlayable: false,
      },
    ],
  },
  {
    unitId: 4,
    unitNumberLabel: 'UNIDAD 4 · PRÓXIMAMENTE',
    title: 'UNIDAD 4 (4.1–4.3): RELLENO DE POLÍGONOS, ILUMINACIÓN Y SOMBREADO',
    description:
      'Algoritmos Scanline y Flood Fill, modelos de reflexión ambiental/difusa/especular (Phong) y Raycasting introductorio.',
    nodes: [
      {
        id: 'u4-4.1',
        unitId: 4,
        topicCode: '4.1',
        title: '4.1 Relleno de Polígonos (Scanline y Flood Fill)',
        subtitle: 'Tabla de aristas activas (AET) y llenado por semilla',
        isPlayable: false,
      },
      {
        id: 'u4-4.2',
        unitId: 4,
        topicCode: '4.2 - 4.3',
        title: '4.2 Iluminación de Phong y 4.3 Raycasting Introductorio',
        subtitle: 'Sombreado Gouraud/Phong y lanzamiento de rayos sobre escenas 2.5D/3D',
        isPlayable: false,
      },
    ],
  },
];

export const DEFAULT_PLAYGROUND_CODE = `# Lienzo Libre de GrafiLearn (MEIV-MC)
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
            fb.put_pixel(x, y, color)
            if pk >= 0:
                y += sy
                pk += 2 * (dy - dx)
            else:
                pk += 2 * dy
            x += sx
    else:
        pk = 2 * dx - dy
        for _ in range(dy + 1):
            fb.put_pixel(x, y, color)
            if pk >= 0:
                x += sx
                pk += 2 * (dx - dy)
            else:
                pk += 2 * dx
            y += sy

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

fb.put_pixel(cx, cy, "#333333")
print(f"Arte algorítmico renderizado sobre rejilla {w}x{h}.")
`;
