import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Clock,
  Flame,
  GraduationCap,
  Lightbulb,
  Lock,
  Sparkles,
  Star,
  Unlock,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { AppView, ChallengeDefinition, SyllabusNodeItem } from '../../types/challenge';
import { GamificationState, StudentAccount, TeacherMultiplier } from '../../types/gamification';
import { SCC1010_SYLLABUS_UNITS } from '../../data/challenges';
import { Navbar } from '../Navbar';

interface CurriculumViewProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  challenges: ChallengeDefinition[];
  gamification: GamificationState;
  xpPerLevel: number;
  xpProgressInLevel: number;
  xpProgressPercent: number;
  averageAccuracy: number;
  nextHintProgress: number;
  xpMultiplier: TeacherMultiplier;
  isChallengeUnlocked: (challengeId: number) => boolean;
  onSelectChallenge: (challengeId: number) => void;
  onToggleTeacherMode: () => void;
  currentStudent: StudentAccount | null;
  onOpenAuthModal: () => void;
  onLogoutStudent: () => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  activeView,
  onSelectView,
  challenges,
  gamification,
  xpPerLevel,
  xpProgressInLevel,
  xpProgressPercent,
  averageAccuracy,
  nextHintProgress,
  xpMultiplier,
  isChallengeUnlocked,
  onSelectChallenge,
  onToggleTeacherMode,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = useMemo(() => {
    if (!selectedNodeId) return null;
    for (const u of SCC1010_SYLLABUS_UNITS) {
      const found = u.nodes.find((n) => n.id === selectedNodeId);
      if (found) return found;
    }
    return null;
  }, [selectedNodeId]);

  const selectedChallenge = useMemo(() => {
    if (!selectedNode?.challengeId) return null;
    return challenges.find((c) => c.id === selectedNode.challengeId) || null;
  }, [selectedNode, challenges]);

  // Zigzag strictly bounded to translate-x-5 on mobile
  const zigzagOffsets = [
    'translate-x-0',
    '-translate-x-5 sm:-translate-x-10',
    'translate-x-0',
    'translate-x-5 sm:translate-x-10',
    'translate-x-0',
    '-translate-x-5 sm:-translate-x-10',
    'translate-x-0',
  ];

  const renderSyllabusNode = (node: SyllabusNodeItem, indexInUnit: number) => {
    const challenge = node.challengeId
      ? challenges.find((c) => c.id === node.challengeId)
      : undefined;

    const isPlayable = node.isPlayable && Boolean(challenge);
    const unlocked =
      isPlayable && challenge ? isChallengeUnlocked(challenge.id) : false;
    const completed =
      isPlayable && challenge
        ? gamification.completedChallenges.includes(challenge.id)
        : false;

    const isCurrent =
      isPlayable &&
      unlocked &&
      !completed &&
      challenge &&
      (challenge.id === 1 ||
        gamification.completedChallenges.includes(challenge.id - 1) ||
        gamification.teacherMode);

    const offsetClass = zigzagOffsets[indexInUnit % zigzagOffsets.length];
    const isDeepening = node.track === 'deepening';

    const nodeCircleStyle = completed
      ? 'bg-[#10B981] text-white border-b-[6px] border-[#047857] hover:bg-[#059669]'
      : isPlayable && unlocked
      ? isDeepening
        ? 'bg-[#F59E0B] text-white border-b-[6px] border-[#B45309] hover:bg-[#D97706]'
        : 'bg-[#A50076] text-white border-b-[6px] border-[#700050] hover:bg-[#8C0064]'
      : 'bg-[#E5E5E5] text-[#9CA3AF] border-b-[6px] border-[#D4D4D8]';

    return (
      <div key={node.id} className="relative w-full flex flex-col items-center">
        <div className={`flex flex-col items-center ${offsetClass} transition-transform`}>
          {isCurrent && (
            <div className="mb-2 px-3 py-1 rounded-xl bg-[#FFFFFF] border-2 border-[#E5E5E5] shadow-sm font-display font-extrabold text-[11px] text-[#A50076] uppercase tracking-wider animate-bounce">
              ¡RETO ACTIVO!
            </div>
          )}

          <button
            onClick={() => setSelectedNodeId(node.id)}
            aria-label={node.title}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all active:translate-y-[3px] active:border-b-[3px] shadow-sm ${nodeCircleStyle} ${
              isCurrent ? 'ring-8 ring-[#FDF2F8]' : ''
            }`}
          >
            {completed ? (
              <Check className="w-9 h-9 stroke-[3]" />
            ) : isPlayable && unlocked ? (
              <Star className="w-8 h-8 fill-current" />
            ) : isPlayable ? (
              <Lock className="w-7 h-7" />
            ) : (
              <Clock className="w-7 h-7" />
            )}
          </button>

          <div className="mt-2 flex flex-col items-center text-center max-w-[215px]">
            <span className="font-display font-extrabold text-sm text-[#333333] leading-snug">
              {node.title}
            </span>
            {isPlayable ? (
              <span
                className={`mt-1 text-[10px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                  isDeepening
                    ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                    : 'bg-[#FDF2F8] text-[#A50076] border-[#FBCFE8]'
                }`}
              >
                {isDeepening ? 'Profundización' : 'Oficial SCC-1010'}
              </span>
            ) : (
              <span className="mt-1 text-[10px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#F7F7F7] text-[#6B7280] border border-[#E5E5E5]">
                Próximamente
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F7F7] text-[#333333] flex flex-col md:flex-row">
      {/* Left Fixed Navigation Sidebar / Mobile Compact Top + Bottom Bar */}
      <Navbar
        activeView={activeView}
        onSelectView={onSelectView}
        gamification={gamification}
        totalChallenges={challenges.length}
        xpMultiplier={xpMultiplier}
        currentStudent={currentStudent}
        onOpenAuthModal={onOpenAuthModal}
        onLogoutStudent={onLogoutStudent}
      />

      {/* Main Content Container with safe pb-28 md:pb-8 */}
      <div className="flex-1 min-w-0 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Center Column: Official 4-Unit Roadmap (7 cols) */}
        <main className="lg:col-span-7 min-w-0 w-full space-y-10 sm:space-y-12">
          <div className="p-4 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-display font-extrabold uppercase text-[#A50076] bg-[#FDF2F8] px-2.5 py-0.5 rounded-full">
                MAP-EDIMC · Graficación (SCC-1010)
              </span>
              <h1 className="font-display font-black text-lg text-[#333333] mt-1">
                Ruta de Aprendizaje: 12 Retos Activos
              </h1>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-display font-extrabold">
              <span className="px-2 py-0.5 rounded-full bg-[#FDF2F8] text-[#A50076] border border-[#FBCFE8]">
                9 Oficiales
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                3 Profundización
              </span>
            </div>
          </div>

          {SCC1010_SYLLABUS_UNITS.map((unit) => {
            const hasPlayableChallenges = unit.nodes.some((n) => n.isPlayable);
            return (
              <section key={unit.unitId} className="space-y-8">
                <div
                  className={`p-5 rounded-2xl border-b-4 flex items-center justify-between shadow-sm ${
                    hasPlayableChallenges
                      ? 'bg-[#A50076] border-[#700050] text-white'
                      : 'bg-[#FFFFFF] border-2 border-[#E5E5E5] border-b-4 border-b-[#D4D4D8] text-[#333333]'
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-display font-extrabold uppercase tracking-wider ${
                        hasPlayableChallenges ? 'text-white/90' : 'text-[#A50076]'
                      }`}
                    >
                      {unit.unitNumberLabel}
                    </div>
                    <h2 className="font-display font-black text-lg sm:text-xl mt-0.5">
                      {unit.title}
                    </h2>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        hasPlayableChallenges ? 'text-white/90' : 'text-[#6B7280]'
                      }`}
                    >
                      {unit.description}
                    </p>
                  </div>
                  <div
                    className={`hidden sm:flex w-12 h-12 rounded-2xl items-center justify-center shrink-0 ml-3 ${
                      hasPlayableChallenges
                        ? 'bg-white/15 text-white'
                        : 'bg-[#FDF2F8] text-[#A50076]'
                    }`}
                  >
                    <BookOpen className="w-6 h-6" />
                  </div>
                </div>

                <div className="flex flex-col items-center space-y-7 py-2">
                  {unit.nodes.map((node, idx) => renderSyllabusNode(node, idx))}
                </div>
              </section>
            );
          })}
        </main>

        {/* Right Column: Compact White Status, Hint Tokens & Teacher Mode Cards (5 cols) */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-6 min-w-0 w-full">
          {/* Institutional Account + Teacher Multiplier Badge */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-3">
            {currentStudent ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#A50076] text-white flex items-center justify-center shrink-0">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-display font-extrabold uppercase text-[#A50076]">
                      Alumno TecNM · No. {currentStudent.controlNumber}
                    </div>
                    <div className="font-display font-black text-base text-[#333333] truncate">
                      {currentStudent.fullName}
                    </div>
                  </div>
                </div>

                {xpMultiplier > 1 && (
                  <div className="px-3 py-1.5 rounded-xl bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-xs text-[#333333] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-[#A50076]" strokeWidth={2.25} />
                      Bono Docente {xpMultiplier}x activo
                    </span>
                    <span className="text-[10px] uppercase text-[#A50076] font-extrabold">
                      XP multiplicada
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-extrabold text-sm text-[#333333]">
                    ¿Eres alumno de Graficación?
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Inicia sesión con tu correo{' '}
                    <span className="font-mono text-[#A50076]">@morelia.tecnm.mx</span>
                  </p>
                </div>
                <button
                  onClick={onOpenAuthModal}
                  className="btn-duo-primary px-4 py-2 text-xs shrink-0"
                >
                  INGRESAR
                </button>
              </div>
            )}
          </div>

          {/* Card 1: XP, Level & Hint Token Recharge Progress */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] border-2 border-[#FBCFE8] flex items-center justify-center text-[#A50076]">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-display font-extrabold uppercase text-[#6B7280]">
                  Progreso de Experiencia
                </div>
                <div className="font-display font-black text-xl text-[#333333]">
                  Nivel {gamification.level} · {gamification.xp} XP
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-display font-bold text-[#6B7280] mb-1.5">
                <span>Avance al Nivel {gamification.level + 1}</span>
                <span className="text-[#A50076]">
                  {xpProgressInLevel} / {xpPerLevel} XP
                </span>
              </div>
              <div className="w-full h-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-[#A50076] rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(6, xpProgressPercent)}%` }}
                />
              </div>
            </div>

            {/* Hint Tokens Box */}
            <div className="p-3.5 rounded-2xl bg-[#FDF2F8] border border-[#F5D0FE] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
                <div>
                  <div className="font-display font-bold text-xs text-[#333333]">
                    Fichas de Pista: {gamification.hintTokens}
                  </div>
                  <div className="text-[11px] font-bold text-[#A50076]">
                    Próxima pista: {nextHintProgress}/3 retos (+1 ficha)
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-center">
                <div className="font-display font-black text-lg text-[#A50076]">
                  {gamification.completedChallenges.length}/{challenges.length}
                </div>
                <div className="text-[11px] font-bold text-[#6B7280]">Retos</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-center">
                <div className="font-display font-black text-lg text-[#10B981]">
                  {averageAccuracy > 0 ? `${averageAccuracy}%` : '100%'}
                </div>
                <div className="text-[11px] font-bold text-[#6B7280]">Precisión</div>
              </div>
              <div className="p-3 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-center">
                <div className="font-display font-black text-lg text-[#F59E0B] flex items-center justify-center gap-1">
                  <Flame className="w-4 h-4 fill-current" />
                  {gamification.unlockedBadges.length}
                </div>
                <div className="text-[11px] font-bold text-[#6B7280]">Insignias</div>
              </div>
            </div>
          </div>

          {/* Card 2: Teacher Demo Mode Switch */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] flex items-center justify-center text-[#A50076] shrink-0">
                  {gamification.teacherMode ? (
                    <Unlock className="w-5 h-5" />
                  ) : (
                    <GraduationCap className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-sm text-[#333333]">
                    Modo Demostración
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Desbloquea los 12 retos y sus soluciones
                  </p>
                </div>
              </div>

              <button
                onClick={onToggleTeacherMode}
                className={`px-3.5 py-2 rounded-xl font-display font-extrabold text-xs uppercase border-b-4 transition-all active:translate-y-[2px] active:border-b-2 shrink-0 ${
                  gamification.teacherMode
                    ? 'bg-[#A50076] text-white border-[#700050]'
                    : 'bg-[#F7F7F7] text-[#333333] border-2 border-[#E5E5E5] border-b-4 border-b-[#D4D4D8]'
                }`}
              >
                {gamification.teacherMode ? 'ACTIVO' : 'ACTIVAR'}
              </button>
            </div>
          </div>

          {/* Card 3: Achievements Shortcut */}
          <div className="p-5 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center text-[#F59E0B] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-extrabold text-sm text-[#333333]">
                  Vitrina de Logros MDA
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Insignias técnicas y bitácora
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectView('badges')}
              className="btn-duo-secondary px-3.5 py-2 text-xs shrink-0"
            >
              VER LOGROS
            </button>
          </div>
        </aside>
      </div>

      {/* CENTERED BOTTOM SHEET / MODAL FOR NODE DETAIL (Mobile-First, w-[calc(100vw-2rem)] max-w-md) */}
      {selectedNode && (
        <div
          className="fixed inset-0 z-50 bg-[#333333]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-4"
          onClick={() => setSelectedNodeId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[calc(100vw-2rem)] max-w-md rounded-3xl bg-[#FFFFFF] border-2 border-[#E5E5E5] shadow-2xl p-5 space-y-4 mb-2 sm:mb-0"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedNode.isPlayable ? (
                  <span
                    className={`text-[11px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                      selectedNode.track === 'deepening'
                        ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                        : 'bg-[#FDF2F8] text-[#A50076] border-[#FBCFE8]'
                    }`}
                  >
                    {selectedNode.track === 'deepening'
                      ? 'Profundización'
                      : 'Oficial SCC-1010'}
                  </span>
                ) : (
                  <span className="text-[11px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#F7F7F7] text-[#6B7280] border border-[#E5E5E5]">
                    Próximamente
                  </span>
                )}

                {selectedChallenge && (
                  <span className="text-xs font-display font-extrabold text-[#F59E0B] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />+
                    {Math.round(selectedChallenge.xpReward * xpMultiplier)} XP
                    {xpMultiplier > 1 && ` (${xpMultiplier}x)`}
                  </span>
                )}
              </div>

              <button
                onClick={() => setSelectedNodeId(null)}
                aria-label="Cerrar detalle"
                className="p-1.5 rounded-xl hover:bg-[#F7F7F7] text-[#6B7280]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="font-display font-black text-lg text-[#333333]">
                {selectedNode.title}
              </h3>
              <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                {selectedChallenge ? selectedChallenge.objective : selectedNode.subtitle}
              </p>
            </div>

            {selectedChallenge ? (
              isChallengeUnlocked(selectedChallenge.id) ? (
                <button
                  onClick={() => {
                    const id = selectedChallenge.id;
                    setSelectedNodeId(null);
                    onSelectChallenge(id);
                  }}
                  className="btn-duo-primary w-full py-3.5 px-4 text-sm"
                >
                  {gamification.completedChallenges.includes(selectedChallenge.id)
                    ? 'REPASAR RETO'
                    : 'INICIAR RETO'}
                </button>
              ) : (
                <div className="w-full py-3 px-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-center font-display font-bold text-xs text-[#6B7280]">
                  Completa el Reto #{selectedChallenge.id - 1} o activa el Modo Demostración para desbloquear.
                </div>
              )
            ) : (
              <div className="w-full py-3 px-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-center font-display font-bold text-xs text-[#6B7280]">
                Este módulo pertenece a la siguiente etapa del plan SCC-1010.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
