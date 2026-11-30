import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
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
import { BadgeInfo } from './types/gamification';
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
    registerStudentAccount,
    loginStudent,
    loginDemoStudent,
    logoutStudent,
    syncStudentProgressToClassroom,
  } = useClassroom();

  const {
    state: gamification,
    xpPerLevel,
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
  } = useGamification(currentStudent?.controlNumber ?? null);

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
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [lastReward, setLastReward] = useState<{
    badge: BadgeInfo | null;
    xpGained: number;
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
  }, [currentChallenge.id, resetChallengeCode, setExecutionResult]);

  const handleLoadSolution = useCallback(() => {
    saveChallengeCode(currentChallenge.id, currentChallenge.solutionCode);
  }, [currentChallenge.id, currentChallenge.solutionCode, saveChallengeCode]);

  const handleRunAndValidate = useCallback(async () => {
    const res = await runCode(currentCode, studioGridSize, studioGridSize);
    unlockZeroDependenciesBadge();

    if (!res.error) {
      const report = validateAgainstOracle(res.pixels, expectedPixels);
      setValidationReport(report);

      const reward = recordAttempt(
        currentChallenge.id,
        report.accuracy,
        res.executionTimeMs,
        report.isPassed
      );

      if (report.isPassed) {
        setLastReward({
          badge: reward.badge,
          xpGained: reward.xpGained || currentChallenge.xpReward,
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
    12,
    Math.round((completedSet.size / CHALLENGES.length) * 100)
  );

  return (
    <div className="min-h-screen w-screen bg-[#F7F7F7] text-[#333333]">
      {/* VIEW 1: MINIMALIST DUOLINGO LANDING */}
      {activeView === 'landing' && (
        <LandingView
          onNavigate={setActiveView}
          currentStudent={currentStudent}
          onOpenAuthModal={handleOpenAuth}
        />
      )}

      {/* VIEW 2: OFFICIAL SCC-1010 LEARNING PATH (MAPA CURRICULAR) */}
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
          isChallengeUnlocked={isChallengeUnlocked}
          onSelectChallenge={handleOpenChallengeInStudio}
          onToggleTeacherMode={toggleTeacherMode}
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
        />
      )}

      {/* VIEW 3: LESSON STUDIO WORKSPACE */}
      {activeView === 'studio' && (
        <div className="h-screen w-screen flex flex-col bg-[#F7F7F7] overflow-hidden">
          <header className="h-16 px-6 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between gap-4 shrink-0">
            <button
              onClick={() => setActiveView('curriculum')}
              title="Volver al Camino de Aprendizaje"
              className="p-2 rounded-xl hover:bg-[#F7F7F7] text-[#6B7280] hover:text-[#333333] transition"
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </button>

            <div className="flex-1 max-w-2xl flex items-center gap-3">
              <div className="flex-1 h-4 bg-[#E5E5E5] rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-[#A50076] rounded-full transition-all duration-500"
                  style={{ width: `${courseProgressPercent}%` }}
                />
              </div>
              <span className="font-display font-black text-xs text-[#A50076] shrink-0">
                Reto {currentChallenge.id}/{CHALLENGES.length}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                aria-label="Cambiar de Micro-Reto"
                value={currentChallenge.id}
                onChange={(e) => {
                  const nextId = Number(e.target.value);
                  if (isChallengeUnlocked(nextId)) {
                    setCurrentChallengeId(nextId);
                  }
                }}
                className="hidden md:block bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-xl px-3 py-1.5 font-display font-extrabold text-xs text-[#333333] focus:outline-none focus:border-[#A50076]"
              >
                {CHALLENGES.map((ch) => {
                  const unlocked = isChallengeUnlocked(ch.id);
                  return (
                    <option key={ch.id} value={ch.id} disabled={!unlocked}>
                      {unlocked ? ch.title : `🔒 ${ch.title}`}
                    </option>
                  );
                })}
              </select>

              <div
                title={sandboxMessage}
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-display font-extrabold ${
                  sandboxStatus === 'ready'
                    ? 'bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]'
                    : sandboxStatus === 'running'
                    ? 'bg-[#FFFBEB] text-[#F59E0B] border-[#FDE68A]'
                    : 'bg-[#FDF2F8] text-[#A50076] border-[#FBCFE8]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    sandboxStatus === 'ready'
                      ? 'bg-[#10B981]'
                      : sandboxStatus === 'running'
                      ? 'bg-[#F59E0B] animate-ping'
                      : 'bg-[#A50076] animate-pulse'
                  }`}
                />
                <span>
                  {sandboxStatus === 'ready'
                    ? 'Pyodide Listo'
                    : sandboxStatus === 'running'
                    ? 'Ejecutando...'
                    : 'Cargando Pyodide...'}
                </span>
              </div>

              <button
                onClick={toggleTeacherMode}
                title="Activar/Desactivar Modo Demostración Docente"
                className={`px-3 py-1.5 rounded-xl font-display font-extrabold text-xs uppercase border-2 flex items-center gap-1.5 transition ${
                  gamification.teacherMode
                    ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                    : 'bg-[#FFFFFF] text-[#6B7280] border-[#E5E5E5]'
                }`}
              >
                {gamification.teacherMode ? (
                  <Unlock className="w-3.5 h-3.5 text-[#A50076]" />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5" />
                )}
                <span className="hidden lg:inline">Demo Docente</span>
              </button>
            </div>
          </header>

          <main className="flex-1 min-h-0 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
            <div className="lg:col-span-3 h-full min-h-0 overflow-hidden">
              <TheoryPanel
                challenge={currentChallenge}
                isCompleted={gamification.completedChallenges.includes(currentChallenge.id)}
              />
            </div>

            <div className="lg:col-span-5 h-full min-h-0 overflow-hidden">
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

            <div className="lg:col-span-4 h-full min-h-0 flex flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden">
              <div className="h-12 px-4 bg-[#FFFFFF] border-b-2 border-[#E5E5E5] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRightTab('canvas')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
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
                    className={`px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 transition border ${
                      rightTab === 'inspector'
                        ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                        : 'bg-[#F7F7F7] text-[#6B7280] border-[#E5E5E5] hover:text-[#333333]'
                    }`}
                  >
                    <Sigma className="w-3.5 h-3.5" />
                    <span>Inspector Matemático</span>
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
                    matrix3x3={executionResult?.matrix3x3 || null}
                    transformedVertices={executionResult?.transformedVertices || []}
                  />
                )}
              </div>
            </div>
          </main>

          <footer
            className={`h-24 px-6 border-t-2 flex items-center justify-between gap-4 shrink-0 transition-colors duration-300 ${
              isPassed
                ? 'bg-[#D1FAE5] border-[#6EE7B7]'
                : 'bg-[#FFFFFF] border-[#E5E5E5]'
            }`}
          >
            <div className="flex items-center gap-4">
              <button
                onClick={handleResetCode}
                disabled={isRunning}
                className="btn-duo-neutral px-4 py-2.5 text-xs flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>REINICIAR</span>
              </button>

              {isRunning && (
                <button
                  onClick={() =>
                    stopExecution(
                      'Ejecución detenida manualmente por el estudiante (Kill Worker).'
                    )
                  }
                  className="btn-duo-danger px-4 py-2.5 text-xs flex items-center gap-2"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>DETENER (KILL WORKER)</span>
                </button>
              )}

              {isPassed && (
                <div className="flex items-center gap-3 pl-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <div>
                    <div className="font-display font-black text-base text-[#065F46] flex items-center gap-2">
                      <span>¡Reto Superado con 100% de Precisión!</span>
                      {lastReward && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FFFFFF] text-[#10B981] border border-[#6EE7B7] flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />+{lastReward.xpGained} XP
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-display font-bold text-[#047857] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      <span>Insignia desbloqueada: {currentChallenge.badgeTitle}</span>
                    </div>
                  </div>
                </div>
              )}

              {!isPassed && validationReport && (
                <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs">
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span className="font-display font-bold text-[#92400E]">
                    Precisión actual: {validationReport.accuracy}%. Activa &quot;Modo Diff (Oráculo)&quot; en el lienzo para ver los píxeles faltantes.
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isPassed && (
                <button
                  onClick={handleRunAndValidate}
                  disabled={isLoading || isRunning}
                  className="btn-duo-neutral px-4 py-3 text-xs hidden sm:flex items-center gap-1.5"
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
                  className="btn-duo-success px-7 py-3.5 text-sm flex items-center gap-2"
                >
                  <span>
                    {hasNextChallenge
                      ? 'CONTINUAR AL SIGUIENTE RETO'
                      : 'VER VITRINA DE LOGROS'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleRunAndValidate}
                  disabled={isLoading || isRunning}
                  className="btn-duo-primary px-8 py-3.5 text-sm flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isLoading
                      ? 'CARGANDO PYODIDE...'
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
          onOpenChallenge={handleOpenChallengeInStudio}
        />
      )}

      {/* VIEW 5: LIENZO LIBRE (FREE CANVAS) */}
      {activeView === 'playground' && (
        <PlaygroundView
          activeView={activeView}
          onSelectView={setActiveView}
          gamification={gamification}
          code={gamification.playgroundCode}
          onChangeCode={savePlaygroundCode}
          sandboxStatus={sandboxStatus}
          executionResult={executionResult}
          onRunCode={handlePlaygroundRun}
          onStopExecution={() =>
            stopExecution('Ejecución del Lienzo Libre detenida manualmente (Kill Worker).')
          }
        />
      )}

      {/* VIEW 6: TEACHER DASHBOARD (PANEL DOCENTE) */}
      {activeView === 'teacher' && (
        <TeacherView
          activeView={activeView}
          onSelectView={setActiveView}
          gamification={gamification}
          totalChallenges={CHALLENGES.length}
          classroom={classroom}
          currentStudent={currentStudent}
          onOpenAuthModal={() => handleOpenAuth('login')}
          onLogoutStudent={logoutStudent}
          onEnrollStudent={enrollStudentByTeacher}
          onBulkEnroll={bulkEnrollStudents}
          onRemoveStudent={removeStudent}
          onUpdateGroupSettings={updateGroupSettings}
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
