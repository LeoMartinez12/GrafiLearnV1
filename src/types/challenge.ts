import { HomogeneousMatrix3x3, PixelCell, PolygonVertex2D } from './framebuffer';

export type AppView =
  | 'landing'
  | 'curriculum'
  | 'studio'
  | 'badges'
  | 'playground'
  | 'teacher';

export interface ChallengeFormula {
  label: string;
  latex: string;
  expression: string;
  explanation: string;
}

export interface CodeExampleSnippet {
  title: string;
  description: string;
  code: string;
}

export interface ChallengeDefinition {
  id: number;
  unitId: number;
  unitTitle: string;
  topicCode: string; // e.g., "1.3", "1.4", "2.1 - 2.2"
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  xpReward: number;
  badgeId: string;
  badgeTitle: string;
  badgeDescription: string;
  gridWidth: number;
  gridHeight: number;
  theoryMarkdown: string[];
  formulas: ChallengeFormula[];
  objective: string;
  tasks: string[];
  hints: string[];
  starterCode: string;
  solutionCode: string;
  quickExamples: CodeExampleSnippet[];
  expectedPixelsGenerator: () => PixelCell[];
  expectedMatrix?: HomogeneousMatrix3x3;
  basePolygon?: PolygonVertex2D[];
  inspectorMode: 'steps' | 'matrix';
  stepColumns?: { key: string; label: string; highlight?: boolean }[];
}

export interface SyllabusNodeItem {
  id: string;
  unitId: number;
  topicCode: string;
  title: string;
  subtitle: string;
  isPlayable: boolean;
  challengeId?: number;
  quickTheoryNote?: string;
}

export interface SyllabusUnit {
  unitId: number;
  unitNumberLabel: string;
  title: string;
  description: string;
  nodes: SyllabusNodeItem[];
}
