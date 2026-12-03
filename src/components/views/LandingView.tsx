import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CircleDot,
  Cpu,
  GraduationCap,
  Grid,
  Layers,
  LogIn,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { AppView } from '../../types/challenge';
import { StudentAccount } from '../../types/gamification';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  currentStudent: StudentAccount | null;
  onOpenAuthModal: (initialTab: 'login' | 'register') => void;
}

interface BresenhamStep {
  k: number;
  x: number;
  y: number;
  pk: number;
  decision: string;
}

function computeLiveBresenham(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): BresenhamStep[] {
  const steps: BresenhamStep[] = [];
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1;
  const sy = y1 < y2 ? 1 : -1;

  let x = x1;
  let y = y1;

  if (dx >= dy) {
    let pk = 2 * dy - dx;
    for (let k = 0; k <= dx; k++) {
      steps.push({
        k,
        x,
        y,
        pk,
        decision: pk >= 0 ? 'NE (y+1)' : 'E (y)',
      });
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
      steps.push({
        k,
        x,
        y,
        pk,
        decision: pk >= 0 ? 'NE (x+1)' : 'N (x)',
      });
      if (pk >= 0) {
        x += sx;
        pk += 2 * (dx - dy);
      } else {
        pk += 2 * dx;
      }
      y += sy;
    }
  }
  return steps;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onNavigate,
  currentStudent,
  onOpenAuthModal,
}) => {
  const GRID_SIZE = 16;
  const CELL_PX = 20;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [startPt, setStartPt] = useState<[number, number]>([2, 3]);
  const [endPt, setEndPt] = useState<[number, number]>([13, 12]);
  const [clickStage, setClickStage] = useState<'setEnd' | 'setStart'>('setEnd');
  const [animProgress, setAnimProgress] = useState<number>(100);

  const bresenhamSteps = useMemo(
    () => computeLiveBresenham(startPt[0], startPt[1], endPt[0], endPt[1]),
    [startPt, endPt]
  );

  useEffect(() => {
    setAnimProgress(1);
    const interval = window.setInterval(() => {
      setAnimProgress((prev) => {
        if (prev >= bresenhamSteps.length) {
          window.clearInterval(interval);
          return bresenhamSteps.length;
        }
        return prev + 1;
      });
    }, 45);
    return () => window.clearInterval(interval);
  }, [bresenhamSteps]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = GRID_SIZE * CELL_PX;
    const height = GRID_SIZE * CELL_PX;
    ctx.clearRect(0, 0, width, height);

    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const isEven = (x + y) % 2 === 0;
        ctx.fillStyle = isEven ? '#FFFFFF' : '#F7F7F7';
        ctx.fillRect(x * CELL_PX, (GRID_SIZE - 1 - y) * CELL_PX, CELL_PX, CELL_PX);
      }
    }

    ctx.strokeStyle = '#E5E5E5';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const pos = i * CELL_PX + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(width, pos);
      ctx.stroke();
    }

    const visibleSteps = bresenhamSteps.slice(0, animProgress);
    for (let i = 0; i < visibleSteps.length; i++) {
      const st = visibleSteps[i];
      const isEndpoint = i === 0 || i === bresenhamSteps.length - 1;
      ctx.fillStyle = isEndpoint ? '#F59E0B' : '#A50076';
      const rx = st.x * CELL_PX;
      const ry = (GRID_SIZE - 1 - st.y) * CELL_PX;
      ctx.beginPath();
      ctx.roundRect(rx + 2, ry + 2, CELL_PX - 4, CELL_PX - 4, 4);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(
      startPt[0] * CELL_PX + CELL_PX / 2,
      (GRID_SIZE - 1 - startPt[1]) * CELL_PX + CELL_PX / 2
    );
    ctx.lineTo(
      endPt[0] * CELL_PX + CELL_PX / 2,
      (GRID_SIZE - 1 - endPt[1]) * CELL_PX + CELL_PX / 2
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }, [bresenhamSteps, animProgress, startPt, endPt]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const col = Math.floor(((e.clientX - rect.left) * scaleX) / CELL_PX);
    const row = Math.floor(((e.clientY - rect.top) * scaleY) / CELL_PX);

    if (col >= 0 && col < GRID_SIZE && row >= 0 && row < GRID_SIZE) {
      const cartX = col;
      const cartY = GRID_SIZE - 1 - row;
      if (clickStage === 'setEnd') {
        setEndPt([cartX, cartY]);
        setClickStage('setStart');
      } else {
        setStartPt([cartX, cartY]);
        setClickStage('setEnd');
      }
    }
  };

  const activeStep =
    bresenhamSteps[Math.min(animProgress - 1, bresenhamSteps.length - 1)] ||
    bresenhamSteps[0];

  const courseModules = [
    { icon: <Grid className="w-5 h-5 text-[#A50076]" />, label: 'U1: Rejilla y DDA' },
    { icon: <Cpu className="w-5 h-5 text-[#A50076]" />, label: 'U1: Bresenham y Círculo' },
    { icon: <Layers className="w-5 h-5 text-[#A50076]" />, label: 'U2: Graficación 2D' },
    { icon: <CircleDot className="w-5 h-5 text-[#A50076]" />, label: 'U3: Graficación 3D' },
    { icon: <TrendingUp className="w-5 h-5 text-[#A50076]" />, label: 'U4-U5: Sombreado y Animación' },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FFFFFF] text-[#333333] flex flex-col justify-between pb-24 md:pb-0">
      {/* Top Minimalist Header: single-row whitespace-nowrap on mobile */}
      <header className="w-full max-w-6xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#A50076] border-b-4 border-[#700050] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/logo.png"
              alt="Logo GrafiLearn"
              className="w-full h-full object-cover [image-rendering:pixelated]"
            />
          </div>
          <div className="flex items-center">
            <span className="font-display font-black text-xl sm:text-3xl tracking-tight text-[#A50076] whitespace-nowrap">
              GrafiLearn
            </span>
            <span className="hidden md:inline-block ml-2.5 px-2.5 py-0.5 rounded-full text-xs font-display font-extrabold bg-[#FDF2F8] text-[#A50076] whitespace-nowrap">
              TecNM · SCC-1010
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {currentStudent ? (
            <button
              onClick={() => onNavigate('curriculum')}
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl bg-[#FDF2F8] border-2 border-[#A50076] font-display font-extrabold text-[11px] sm:text-xs text-[#A50076] flex items-center gap-1.5 whitespace-nowrap"
            >
              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{currentStudent.controlNumber}</span>
            </button>
          ) : (
            <button
              onClick={() => onOpenAuthModal('login')}
              className="btn-duo-neutral px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs flex items-center gap-1 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 text-[#A50076] shrink-0" />
              <span>Iniciar sesión</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('teacher')}
            className="btn-duo-secondary px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs flex items-center gap-1 whitespace-nowrap"
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>Docente</span>
          </button>
        </div>
      </header>

      {/* Center 2-Column Hero: Headline + Buttons FIRST on mobile (order-1), Grid BELOW (order-2) */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Interactive Pixel Grid Widget (order-2 on mobile, left on desktop) */}
          <div className="order-2 lg:order-1 lg:col-span-6 flex justify-center w-full min-w-0">
            <div className="w-full max-w-[360px] p-4 sm:p-6 rounded-3xl bg-[#FFFFFF] border-2 border-[#E5E5E5] shadow-sm flex flex-col items-center">
              <div className="w-full flex items-center justify-between gap-2 mb-3">
                <span className="font-display font-extrabold text-[11px] sm:text-xs uppercase tracking-wider text-[#A50076] bg-[#FDF2F8] px-2.5 sm:px-3 py-1 rounded-full whitespace-nowrap">
                  Rejilla en Vivo · Clic
                </span>
                <span className="font-mono text-[11px] sm:text-xs text-[#6B7280] whitespace-nowrap">
                  ({startPt[0]},{startPt[1]}) → ({endPt[0]},{endPt[1]})
                </span>
              </div>

              <div className="w-full rounded-2xl border-2 border-[#E5E5E5] overflow-hidden bg-[#F7F7F7] p-1.5 flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={GRID_SIZE * CELL_PX}
                  height={GRID_SIZE * CELL_PX}
                  onClick={handleCanvasClick}
                  className="cursor-pointer block rounded-xl w-full max-w-[320px] h-auto aspect-square"
                />
              </div>

              {activeStep && (
                <div className="w-full mt-3.5 px-3 sm:px-4 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] flex items-center justify-between gap-2 font-mono text-[11px] sm:text-xs">
                  <span className="font-semibold text-[#333333]">
                    Píxel ({activeStep.x}, {activeStep.y})
                  </span>
                  <span className="font-bold text-[#A50076]">
                    p_k = {activeStep.pk} · {activeStep.decision}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Headline & Stacked Buttons (order-1 on mobile, right on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5 sm:space-y-6 min-w-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FDF2F8] border border-[#FBCFE8] text-xs font-display font-extrabold text-[#A50076]">
              <span>MAP-EDIMC · Graficación (SCC-1010)</span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[40px] text-[#333333] leading-[1.2]">
              La forma más interactiva y visual de dominar{' '}
              <span className="text-[#A50076]">Graficación por Computadora</span>.
            </h1>

            <p className="text-[#6B7280] text-sm sm:text-base leading-relaxed max-w-md">
              Domina 12 retos interactivos de rasterización, antialiasing, recorte, matrices 3×3, curvas de Bézier y fractales en Python directamente en tu navegador.
            </p>

            <div className="w-full max-w-xs space-y-3 pt-1">
              <button
                onClick={() => {
                  if (currentStudent) {
                    onNavigate('curriculum');
                  } else {
                    onOpenAuthModal('register');
                  }
                }}
                className="btn-duo-primary w-full py-3.5 px-6 text-sm"
              >
                EMPIEZA AHORA
              </button>

              <button
                onClick={() => onNavigate('playground')}
                className="btn-duo-secondary w-full py-3.5 px-6 text-sm"
              >
                EXPLORAR LIENZO LIBRE
              </button>

              <button
                onClick={() => onNavigate('teacher')}
                className="btn-duo-neutral w-full py-3 px-6 text-xs flex items-center justify-center gap-2"
              >
                <GraduationCap className="w-4 h-4 text-[#A50076]" />
                <span>PANEL DOCENTE</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Course Modules Bar */}
      <footer className="w-full border-t-2 border-[#E5E5E5] bg-[#FFFFFF] py-5 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-2.5 sm:gap-4">
          {courseModules.map((mod, idx) => (
            <button
              key={idx}
              onClick={() => onNavigate('curriculum')}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl hover:bg-[#F7F7F7] transition text-xs sm:text-sm font-display font-extrabold text-[#333333]"
            >
              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] flex items-center justify-center shrink-0">
                {mod.icon}
              </span>
              <span>{mod.label}</span>
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
};
