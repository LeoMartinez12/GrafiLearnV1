import React from 'react';
import { ArrowRight, Award, CheckCircle2, Sparkles, X } from 'lucide-react';
import { BadgeInfo } from '../types/gamification';
import { ChallengeDefinition } from '../types/challenge';

interface CelebrationModalProps {
  challenge: ChallengeDefinition;
  badge: BadgeInfo | null;
  xpGained: number;
  hasNextChallenge: boolean;
  onNextChallenge: () => void;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  challenge,
  badge,
  xpGained,
  hasNextChallenge,
  onNextChallenge,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-2xl shadow-emerald-500/10 p-6 text-center animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/10">
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 mb-2">
          100% Precisión en el Oráculo Visual
        </span>

        <h2 className="text-xl font-bold text-slate-100">
          ¡{challenge.title} Superado!
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Tu Framebuffer coincide píxel a píxel con el modelo matemático de referencia.
        </p>

        {/* XP & Badge Reward Box */}
        <div className="mt-5 p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 text-left space-y-3">
          {xpGained > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Recompensa de Experiencia:</span>
              <span className="font-mono font-bold text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />+{xpGained} XP
              </span>
            </div>
          )}

          {badge && (
            <div className="pt-2 border-t border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-amber-400">
                  Insignia de Dominio Técnico Desbloqueada
                </div>
                <div className="text-sm font-bold text-slate-100">{badge.title}</div>
                <div className="text-xs text-slate-400">{badge.description}</div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            Seguir Explorando
          </button>

          {hasNextChallenge && (
            <button
              onClick={onNextChallenge}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition"
            >
              <span>Siguiente Micro-Reto</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
