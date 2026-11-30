export interface PixelCell {
  x: number;
  y: number;
  color: string; // Hex color string e.g. "#38bdf8"
}

export type AlgorithmStepLog = Record<string, string | number | boolean>;

export type HomogeneousMatrix3x3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number]
];

export interface PolygonVertex2D {
  x: number;
  y: number;
}

export interface ExecutionResult {
  pixels: PixelCell[];
  steps: AlgorithmStepLog[];
  matrix3x3: HomogeneousMatrix3x3 | null;
  transformedVertices: PolygonVertex2D[];
  stdout: string;
  stderr: string;
  executionTimeMs: number;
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
  matchedCount: number;
  missingCount: number;
  extraCount: number;
  expectedTotal: number;
  studentTotal: number;
  diffMap: Map<string, DiffCell>; // key: "x,y"
}
