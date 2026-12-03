export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  criteria: string;
  challengeId?: number;
  icon: 'grid' | 'trending-up' | 'cpu' | 'circle-dot' | 'layers' | 'zap';
  accentColor: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  challengeId: number;
  challengeTitle: string;
  accuracy: number;
  executionTimeMs: number;
  passed: boolean;
}

export type TeacherMultiplier = 1 | 1.25 | 1.5 | 2;

export interface BonusXpEntry {
  id: string;
  amount: number;
  reason: string;
  date: string;
}

export interface GamificationState {
  xp: number;
  level: number;
  completedChallenges: number[];
  unlockedBadges: string[];
  savedCode: Record<number, string>;
  playgroundCode: string;
  bestAccuracyByChallenge: Record<number, number>;
  bestTimeMsByChallenge: Record<number, number>;
  activityLog: ActivityLogEntry[];
  teacherMode: boolean;
  // 3-Level Hints & Token Economy
  hintTokens: number;
  unlockedHints: Record<number, number[]>; // challengeId -> unlocked hint levels [1, 2, 3]
  hintMilestonesClaimed: number[]; // e.g. [3, 6, 9, 12]
}

export type StudentAccountStatus = 'active' | 'pending';

export interface StudentAccount {
  controlNumber: string; // 8 digits e.g. "22120666"
  fullName: string;
  email: string; // @morelia.tecnm.mx or @tecnm.mx
  password?: string;
  status: StudentAccountStatus;
  invitedGroupCode?: string;
  completedChallengesCount: number;
  xp: number;
  xpMultiplier: TeacherMultiplier;
  bonusXp: number;
  bonusHistory: BonusXpEntry[];
  createdAt: string;
}

export interface ClassroomState {
  groupName: string;
  subjectCode: string;
  inviteCode: string;
  students: StudentAccount[];
  currentUserControlNumber: string | null;
}
