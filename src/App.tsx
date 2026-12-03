import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  GraduationCap,
  Lightbulb,
  Monitor,
  Play,
  RotateCcw,
  Sigma,
  Sparkles,
  Square,
  Unlock,
  X,
} from 'lucide-react';
import { CHALLENGES } from './data/challenges';
import { usePyodideSandbox } from './hooks/usePyodideSandbox';
import { useGamification } from './hooks/useGamification';
import { useClassroom } from './hooks/useClassroom';
import { validateAgainstOracle } from './utils/oracleValidator';
import { ValidationReport } from './types/framebuffer';
import { BadgeInfo, TeacherMultiplier } from './types/gamification';
import { AppView } from './types/challenge';
import { TheoryPanel } from './components/TheoryPanel';
import { CodeEditorPanel } from './components/CodeEditorPanel';
import { FramebufferCanvas } from './components/FramebufferCanvas';
import { MathInspector } from './components/MathInspector';
import { AuthModal } from './components/AuthModal';
import { LandingView } from './components/views/LandingView';
import { CurriculumView } from './components/views/CurriculumView';
import { BadgesView } from './components/views/BadgesView';
import { PlaygroundView } from './components/views/PlaygroundView';
import { TeacherView } from './components/views/TeacherView';

export const App: React.FC = () => {
  const {
    classroom,
    currentStudent,
    enrollStudentByTeacher,
    bulkEnrollStudents,
    removeStudent,
    updateGroupSettings,
    setStudentMultiplier,
    awardBonusXp,
    registerStudentAccount,
    loginStudent,
    loginDemoStudent,
    logoutStudent,
    syncStudentProgressToClassroom,
  } = useClassroom();

  const activeMultiplier: TeacherMultiplier = currentStudent?.xpMultiplier ?? 1;
  const activeBonusXp: number = currentStudent?.bonusXp ?? 0;

  const {
    state: gamification,
    xpPerLevel,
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
  } = useGamification(
    currentStudent?.controlNumber ?? null,
    activeMultiplier,
    activeBonusXp
  );

  const {
    status: sandboxStatus,
    statusMessage: sandboxMessage,
    lastResult: executionResult,
    setLastResult: setExecutionResult,
    runCode,
    stopExecution,
  } = usePyodideSandbox();

  const [activeView, setActiveView] = useState<AppView>('landing');
  const [currentChallengeId, setCurrentChallengeId] = useState<number>(1);
  const [studioGridSize, setStudioGridSize] = useState<number>(32);
  const [rightTab, setRightTab] = useState<'canvas' | 'inspector'>('canvas');
  const [mobileStudioPane, setMobileStudioPane] = useState<'guide' | 'code' | 'canvas'>('code');
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [lastReward, setLastReward] = useState<{
    badge: BadgeInfo | null;
    xpGained: number;
    earnedHintToken: boolean;
  } | null>(null);

  // Institutional Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [detectedInviteCode, setDetectedInviteCode] = useState<string | undefined>(
    undefined
  );

  // Detect ?invite=CODE query parameter on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inv = params.get('invite');
    if (inv && inv.trim()) {
      setDetectedInviteCode(inv.trim().toUpperCase());
      setAuthModalTab('register');
      setAuthModalOpen(true);
    }
  }, []);

  // Sync student XP and completed challenges count back into teacher's classroom roster
  useEffect(() => {
    if (currentStudent) {
      syncStudentProgressToClassroom(
        currentStudent.controlNumber,
        gamification.completedChallenges.length,
        gamification.xp
      );
    }
  }, [
    currentStudent,
    gamification.completedChallenges.length,
    gamification.xp,
    syncStudentProgressToClassroom,
  ]);

  const currentChallenge = useMemo(
    () => CHALLENGES.find((c) => c.id === currentChallengeId) || CHALLENGES[0],
    [currentChallengeId]
  );

  const expectedPixels = useMemo(
    () => currentChallenge.expectedPixelsGenerator(),
    [currentChallenge]
  );

  const currentCode =
    gamification.savedCode[currentChallenge.id] ?? currentChallenge.starterCode;

  useEffect(() => {
    setStudioGridSize(currentChallenge.gridWidth);
    setExecutionResult(null);
    setValidationReport(null);
    setLastReward(null);
    setActiveStep(null);
  }, [currentChallengeId, currentChallenge.gridWidth, setExecutionResult]);

  const handleOpenChallengeInStudio = useCallback((challengeId: number) => {
    setCurrentChallengeId(challengeId);
    setActiveView('studio');
  }, []);

  const handleCodeChange = useCallback(
    (newCode: string) => {
      saveChallengeCode(currentChallenge.id, newCode);
    },
    [currentChallenge.id, saveChallengeCode]
  );

  const handleResetCode = useCallback(() => {
    resetChallengeCode(currentChallenge.id);
    setExecutionResult(null);
    setValidationReport(null);
    setLastReward(null);
    setActiveStep(null);
  }, [currentChallenge.id, resetChallengeCode, setExecutionResult]);

  const handleLoadSolution = useCallback(() => {
    saveChallengeCode(currentChallenge.id, currentChallenge.solutionCode);
  }, [currentChallenge.id, currentChallenge.solutionCode, saveChallengeCode]);

  const handleRunAndValidate = useCallback(async () => {
    setActiveStep(null);
    const res = await runCode(currentCode, studioGridSize, studioGridSize);
    unlockZeroDependenciesBadge();

    if (!res.error) {
      const report = validateAgainstOracle(res.pixels, expectedPixels);
      setValidationReport(report);

      if (window.innerWidth < 1024) {
        setMobileStudioPane('canvas');
      }

      const reward = recordAttempt(
        currentChallenge.id,
        report.accuracy,
        res.executionTimeMs,
        report.isPassed
      );

      if (report.isPassed) {
        setLastReward({
          badge: reward.badge,
          xpGained:
            reward.xpGained || Math.round(currentChallenge.xpReward * activeMultiplier),
          earnedHintToken: reward.earnedHintToken,
        });
        try {
          confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.7 },
          });
        } catch {
          // Ignore confetti errors in headless browsers
        }
      } else {
        setLastReward(null);
      }
    } else {
      setValidationReport(null);
      setLastReward(null);
    }
  }, [
    runCode,
    currentCode,
    studioGridSize,
    unlockZeroDependenciesBadge,
    expectedPixels,
    recordAttempt,
    currentChallenge.id,
    currentChallenge.xpReward,
    activeMultiplier,
  ]);

  const handlePlaygroundRun = useCallback(
    async (code: string, width: number, height: number) => {
      unlockZeroDependenciesBadge();
      return runCode(code, width, height);
    },
    [runCode, unlockZeroDependenciesBadge]
  );

  const handleOpenAuth = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const handleTestInviteLink = useCallback((inviteCode: string) => {
    const cleanCode = inviteCode.trim().toUpperCase();
    const newUrl = `${window.location.pathname}?invite=${encodeURIComponent(cleanCode)}`;
    window.history.pushState({}, '', newUrl);
    setDetectedInviteCode(cleanCode);
    setAuthModalTab('register');
    setAuthModalOpen(true);
  }, []);

  const hasNextChallenge = currentChallenge.id < CHALLENGES.length;
  const isPassed = Boolean(validationReport?.isPassed);
  const isRunning = sandboxStatus === 'running';
  const isLoading = sandboxStatus === 'loading';

  const completedSet = new Set(gamification.completedChallenges);
  if (isPassed) completedSet.add(currentChallenge.id);
  const courseProgressPercent = Math.max(
    8,
    Math.round((completedSet.size / CHALLENGES.length) * 100)
  );

  return (
    <div
      className={`${
        activeView === 'studio' ? 'h-dvh overflow-hidden' : 'min-h-screen'
      } w-full overflow-x-hidden bg-[#F7F7F7] text-[#333333]`}
    >
      {/* VIEW 1: MINIMALIST DUOLINGO LANDING */}
      {activeView === 'landing' && (
        <LandingView
          onNavigate={setActiveView}
          currentStudent={currentStudent}
          onOpenAuthModal={handleOpenAuth}
        />
      )}

      {/* VIEW 2: OFFICIAL SCC-1010 + DEEPENING LEARNING PATH */}
      {activeView === 'curriculum' && (
        <CurriculumView
          activeView={activeView}
          onSelectView={setActiveView}
          challenges={CHALLENGES}
          gamification={gamification}
          xpPerLevel={xpPerLevel}
          xpProgressInLevel={xpProgressInLevel}
          xpProgressPercent={xpProgressPercent}
          averageAccuracy={averageAccuracy}
          nextHintProgress={nextHintProgress}
          xpMultiplier={activeMultiplier}
          isChallengeUnlocked={isChallengeUnlocked}
          onSelectChallenge={handleOpenChallengeInStudio}
          onToggleTeacherMode={toggleTeacherMode}
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
        />
      )}

      {/* VIEW 3: MEIV-MC LESSON STUDIO WORKSPACE */}
      {activeView === 'studio' && (
        <div className="h-dvh w-full flex flex-col overflow-hidden bg-[#F7F7F7]">
          <header className="h-14 sm:h-16 px-3 sm:px-6 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => setActiveView('curriculum')}
              title="Volver al Camino de Aprendizaje"
              className="p-2 rounded-xl hover:bg-[#F7F7F7] text-[#6B7280] hover:text-[#333333] transition shrink-0"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>

            <div className="flex-1 max-w-2xl flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="flex-1 h-3.5 sm:h-4 bg-[#E5E5E5] rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-[#A50076] rounded-full transition-all duration-500"
                  style={{ width: `${courseProgressPercent}%` }}
                />
              </div>
              <span className="font-display font-black text-xs text-[#A50076] shrink-0">
                {currentChallenge.id}/{CHALLENGES.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <select
                aria-label="Cambiar de Micro-Reto"
                value={currentChallenge.id}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  if (isChallengeUnlocked(nextId)) {
                    setCurrentChallengeId(nextId);
                  }
                }}
                className="hidden md:block max-w-[240px] bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-1.5 font-display font-extrabold text-xs text-[#333333] focus:outline-none focus:border-[#A50076]"
              >
                {CHALLENGES.map((ch) => {
                  const unlocked = isChallengeUnlocked(ch.id);
                  return (
                    <option key={ch.id} value={ch.id} disabled={!unlocked}>
                      {unlocked ? ch.title : `[Bloqueado] ${ch.title}`}
                    </option>
                  );
                })}
              </select>

              <span
                title="Fichas de pista disponibles"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-xs text-[#333333] whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
                <span>{gamification.hintTokens}</span>
              </span>

              <button
                onClick={toggleTeacherMode}
                title="Activar/Desactivar Modo Demostración Docente"
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-display font-extrabold text-xs uppercase border-2 flex items-center gap-1.5 transition ${
                  gamification.teacherMode
                    ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                    : 'bg-[#FFFFFF] text-[#333333] border-[#E5E5E5] hover:bg-[#F7F7F7]'
                }`}
              >
                {gamification.teacherMode ? (
                  <Unlock className="w-3.5 h-3.5 text-[#A50076]" strokeWidth={2.25} />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5 text-[#A50076]" strokeWidth={2.25} />
                )}
                <span className="hidden lg:inline">Demo Docente</span>
              </button>
            </div>
          </header>

          {/* MOBILE TACTILE TABS (< lg): Guía | Código | Framebuffer */}
          <div className="lg:hidden px-3 py-2 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] grid grid-cols-3 gap-1.5 shrink-0">
            <button
              onClick={() => setMobileStudioPane('guide')}
              className={`py-2 px-2 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition ${
                mobileStudioPane === 'guide'
                  ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                  : 'bg-[#F7F7F7] text-[#6B7280] border-transparent'
              }`}
            >
              <BookOpen className="w-4 h-4" strokeWidth={2.25} />
              <span>Guía</span>
            </button>
            <button
              onClick={() => setMobileStudioPane('code')}
              className={`py-2 px-2 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition ${
                mobileStudioPane === 'code'
                  ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                  : 'bg-[#F7F7F7] text-[#6B7280] border-transparent'
              }`}
            >
              <Code2 className="w-4 h-4" strokeWidth={2.25} />
              <span>Código</span>
            </button>
            <button
              onClick={() => setMobileStudioPane('canvas')}
              className={`py-2 px-2 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 transition ${
                mobileStudioPane === 'canvas'
                  ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                  : 'bg-[#F7F7F7] text-[#6B7280] border-transparent'
              }`}
            >
              <Monitor className="w-4 h-4" strokeWidth={2.25} />
              <span>Framebuffer</span>
            </button>
          </div>

          <main className="flex-1 min-h-0 p-2.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
            <div
              className={`${
                mobileStudioPane === 'guide' ? 'block' : 'hidden'
              } lg:block lg:col-span-3 h-full min-h-0 overflow-hidden`}
            >
              <TheoryPanel
                challenge={currentChallenge}
                isCompleted={gamification.completedChallenges.includes(currentChallenge.id)}
                hintTokens={gamification.hintTokens}
                nextHintProgress={nextHintProgress}
                unlockedHintLevels={gamification.unlockedHints[currentChallenge.id] || []}
                teacherMode={gamification.teacherMode}
                onUnlockHintLevel={(level) => unlockHintLevel(currentChallenge.id, level)}
              />
            </div>

            <div
              className={`${
                mobileStudioPane === 'code' ? 'block' : 'hidden'
              } lg:block lg:col-span-5 h-full min-h-0 overflow-hidden`}
            >
              <CodeEditorPanel
                code={currentCode}
                onChangeCode={handleCodeChange}
                onLoadSolution={handleLoadSolution}
                quickExamples={currentChallenge.quickExamples}
                teacherMode={gamification.teacherMode}
                executionResult={executionResult}
                validationReport={validationReport}
              />
            </div>

            <div
              className={`${
                mobileStudioPane === 'canvas' ? 'flex' : 'hidden'
              } lg:flex lg:col-span-4 h-full min-h-0 flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden`}
            >
              <div className="h-12 px-3 sm:px-4 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={() => setRightTab('canvas')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
                      rightTab === 'canvas'
                        ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                        : 'bg-[#F7F7F7] text-[#6B7280] border-[#E5E5E5] hover:text-[#333333]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Framebuffer ({studioGridSize}×{studioGridSize})</span>
                  </button>

                  <button
                    onClick={() => setRightTab('inspector')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
                      rightTab === 'inspector'
                        ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                        : 'bg-[#F7F7F7] text-[#6B7280] border-[#E5E5E5] hover:text-[#333333]'
                    }`}
                  >
                    <Sigma className="w-3.5 h-3.5" />
                    <span>Inspector</span>
                    {executionResult && executionResult.steps.length > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[#A50076] text-white">
                        {executionResult.steps.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden">
                {rightTab === 'canvas' ? (
                  <FramebufferCanvas
                    gridWidth={studioGridSize}
                    gridHeight={studioGridSize}
                    studentPixels={executionResult?.pixels || []}
                    pixelTrace={executionResult?.pixelTrace || []}
                    totalSteps={executionResult?.steps.length || 0}
                    activeStep={activeStep}
                    onActiveStepChange={setActiveStep}
                    expectedPixels={expectedPixels}
                    validationReport={validationReport}
                    onChangeGridSize={setStudioGridSize}
                    allowedGridSizes={[32, 48]}
                    showOracleControls={true}
                  />
                ) : (
                  <MathInspector
                    challenge={currentChallenge}
                    steps={executionResult?.steps || []}
                    activeStep={activeStep}
                    onSelectStep={(stepNum) => {
                      setActiveStep(stepNum);
                    }}
                    matrix3x3={executionResult?.matrix3x3 || null}
                    matrixLogs={executionResult?.matrixLogs || []}
                    transformedVertices={executionResult?.transformedVertices || []}
                  />
                )}
              </div>
            </div>
          </main>

          {/* DUOLINGO LESSON ACTION FOOTER: flush to bottom viewport edge, zero extra whitespace */}
          <footer
            className={`shrink-0 px-3 sm:px-6 pt-3 pb-4 mb-0 border-t-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4 transition-colors duration-300 ${
              isPassed
                ? 'bg-[#D1FAE5] border-[#6EE7B7]'
                : 'bg-[#FFFFFF] border-[#E5E5E5]'
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={handleResetCode}
                disabled={isRunning}
                className="btn-duo-neutral px-3 sm:px-4 py-2 sm:py-2.5 text-xs flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">REINICIAR</span>
              </button>

              {isRunning && (
                <button
                  onClick={() =>
                    stopExecution(
                      'Ejecución detenida manualmente por el estudiante (Kill Worker).'
                    )
                  }
                  className="btn-duo-danger px-3 sm:px-4 py-2 sm:py-2.5 text-xs flex items-center gap-1.5"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span className="hidden sm:inline">DETENER (KILL WORKER)</span>
                  <span className="sm:hidden">DETENER</span>
                </button>
              )}

              {isPassed && (
                <div className="flex items-center gap-2 sm:gap-3 sm:pl-2">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <div className="font-display font-black text-xs sm:text-sm text-[#065F46] flex items-center gap-1.5 flex-wrap">
                      <span>¡100% Correcto!</span>
                      {lastReward && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FFFFFF] text-[#10B981] border border-[#6EE7B7] flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />+{lastReward.xpGained} XP
                        </span>
                      )}
                      {lastReward?.earnedHintToken && (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#333333] font-bold border border-[#F5D0FE]">
                          <Lightbulb className="w-3.5 h-3.5 text-[#A50076]" strokeWidth={2.25} />
                          <span>+1 Ficha de Pista</span>
                        </span>
                      )}
                    </div>
                    <div className="hidden sm:flex text-xs font-display font-bold text-[#047857] items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      <span>Insignia: {currentChallenge.badgeTitle}</span>
                    </div>
                  </div>
                </div>
              )}

              {!isPassed && validationReport && (
                <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs">
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span className="font-display font-bold text-[#92400E]">
                    Precisión: {validationReport.accuracy}% · Coincidentes:{' '}
                    {validationReport.matchedCount} · Omitidos:{' '}
                    {validationReport.missingCount} · Excedentes:{' '}
                    {validationReport.extraCount}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
              {isPassed && (
                <button
                  onClick={handleRunAndValidate}
                  disabled={isLoading || isRunning}
                  className="btn-duo-neutral px-4 py-2.5 text-xs hidden md:flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>VOLVER A EJECUTAR</span>
                </button>
              )}

              {isPassed ? (
                <button
                  onClick={() => {
                    if (hasNextChallenge) {
                      setCurrentChallengeId((id) => id + 1);
                    } else {
                      setActiveView('badges');
                    }
                  }}
                  className="btn-duo-success px-4 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2"
                >
                  <span className="hidden sm:inline">
                    {hasNextChallenge
                      ? 'CONTINUAR AL SIGUIENTE RETO'
                      : 'VER VITRINA DE LOGROS'}
                  </span>
                  <span className="sm:hidden">
                    {hasNextChallenge ? 'SIGUIENTE RETO' : 'VER LOGROS'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleRunAndValidate}
                  disabled={isLoading || isRunning}
                  className="btn-duo-primary px-5 sm:px-8 py-2.5 sm:py-3 text-xs sm:text-sm flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isLoading
                      ? 'CARGANDO...'
                      : isRunning
                      ? 'EJECUTANDO...'
                      : 'COMPROBAR / EJECUTAR'}
                  </span>
                </button>
              )}
            </div>
          </footer>
        </div>
      )}

      {/* VIEW 4: ACHIEVEMENTS & PROFILE */}
      {activeView === 'badges' && (
        <BadgesView
          activeView={activeView}
          onSelectView={setActiveView}
          gamification={gamification}
          challenges={CHALLENGES}
          xpPerLevel={xpPerLevel}
          xpProgressInLevel={xpProgressInLevel}
          xpProgressPercent={xpProgressPercent}
          averageAccuracy={averageAccuracy}
          xpMultiplier={activeMultiplier}
          nextHintProgress={nextHintProgress}
          onOpenChallenge={handleOpenChallengeInStudio}
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
        />
      )}

      {/* VIEW 5: LIENZO LIBRE */}
      {activeView === 'playground' && (
        <PlaygroundView
          activeView={activeView}
          onSelectView={setActiveView}
          gamification={gamification}
          xpMultiplier={activeMultiplier}
          code={gamification.playgroundCode}
          onChangeCode={savePlaygroundCode}
          sandboxStatus={sandboxStatus}
          executionResult={executionResult}
          onRunCode={handlePlaygroundRun}
          onStopExecution={() =>
            stopExecution('Ejecución del Lienzo Libre detenida manualmente (Kill Worker).')
          }
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
        />
      )}

      {/* VIEW 6: TEACHER DASHBOARD (MULTIPLIERS & BONUS +XP) */}
      {activeView === 'teacher' && (
        <TeacherView
          activeView={activeView}
          onSelectView={setActiveView}
          gamification={gamification}
          totalChallenges={CHALLENGES.length}
          xpMultiplier={activeMultiplier}
          classroom={classroom}
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
          onEnrollStudent={enrollStudentByTeacher}
          onBulkEnroll={bulkEnrollStudents}
          onRemoveStudent={removeStudent}
          onUpdateGroupSettings={updateGroupSettings}
          onSetStudentMultiplier={setStudentMultiplier}
          onAwardBonusXp={awardBonusXp}
          onToggleTeacherMode={toggleTeacherMode}
          onTestInviteLink={(code) => {
            handleTestInviteLink(code);
          }}
        />
      )}

      {/* INSTITUTIONAL STUDENT LOGIN / REGISTER MODAL */}
      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        prefilledInviteCode={detectedInviteCode}
        groupName={classroom.groupName}
        onClose={() => setAuthModalOpen(false)}
        onLogin={(emailOrCtrl, pwd) => {
          const res = loginStudent(emailOrCtrl, pwd);
          if (res.ok && activeView === 'landing') {
            setActiveView('curriculum');
          }
          return res;
        }}
        onRegister={(payload) => {
          const res = registerStudentAccount(payload);
          if (res.ok && activeView === 'landing') {
            setActiveView('curriculum');
          }
          return res;
        }}
        onLoginDemo={() => {
          loginDemoStudent();
          if (activeView === 'landing') {
            setActiveView('curriculum');
          }
        }}
      />
    </div>
  );
};

export default App;
