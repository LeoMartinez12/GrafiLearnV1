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

async function initializePyodide() {
  if (pyodide || isInitializing) return;
  isInitializing = true;
  self.postMessage({ type: 'STATUS', status: 'loading' });

  try {
    const pyodideModule = await import(/* @vite-ignore */ PYODIDE_MODULE_URL);
    pyodide = await pyodideModule.loadPyodide({
      indexURL: PYODIDE_INDEX_URL,
    });

    self.postMessage({ type: 'STATUS', status: 'ready' });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({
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
        self._steps = []
        self._matrix = None
        self._transformed_vertices = []

    def clear(self):
        """Limpia todos los píxeles y registros del Framebuffer."""
        self._pixels.clear()
        self._steps.clear()
        self._matrix = None
        self._transformed_vertices.clear()

    def get_size(self):
        """Retorna la tupla (width, height) de la rejilla discreta activa."""
        return (self.width, self.height)

    def set_pixel(self, x, y, color="#A50076"):
        """Enciende el píxel discreto (x, y) en la rejilla con origen (0,0) inferior-izquierdo."""
        ix = int(round(x))
        iy = int(round(y))
        if 0 <= ix < self.width and 0 <= iy < self.height:
            self._pixels[f"{ix},{iy}"] = {
                "x": ix,
                "y": iy,
                "color": str(color)
            }

    def get_pixel(self, x, y):
        """Obtiene el color hexadecimal del píxel (x, y) o None si está apagado."""
        ix = int(round(x))
        iy = int(round(y))
        cell = self._pixels.get(f"{ix},{iy}")
        return cell["color"] if cell else None

    def log_step(self, step_info):
        """Registra un diccionario con variables intermedias para el Inspector Matemático."""
        if isinstance(step_info, dict) and len(self._steps) < 500:
            clean_step = {}
            for k, v in step_info.items():
                if isinstance(v, (int, float, str, bool)):
                    clean_step[str(k)] = round(v, 4) if isinstance(v, float) else v
                else:
                    clean_step[str(k)] = str(v)
            self._steps.append(clean_step)

    def set_matrix(self, matrix_3x3):
        """Registra una matriz homogénea 3x3 resultante para el Inspector Matemático."""
        if isinstance(matrix_3x3, (list, tuple)) and len(matrix_3x3) == 3:
            cleaned = []
            for row in matrix_3x3:
                if isinstance(row, (list, tuple)) and len(row) == 3:
                    cleaned.append([round(float(val), 4) for val in row])
            if len(cleaned) == 3:
                self._matrix = cleaned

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
            "steps": self._steps,
            "matrix3x3": self._matrix,
            "transformedVertices": self._transformed_vertices,
            "stdout": _stdout_buffer.getvalue(),
            "stderr": _stderr_buffer.getvalue()
        })

fb = Framebuffer(${gridWidth}, ${gridHeight})
`;
}

self.onmessage = async (event: MessageEvent) => {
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
      self.postMessage({
        type: 'ERROR',
        runId,
        error: 'Pyodide no está disponible todavía. Verifica tu conexión.',
      });
      return;
    }

    self.postMessage({ type: 'STATUS', status: 'running' });
    const startTime = performance.now();

    try {
      pyodide.runPython(buildPythonHarness(width, height));
      pyodide.runPython(code);

      const rawJson = pyodide.runPython('fb._export_json()') as string;
      const parsed = JSON.parse(rawJson);
      const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;

      self.postMessage({
        type: 'RESULT',
        runId,
        result: {
          ...parsed,
          executionTimeMs,
        },
      });
      self.postMessage({ type: 'STATUS', status: 'ready' });
    } catch (err) {
      const executionTimeMs = Math.round((performance.now() - startTime) * 10) / 10;
      let stdout = '';
      let stderr = '';
      let partialPixels = [];
      let partialSteps = [];
      let partialMatrix = null;
      let partialVertices = [];

      try {
        const rawJson = pyodide.runPython('fb._export_json()') as string;
        const parsed = JSON.parse(rawJson);
        stdout = parsed.stdout || '';
        stderr = parsed.stderr || '';
        partialPixels = parsed.pixels || [];
        partialSteps = parsed.steps || [];
        partialMatrix = parsed.matrix3x3 || null;
        partialVertices = parsed.transformedVertices || [];
      } catch {
        // Ignore export error
      }

      const rawError = err instanceof Error ? err.message : String(err);

      self.postMessage({
        type: 'RESULT',
        runId,
        result: {
          pixels: partialPixels,
          steps: partialSteps,
          matrix3x3: partialMatrix,
          transformedVertices: partialVertices,
          stdout,
          stderr: stderr ? `${stderr}\n${rawError}` : rawError,
          executionTimeMs,
          error: rawError,
        },
      });
      self.postMessage({ type: 'STATUS', status: 'ready' });
    }
  }
};
