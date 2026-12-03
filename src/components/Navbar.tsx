import React from 'react';
import {
  Award,
  Compass,
  Flame,
  GraduationCap,
  Home,
  Lightbulb,
  LogIn,
  LogOut,
  UserCheck,
  Zap,
} from 'lucide-react';
import { AppView } from '../types/challenge';
import { GamificationState, StudentAccount, TeacherMultiplier } from '../types/gamification';

interface SidebarNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  totalChallenges: number;
  xpMultiplier?: TeacherMultiplier;
  currentStudent?: StudentAccount | null;
  onOpenAuthModal?: () => void;
  onLogoutStudent?: () => void;
}

export const Navbar: React.FC<SidebarNavProps> = ({
  activeView,
  onSelectView,
  gamification,
  totalChallenges,
  xpMultiplier = 1,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
}) => {
  const mobileNavItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'curriculum', label: 'Aprender', icon: <Compass className="w-5 h-5" /> },
    { id: 'badges', label: 'Logros', icon: <Award className="w-5 h-5" /> },
    { id: 'playground', label: 'Lienzo', icon: <Flame className="w-5 h-5" /> },
    { id: 'teacher', label: 'Docente', icon: <GraduationCap className="w-5 h-5" /> },
  ];

  const desktopNavItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'curriculum',
      label: 'Aprender',
      icon: <Compass className="w-6 h-6" />,
      badge: `${gamification.completedChallenges.length}/${totalChallenges}`,
    },
    {
      id: 'badges',
      label: 'Logros',
      icon: <Award className="w-6 h-6" />,
      badge: `${gamification.unlockedBadges.length}`,
    },
    {
      id: 'playground',
      label: 'Lienzo Libre',
      icon: <Flame className="w-6 h-6" />,
    },
    {
      id: 'teacher',
      label: 'Docente',
      icon: <GraduationCap className="w-6 h-6" />,
    },
    {
      id: 'landing',
      label: 'Inicio',
      icon: <Home className="w-6 h-6" />,
    },
  ];

  return (
    <>
      {/* MOBILE COMPACT TOP BAR (< md): h-14, Logo left + 2 pills right (XP+Multiplier & Hint Tokens) */}
      <header className="md:hidden sticky top-0 z-30 w-full bg-[#FFFFFF] border-b-2 border-[#E5E5E5] px-3 h-14 flex items-center justify-between gap-2 shrink-0 select-none">
        <button
          onClick={() => onSelectView('landing')}
          className="flex items-center gap-2 text-left shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-[#A50076] border-b-[3px] border-[#700050] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/logo.png"
              alt="Logo GrafiLearn"
              className="w-full h-full object-cover [image-rendering:pixelated]"
            />
          </div>
          <span className="font-display font-black text-lg tracking-tight text-[#A50076] whitespace-nowrap">
            GrafiLearn
          </span>
        </button>

        {/* Right 2 Pills: XP + Multiplier & Hint Tokens (Clean Lucide Icons) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => onSelectView('badges')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-[11px] text-[#333333] whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 text-[#A50076] shrink-0" strokeWidth={2.25} />
            <span>
              {xpMultiplier}x · {gamification.xp} XP
            </span>
          </button>

          <button
            onClick={() => onSelectView('curriculum')}
            title="Fichas de Pista disponibles (se recarga +1 cada 3 retos)"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-[11px] text-[#333333] whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
            <span>{gamification.hintTokens}</span>
          </button>
        </div>
      </header>

      {/* DESKTOP / TABLET FIXED LEFT SIDEBAR (>= md) */}
      <aside className="hidden md:flex md:w-60 lg:w-64 md:sticky md:top-0 md:h-screen bg-[#FFFFFF] border-r-2 border-[#E5E5E5] px-4 py-6 flex-col justify-between shrink-0 select-none z-20">
        <div className="min-w-0 w-full">
          <button
            onClick={() => onSelectView('landing')}
            className="flex items-center gap-3 px-2 mb-6 group text-left"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#A50076] border-b-4 border-[#700050] overflow-hidden flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <img
                src="/logo.png"
                alt="Logo GrafiLearn"
                className="w-full h-full object-cover [image-rendering:pixelated]"
              />
            </div>
            <div>
              <span className="font-display font-black text-2xl tracking-tight text-[#A50076]">
                GrafiLearn
              </span>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                TecNM · SCC-1010
              </span>
            </div>
          </button>

          <nav className="flex flex-col gap-2" aria-label="Navegación Principal">
            {desktopNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`w-full px-4 py-3 rounded-2xl font-display font-extrabold text-sm uppercase tracking-wide flex items-center justify-between gap-3 transition-all border-2 ${
                    isActive
                      ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                      : 'bg-transparent text-[#333333] border-transparent hover:bg-[#F7F7F7]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-[#A50076]' : 'text-[#6B7280]'}>
                      {item.icon}
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-[#A50076] text-white'
                          : 'bg-[#F7F7F7] text-[#6B7280] border border-[#E5E5E5]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Hints & Multiplier Pill Strip in Sidebar */}
          <div className="mt-4 px-2 flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-[11px] text-[#333333]">
              <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
              <span>{gamification.hintTokens} pistas</span>
            </span>
            {xpMultiplier > 1 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#F5D0FE] font-display font-bold text-[11px] text-[#333333]">
                <Zap className="w-3.5 h-3.5 text-[#A50076] shrink-0" strokeWidth={2.25} />
                <span>Bono {xpMultiplier}x</span>
              </span>
            )}
          </div>
        </div>

        {/* Bottom Institutional Student Session Card on Desktop */}
        <div className="pt-4 border-t-2 border-[#E5E5E5] px-1 space-y-2.5">
          {currentStudent ? (
            <div className="p-3.5 rounded-2xl bg-[#FDF2F8] border-2 border-[#FBCFE8] text-xs space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#A50076] text-white flex items-center justify-center font-display font-black shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-[#333333] truncate">
                    {currentStudent.fullName}
                  </div>
                  <div className="font-mono text-[11px] text-[#A50076] font-bold">
                    No. {currentStudent.controlNumber}
                  </div>
                </div>
              </div>
              <div className="text-[11px] font-mono text-[#6B7280] truncate">
                {currentStudent.email}
              </div>
              {onLogoutStudent && (
                <button
                  onClick={onLogoutStudent}
                  className="w-full py-1.5 px-3 rounded-xl bg-[#FFFFFF] hover:bg-[#F7F7F7] border border-[#E5E5E5] font-display font-extrabold text-[11px] text-[#6B7280] hover:text-[#333333] flex items-center justify-center gap-1.5 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>CERRAR SESIÓN</span>
                </button>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs space-y-2">
              <div className="font-display font-extrabold text-[#333333]">
                Sesión de Invitado
              </div>
              <p className="text-[#6B7280] text-[11px] leading-snug">
                Inicia sesión con tu correo{' '}
                <span className="font-mono text-[#A50076]">@morelia.tecnm.mx</span>.
              </p>
              {onOpenAuthModal && (
                <button
                  onClick={onOpenAuthModal}
                  className="btn-duo-primary w-full py-2 px-3 text-xs flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>ACCESO ALUMNOS</span>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* MOBILE FIXED BOTTOM BAR (< md): 4 clean tactile buttons + safe-area inset */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#E5E5E5] pb-[env(safe-area-inset-bottom)] px-2 pt-1.5 grid grid-cols-4 gap-1.5 shadow-[0_-4px_14px_rgba(0,0,0,0.05)]"
        aria-label="Navegación Móvil"
      >
        {mobileNavItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`py-2 px-1 mb-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all border-2 ${
                isActive
                  ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                  : 'bg-transparent text-[#6B7280] border-transparent active:bg-[#F7F7F7]'
              }`}
            >
              <span>{item.icon}</span>
              <span className="font-display font-extrabold text-[11px] leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
