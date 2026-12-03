import React from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  CircleDot,
  Clock,
  Cpu,
  Grid,
  Layers,
  Lightbulb,
  Lock,
  Sparkles,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BadgeInfo,
  GamificationState,
  StudentAccount,
  TeacherMultiplier,
} from '../../types/gamification';
import { BADGE_CATALOG, getTechnicalRank } from '../../hooks/useGamification';
import { AppView, ChallengeDefinition } from '../../types/challenge';
import { Navbar } from '../Navbar';

interface BadgesViewProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  challenges: ChallengeDefinition[];
  xpPerLevel: number;
  xpProgressInLevel: number;
  xpProgressPercent: number;
  averageAccuracy: number;
  xpMultiplier: TeacherMultiplier;
  nextHintProgress: number;
  onOpenChallenge: (challengeId: number) => void;
  currentStudent?: StudentAccount | null;
  onOpenAuthModal?: () => void;
  onLogoutStudent?: () => void;
}

export const BadgesView: React.FC<BadgesViewProps> = ({
  activeView,
  onSelectView,
  gamification,
  challenges,
  xpPerLevel,
  xpProgressInLevel,
  xpProgressPercent,
  averageAccuracy,
  xpMultiplier,
  nextHintProgress,
  onOpenChallenge,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
}) => {
  const rank = getTechnicalRank(
    gamification.level,
    gamification.completedChallenges.length
  );

  const renderBadgeIcon = (icon: BadgeInfo['icon']) => {
    switch (icon) {
      case 'grid':
        return <Grid className="w-7 h-7" />;
      case 'trending-up':
        return <TrendingUp className="w-7 h-7" />;
      case 'cpu':
        return <Cpu className="w-7 h-7" />;
      case 'circle-dot':
        return <CircleDot className="w-7 h-7" />;
      case 'layers':
        return <Layers className="w-7 h-7" />;
      case 'zap':
        return <Zap className="w-7 h-7" />;
    }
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

      {/* Main Content Container */}
      <div className="flex-1 min-w-0 max-w-5xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 pb-28 md:pb-8 space-y-6 sm:space-y-8">
        {/* STUDENT PROFILE HEADER CARD */}
        <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-[#A50076] border-b-4 border-[#700050] flex items-center justify-center text-white shrink-0 shadow-sm">
              <Trophy className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-display font-extrabold uppercase text-[#A50076] bg-[#FDF2F8] px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  Nivel {gamification.level} · Perfil MDA
                </span>
                {xpMultiplier > 1 && (
                  <span className="inline-flex items-center gap-1 text-xs font-display font-bold px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#333333] border border-[#F5D0FE]">
                    <Zap className="w-3.5 h-3.5 text-[#A50076]" strokeWidth={2.25} />
                    Bono Docente {xpMultiplier}x
                  </span>
                )}
              </div>
              <h1 className="font-display font-black text-xl sm:text-2xl text-[#333333]">
                {rank.title}
              </h1>
              <p className="text-xs text-[#6B7280]">{rank.subtitle}</p>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold text-[#333333] bg-[#FDF2F8] border border-[#F5D0FE] px-2.5 py-1 rounded-full">
                <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
                <span>
                  {gamification.hintTokens} fichas de pista · Próxima pista: {nextHintProgress}/3 retos
                </span>
              </div>
            </div>
          </div>

          {/* Level Progress Bar in #A50076 */}
          <div className="lg:col-span-5 p-4 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] space-y-3">
            <div className="flex items-center justify-between text-xs font-display font-extrabold">
              <span className="text-[#333333]">Nivel {gamification.level}</span>
              <span className="text-[#A50076]">
                {gamification.xp} XP ({xpProgressInLevel}/{xpPerLevel} XP)
              </span>
            </div>
            <div className="w-full h-4 bg-[#FFFFFF] border border-[#E5E5E5] rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-[#A50076] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(8, xpProgressPercent)}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5]">
                <div className="font-display font-black text-base text-[#A50076]">
                  {gamification.unlockedBadges.length}/{BADGE_CATALOG.length}
                </div>
                <div className="text-[10px] font-bold text-[#6B7280]">Logros</div>
              </div>
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5]">
                <div className="font-display font-black text-base text-[#10B981]">
                  {gamification.completedChallenges.length}/{challenges.length}
                </div>
                <div className="text-[10px] font-bold text-[#6B7280]">Retos</div>
              </div>
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5]">
                <div className="font-display font-black text-base text-[#F59E0B]">
                  {averageAccuracy > 0 ? `${averageAccuracy}%` : '100%'}
                </div>
                <div className="text-[10px] font-bold text-[#6B7280]">Precisión</div>
              </div>
            </div>
          </div>
        </section>

        {/* DUOLINGO-STYLE VERTICAL LIST OF ACHIEVEMENT CARDS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-black text-xl text-[#333333] flex items-center gap-2">
              <Award className="w-6 h-6 text-[#A50076]" />
              Logros e Insignias de Dominio Técnico
            </h2>
            <span className="text-xs font-display font-extrabold text-[#6B7280]">
              {gamification.unlockedBadges.length} de {BADGE_CATALOG.length} completados
            </span>
          </div>

          <div className="space-y-3">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = gamification.unlockedBadges.includes(badge.id);
              const bestAcc = badge.challengeId
                ? gamification.bestAccuracyByChallenge[badge.challengeId] ?? 0
                : unlocked
                ? 100
                : 0;
              const progressPercent = unlocked ? 100 : Math.min(95, bestAcc);

              return (
                <div
                  key={badge.id}
                  className="p-5 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition hover:border-[#D4D4D8]"
                >
                  {/* Left: Badge Icon Box */}
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl border-b-4 flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-[#A50076] text-white border-[#700050]'
                          : 'bg-[#F7F7F7] text-[#9CA3AF] border-[#E5E5E5]'
                      }`}
                    >
                      {renderBadgeIcon(badge.icon)}
                    </div>

                    {/* Center: Title, Description & Criteria */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-black text-base text-[#333333]">
                          {badge.title}
                        </h3>
                        {unlocked ? (
                          <span className="text-[11px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Completado
                          </span>
                        ) : (
                          <span className="text-[11px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#F7F7F7] text-[#6B7280] border border-[#E5E5E5] flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Pendiente
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#333333]">{badge.description}</p>
                      <p className="text-[11px] text-[#6B7280]">{badge.criteria}</p>
                    </div>
                  </div>

                  {/* Right: Horizontal Progress Bar & CTA */}
                  <div className="w-full sm:w-56 shrink-0 space-y-2">
                    <div className="flex items-center justify-between text-xs font-display font-extrabold">
                      <span className="text-[#6B7280]">Progreso</span>
                      <span className={unlocked ? 'text-[#10B981]' : 'text-[#A50076]'}>
                        {unlocked ? '1 / 1 (100%)' : `${progressPercent}%`}
                      </span>
                    </div>
                    <div className="w-full h-3.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          unlocked ? 'bg-[#F59E0B]' : 'bg-[#A50076]'
                        }`}
                        style={{ width: `${Math.max(6, progressPercent)}%` }}
                      />
                    </div>
                    {badge.challengeId && !unlocked && (
                      <button
                        onClick={() => onOpenChallenge(badge.challengeId!)}
                        className="text-xs font-display font-extrabold text-[#A50076] hover:underline"
                      >
                        Ir al Reto #{badge.challengeId} →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RECENT ACTIVITY LOG CARD */}
        <section className="p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
          <h3 className="font-display font-black text-lg text-[#333333] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#A50076]" />
            Historial de Prácticas Recientes
          </h3>

          {gamification.activityLog.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs text-[#6B7280]">
              Aún no has registrado ejecuciones. ¡Inicia cualquier micro-reto en el Camino de Aprendizaje!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {gamification.activityLog.slice(0, 6).map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-display font-extrabold text-[#333333]">
                      {entry.challengeTitle}
                    </div>
                    <div className="text-[11px] font-mono text-[#6B7280] flex items-center gap-2 mt-0.5">
                      <span>{entry.timestamp}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-[#A50076]">
                        <Clock className="w-3 h-3" />
                        {entry.executionTimeMs} ms
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full font-display font-extrabold text-xs ${
                      entry.passed
                        ? 'bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0]'
                        : 'bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A]'
                    }`}
                  >
                    {entry.accuracy}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
