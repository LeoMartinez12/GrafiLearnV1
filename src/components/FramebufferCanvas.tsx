import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Grid,
  Layers,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PixelCell, ValidationReport } from '../types/framebuffer';

interface FramebufferCanvasProps {
  gridWidth: number;
  gridHeight: number;
  studentPixels: PixelCell[];
  expectedPixels?: PixelCell[];
  validationReport?: ValidationReport | null;
  onChangeGridSize?: (size: number) => void;
  allowedGridSizes?: number[];
  showOracleControls?: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 0;
    const g = parseInt(clean[1] + clean[1], 16) || 0;
    const b = parseInt(clean[2] + clean[2], 16) || 0;
    return [r, g, b];
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [165, 0, 118]; // Default #A50076
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const FramebufferCanvas: React.FC<FramebufferCanvasProps> = ({
  gridWidth,
  gridHeight,
  studentPixels,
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
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    color: string | null;
    rgb: [number, number, number] | null;
    memoryIndex: number;
    diffStatus?: string;
  } | null>(null);

  const studentPixelMap = useMemo(() => {
    const map = new Map<string, PixelCell>();
    for (const p of studentPixels) {
      map.set(`${p.x},${p.y}`, p);
    }
    return map;
  }, [studentPixels]);

  const expectedPixelMap = useMemo(() => {
    const map = new Map<string, PixelCell>();
    for (const p of expectedPixels) {
      map.set(`${p.x},${p.y}`, p);
    }
    return map;
  }, [expectedPixels]);

  const baseCellSize = gridWidth <= 24 ? 18 : gridWidth <= 32 ? 14 : gridWidth <= 48 ? 10 : 8;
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

    // 1. Hardware Framebuffer Simulation via native ImageData / Uint8ClampedArray (Light Surface)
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

        // Clean light checkerboard base (#FFFFFF and #F9FAFB)
        const isEven = (x + y) % 2 === 0;
        let r = isEven ? 255 : 247;
        let g = isEven ? 255 : 247;
        let b = isEven ? 255 : 247;

        if (showDiff && validationReport) {
          const diffCell = validationReport.diffMap.get(key);
          if (diffCell) {
            if (diffCell.status === 'match') {
              [r, g, b] = [16, 185, 129]; // #10B981 Emerald
            } else if (diffCell.status === 'extra') {
              [r, g, b] = [239, 68, 68]; // #EF4444 Red
            } else if (diffCell.status === 'missing') {
              [r, g, b] = [253, 224, 71]; // Soft Amber/Yellow fill for missing
            }
          }
        } else {
          const studentPx = studentPixelMap.get(key);
          const oraclePx = expectedPixelMap.get(key);
          if (studentPx) {
            [r, g, b] = hexToRgb(studentPx.color);
          } else if (showOracleGhost && oraclePx) {
            const [or, og, ob] = hexToRgb(oraclePx.color);
            r = Math.round(r * 0.75 + or * 0.25);
            g = Math.round(g * 0.75 + og * 0.25);
            b = Math.round(b * 0.75 + ob * 0.25);
          }
        }

        buffer[idx] = r;
        buffer[idx + 1] = g;
        buffer[idx + 2] = b;
        buffer[idx + 3] = 255;
      }
    }

    offCtx.putImageData(imageData, 0, 0);

    // Axis gutter light background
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

    // 2. Soft Discrete Grid Lines (#E5E5E5)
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

    // 3. Missing pixel outline markers in Diff Mode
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

    // 4. Cartesian Coordinate Axes Labels (Origin (0,0) at bottom-left)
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

    // 5. Hovered Pixel Cursor Reticle in Brand #A50076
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
        if (diffCell.status === 'match') diffLabel = 'Correcto (Coincide)';
        if (diffCell.status === 'extra') diffLabel = 'Sobrante / Erróneo';
        if (diffCell.status === 'missing') diffLabel = 'Faltante';
      }

      setHoverInfo({
        x: cartesianX,
        y: cartesianY,
        color: studentPx ? studentPx.color : null,
        rgb: studentPx ? hexToRgb(studentPx.color) : null,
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
                title="Modo Diff (Oráculo Visual): Verde=Correcto, Rojo=Sobrante, Amarillo=Faltante"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Modo Diff (Oráculo)</span>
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

        {/* Right Controls: Zoom + Download PNG */}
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

      {/* Oracle Validation Status Banner */}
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

          <div className="flex items-center gap-3 text-[11px] font-display font-bold">
            <span className="flex items-center gap-1 text-[#10B981]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981] inline-block" />
              Correctos: {validationReport.matchedCount}
            </span>
            <span className="flex items-center gap-1 text-[#F59E0B]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FDE047] border border-[#F59E0B] inline-block" />
              Faltantes: {validationReport.missingCount}
            </span>
            <span className="flex items-center gap-1 text-[#EF4444]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444] inline-block" />
              Sobrantes: {validationReport.extraCount}
            </span>
          </div>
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
          <div className="flex items-center gap-3 text-[#333333]">
            <span className="text-[#A50076] font-bold">
              (x: {hoverInfo.x}, y: {hoverInfo.y})
            </span>
            <span className="text-[#6B7280]">
              Idx[{hoverInfo.memoryIndex}]
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm border border-[#E5E5E5] inline-block"
                style={{ backgroundColor: hoverInfo.color || '#FFFFFF' }}
              />
              {hoverInfo.color && hoverInfo.rgb
                ? `${hoverInfo.color} · RGB(${hoverInfo.rgb.join(',')})`
                : 'Vacío (#FFFFFF)'}
            </span>
            {hoverInfo.diffStatus && (
              <span className="text-[#A50076] font-bold">· {hoverInfo.diffStatus}</span>
            )}
          </div>
        ) : (
          <span className="text-[#6B7280]">
            Pasa el cursor sobre la rejilla para ver coordenadas (x, y) y color del píxel
          </span>
        )}
        <span className="text-[#6B7280] font-semibold">
          {studentPixels.length} px activos
        </span>
      </div>
    </div>
  );
};
