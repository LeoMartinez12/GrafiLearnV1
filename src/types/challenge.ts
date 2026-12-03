import { HomogeneousMatrix3x3, PixelCell, PolygonVertex2D } from './framebuffer';

export type AppView =
  | 'landing'
  | 'curriculum'
  | 'studio'
  | 'badges'
  | 'playground'
  | 'teacher';

export type ChallengeTrack = 'official' | 'deepening';

export interface ChallengeFormula {
  label: string;
  latex: string;
  expression: string;
  explanation: string;
}

export interface ChallengeHintLevel {
  level: 1 | 2 | 3;
  title: string;
  content: string;
  codeSkeleton?: string;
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
  topicCode: string;
  track: ChallengeTrack; // 'official' -> Oficial SCC-1010 | 'deepening' -> Profundización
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
  hints: string[]; // Legacy summary list
  hintLevels: [ChallengeHintLevel, ChallengeHintLevel, ChallengeHintLevel];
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
  track?: ChallengeTrack;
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
