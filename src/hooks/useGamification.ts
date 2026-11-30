import { useCallback, useEffect, useState } from 'react';
import { ActivityLogEntry, BadgeInfo, GamificationState } from '../types/gamification';
import { CHALLENGES, DEFAULT_PLAYGROUND_CODE } from '../data/challenges';

const MULTI_USER_STORAGE_KEY = 'grafilearn_progress_by_user_v1';
const LEGACY_STORAGE_KEY = 'grafilearn_state_v2';
const XP_PER_LEVEL = 250;

export const BADGE_CATALOG: BadgeInfo[] = [
  {
    id: 'first-pixel',
    title: 'Primer Píxel',
    description: 'Dominaste el direccionamiento cartesiano discreto en el Framebuffer 2D.',
    criteria: 'Superar el Reto 1.3 (La Rejilla Discreta) con 100% de precisión en el Oráculo.',
    challengeId: 1,
    icon: 'grid',
    accentColor: '#A50076',
  },
  {
    id: 'float-precision-dda',
    title: 'Precisión Flotante (DDA)',
    description: 'Implementaste el Analizador Diferencial Digital con muestreo y redondeo exacto.',
    criteria: 'Superar el Reto 1.4 (Algoritmo DDA) con 100% de coincidencia píxel a píxel.',
    challengeId: 2,
    icon: 'trending-up',
    accentColor: '#A50076',
  },
  {
    id: 'integer-error-master',
    title: 'Maestro del Error Entero (Bresenham)',
    description: 'Trazaste líneas con aritmética 100% entera y registro iterativo del parámetro p_k.',
    criteria: 'Superar el Reto 1.5 (Algoritmo de Bresenham) sin errores de punto flotante.',
    challengeId: 3,
    icon: 'cpu',
    accentColor: '#10B981',
  },
  {
    id: 'octant-symmetry',
    title: 'Simetría Octante (Punto Medio)',
    description: 'Proyectaste los 8 octantes simultáneamente con el discriminante de punto medio.',
    criteria: 'Superar el Reto 1.6 (Circunferencia de Punto Medio) con 100% de precisión.',
    challengeId: 4,
    icon: 'circle-dot',
    accentColor: '#A50076',
  },
  {
    id: 'matrix-lord-2d',
    title: 'Señor de las Matrices 2D',
    description: 'Aplicaste transformaciones compuestas mediante matrices homogéneas 3×3.',
    criteria: 'Superar el Reto 2.1-2.2 (Transformaciones Geométricas 2D) y registrar la matriz M.',
    challengeId: 5,
    icon: 'layers',
    accentColor: '#F59E0B',
  },
  {
    id: 'zero-dependencies',
    title: 'Cero Dependencias',
    description: 'Ejecutaste algoritmos gráficos en Python sobre WebAssembly sin instalar entorno local.',
    criteria: 'Ejecutar tu primer script Python dentro del motor Web Worker de GrafiLearn.',
    icon: 'zap',
    accentColor: '#A50076',
  },
];

export function getTechnicalRank(level: number, completedCount: number): {
  title: string;
  subtitle: string;
  nextRankTitle: string;
} {
  if (completedCount >= 5 || level >= 5) {
    return {
      title: 'Arquitecto de Rasterización Homogénea',
      subtitle: 'Dominio completo de las Unidades 1 y 2 de Graficación (SCC-1010).',
      nextRankTitle: 'Rango Máximo 2D Alcanzado',
    };
  }
  if (completedCount >= 3 || level >= 3) {
    return {
      title: 'Ingeniero de Aritmética Entera',
      subtitle: 'Especialista en optimización de primitivas y parámetros de decisión p_k.',
      nextRankTitle: 'Arquitecto de Rasterización Homogénea',
    };
  }
  if (completedCount >= 1 || level >= 2) {
    return {
      title: 'Operador de Framebuffer',
      subtitle: 'Capaz de mapear geometría continua sobre matrices discretas de píxeles.',
      nextRankTitle: 'Ingeniero de Aritmética Entera',
    };
  }
  return {
    title: 'Novato del Píxel',
    subtitle: 'Iniciando en el direccionamiento de memoria gráfica y rasterización (SCC-1010).',
    nextRankTitle: 'Operador de Framebuffer',
  };
}

function createCleanGamificationState(isDemoUser = false): GamificationState {
  if (isDemoUser) {
    return {
      xp: 100,
      level: 1,
      completedChallenges: [1],
      unlockedBadges: ['first-pixel', 'zero-dependencies'],
      savedCode: {},
      playgroundCode: DEFAULT_PLAYGROUND_CODE,
      bestAccuracyByChallenge: { 1: 100 },
      bestTimeMsByChallenge: { 1: 18.4 },
      activityLog: [],
      teacherMode: false,
    };
  }
  return {
    xp: 0,
    level: 1,
    completedChallenges: [],
    unlockedBadges: [],
    savedCode: {},
    playgroundCode: DEFAULT_PLAYGROUND_CODE,
    bestAccuracyByChallenge: {},
    bestTimeMsByChallenge: {},
    activityLog: [],
    teacherMode: false,
  };
}

function loadUserGamificationState(userKey: string): GamificationState {
  try {
    const rawMap = window.localStorage.getItem(MULTI_USER_STORAGE_KEY);
    if (rawMap) {
      const parsedMap = JSON.parse(rawMap);
      const userState = parsedMap[userKey];
      if (userState) {
        return {
          xp: typeof userState.xp === 'number' ? userState.xp : 0,
          level: typeof userState.level === 'number' ? userState.level : 1,
          completedChallenges: Array.isArray(userState.completedChallenges)
            ? userState.completedChallenges
            : [],
          unlockedBadges: Array.isArray(userState.unlockedBadges)
            ? userState.unlockedBadges
            : [],
          savedCode:
            userState.savedCode && typeof userState.savedCode === 'object'
              ? userState.savedCode
              : {},
          playgroundCode:
            typeof userState.playgroundCode === 'string'
              ? userState.playgroundCode
              : DEFAULT_PLAYGROUND_CODE,
          bestAccuracyByChallenge:
            userState.bestAccuracyByChallenge &&
            typeof userState.bestAccuracyByChallenge === 'object'
              ? userState.bestAccuracyByChallenge
              : {},
          bestTimeMsByChallenge:
            userState.bestTimeMsByChallenge &&
            typeof userState.bestTimeMsByChallenge === 'object'
              ? userState.bestTimeMsByChallenge
              : {},
          activityLog: Array.isArray(userState.activityLog) ? userState.activityLog : [],
          teacherMode: Boolean(userState.teacherMode),
        };
      }
    }

    // Check legacy storage for guest
    if (userKey === 'guest') {
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        return {
          ...createCleanGamificationState(false),
          ...parsed,
        };
      }
    }
  } catch {
    // Fallback
  }

  return createCleanGamificationState(userKey === '22120666');
}

export function useGamification(activeUserControlNumber: string | null = null) {
  const userKey = activeUserControlNumber || 'guest';
  const [state, setState] = useState<GamificationState>(() =>
    loadUserGamificationState(userKey)
  );

  // Switch loaded state whenever active student changes
  useEffect(() => {
    setState(loadUserGamificationState(userKey));
  }, [userKey]);

  // Persist current user's state into multi-user dictionary
  useEffect(() => {
    try {
      const rawMap = window.localStorage.getItem(MULTI_USER_STORAGE_KEY);
      const map = rawMap ? JSON.parse(rawMap) : {};
      map[userKey] = state;
      window.localStorage.setItem(MULTI_USER_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, userKey]);

  const saveChallengeCode = useCallback((challengeId: number, code: string) => {
    setState((prev) => ({
      ...prev,
      savedCode: {
        ...prev.savedCode,
        [challengeId]: code,
      },
    }));
  }, []);

  const savePlaygroundCode = useCallback((code: string) => {
    setState((prev) => ({
      ...prev,
      playgroundCode: code,
    }));
  }, []);

  const resetChallengeCode = useCallback((challengeId: number) => {
    const challenge = CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return '';
    setState((prev) => {
      const nextSaved = { ...prev.savedCode };
      delete nextSaved[challengeId];
      return {
        ...prev,
        savedCode: nextSaved,
      };
    });
    return challenge.starterCode;
  }, []);

  const recordAttempt = useCallback(
    (
      challengeId: number,
      accuracy: number,
      executionTimeMs: number,
      passed: boolean
    ): { newlyCompleted: boolean; badge: BadgeInfo | null; xpGained: number } => {
      const challenge = CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        return { newlyCompleted: false, badge: null, xpGained: 0 };
      }

      const alreadyCompleted = state.completedChallenges.includes(challengeId);
      const badge = BADGE_CATALOG.find((b) => b.id === challenge.badgeId) || null;
      const newlyCompleted = passed && !alreadyCompleted;
      const xpGained = newlyCompleted ? challenge.xpReward : 0;

      setState((prev) => {
        const nextBadges = new Set(prev.unlockedBadges);
        nextBadges.add('zero-dependencies');

        const nextCompleted = [...prev.completedChallenges];
        let nextXp = prev.xp;

        if (passed && !prev.completedChallenges.includes(challengeId)) {
          nextCompleted.push(challengeId);
          nextXp += challenge.xpReward;
          nextBadges.add(challenge.badgeId);
        }

        const nextLevel = Math.floor(nextXp / XP_PER_LEVEL) + 1;
        const prevBestAcc = prev.bestAccuracyByChallenge[challengeId] ?? 0;
        const prevBestTime = prev.bestTimeMsByChallenge[challengeId] ?? Infinity;

        const entry: ActivityLogEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          challengeId,
          challengeTitle: challenge.title,
          accuracy,
          executionTimeMs,
          passed,
        };

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          completedChallenges: nextCompleted,
          unlockedBadges: Array.from(nextBadges),
          bestAccuracyByChallenge: {
            ...prev.bestAccuracyByChallenge,
            [challengeId]: Math.max(prevBestAcc, accuracy),
          },
          bestTimeMsByChallenge: {
            ...prev.bestTimeMsByChallenge,
            [challengeId]: Math.min(prevBestTime, executionTimeMs),
          },
          activityLog: [entry, ...prev.activityLog].slice(0, 25),
        };
      });

      return {
        newlyCompleted,
        badge,
        xpGained,
      };
    },
    [state.completedChallenges]
  );

  const unlockZeroDependenciesBadge = useCallback(() => {
    setState((prev) => {
      if (prev.unlockedBadges.includes('zero-dependencies')) return prev;
      return {
        ...prev,
        unlockedBadges: [...prev.unlockedBadges, 'zero-dependencies'],
      };
    });
  }, []);

  const toggleTeacherMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      teacherMode: !prev.teacherMode,
    }));
  }, []);

  const isChallengeUnlocked = useCallback(
    (challengeId: number) => {
      if (state.teacherMode || challengeId === 1) return true;
      return state.completedChallenges.includes(challengeId - 1);
    },
    [state.teacherMode, state.completedChallenges]
  );

  const xpProgressInLevel = state.xp % XP_PER_LEVEL;
  const xpProgressPercent = Math.min(
    100,
    Math.round((xpProgressInLevel / XP_PER_LEVEL) * 100)
  );

  const accuracyValues = Object.values(state.bestAccuracyByChallenge);
  const averageAccuracy =
    accuracyValues.length > 0
      ? Math.round(
          (accuracyValues.reduce((acc, val) => acc + val, 0) / accuracyValues.length) * 10
        ) / 10
      : 0;

  return {
    state,
    xpPerLevel: XP_PER_LEVEL,
    xpProgressInLevel,
    xpProgressPercent,
    averageAccuracy,
    saveChallengeCode,
    savePlaygroundCode,
    resetChallengeCode,
    recordAttempt,
    unlockZeroDependenciesBadge,
    toggleTeacherMode,
    isChallengeUnlocked,
  };
}
