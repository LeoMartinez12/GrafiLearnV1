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
  createdAt: string;
}

export interface ClassroomState {
  groupName: string;
  subjectCode: string;
  inviteCode: string;
  students: StudentAccount[];
  currentUserControlNumber: string | null;
}
