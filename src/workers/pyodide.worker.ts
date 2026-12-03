/// <reference lib="webworker" />

const workerCtx = self as unknown as DedicatedWorkerGlobalScope;

interface PyodideInstance {
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (name: string) => unknown;
  };
}

let pyodide: PyodideInstance | null = null;
let isInitializing = false;

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/';
const PYODIDE_MODULE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.mjs';

const textEncoder = new TextEncoder();

async function initializePyodide() {
  if (pyodide || isInitializing) return;
  isInitializing = true;
  workerCtx.postMessage({ type: 'STATUS', status: 'loading' });

  try {
    const pyodideModule = await import(/* @vite-ignore */ PYODIDE_MODULE_URL);
    pyodide = await pyodideModule.loadPyodide({
      indexURL: PYODIDE_INDEX_URL,
    });

    workerCtx.postMessage({ type: 'STATUS', status: 'ready' });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    workerCtx.postMessage({
      type: 'STATUS',
      status: 'error',
      error: `No se pudo inicializar el motor Pyodide (WebAssembly): ${message}`,
    });
  } finally {
    isInitializing = false;
  }
}

function buildPythonHarness(gridWidth: number, gridHeight: number): string {
  return `
import sys
import io
import json
import math

_stdout_buffer = io.StringIO()
_stderr_buffer = io.StringIO()
sys.stdout = _stdout_buffer
sys.stderr = _stderr_buffer

class Framebuffer:
    def __init__(self, width=${gridWidth}, height=${gridHeight}):
        self.width = int(width)
        self.height = int(height)
        self._pixels = {}
        self._pixel_trace = []
        self._steps = []
        self._matrix = None
        self._matrix_logs = []
        self._transformed_vertices = []

    def clear(self):
        """Limpia todos los píxeles, trazas y registros del Framebuffer."""
        self._pixels.clear()
        self._pixel_trace.clear()
        self._steps.clear()
        self._matrix = None
        self._matrix_logs.clear()
        self._transformed_vertices.clear()

    def get_size(self):
        """Retorna la tupla (width, height) de la rejilla discreta activa."""
        return (self.width, self.height)

    def put_pixel(self, x, y, color="#A50076"):
        """Primitiva MEIV-MC principal: enciende el píxel discreto (x, y) con color Hex o RGBA."""
        ix = int(round(x))
        iy = int(round(y))
        if 0 <= ix < self.width and 0 <= iy < self.height:
            col_str = str(color)
            self._pixels[f"{ix},{iy}"] = {
                "x": ix,
                "y": iy,
                "color": col_str
            }
            if len(self._pixel_trace) < 4000:
                self._pixel_trace.append({
                    "x": ix,
                    "y": iy,
                    "color": col_str,
                    "stepIndex": len(self._steps)
                })

    def set_pixel(self, x, y, color="#A50076"):
        """Alias compatible hacia atrás de put_pixel(x, y, color)."""
        self.put_pixel(x, y, color)

    def get_pixel(self, x, y):
        """Obtiene el color del píxel (x, y) o None si está apagado."""
        ix = int(round(x))
        iy = int(round(y))
        cell = self._pixels.get(f"{ix},{iy}")
        return cell["color"] if cell else None

    def log_step(self, step_info):
        """Registra un diccionario con variables intermedias (x_k, y_k, p_k, t, etc.) para el Inspector Matemático."""
        if isinstance(step_info, dict) and len(self._steps) < 500:
            clean_step = {}
            for k, v in step_info.items():
                if isinstance(v, (int, float, str, bool)):
                    clean_step[str(k)] = round(v, 4) if isinstance(v, float) else v
                else:
                    clean_step[str(k)] = str(v)
            self._steps.append(clean_step)

    def log_matrix(self, label, matrix_3x3):
        """Registra una matriz homogénea 3x3 etiquetada (productos intermedios) para el Inspector."""
        if isinstance(matrix_3x3, (list, tuple)) and len(matrix_3x3) == 3:
            cleaned = []
            for row in matrix_3x3:
                if isinstance(row, (list, tuple)) and len(row) == 3:
                    cleaned.append([round(float(val), 4) for val in row])
            if len(cleaned) == 3:
                self._matrix = cleaned
                if len(self._matrix_logs) < 40:
                    self._matrix_logs.append({
                        "label": str(label),
                        "matrix": cleaned,
                        "stepIndex": len(self._steps)
                    })

    def set_matrix(self, matrix_3x3):
        """Alias compatible para registrar la matriz homogénea 3x3 final."""
        self.log_matrix("M (Resultante)", matrix_3x3)

    def set_transformed_polygon(self, vertices):
        """Registra los vértices 2D transformados [(x, y), ...] para su inspección."""
        if isinstance(vertices, (list, tuple)):
            pts = []
            for pt in vertices:
                if isinstance(pt, (list, tuple)) and len(pt) >= 2:
                    pts.append({"x": round(float(pt[0]), 2), "y": round(float(pt[1]), 2)})
            self._transformed_vertices = pts

    def _export_json(self):
        return json.dumps({
            "pixels": list(self._pixels.values()),
            "pixelTrace": self._pixel_trace,
            "steps": self._steps,
            "matrix3x3": self._matrix,
            "matrixLogs": self._matrix_logs,
            "transformedVertices": self._transformed_vertices,
            "stdout": _stdout_buffer.getvalue(),
            "stderr": _stderr_buffer.getvalue()
        })

fb = Framebuffer(${gridWidth}, ${gridHeight})
`;
}

function sendResultPayload(runId: number, payloadObject: Record<string, unknown>) {
  // MAP-EDIMC memory transport: detect crossOriginIsolated; fallback cleanly to transferable ArrayBuffer
  const isSharedCapable = Boolean(
    typeof self !== 'undefined' &&
      (self as unknown as { crossOriginIsolated?: boolean }).crossOriginIsolated &&
      typeof SharedArrayBuffer !== 'undefined'
  );
  const transferMode = isSharedCapable ? 'shared' : 'transferable-arraybuffer';
  const serialized = JSON.stringify({ ...payloadObject, transferMode });
  const encoded = textEncoder.encode(serialized);

  // Always use zero-copy Transferable ArrayBuffer fallback so main thread gets instant delivery
  workerCtx.postMessage(
    {
      type: 'RESULT_BUFFER',
      runId,
      buffer: encoded.buffer,
    },
    [encoded.buffer]
  );
}

workerCtx.onmessage = async (event: MessageEvent) => {
  const { type, code, width = 32, height = 32, runId } = event.data;

  if (type === 'INIT') {
    await initializePyodide();
    return;
  }

  if (type === 'RUN') {
    if (!pyodide) {
      await initializePyodide();
    }
    if (!pyodide) {
      workerCtx.postMessage({
        type: 'ERROR',
        runId,
        error: 'Pyodide no está disponible todavía. Verifica tu conexión.',
      });
      return;
    }

    workerCtx.postMessage({ type: 'STATUS', status: 'running' });
    const startTime = performance.now();

    try {
      pyodide.runPython(buildPythonHarness(width, height));
      pyodide.runPython(code);

      const rawJson = pyodide.runPython('fb._export_json()') as string;
      const parsed = JSON.parse(rawJson);
      const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;

      sendResultPayload(runId, {
        ...parsed,
        executionTimeMs,
      });
      workerCtx.postMessage({ type: 'STATUS', status: 'ready' });
    } catch (err) {
      const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;
      let stdout = '';
      let stderr = '';
      let partialPixels = [];
      let partialTrace = [];
      let partialSteps = [];
      let partialMatrix = null;
      let partialMatrixLogs = [];
      let partialVertices = [];

      try {
        const rawJson = pyodide.runPython('fb._export_json()') as string;
        const parsed = JSON.parse(rawJson);
        stdout = parsed.stdout || '';
        stderr = parsed.stderr || '';
        partialPixels = parsed.pixels || [];
        partialTrace = parsed.pixelTrace || [];
        partialSteps = parsed.steps || [];
        partialMatrix = parsed.matrix3x3 || null;
        partialMatrixLogs = parsed.matrixLogs || [];
        partialVertices = parsed.transformedVertices || [];
      } catch {
        // Ignore export error
      }

      const rawError = err instanceof Error ? err.message : String(err);

      sendResultPayload(runId, {
        pixels: partialPixels,
        pixelTrace: partialTrace,
        steps: partialSteps,
        matrix3x3: partialMatrix,
        matrixLogs: partialMatrixLogs,
        transformedVertices: partialVertices,
        stdout,
        stderr: stderr ? `${stderr}\n${rawError}` : rawError,
        executionTimeMs,
        error: rawError,
      });
      workerCtx.postMessage({ type: 'STATUS', status: 'ready' });
    }
  }
};
