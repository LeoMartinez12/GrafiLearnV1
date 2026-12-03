import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Grid,
  Layers,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PixelCell, PixelTraceEvent, ValidationReport } from '../types/framebuffer';

interface FramebufferCanvasProps {
  gridWidth: number;
  gridHeight: number;
  studentPixels: PixelCell[];
  pixelTrace?: PixelTraceEvent[];
  totalSteps?: number;
  activeStep?: number | null;
  onActiveStepChange?: (step: number | null) => void;
  expectedPixels?: PixelCell[];
  validationReport?: ValidationReport | null;
  onChangeGridSize?: (size: number) => void;
  allowedGridSizes?: number[];
  showOracleControls?: boolean;
}

function parseColorRgba(colorStr: string): [number, number, number, number] {
  const clean = colorStr.trim();

  // Support rgba(r, g, b, a) and rgb(r, g, b)
  const rgbaMatch = clean.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i
  );
  if (rgbaMatch) {
    const r = Math.min(255, Math.max(0, parseInt(rgbaMatch[1], 10)));
    const g = Math.min(255, Math.max(0, parseInt(rgbaMatch[2], 10)));
    const b = Math.min(255, Math.max(0, parseInt(rgbaMatch[3], 10)));
    const a = rgbaMatch[4] !== undefined ? Math.min(1, Math.max(0, parseFloat(rgbaMatch[4]))) : 1;
    return [r, g, b, a];
  }

  // Support #RGB, #RRGGBB, #RRGGBBAA
  const hex = clean.replace('#', '');
  if (hex.length === 3) {
    return [
      parseInt(hex[0] + hex[0], 16) || 0,
      parseInt(hex[1] + hex[1], 16) || 0,
      parseInt(hex[2] + hex[2], 16) || 0,
      1,
    ];
  }
  if (hex.length === 8) {
    return [
      parseInt(hex.slice(0, 2), 16) || 0,
      parseInt(hex.slice(2, 4), 16) || 0,
      parseInt(hex.slice(4, 6), 16) || 0,
      (parseInt(hex.slice(6, 8), 16) || 255) / 255,
    ];
  }
  const num = parseInt(hex, 16);
  if (Number.isNaN(num)) return [165, 0, 118, 1];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 1];
}

export const FramebufferCanvas: React.FC<FramebufferCanvasProps> = ({
  gridWidth,
  gridHeight,
  studentPixels,
  pixelTrace = [],
  totalSteps = 0,
  activeStep = null,
  onActiveStepChange,
  expectedPixels = [],
  validationReport = null,
  onChangeGridSize,
  allowedGridSizes = [32, 48],
  showOracleControls = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showDiff, setShowDiff] = useState(false);
  const [showOracleGhost, setShowOracleGhost] = useState(false);
  const [zoom, setZoom] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    color: string | null;
    rgba: [number, number, number, number] | null;
    memoryIndex: number;
    diffStatus?: string;
  } | null>(null);

  // Determine playback step upper bound (prefer logged steps N, fallback to pixelTrace length)
  const useStepLogTimeline = totalSteps > 0;
  const maxPlaybackStep = useStepLogTimeline ? totalSteps : pixelTrace.length;
  const currentStepValue =
    activeStep === null ? maxPlaybackStep : Math.min(activeStep, maxPlaybackStep);

  // Stop auto-play when execution changes
  useEffect(() => {
    setIsPlaying(false);
  }, [studentPixels, totalSteps]);

  // Step-by-Step Auto-Play interval
  useEffect(() => {
    if (!isPlaying || maxPlaybackStep <= 0) return;
    const timer = window.setInterval(() => {
      if (!onActiveStepChange) return;
      const next = (activeStep === null ? 0 : activeStep) + 1;
      if (next >= maxPlaybackStep) {
        onActiveStepChange(maxPlaybackStep);
        setIsPlaying(false);
      } else {
        onActiveStepChange(next);
      }
    }, Math.max(70, Math.min(260, Math.round(2400 / Math.max(1, maxPlaybackStep)))));
    return () => window.clearInterval(timer);
  }, [isPlaying, activeStep, maxPlaybackStep, onActiveStepChange]);

  // Compute pixels visible up to the current playback step
  const displayedPixels = useMemo(() => {
    if (
      activeStep === null ||
      activeStep >= maxPlaybackStep ||
      pixelTrace.length === 0
    ) {
      return studentPixels;
    }

    if (activeStep <= 0) return [];

    const map = new Map<string, PixelCell>();
    if (useStepLogTimeline) {
      // Include every pixel drawn during or before stepIndex < activeStep
      for (const ev of pixelTrace) {
        if (ev.stepIndex < activeStep) {
          map.set(`${ev.x},${ev.y}`, { x: ev.x, y: ev.y, color: ev.color });
        }
      }
    } else {
      for (let i = 0; i < Math.min(activeStep, pixelTrace.length); i++) {
        const ev = pixelTrace[i];
        map.set(`${ev.x},${ev.y}`, { x: ev.x, y: ev.y, color: ev.color });
      }
    }
    return Array.from(map.values());
  }, [activeStep, maxPlaybackStep, pixelTrace, studentPixels, useStepLogTimeline]);

  // Highlight last written pixel in current step during playback
  const latestTracePixel = useMemo(() => {
    if (activeStep === null || activeStep <= 0 || activeStep >= maxPlaybackStep) return null;
    if (pixelTrace.length === 0) return null;
    if (useStepLogTimeline) {
      for (let i = pixelTrace.length - 1; i >= 0; i--) {
        if (pixelTrace[i].stepIndex === activeStep - 1) {
          return pixelTrace[i];
        }
      }
      return null;
    }
    return pixelTrace[Math.min(activeStep - 1, pixelTrace.length - 1)] || null;
  }, [activeStep, maxPlaybackStep, pixelTrace, useStepLogTimeline]);

  const studentPixelMap = useMemo(() => {
    const map = new Map<string, PixelCell>();
    for (const p of displayedPixels) {
      map.set(`${p.x},${p.y}`, p);
    }
    return map;
  }, [displayedPixels]);

  const expectedPixelMap = useMemo(() => {
    const map = new Map<string, PixelCell>();
    for (const p of expectedPixels) {
      map.set(`${p.x},${p.y}`, p);
    }
    return map;
  }, [expectedPixels]);

  const baseCellSize =
    gridWidth <= 24 ? 18 : gridWidth <= 32 ? 14 : gridWidth <= 48 ? 10 : 8;
  const cellSize = Math.max(6, Math.round(baseCellSize * zoom));
  const axisMargin = 28;
  const canvasWidth = gridWidth * cellSize + axisMargin;
  const canvasHeight = gridHeight * cellSize + axisMargin;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const offscreen = document.createElement('canvas');
    offscreen.width = gridWidth;
    offscreen.height = gridHeight;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const imageData = offCtx.createImageData(gridWidth, gridHeight);
    const buffer = imageData.data;

    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        const canvasRow = gridHeight - 1 - y;
        const idx = (canvasRow * gridWidth + x) * 4;
        const key = `${x},${y}`;

        const isEven = (x + y) % 2 === 0;
        const bgR = isEven ? 255 : 247;
        const bgG = isEven ? 255 : 247;
        const bgB = isEven ? 255 : 247;

        let r = bgR;
        let g = bgG;
        let b = bgB;

        if (showDiff && validationReport) {
          const diffCell = validationReport.diffMap.get(key);
          if (diffCell) {
            if (diffCell.status === 'match') {
              [r, g, b] = [16, 185, 129]; // Coincidente (#10B981)
            } else if (diffCell.status === 'extra') {
              [r, g, b] = [239, 68, 68]; // Excedente (#EF4444)
            } else if (diffCell.status === 'missing') {
              [r, g, b] = [253, 224, 71]; // Omitido (Amarillo)
            }
          }
        } else {
          const studentPx = studentPixelMap.get(key);
          const oraclePx = expectedPixelMap.get(key);
          if (studentPx) {
            const [sr, sg, sb, sa] = parseColorRgba(studentPx.color);
            // Alpha blending over light checkerboard background
            r = Math.round(sr * sa + bgR * (1 - sa));
            g = Math.round(sg * sa + bgG * (1 - sa));
            b = Math.round(sb * sa + bgB * (1 - sa));
          } else if (showOracleGhost && oraclePx) {
            const [or, og, ob] = parseColorRgba(oraclePx.color);
            r = Math.round(bgR * 0.78 + or * 0.22);
            g = Math.round(bgG * 0.78 + og * 0.22);
            b = Math.round(bgB * 0.78 + ob * 0.22);
          }
        }

        buffer[idx] = r;
        buffer[idx + 1] = g;
        buffer[idx + 2] = b;
        buffer[idx + 3] = 255;
      }
    }

    offCtx.putImageData(imageData, 0, 0);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      offscreen,
      0,
      0,
      gridWidth,
      gridHeight,
      axisMargin,
      0,
      gridWidth * cellSize,
      gridHeight * cellSize
    );

    if (showGrid) {
      ctx.strokeStyle = '#E5E5E5';
      ctx.lineWidth = 1;

      for (let x = 0; x <= gridWidth; x++) {
        const px = axisMargin + x * cellSize + 0.5;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, gridHeight * cellSize);
        ctx.stroke();
      }

      for (let y = 0; y <= gridHeight; y++) {
        const py = y * cellSize + 0.5;
        ctx.beginPath();
        ctx.moveTo(axisMargin, py);
        ctx.lineTo(axisMargin + gridWidth * cellSize, py);
        ctx.stroke();
      }
    }

    if (showDiff && validationReport) {
      for (const diffCell of validationReport.diffMap.values()) {
        if (diffCell.status === 'missing') {
          const canvasCol = diffCell.x;
          const canvasRow = gridHeight - 1 - diffCell.y;
          const rx = axisMargin + canvasCol * cellSize;
          const ry = canvasRow * cellSize;
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.strokeRect(rx + 1.5, ry + 1.5, cellSize - 3, cellSize - 3);
        }
      }
    }

    // Highlight active playback pixel in amber ring
    if (latestTracePixel && !showDiff) {
      const rx = axisMargin + latestTracePixel.x * cellSize;
      const ry = (gridHeight - 1 - latestTracePixel.y) * cellSize;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx + 1, ry + 1, cellSize - 2, cellSize - 2);
    }

    ctx.fillStyle = '#6B7280';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const stepLabel = gridWidth >= 48 ? 8 : gridWidth >= 32 ? 4 : 2;

    for (let x = 0; x < gridWidth; x += stepLabel) {
      const cx = axisMargin + x * cellSize + cellSize / 2;
      const cy = gridHeight * cellSize + axisMargin / 2;
      ctx.fillText(String(x), cx, cy);
    }

    for (let y = 0; y < gridHeight; y += stepLabel) {
      const canvasRow = gridHeight - 1 - y;
      const cx = axisMargin / 2;
      const cy = canvasRow * cellSize + cellSize / 2;
      ctx.fillText(String(y), cx, cy);
    }

    if (hoverInfo) {
      const canvasCol = hoverInfo.x;
      const canvasRow = gridHeight - 1 - hoverInfo.y;
      const rx = axisMargin + canvasCol * cellSize;
      const ry = canvasRow * cellSize;
      ctx.strokeStyle = '#A50076';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 1, ry + 1, cellSize - 2, cellSize - 2);
    }
  }, [
    gridWidth,
    gridHeight,
    cellSize,
    canvasWidth,
    canvasHeight,
    studentPixelMap,
    expectedPixelMap,
    showGrid,
    showDiff,
    showOracleGhost,
    validationReport,
    hoverInfo,
    latestTracePixel,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const localX = (e.clientX - rect.left) * scaleX - axisMargin;
    const localY = (e.clientY - rect.top) * scaleY;

    const col = Math.floor(localX / cellSize);
    const row = Math.floor(localY / cellSize);

    if (col >= 0 && col < gridWidth && row >= 0 && row < gridHeight) {
      const cartesianX = col;
      const cartesianY = gridHeight - 1 - row;
      const key = `${cartesianX},${cartesianY}`;
      const studentPx = studentPixelMap.get(key);
      const diffCell = validationReport?.diffMap.get(key);

      let diffLabel: string | undefined;
      if (diffCell) {
        if (diffCell.status === 'match') diffLabel = 'Coincidente';
        if (diffCell.status === 'extra') diffLabel = 'Excedente';
        if (diffCell.status === 'missing') diffLabel = 'Omitido';
      }

      setHoverInfo({
        x: cartesianX,
        y: cartesianY,
        color: studentPx ? studentPx.color : null,
        rgba: studentPx ? parseColorRgba(studentPx.color) : null,
        memoryIndex: (cartesianY * gridWidth + cartesianX) * 4,
        diffStatus: diffLabel,
      });
    } else {
      setHoverInfo(null);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `grafilearn-framebuffer-${gridWidth}x${gridHeight}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="h-full flex flex-col bg-[#FFFFFF] overflow-hidden">
      {/* Top Canvas Controls Bar */}
      <div className="px-3 py-2 bg-[#F7F7F7] border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setShowGrid((g) => !g)}
            className={`px-2.5 py-1 rounded-xl text-xs font-display font-extrabold border flex items-center gap-1.5 transition ${
              showGrid
                ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                : 'bg-[#FFFFFF] text-[#6B7280] border-[#E5E5E5]'
            }`}
            title="Activar/Desactivar rejilla discreta"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Rejilla</span>
          </button>

          {showOracleControls && (
            <>
              <button
                onClick={() => setShowDiff((d) => !d)}
                className={`px-2.5 py-1 rounded-xl text-xs font-display font-extrabold border flex items-center gap-1.5 transition ${
                  showDiff
                    ? 'bg-[#FFFBEB] text-[#F59E0B] border-[#F59E0B]'
                    : 'bg-[#FFFFFF] text-[#333333] border-[#E5E5E5] hover:bg-[#F7F7F7]'
                }`}
                title="Modo Diff (Etapa 5 MEIV-MC): Verde=Coincidente, Amarillo=Omitido, Rojo=Excedente"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Modo Diff</span>
              </button>

              <button
                onClick={() => setShowOracleGhost((g) => !g)}
                disabled={showDiff}
                className={`px-2.5 py-1 rounded-xl text-xs font-display font-extrabold border flex items-center gap-1.5 transition disabled:opacity-40 ${
                  showOracleGhost
                    ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                    : 'bg-[#FFFFFF] text-[#6B7280] border-[#E5E5E5]'
                }`}
                title="Mostrar guía esperada del Oráculo"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Guía</span>
              </button>
            </>
          )}

          {onChangeGridSize && (
            <div className="flex items-center gap-1 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl px-2 py-0.5 text-xs font-mono">
              <Maximize2 className="w-3 h-3 text-[#A50076]" />
              <select
                aria-label="Resolución del Framebuffer"
                value={gridWidth}
                onChange={(e) => onChangeGridSize(Number(e.target.value))}
                className="bg-transparent text-[#333333] font-bold focus:outline-none text-xs"
              >
                {allowedGridSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}×{sz} px
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl px-1.5 py-0.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              className="p-1 text-[#6B7280] hover:text-[#333333]"
              title="Alejar Framebuffer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold text-[#333333] px-1">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.25).toFixed(2))))}
              className="p-1 text-[#6B7280] hover:text-[#333333]"
              title="Acercar Framebuffer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleDownloadPng}
            title="Descargar captura PNG del Framebuffer"
            className="p-1.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F7F7F7] text-[#333333] border border-[#E5E5E5] transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MEIV-MC Stage 5: Explicit Oracle Diagnosis Banner (Coincidentes / Omitidos / Excedentes) */}
      {showOracleControls && validationReport && (
        <div className="px-3 py-2 bg-[#FFFFFF] border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`font-display font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
              validationReport.isPassed
                ? 'bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0]'
                : 'bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A]'
            }`}
          >
            {validationReport.isPassed && <CheckCircle2 className="w-3.5 h-3.5" />}
            Precisión: {validationReport.accuracy}%
          </span>

          <div className="flex items-center gap-2.5 text-[11px] font-display font-bold flex-wrap">
            <span className="flex items-center gap-1 text-[#10B981]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981] inline-block" />
              Coincidentes: {validationReport.matchedCount}
            </span>
            <span className="flex items-center gap-1 text-[#F59E0B]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FDE047] border border-[#F59E0B] inline-block" />
              Omitidos: {validationReport.missingCount}
            </span>
            <span className="flex items-center gap-1 text-[#EF4444]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444] inline-block" />
              Excedentes: {validationReport.extraCount}
            </span>
          </div>
        </div>
      )}

      {/* MEIV-MC Stage 4: Step-by-Step Playback Controls Bar */}
      {maxPlaybackStep > 0 && onActiveStepChange && (
        <div className="px-3 py-2 bg-[#FDF2F8]/70 border-b border-[#FBCFE8] flex items-center gap-2 text-xs shrink-0">
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => {
                setIsPlaying(false);
                onActiveStepChange(Math.max(0, currentStepValue - 1));
              }}
              disabled={currentStepValue <= 0}
              title="Paso anterior"
              aria-label="Paso anterior"
              className="p-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E5E5] text-[#333333] hover:border-[#A50076] disabled:opacity-40"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                if (isPlaying) {
                  setIsPlaying(false);
                } else {
                  if (currentStepValue >= maxPlaybackStep) {
                    onActiveStepChange(0);
                  }
                  setIsPlaying(true);
                }
              }}
              title={isPlaying ? 'Pausar reproducción' : 'Reproducir paso a paso'}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
              className="p-1.5 rounded-lg bg-[#A50076] text-white hover:bg-[#8C0064]"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                onActiveStepChange(Math.min(maxPlaybackStep, currentStepValue + 1));
              }}
              disabled={currentStepValue >= maxPlaybackStep}
              title="Paso siguiente"
              aria-label="Paso siguiente"
              className="p-1.5 rounded-lg bg-[#FFFFFF] border border-[#E5E5E5] text-[#333333] hover:border-[#A50076] disabled:opacity-40"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <input
            type="range"
            min={0}
            max={maxPlaybackStep}
            value={currentStepValue}
            onChange={(e) => {
              setIsPlaying(false);
              onActiveStepChange(Number(e.target.value));
            }}
            aria-label="Control deslizante de reproducción paso a paso"
            className="flex-1 accent-[#A50076] h-2 cursor-pointer"
          />

          <span className="font-mono font-bold text-[11px] text-[#A50076] bg-[#FFFFFF] border border-[#FBCFE8] px-2 py-0.5 rounded-lg shrink-0">
            Paso {currentStepValue}/{maxPlaybackStep}
          </span>
        </div>
      )}

      {/* Main Framebuffer Interactive Viewport */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-2.5 sm:p-4 bg-[#F7F7F7]">
        <div className="relative max-w-full rounded-2xl overflow-hidden border-2 border-[#E5E5E5] bg-[#FFFFFF] p-2 sm:p-2.5 shadow-sm">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverInfo(null)}
            className="cursor-crosshair block max-w-full h-auto"
          />
        </div>
      </div>

      {/* Hardware Framebuffer HUD Footer */}
      <div className="px-3 py-2 bg-[#FFFFFF] border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        {hoverInfo ? (
          <div className="flex items-center gap-2.5 text-[#333333] flex-wrap">
            <span className="text-[#A50076] font-bold">
              (x: {hoverInfo.x}, y: {hoverInfo.y})
            </span>
            <span className="text-[#6B7280]">Idx[{hoverInfo.memoryIndex}]</span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm border border-[#E5E5E5] inline-block"
                style={{ backgroundColor: hoverInfo.color || '#FFFFFF' }}
              />
              {hoverInfo.color && hoverInfo.rgba
                ? `RGBA(${hoverInfo.rgba[0]},${hoverInfo.rgba[1]},${hoverInfo.rgba[2]},${hoverInfo.rgba[3]})`
                : 'Vacío'}
            </span>
            {hoverInfo.diffStatus && (
              <span className="text-[#A50076] font-bold">· {hoverInfo.diffStatus}</span>
            )}
          </div>
        ) : (
          <span className="text-[#6B7280]">
            Pasa el cursor sobre la rejilla para inspeccionar (x, y) y RGBA
          </span>
        )}
        <span className="text-[#6B7280] font-semibold">
          {displayedPixels.length} px activos
        </span>
      </div>
    </div>
  );
};
