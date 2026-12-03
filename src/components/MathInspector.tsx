import React, { useState } from 'react';
import { Calculator, CheckCircle2, Layers, Table } from 'lucide-react';
import {
  AlgorithmStepLog,
  HomogeneousMatrix3x3,
  MatrixLogEntry,
  PolygonVertex2D,
} from '../types/framebuffer';
import { ChallengeDefinition } from '../types/challenge';

interface MathInspectorProps {
  challenge: ChallengeDefinition;
  steps: AlgorithmStepLog[];
  activeStep?: number | null;
  onSelectStep?: (stepNumber: number) => void;
  matrix3x3: HomogeneousMatrix3x3 | null;
  matrixLogs?: MatrixLogEntry[];
  transformedVertices: PolygonVertex2D[];
}

export const MathInspector: React.FC<MathInspectorProps> = ({
  challenge,
  steps,
  activeStep = null,
  onSelectStep,
  matrix3x3,
  matrixLogs = [],
  transformedVertices,
}) => {
  const [sandboxTx, setSandboxTx] = useState(6);
  const [sandboxTy, setSandboxTy] = useState(5);
  const [sandboxSx, setSandboxSx] = useState(2);
  const [sandboxSy, setSandboxSy] = useState(2);
  const [sandboxAngleDeg, setSandboxAngleDeg] = useState(0);

  const columns =
    challenge.stepColumns ||
    (steps.length > 0
      ? Object.keys(steps[0]).map((k) => ({ key: k, label: k, highlight: false }))
      : []);

  const rad = (sandboxAngleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  const liveMatrix: HomogeneousMatrix3x3 = [
    [
      Number((sandboxSx * cosA).toFixed(3)),
      Number((-sandboxSy * sinA).toFixed(3)),
      sandboxTx,
    ],
    [
      Number((sandboxSx * sinA).toFixed(3)),
      Number((sandboxSy * cosA).toFixed(3)),
      sandboxTy,
    ],
    [0, 0, 1],
  ];

  const activeMatrix = matrix3x3 || [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  const isExpectedMatrixMatch =
    challenge.expectedMatrix &&
    matrix3x3 &&
    challenge.expectedMatrix.every((row, r) =>
      row.every((val, c) => Math.abs(val - matrix3x3[r][c]) < 1e-3)
    );

  // Active highlighted row index (0-based) corresponding to activeStep (1-based count)
  const highlightedStepIdx =
    activeStep !== null && activeStep > 0 ? activeStep - 1 : null;

  return (
    <div className="h-full flex flex-col bg-[#FFFFFF] overflow-y-auto p-4 space-y-4 text-xs">
      {/* Mode A: Logged Intermediate Matrices (fb.log_matrix) */}
      {(challenge.inspectorMode === 'matrix' || matrixLogs.length > 0 || matrix3x3) && (
        <div className="space-y-4">
          {matrixLogs.length > 0 ? (
            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-display font-extrabold text-[#333333] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#A50076]" />
                  Matrices Intermedias (fb.log_matrix)
                </h3>
                {isExpectedMatrixMatch && (
                  <span className="text-[11px] font-display font-extrabold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Matriz Final Correcta
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {matrixLogs.map((entry, idx) => {
                  const isHighlighted =
                    highlightedStepIdx !== null && entry.stepIndex === highlightedStepIdx;
                  return (
                    <div
                      key={`${entry.label}-${idx}`}
                      className={`p-3 rounded-xl border transition ${
                        isHighlighted
                          ? 'bg-[#FDF2F8] border-[#A50076]'
                          : 'bg-[#FFFFFF] border-[#E5E5E5]'
                      }`}
                    >
                      <div className="text-[11px] font-display font-extrabold text-[#A50076] mb-2">
                        {entry.label}
                      </div>
                      <div className="flex justify-center">
                        <div className="px-3 py-1.5 border-l-4 border-r-4 border-[#A50076] rounded-md bg-[#F7F7F7] grid grid-cols-3 gap-x-5 gap-y-1 text-center font-mono text-xs">
                          {entry.matrix.map((row, rIdx) =>
                            row.map((val, cIdx) => (
                              <span
                                key={`${rIdx}-${cIdx}`}
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  rIdx < 2 && cIdx === 2
                                    ? 'text-[#F59E0B]'
                                    : rIdx < 2 && rIdx === cIdx
                                    ? 'text-[#A50076]'
                                    : 'text-[#333333]'
                                }`}
                              >
                                {val}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5]">
                  <div className="text-[#6B7280] mb-1">Vértices Base:</div>
                  <div className="text-[#333333] font-semibold">
                    {challenge.basePolygon
                      ? challenge.basePolygon
                          .map((v, i) => `V${i}(${v.x},${v.y})`)
                          .join(' · ')
                      : 'Polígono base'}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5]">
                  <div className="text-[#6B7280] mb-1">Transformados (M · v):</div>
                  <div className="text-[#A50076] font-bold">
                    {transformedVertices.length > 0
                      ? transformedVertices
                          .map((v, i) => `V'${i}(${v.x},${v.y})`)
                          .join(' · ')
                      : 'Ejecuta para calcular'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] space-y-3">
              <h3 className="font-display font-extrabold text-[#333333] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#A50076]" />
                Matriz Homogénea 3×3
              </h3>
              <div className="flex items-center justify-center py-2">
                <div className="px-4 py-2 border-l-4 border-r-4 border-[#A50076] rounded-lg bg-[#FFFFFF] grid grid-cols-3 gap-x-6 gap-y-2 text-center font-mono text-xs">
                  {activeMatrix.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <div key={`${rIdx}-${cIdx}`} className="font-bold text-[#333333]">
                        {val}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Interactive Real-time 3x3 Homogeneous Matrix Simulator */}
          <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] space-y-3">
            <h3 className="font-display font-extrabold text-[#333333] flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[#A50076]" />
              Simulador en Vivo: M = T(tx, ty) · R(θ) · S(sx, sy)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
              <label className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex flex-col gap-1">
                <span className="text-[#A50076] font-bold">tx: {sandboxTx}</span>
                <input
                  type="range"
                  min={-10}
                  max={15}
                  step={1}
                  value={sandboxTx}
                  onChange={(e) => setSandboxTx(Number(e.target.value))}
                  className="accent-[#A50076]"
                />
              </label>

              <label className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex flex-col gap-1">
                <span className="text-[#A50076] font-bold">ty: {sandboxTy}</span>
                <input
                  type="range"
                  min={-10}
                  max={15}
                  step={1}
                  value={sandboxTy}
                  onChange={(e) => setSandboxTy(Number(e.target.value))}
                  className="accent-[#A50076]"
                />
              </label>

              <label className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex flex-col gap-1">
                <span className="text-[#10B981] font-bold">sx: {sandboxSx}</span>
                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.5}
                  value={sandboxSx}
                  onChange={(e) => setSandboxSx(Number(e.target.value))}
                  className="accent-[#10B981]"
                />
              </label>

              <label className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex flex-col gap-1">
                <span className="text-[#10B981] font-bold">sy: {sandboxSy}</span>
                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.5}
                  value={sandboxSy}
                  onChange={(e) => setSandboxSy(Number(e.target.value))}
                  className="accent-[#10B981]"
                />
              </label>

              <label className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex flex-col gap-1 col-span-2 sm:col-span-1">
                <span className="text-[#F59E0B] font-bold">θ: {sandboxAngleDeg}°</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={sandboxAngleDeg}
                  onChange={(e) => setSandboxAngleDeg(Number(e.target.value))}
                  className="accent-[#F59E0B]"
                />
              </label>
            </div>

            <div className="flex items-center justify-center pt-1">
              <div className="px-4 py-2 border-l-4 border-r-4 border-[#333333] rounded-lg bg-[#FFFFFF] grid grid-cols-3 gap-x-6 gap-y-1.5 text-center font-mono text-xs">
                {liveMatrix.map((row, rIdx) =>
                  row.map((val, cIdx) => (
                    <span key={`live-${rIdx}-${cIdx}`} className="text-[#333333] font-bold">
                      {val}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode B: Step-by-Step Decision Parameter Table synced with MEIV-MC Step Player */}
      <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] flex-1 flex flex-col min-h-[220px]">
        <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
          <h3 className="font-display font-extrabold text-[#333333] flex items-center gap-1.5">
            <Table className="w-4 h-4 text-[#A50076]" />
            Trazas del Algoritmo (fb.log_step)
          </h3>
          <span className="text-[11px] font-mono font-bold text-[#6B7280]">
            {highlightedStepIdx !== null
              ? `Paso activo: ${highlightedStepIdx + 1}/${steps.length}`
              : `${steps.length} iteraciones`}
          </span>
        </div>

        {steps.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center p-6 border-2 border-dashed border-[#E5E5E5] bg-[#FFFFFF] rounded-2xl text-[#6B7280]">
            <div>
              <p className="font-display font-extrabold text-[#333333] mb-1">
                Sin pasos registrados todavía
              </p>
              <p className="text-xs">
                Pulsa <strong className="text-[#A50076]">COMPROBAR / EJECUTAR</strong> para inspeccionar variables como <code className="text-[#A50076] font-bold">p_k</code> y reproducirlas paso a paso.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl bg-[#FFFFFF]">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-[#F7F7F7] text-[#6B7280] border-b border-[#E5E5E5]">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`py-2 px-3 font-bold ${
                        col.highlight ? 'text-[#A50076]' : ''
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {steps.map((step, idx) => {
                  const isActiveRow = highlightedStepIdx === idx;
                  return (
                    <tr
                      key={idx}
                      onClick={() => onSelectStep?.(idx + 1)}
                      className={`cursor-pointer transition-colors ${
                        isActiveRow
                          ? 'bg-[#FDF2F8] ring-1 ring-inset ring-[#A50076]'
                          : 'hover:bg-[#F7F7F7]'
                      }`}
                    >
                      {columns.map((col) => {
                        const val = step[col.key];
                        const isNegativePk =
                          col.key === 'pk' && typeof val === 'number' && val < 0;
                        const isPositivePk =
                          col.key === 'pk' && typeof val === 'number' && val >= 0;

                        return (
                          <td
                            key={col.key}
                            className={`py-1.5 px-3 ${
                              isActiveRow
                                ? 'text-[#A50076] font-black'
                                : isPositivePk
                                ? 'text-[#10B981] font-bold'
                                : isNegativePk
                                ? 'text-[#F59E0B] font-bold'
                                : col.highlight
                                ? 'text-[#A50076] font-semibold'
                                : 'text-[#333333]'
                            }`}
                          >
                            {val !== undefined ? String(val) : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
