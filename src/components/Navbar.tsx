import React from 'react';
import {
  Award,
  Compass,
  Cpu,
  Flame,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { AppView } from '../types/challenge';
import { GamificationState, StudentAccount } from '../types/gamification';

interface SidebarNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  totalChallenges: number;
  currentStudent?: StudentAccount | null;
  onOpenAuthModal?: () => void;
  onLogoutStudent?: () => void;
}

export const Navbar: React.FC<SidebarNavProps> = ({
  activeView,
  onSelectView,
  gamification,
  totalChallenges,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
}) => {
  const navItems: {
    id: AppView;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'curriculum',
      label: 'Aprender',
      shortLabel: 'Aprender',
      icon: <Compass className="w-5 h-5 lg:w-6 lg:h-6" />,
      badge: `${gamification.completedChallenges.length}/${totalChallenges}`,
    },
    {
      id: 'badges',
      label: 'Logros',
      shortLabel: 'Logros',
      icon: <Award className="w-5 h-5 lg:w-6 lg:h-6" />,
      badge: `${gamification.unlockedBadges.length}/6`,
    },
    {
      id: 'playground',
      label: 'Lienzo Libre',
      shortLabel: 'Lienzo',
      icon: <Flame className="w-5 h-5 lg:w-6 lg:h-6" />,
    },
    {
      id: 'teacher',
      label: 'Docente',
      shortLabel: 'Docente',
      icon: <GraduationCap className="w-5 h-5 lg:w-6 lg:h-6" />,
    },
    {
      id: 'landing',
      label: 'Inicio',
      shortLabel: 'Inicio',
      icon: <Home className="w-5 h-5 lg:w-6 lg:h-6" />,
    },
  ];

  return (
    <>
      {/* MOBILE TOP BAR (< lg): Clean, full-width, zero overflow */}
      <header className="lg:hidden sticky top-0 z-30 w-full bg-[#FFFFFF] border-b-2 border-[#E5E5E5] px-4 h-16 flex items-center justify-between gap-2 shrink-0 select-none">
        <button
          onClick={() => onSelectView('landing')}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-[#A50076] border-b-[3px] border-[#700050] flex items-center justify-center text-white shrink-0">
            <Cpu className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <span className="font-display font-black text-xl tracking-tight text-[#A50076] block leading-none">
              GrafiLearn
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mt-0.5">
              TecNM · SCC-1010
            </span>
          </div>
        </button>

        {/* Compact Mobile Account / Login Action */}
        <div className="flex items-center gap-2 shrink-0">
          {currentStudent ? (
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] font-mono text-[11px] font-bold text-[#A50076] flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                {currentStudent.controlNumber}
              </span>
              {onLogoutStudent && (
                <button
                  onClick={onLogoutStudent}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                  className="p-2 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-[#6B7280] hover:text-[#333333]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            onOpenAuthModal && (
              <button
                onClick={onOpenAuthModal}
                className="btn-duo-primary px-3 py-1.5 text-[11px] flex items-center gap-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>INGRESAR</span>
              </button>
            )
          )}
        </div>
      </header>

      {/* DESKTOP FIXED LEFT SIDEBAR (>= lg) */}
      <aside className="hidden lg:flex lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-[#FFFFFF] border-r-2 border-[#E5E5E5] px-4 py-6 flex-col justify-between shrink-0 select-none z-20">
        <div className="min-w-0 w-full">
          <button
            onClick={() => onSelectView('landing')}
            className="flex items-center gap-3 px-2 mb-6 group text-left"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#A50076] border-b-4 border-[#700050] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Cpu className="w-6 h-6 stroke-[2.5]" />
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
            {navItems.map((item) => {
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
                  <div className="flex items-center gap-3.5">
                    <span className={isActive ? 'text-[#A50076]' : 'text-[#6B7280]'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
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
                    No. Control: {currentStudent.controlNumber}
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
                Inicia sesión con tu correo <span className="font-mono text-[#A50076]">@morelia.tecnm.mx</span> para vincular tu avance al grupo.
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

      {/* MOBILE FIXED BOTTOM TAB BAR (Duolingo Style, < lg) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFFFF] border-t-2 border-[#E5E5E5] px-1.5 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]"
        aria-label="Navegación Móvil"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`relative py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all border-2 ${
                isActive
                  ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                  : 'bg-transparent text-[#6B7280] border-transparent active:bg-[#F7F7F7]'
              }`}
            >
              <span>{item.icon}</span>
              <span className="font-display font-extrabold text-[10px] leading-tight truncate max-w-full">
                {item.shortLabel}
              </span>
              {item.badge && (
                <span
                  className={`absolute top-1 right-1 text-[9px] font-mono font-bold px-1 rounded-full leading-tight ${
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
    </>
  );
};
