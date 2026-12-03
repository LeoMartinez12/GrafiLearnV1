import { useCallback, useEffect, useRef, useState } from 'react';
import { ExecutionResult, SandboxStatus } from '../types/framebuffer';

const WATCHDOG_TIMEOUT_MS = 3000;
const textDecoder = new TextDecoder();

export function usePyodideSandbox() {
  const [status, setStatus] = useState<SandboxStatus>('loading');
  const [statusMessage, setStatusMessage] = useState<string>('Cargando Pyodide (WebAssembly)...');
  const [lastResult, setLastResult] = useState<ExecutionResult | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const pendingResolveRef = useRef<((res: ExecutionResult) => void) | null>(null);
  const activeRunIdRef = useRef<number>(0);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const spawnWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }

    const worker = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent) => {
      const { type, status: workerStatus, result, buffer, error, runId } = event.data;

      if (type === 'STATUS') {
        setStatus(workerStatus);
        if (workerStatus === 'loading') {
          setStatusMessage('Inicializando motor Python en Web Worker...');
        } else if (workerStatus === 'ready') {
          const isoLabel = window.crossOriginIsolated ? 'COOP/COEP' : 'Transferable';
          setStatusMessage(`Motor Python listo (Pyodide WASM · ${isoLabel})`);
        } else if (workerStatus === 'running') {
          setStatusMessage('Ejecutando algoritmo en hilo aislado...');
        } else if (workerStatus === 'error') {
          setStatusMessage(error || 'Error en el motor Pyodide');
        }
        return;
      }

      if (type === 'RESULT_BUFFER' && runId === activeRunIdRef.current && buffer) {
        clearWatchdog();
        try {
          const decodedText = textDecoder.decode(new Uint8Array(buffer));
          const parsedResult = JSON.parse(decodedText) as ExecutionResult;
          setLastResult(parsedResult);
          if (pendingResolveRef.current) {
            pendingResolveRef.current(parsedResult);
            pendingResolveRef.current = null;
          }
        } catch (decodeErr) {
          const fallback: ExecutionResult = {
            pixels: [],
            pixelTrace: [],
            steps: [],
            matrix3x3: null,
            matrixLogs: [],
            transformedVertices: [],
            stdout: '',
            stderr: `Error al decodificar buffer del Worker: ${String(decodeErr)}`,
            executionTimeMs: 0,
            error: 'Buffer decode error',
          };
          setLastResult(fallback);
          if (pendingResolveRef.current) {
            pendingResolveRef.current(fallback);
            pendingResolveRef.current = null;
          }
        }
        return;
      }

      if (type === 'RESULT' && runId === activeRunIdRef.current) {
        clearWatchdog();
        setLastResult(result);
        if (pendingResolveRef.current) {
          pendingResolveRef.current(result);
          pendingResolveRef.current = null;
        }
        return;
      }

      if (type === 'ERROR' && runId === activeRunIdRef.current) {
        clearWatchdog();
        const fallbackResult: ExecutionResult = {
          pixels: [],
          pixelTrace: [],
          steps: [],
          matrix3x3: null,
          matrixLogs: [],
          transformedVertices: [],
          stdout: '',
          stderr: error || 'Error desconocido al ejecutar Python.',
          executionTimeMs: 0,
          error: error || 'Error desconocido',
        };
        setLastResult(fallbackResult);
        setStatus('ready');
        if (pendingResolveRef.current) {
          pendingResolveRef.current(fallbackResult);
          pendingResolveRef.current = null;
        }
      }
    };

    worker.onerror = (err) => {
      clearWatchdog();
      setStatus('error');
      setStatusMessage(`Error crítico del Web Worker: ${err.message}`);
    };

    workerRef.current = worker;
    worker.postMessage({ type: 'INIT' });
  }, [clearWatchdog]);

  useEffect(() => {
    spawnWorker();
    return () => {
      clearWatchdog();
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [spawnWorker, clearWatchdog]);

  const stopExecution = useCallback(
    (reason = 'Ejecución detenida manualmente por el usuario (Worker Terminated).') => {
      clearWatchdog();
      activeRunIdRef.current += 1;

      const interruptedResult: ExecutionResult = {
        pixels: [],
        pixelTrace: [],
        steps: [],
        matrix3x3: null,
        matrixLogs: [],
        transformedVertices: [],
        stdout: '',
        stderr: `⚠️ [WATCHDOG / INTERRUPCIÓN]: ${reason}\nEl hilo aislado fue terminado de forma segura y se está reiniciando limpiamente sin afectar la interfaz.`,
        executionTimeMs: WATCHDOG_TIMEOUT_MS,
        error: reason,
      };

      setLastResult(interruptedResult);
      if (pendingResolveRef.current) {
        pendingResolveRef.current(interruptedResult);
        pendingResolveRef.current = null;
      }

      spawnWorker();
    },
    [clearWatchdog, spawnWorker]
  );

  const runCode = useCallback(
    (code: string, width: number, height: number): Promise<ExecutionResult> => {
      return new Promise((resolve) => {
        if (!workerRef.current) {
          spawnWorker();
        }

        clearWatchdog();
        const runId = activeRunIdRef.current + 1;
        activeRunIdRef.current = runId;
        pendingResolveRef.current = resolve;

        setStatus('running');
        setStatusMessage('Ejecutando código Python...');

        watchdogRef.current = window.setTimeout(() => {
          stopExecution(
            `Tiempo límite excedido (${WATCHDOG_TIMEOUT_MS / 1000}s). Se detectó un posible bucle infinito (ej. "while True").`
          );
        }, WATCHDOG_TIMEOUT_MS);

        workerRef.current?.postMessage({
          type: 'RUN',
          code,
          width,
          height,
          runId,
        });
      });
    },
    [clearWatchdog, spawnWorker, stopExecution]
  );

  return {
    status,
    statusMessage,
    lastResult,
    setLastResult,
    runCode,
    stopExecution,
  };
}
