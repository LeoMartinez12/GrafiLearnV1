export interface PixelCell {
  x: number;
  y: number;
  color: string; // Hex (#RGB, #RRGGBB, #RRGGBBAA) or rgba(r,g,b,a)
}

export interface PixelTraceEvent {
  x: number;
  y: number;
  color: string;
  stepIndex: number; // Step index active when this pixel was written
}

export type AlgorithmStepLog = Record<string, string | number | boolean>;

export type HomogeneousMatrix3x3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number]
];

export interface MatrixLogEntry {
  label: string;
  matrix: HomogeneousMatrix3x3;
  stepIndex: number;
}

export interface PolygonVertex2D {
  x: number;
  y: number;
}

export interface ExecutionResult {
  pixels: PixelCell[];
  pixelTrace: PixelTraceEvent[];
  steps: AlgorithmStepLog[];
  matrix3x3: HomogeneousMatrix3x3 | null;
  matrixLogs: MatrixLogEntry[];
  transformedVertices: PolygonVertex2D[];
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  transferMode?: 'shared' | 'transferable-arraybuffer';
  error?: string;
}

export type SandboxStatus = 'loading' | 'ready' | 'running' | 'error' | 'terminated';

export type PixelDiffStatus = 'match' | 'missing' | 'extra' | 'empty';

export interface DiffCell {
  x: number;
  y: number;
  status: PixelDiffStatus;
  studentColor?: string;
  expectedColor?: string;
}

export interface ValidationReport {
  accuracy: number; // 0 to 100
  isPassed: boolean; // accuracy === 100
  matchedCount: number; // Coincidentes
  missingCount: number; // Omitidos
  extraCount: number; // Excedentes
  expectedTotal: number;
  studentTotal: number;
  diffMap: Map<string, DiffCell>; // key: "x,y"
}
