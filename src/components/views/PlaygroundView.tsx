import React, { useCallback, useState } from 'react';
import {
  Code2,
  Flame,
  Monitor,
  Palette,
  Play,
  RotateCcw,
  Sigma,
  Square,
} from 'lucide-react';
import { ExecutionResult, SandboxStatus } from '../../types/framebuffer';
import { CodeEditorPanel } from '../CodeEditorPanel';
import { FramebufferCanvas } from '../FramebufferCanvas';
import { MathInspector } from '../MathInspector';
import { CHALLENGES, DEFAULT_PLAYGROUND_CODE } from '../../data/challenges';
import { AppView, CodeExampleSnippet } from '../../types/challenge';
import {
  GamificationState,
  StudentAccount,
  TeacherMultiplier,
} from '../../types/gamification';
import { Navbar } from '../Navbar';

interface PlaygroundViewProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  xpMultiplier: TeacherMultiplier;
  code: string;
  onChangeCode: (newCode: string) => void;
  sandboxStatus: SandboxStatus;
  executionResult: ExecutionResult | null;
  onRunCode: (code: string, width: number, height: number) => Promise<ExecutionResult>;
  onStopExecution: () => void;
  currentStudent?: StudentAccount | null;
  onOpenAuthModal?: () => void;
  onLogoutStudent?: () => void;
}

const COLOR_PALETTES: { name: string; colors: string[] }[] = [
  {
    name: 'Guinda GrafiLearn',
    colors: ['#A50076', '#10B981', '#F59E0B', '#8C0064', '#EC4899'],
  },
  {
    name: 'Esmeralda Fresco',
    colors: ['#10B981', '#059669', '#34D399', '#A50076', '#F59E0B'],
  },
  {
    name: 'Solar Cálido',
    colors: ['#EF4444', '#F59E0B', '#A50076', '#8B5CF6', '#10B981'],
  },
];

const PLAYGROUND_PRESETS: CodeExampleSnippet[] = [
  {
    title: 'Estrella de Rayos de Bresenham',
    description: 'Traza 12 rayos radiales con el color #A50076',
    code: DEFAULT_PLAYGROUND_CODE,
  },
  {
    title: 'Círculos Concéntricos (Punto Medio)',
    description: 'Genera ondas circulares usando simetría de 8 octantes',
    code: `# Sandbox: Ondas Circulares de Punto Medio
fb.clear()
w, h = fb.get_size()
cx, cy = w // 2, h // 2

def plot_8(xc, yc, x, y, color):
    for px, py in [
        (xc+x, yc+y), (xc-x, yc+y), (xc+x, yc-y), (xc-x, yc-y),
        (xc+y, yc+x), (xc-y, yc+x), (xc+y, yc-x), (xc-y, yc-x)
    ]:
        fb.set_pixel(px, py, color)

def draw_circle(xc, yc, r, color):
    x, y, p = 0, r, 1 - r
    plot_8(xc, yc, x, y, color)
    while x < y:
        x += 1
        if p < 0:
            p += 2 * x + 1
        else:
            y -= 1
            p += 2 * x + 1 - 2 * y
        plot_8(xc, yc, x, y, color)

colores = ["#A50076", "#10B981", "#F59E0B", "#8C0064", "#EC4899"]
max_r = min(w, h) // 2 - 2

for idx, r in enumerate(range(3, max_r, 3)):
    c = colores[idx % len(colores)]
    draw_circle(cx, cy, r, c)
    fb.log_step({"circulo": idx + 1, "radio": r, "color": c})

print(f"Círculos concéntricos renderizados en rejilla {w}x{h}.")
`,
  },
  {
    title: 'Espiral de Polígonos Rotados (Matrices 3x3)',
    description: 'Aplica rotaciones y escalamientos sucesivos a un cuadrado 2D',
    code: `# Sandbox: Espiral de Cuadrados con Matrices Homogéneas 3x3
import math

fb.clear()
w, h = fb.get_size()
cx, cy = w / 2.0, h / 2.0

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

cuadrado_unitario = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
colores = ["#A50076", "#10B981", "#F59E0B", "#8C0064", "#EC4899"]

for k in range(5):
    escala = (min(w, h) * 0.12) * (k + 1) * 0.65
    theta = math.radians(k * 18)
    cos_t, sin_t = math.cos(theta), math.sin(theta)
    
    M = [
        [escala * cos_t, -escala * sin_t, cx],
        [escala * sin_t,  escala * cos_t, cy],
        [0.0,             0.0,            1.0]
    ]
    fb.set_matrix(M)
    
    pts = []
    for vx, vy in cuadrado_unitario:
        px = int(round(M[0][0] * vx + M[0][1] * vy + M[0][2]))
        py = int(round(M[1][0] * vx + M[1][1] * vy + M[1][2]))
        pts.append((px, py))
        
    color = colores[k % len(colores)]
    for i in range(4):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % 4]
        draw_line(x1, y1, x2, y2, color)
    fb.log_step({"iteracion": k + 1, "angulo_grados": k * 18, "escala": round(escala, 2)})

print("Espiral homogénea completada.")
`,
  },
];

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  activeView,
  onSelectView,
  gamification,
  xpMultiplier,
  code,
  onChangeCode,
  sandboxStatus,
  executionResult,
  onRunCode,
  onStopExecution,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
}) => {
  const [gridSize, setGridSize] = useState<number>(32);
  const [rightTab, setRightTab] = useState<'canvas' | 'inspector'>('canvas');
  const [mobilePane, setMobilePane] = useState<'code' | 'canvas'>('code');
  const [activePaletteIdx, setActivePaletteIdx] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const isRunning = sandboxStatus === 'running';
  const isLoading = sandboxStatus === 'loading';

  const handleRun = useCallback(() => {
    setActiveStep(null);
    onRunCode(code, gridSize, gridSize).then(() => {
      if (window.innerWidth < 1024) {
        setMobilePane('canvas');
      }
    });
  }, [onRunCode, code, gridSize]);

  const handleApplyPalette = (idx: number) => {
    setActivePaletteIdx(idx);
    const palette = COLOR_PALETTES[idx];
    const paletteLine = `paleta = ${JSON.stringify(palette.colors)}`;
    if (code.includes('paleta =')) {
      onChangeCode(code.replace(/paleta\s*=\s*\[[^\]]*\]/, paletteLine));
    } else if (code.includes('colores =')) {
      onChangeCode(
        code.replace(/colores\s*=\s*\[[^\]]*\]/, `colores = ${JSON.stringify(palette.colors)}`)
      );
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-x-hidden bg-[#F7F7F7] text-[#333333] flex flex-col md:flex-row pb-[68px] md:pb-0">
      {/* Left Navigation Sidebar / Mobile Compact Top + Bottom Bar */}
      <Navbar
        activeView={activeView}
        onSelectView={onSelectView}
        gamification={gamification}
        totalChallenges={CHALLENGES.length}
        xpMultiplier={xpMultiplier}
        currentStudent={currentStudent}
        onOpenAuthModal={onOpenAuthModal}
        onLogoutStudent={onLogoutStudent}
      />

      {/* Right Main Area */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        {/* Top Controls Header Card */}
        <div className="px-3 sm:px-6 py-2.5 sm:py-3 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] flex items-center justify-center text-[#A50076] shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-black text-sm sm:text-base text-[#333333] truncate">
                Lienzo Libre
              </h1>
              <p className="text-[11px] sm:text-xs text-[#6B7280] truncate">
                Práctica abierta sin reglas para experimentar con píxeles y algoritmos
              </p>
            </div>
          </div>

          {/* Palette & Grid Size Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="hidden sm:flex items-center gap-1.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl px-2.5 py-1.5">
              <Palette className="w-3.5 h-3.5 text-[#A50076]" />
              <span className="font-display font-bold text-[#6B7280]">Paleta:</span>
              {COLOR_PALETTES.map((p, idx) => (
                <button
                  key={p.name}
                  onClick={() => handleApplyPalette(idx)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-display font-extrabold flex items-center gap-1 transition ${
                    activePaletteIdx === idx
                      ? 'bg-[#FFFFFF] text-[#A50076] border border-[#A50076]'
                      : 'text-[#6B7280] hover:text-[#333333]'
                  }`}
                >
                  <span className="flex items-center gap-0.5">
                    {p.colors.slice(0, 3).map((c) => (
                      <span
                        key={c}
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span className="hidden xl:inline">{p.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl px-2 py-1 font-display font-extrabold overflow-x-auto max-w-full">
              <span className="text-[#6B7280] hidden sm:inline">Rejilla:</span>
              {[16, 24, 32, 48, 64].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setGridSize(sz)}
                  className={`px-1.5 sm:px-2 py-0.5 rounded-lg text-[11px] sm:text-xs transition ${
                    gridSize === sz
                      ? 'bg-[#A50076] text-white'
                      : 'text-[#6B7280] hover:text-[#333333]'
                  }`}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MOBILE PANE SWITCHER (< lg): Code | Canvas */}
        <div className="lg:hidden px-3 py-2 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] grid grid-cols-2 gap-2 shrink-0">
          <button
            onClick={() => setMobilePane('code')}
            className={`py-2 px-3 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition ${
              mobilePane === 'code'
                ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                : 'bg-[#F7F7F7] text-[#6B7280] border-transparent'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Editor Python</span>
          </button>
          <button
            onClick={() => setMobilePane('canvas')}
            className={`py-2 px-3 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition ${
              mobilePane === 'canvas'
                ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                : 'bg-[#F7F7F7] text-[#6B7280] border-transparent'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Lienzo ({gridSize}×{gridSize})</span>
          </button>
        </div>

        {/* 2-Card Workspace */}
        <div className="flex-1 min-h-0 p-2.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
          <div
            className={`${
              mobilePane === 'code' ? 'block' : 'hidden'
            } lg:block lg:col-span-6 h-full min-h-0 overflow-hidden`}
          >
            <CodeEditorPanel
              code={code}
              onChangeCode={onChangeCode}
              onLoadSolution={() => onChangeCode(DEFAULT_PLAYGROUND_CODE)}
              quickExamples={PLAYGROUND_PRESETS}
              teacherMode={false}
              executionResult={executionResult}
              validationReport={null}
            />
          </div>

          <div
            className={`${
              mobilePane === 'canvas' ? 'flex' : 'hidden'
            } lg:flex lg:col-span-6 h-full min-h-0 flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden`}
          >
            <div className="h-12 px-3 sm:px-4 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRightTab('canvas')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
                    rightTab === 'canvas'
                      ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                      : 'bg-[#F7F7F7] text-[#6B7280] border-[#E5E5E5] hover:text-[#333333]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Framebuffer ({gridSize}×{gridSize})</span>
                </button>

                <button
                  onClick={() => setRightTab('inspector')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
                    rightTab === 'inspector'
                      ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                      : 'bg-[#F7F7F7] text-[#6B7280] border-[#E5E5E5] hover:text-[#333333]'
                  }`}
                >
                  <Sigma className="w-3.5 h-3.5" />
                  <span>Inspector</span>
                  {executionResult && executionResult.steps.length > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[#A50076] text-white">
                      {executionResult.steps.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
              {rightTab === 'canvas' ? (
                <FramebufferCanvas
                  gridWidth={gridSize}
                  gridHeight={gridSize}
                  studentPixels={executionResult?.pixels || []}
                  pixelTrace={executionResult?.pixelTrace || []}
                  totalSteps={executionResult?.steps.length || 0}
                  activeStep={activeStep}
                  onActiveStepChange={setActiveStep}
                  onChangeGridSize={setGridSize}
                  allowedGridSizes={[16, 24, 32, 48, 64]}
                  showOracleControls={false}
                />
              ) : (
                <MathInspector
                  challenge={CHALLENGES[9]}
                  steps={executionResult?.steps || []}
                  activeStep={activeStep}
                  onSelectStep={(s) => setActiveStep(s)}
                  matrix3x3={executionResult?.matrix3x3 || null}
                  matrixLogs={executionResult?.matrixLogs || []}
                  transformedVertices={executionResult?.transformedVertices || []}
                />
              )}
            </div>
          </div>
        </div>

        {/* Duolingo-style Bottom Action Footer */}
        <footer className="shrink-0 px-3 sm:px-6 pt-3 pb-4 mb-0 bg-[#FFFFFF] border-t-2 border-[#E5E5E5] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => onChangeCode(DEFAULT_PLAYGROUND_CODE)}
              disabled={isRunning}
              className="btn-duo-neutral px-3 sm:px-4 py-2 sm:py-2.5 text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">REINICIAR</span>
            </button>

            {isRunning && (
              <button
                onClick={onStopExecution}
                className="btn-duo-danger px-3 sm:px-4 py-2 sm:py-2.5 text-xs flex items-center gap-1.5"
              >
                <Square className="w-4 h-4 fill-current" />
                <span className="hidden sm:inline">DETENER (KILL WORKER)</span>
                <span className="sm:hidden">DETENER</span>
              </button>
            )}
          </div>

          <button
            onClick={handleRun}
            disabled={isLoading || isRunning}
            className="btn-duo-primary px-5 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {isLoading
                ? 'CARGANDO...'
                : isRunning
                ? 'EJECUTANDO...'
                : 'EJECUTAR'}
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
};
