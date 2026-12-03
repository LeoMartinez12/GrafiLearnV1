import { useCallback, useEffect, useState } from 'react';
import {
  ActivityLogEntry,
  BadgeInfo,
  GamificationState,
  TeacherMultiplier,
} from '../types/gamification';
import { CHALLENGES, DEFAULT_PLAYGROUND_CODE } from '../data/challenges';

const MULTI_USER_STORAGE_KEY = 'grafilearn_progress_by_user_v2';
const XP_PER_LEVEL = 250;
const HINT_MILESTONES = [3, 6, 9, 12];

export const BADGE_CATALOG: BadgeInfo[] = [
  {
    id: 'first-pixel',
    title: 'Primer Píxel',
    description: 'Dominaste el direccionamiento cartesiano discreto en el Framebuffer 2D.',
    criteria: 'Superar el Reto 1.3 (La Rejilla Discreta) con 100% de precisión.',
    challengeId: 1,
    icon: 'grid',
    accentColor: '#A50076',
  },
  {
    id: 'rgba-artisan',
    title: 'Artesano RGBA',
    description: 'Manipulaste canales de color y composición alfa sobre mapas de bits.',
    criteria: 'Superar el Reto 1.3b (Mapas de Bits RGBA) al 100%.',
    challengeId: 2,
    icon: 'grid',
    accentColor: '#10B981',
  },
  {
    id: 'float-precision-dda',
    title: 'Precisión Flotante (DDA)',
    description: 'Implementaste el Analizador Diferencial Digital con redondeo exacto.',
    criteria: 'Superar el Reto 1.4 (Algoritmo DDA) con 100% de coincidencia.',
    challengeId: 3,
    icon: 'trending-up',
    accentColor: '#A50076',
  },
  {
    id: 'integer-error-master',
    title: 'Maestro del Error Entero',
    description: 'Trazaste líneas con aritmética 100% entera y parámetro p_k.',
    criteria: 'Superar el Reto 1.5 (Algoritmo de Bresenham) al 100%.',
    challengeId: 4,
    icon: 'cpu',
    accentColor: '#10B981',
  },
  {
    id: 'antialiasing-specialist',
    title: 'Especialista en Antialiasing',
    description: 'Suavizaste bordes discretos con el algoritmo de Xiaolin Wu.',
    criteria: 'Superar el Reto Bonus U1-A (Xiaolin Wu · Profundización).',
    challengeId: 5,
    icon: 'zap',
    accentColor: '#A50076',
  },
  {
    id: 'octant-symmetry',
    title: 'Simetría Octante',
    description: 'Proyectaste los 8 octantes con la Circunferencia de Punto Medio.',
    criteria: 'Superar el Reto 1.6 (Circunferencia de Punto Medio) al 100%.',
    challengeId: 6,
    icon: 'circle-dot',
    accentColor: '#A50076',
  },
  {
    id: 'viewport-clipper',
    title: 'Guardián del Viewport',
    description: 'Recortaste segmentos con códigos de región TBRL de Cohen-Sutherland.',
    criteria: 'Superar el Reto Bonus U1-B (Cohen-Sutherland · Profundización).',
    challengeId: 7,
    icon: 'layers',
    accentColor: '#F59E0B',
  },
  {
    id: 'matrix-lord-2d',
    title: 'Señor de las Matrices 2D',
    description: 'Compusiste matrices homogéneas 3×3 verificando no conmutatividad.',
    criteria: 'Superar el Reto 2.2 (Composición Homogénea 3×3) al 100%.',
    challengeId: 10,
    icon: 'layers',
    accentColor: '#F59E0B',
  },
  {
    id: 'bezier-sculptor',
    title: 'Escultor de Bézier',
    description: 'Evaluaste polinomios cúbicos de Bernstein para curvas paramétricas.',
    criteria: 'Superar el Reto 2.3 (Curvas de Bézier Cúbicas) al 100%.',
    challengeId: 11,
    icon: 'trending-up',
    accentColor: '#A50076',
  },
  {
    id: 'fractal-architect',
    title: 'Arquitecto Fractal',
    description: 'Generaste el Triángulo de Sierpinski por subdivisión recursiva.',
    criteria: 'Superar el Reto Bonus U2 (Fractales · Profundización).',
    challengeId: 12,
    icon: 'cpu',
    accentColor: '#10B981',
  },
  {
    id: 'zero-dependencies',
    title: 'Cero Dependencias',
    description: 'Ejecutaste Python gráfico sobre WebAssembly en navegador sin instalación.',
    criteria: 'Ejecutar tu primer script Python en el Web Worker de GrafiLearn.',
    icon: 'zap',
    accentColor: '#A50076',
  },
];

export function getTechnicalRank(level: number, completedCount: number): {
  title: string;
  subtitle: string;
  nextRankTitle: string;
} {
  if (completedCount >= 10 || level >= 9) {
    return {
      title: 'Arquitecto Gráfico MAP-EDIMC',
      subtitle: 'Dominio integral de rasterización, antialiasing, matrices 3×3, Bézier y fractales.',
      nextRankTitle: 'Rango Máximo 2D Alcanzado',
    };
  }
  if (completedCount >= 6 || level >= 5) {
    return {
      title: 'Especialista en Pipeline 2D',
      subtitle: 'Domina primitivas enteras, simetrías octantales y recorte de viewport.',
      nextRankTitle: 'Arquitecto Gráfico MAP-EDIMC',
    };
  }
  if (completedCount >= 3 || level >= 3) {
    return {
      title: 'Ingeniero de Aritmética Entera',
      subtitle: 'Especialista en optimización de líneas y parámetros de decisión p_k.',
      nextRankTitle: 'Especialista en Pipeline 2D',
    };
  }
  if (completedCount >= 1 || level >= 2) {
    return {
      title: 'Operador de Framebuffer',
      subtitle: 'Capaz de mapear geometría continua sobre matrices discretas RGBA.',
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
      hintTokens: 2,
      unlockedHints: {},
      hintMilestonesClaimed: [],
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
    hintTokens: 2,
    unlockedHints: {},
    hintMilestonesClaimed: [],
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
          ...createCleanGamificationState(false),
          ...userState,
          hintTokens: typeof userState.hintTokens === 'number' ? userState.hintTokens : 2,
          unlockedHints:
            userState.unlockedHints && typeof userState.unlockedHints === 'object'
              ? userState.unlockedHints
              : {},
          hintMilestonesClaimed: Array.isArray(userState.hintMilestonesClaimed)
            ? userState.hintMilestonesClaimed
            : [],
        };
      }
    }
  } catch {
    // Fallback
  }

  return createCleanGamificationState(userKey === '22120666');
}

export function useGamification(
  activeUserControlNumber: string | null = null,
  xpMultiplier: TeacherMultiplier = 1,
  teacherBonusXp = 0
) {
  const userKey = activeUserControlNumber || 'guest';
  const [state, setState] = useState<GamificationState>(() =>
    loadUserGamificationState(userKey)
  );

  useEffect(() => {
    setState(loadUserGamificationState(userKey));
  }, [userKey]);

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

  const totalXp = state.xp + teacherBonusXp;
  const computedLevel = Math.floor(totalXp / XP_PER_LEVEL) + 1;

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

  // Unlock a hint level (1, 2 or 3) costing 1 Hint Token permanently for this challenge
  const unlockHintLevel = useCallback(
    (challengeId: number, level: 1 | 2 | 3): { ok: boolean; message: string } => {
      const alreadyUnlocked = (state.unlockedHints[challengeId] || []).includes(level);
      if (alreadyUnlocked) {
        return { ok: true, message: 'Pista ya desbloqueada.' };
      }

      if (!state.teacherMode && state.hintTokens < 1) {
        return {
          ok: false,
          message:
            'No tienes fichas de pista disponibles. Completa 3 retos para recargar +1 ficha automáticamente.',
        };
      }

      setState((prev) => {
        const current = prev.unlockedHints[challengeId] || [];
        if (current.includes(level)) return prev;
        if (!prev.teacherMode && prev.hintTokens < 1) return prev;
        return {
          ...prev,
          hintTokens: prev.teacherMode ? prev.hintTokens : Math.max(0, prev.hintTokens - 1),
          unlockedHints: {
            ...prev.unlockedHints,
            [challengeId]: [...current, level].sort((a, b) => a - b),
          },
        };
      });

      return {
        ok: true,
        message: state.teacherMode
          ? `Nivel ${level} desbloqueado (Modo Docente sin costo).`
          : `Pista Nivel ${level} desbloqueada (-1 ficha).`,
      };
    },
    [state.hintTokens, state.teacherMode, state.unlockedHints]
  );

  const recordAttempt = useCallback(
    (
      challengeId: number,
      accuracy: number,
      executionTimeMs: number,
      passed: boolean
    ): {
      newlyCompleted: boolean;
      badge: BadgeInfo | null;
      xpGained: number;
      earnedHintToken: boolean;
    } => {
      const challenge = CHALLENGES.find((c) => c.id === challengeId);
      if (!challenge) {
        return { newlyCompleted: false, badge: null, xpGained: 0, earnedHintToken: false };
      }

      const alreadyCompleted = state.completedChallenges.includes(challengeId);
      const badge = BADGE_CATALOG.find((b) => b.id === challenge.badgeId) || null;
      const newlyCompleted = passed && !alreadyCompleted;
      const xpGained = newlyCompleted
        ? Math.round(challenge.xpReward * xpMultiplier)
        : 0;

      const projectedCount = newlyCompleted
        ? state.completedChallenges.length + 1
        : state.completedChallenges.length;
      const hitMilestone =
        newlyCompleted &&
        HINT_MILESTONES.includes(projectedCount) &&
        !state.hintMilestonesClaimed.includes(projectedCount);

      setState((prev) => {
        const nextBadges = new Set(prev.unlockedBadges);
        nextBadges.add('zero-dependencies');

        const nextCompleted = [...prev.completedChallenges];
        let nextXp = prev.xp;
        let nextHintTokens = prev.hintTokens;
        const nextMilestones = [...prev.hintMilestonesClaimed];

        if (passed && !prev.completedChallenges.includes(challengeId)) {
          nextCompleted.push(challengeId);
          nextXp += Math.round(challenge.xpReward * xpMultiplier);
          nextBadges.add(challenge.badgeId);

          // Automatic Hint Token recharge every 3 completed challenges (milestones 3, 6, 9, 12)
          if (
            HINT_MILESTONES.includes(nextCompleted.length) &&
            !nextMilestones.includes(nextCompleted.length)
          ) {
            nextMilestones.push(nextCompleted.length);
            nextHintTokens += 1;
          }
        }

        const nextLevel = Math.floor((nextXp + teacherBonusXp) / XP_PER_LEVEL) + 1;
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
          hintTokens: nextHintTokens,
          hintMilestonesClaimed: nextMilestones,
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
        earnedHintToken: hitMilestone,
      };
    },
    [state.completedChallenges, state.hintMilestonesClaimed, teacherBonusXp, xpMultiplier]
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

  const xpProgressInLevel = totalXp % XP_PER_LEVEL;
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

  // Progress toward next automatic +1 hint token (0, 1, or 2 out of 3)
  const completedCount = state.completedChallenges.length;
  const nextHintProgress = completedCount >= 12 ? 3 : completedCount % 3;

  return {
    state: {
      ...state,
      xp: totalXp,
      level: computedLevel,
    },
    xpPerLevel: XP_PER_LEVEL,
    xpProgressInLevel,
    xpProgressPercent,
    averageAccuracy,
    nextHintProgress,
    saveChallengeCode,
    savePlaygroundCode,
    resetChallengeCode,
    unlockHintLevel,
    recordAttempt,
    unlockZeroDependenciesBadge,
    toggleTeacherMode,
    isChallengeUnlocked,
  };
}
