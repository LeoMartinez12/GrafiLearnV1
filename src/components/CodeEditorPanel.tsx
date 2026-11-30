import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  FileCode,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ExecutionResult, ValidationReport } from '../types/framebuffer';
import { CodeExampleSnippet } from '../types/challenge';

interface CodeEditorPanelProps {
  code: string;
  onChangeCode: (value: string) => void;
  onLoadSolution: () => void;
  quickExamples?: CodeExampleSnippet[];
  teacherMode: boolean;
  executionResult: ExecutionResult | null;
  validationReport: ValidationReport | null;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  code,
  onChangeCode,
  onLoadSolution,
  quickExamples = [],
  teacherMode,
  executionResult,
  validationReport,
}) => {
  const [consoleTab, setConsoleTab] = useState<'stdout' | 'stderr'>('stdout');
  const [consoleOpen, setConsoleOpen] = useState<boolean>(true);

  const hasErrors = Boolean(executionResult?.stderr || executionResult?.error);

  useEffect(() => {
    if (executionResult?.stderr || executionResult?.error) {
      setConsoleTab('stderr');
      setConsoleOpen(true);
    } else if (executionResult) {
      setConsoleTab('stdout');
    }
  }, [executionResult]);

  return (
    <section className="h-full flex flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden">
      {/* Light Card Header */}
      <div className="h-12 px-4 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#FDF2F8] flex items-center justify-center text-[#A50076]">
            <Code2 className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono font-bold text-[#333333]">
            algoritmo.py
          </span>

          {/* Quick Examples Selector */}
          {quickExamples.length > 0 && (
            <div className="hidden sm:flex items-center gap-1 ml-2">
              <FileCode className="w-3.5 h-3.5 text-[#6B7280]" />
              <select
                aria-label="Selector de Ejemplos Rápidos"
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  if (!Number.isNaN(idx) && quickExamples[idx]) {
                    onChangeCode(quickExamples[idx].code);
                  }
                  e.target.value = '';
                }}
                defaultValue=""
                className="bg-[#F7F7F7] border border-[#E5E5E5] text-[#333333] text-xs font-display font-bold rounded-xl px-2.5 py-1 focus:outline-none focus:border-[#A50076]"
              >
                <option value="" disabled>
                  Ejemplos rápidos...
                </option>
                {quickExamples.map((ex, idx) => (
                  <option key={idx} value={idx}>
                    {ex.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {teacherMode && (
            <button
              onClick={onLoadSolution}
              title="Cargar solución 100% verificada (Modo Docente)"
              className="px-3 py-1 rounded-xl text-xs font-display font-extrabold uppercase bg-[#FDF2F8] hover:bg-[#FBCFE8]/50 text-[#A50076] border border-[#FBCFE8] flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cargar Solución</span>
            </button>
          )}
        </div>
      </div>

      {/* Light Theme Monaco Python Editor */}
      <div className="flex-1 min-h-0 relative bg-[#FFFFFF]">
        <Editor
          height="100%"
          defaultLanguage="python"
          theme="light"
          value={code}
          onChange={(val) => onChangeCode(val ?? '')}
          options={{
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbersMinChars: 3,
            padding: { top: 14, bottom: 14 },
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            renderLineHighlight: 'all',
          }}
        />
      </div>

      {/* Collapsible Light Output Console */}
      <div
        className={`${
          consoleOpen ? 'h-40' : 'h-10'
        } bg-[#F7F7F7] border-t-2 border-[#E5E5E5] flex flex-col shrink-0 transition-all`}
      >
        <div className="h-10 px-3 border-b border-[#E5E5E5] bg-[#FFFFFF] flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setConsoleTab('stdout');
                setConsoleOpen(true);
              }}
              className={`px-2.5 py-1 rounded-xl font-display font-extrabold text-xs flex items-center gap-1.5 transition ${
                consoleTab === 'stdout'
                  ? 'bg-[#FDF2F8] text-[#A50076]'
                  : 'text-[#6B7280] hover:text-[#333333]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-[#A50076]" />
              <span>Salida (stdout)</span>
            </button>

            <button
              onClick={() => {
                setConsoleTab('stderr');
                setConsoleOpen(true);
              }}
              className={`px-2.5 py-1 rounded-xl font-display font-extrabold text-xs flex items-center gap-1.5 transition ${
                consoleTab === 'stderr'
                  ? 'bg-[#FEF2F2] text-[#EF4444]'
                  : hasErrors
                  ? 'text-[#EF4444] bg-[#FEF2F2]'
                  : 'text-[#6B7280] hover:text-[#333333]'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 text-[#EF4444]" />
              <span>Errores (stderr)</span>
              {hasErrors && (
                <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {executionResult && (
              <span className="text-[11px] font-mono text-[#6B7280] bg-[#F7F7F7] px-2 py-0.5 rounded-lg border border-[#E5E5E5] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#A50076]" />
                {executionResult.executionTimeMs} ms
              </span>
            )}
            {validationReport && (
              <span
                className={`text-[11px] font-display font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                  validationReport.isPassed
                    ? 'bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0]'
                    : 'bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A]'
                }`}
              >
                {validationReport.isPassed ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <AlertTriangle className="w-3 h-3" />
                )}
                {validationReport.accuracy}%
              </span>
            )}

            <button
              onClick={() => setConsoleOpen((o) => !o)}
              className="p-1 rounded-lg hover:bg-[#F7F7F7] text-[#6B7280]"
              title={consoleOpen ? 'Colapsar consola' : 'Expandir consola'}
            >
              {consoleOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {consoleOpen && (
          <div className="flex-1 p-3 overflow-y-auto font-mono text-xs bg-[#F7F7F7]">
            {!executionResult ? (
              <p className="text-[#6B7280] italic">
                Pulsa &quot;COMPROBAR / EJECUTAR&quot; abajo a la derecha para correr tu algoritmo en Python y validar el Framebuffer.
              </p>
            ) : consoleTab === 'stdout' ? (
              executionResult.stdout ? (
                <pre className="text-[#333333] whitespace-pre-wrap leading-relaxed">
                  {executionResult.stdout}
                </pre>
              ) : (
                <p className="text-[#10B981] font-semibold">
                  ✓ Ejecución completada en {executionResult.executionTimeMs} ms ({executionResult.pixels.length} píxeles activos, {executionResult.steps.length} pasos en fb.log_step).
                </p>
              )
            ) : executionResult.stderr ? (
              <pre className="text-[#EF4444] bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-2.5 whitespace-pre-wrap leading-relaxed">
                {executionResult.stderr}
              </pre>
            ) : (
              <p className="text-[#10B981] font-semibold">
                ✓ Sin errores reportados en stderr.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
