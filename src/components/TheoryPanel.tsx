import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckSquare,
  Lightbulb,
  Lock,
  Sigma,
  Sparkles,
  Target,
  Unlock,
} from 'lucide-react';
import { ChallengeDefinition } from '../types/challenge';
import { KaTeXBlock } from './KaTeXBlock';

interface TheoryPanelProps {
  challenge: ChallengeDefinition;
  isCompleted: boolean;
  hintTokens: number;
  nextHintProgress: number;
  unlockedHintLevels: number[];
  teacherMode: boolean;
  onUnlockHintLevel: (level: 1 | 2 | 3) => { ok: boolean; message: string };
}

export const TheoryPanel: React.FC<TheoryPanelProps> = ({
  challenge,
  isCompleted,
  hintTokens,
  nextHintProgress,
  unlockedHintLevels,
  teacherMode,
  onUnlockHintLevel,
}) => {
  const [hintNotice, setHintNotice] = useState<string | null>(null);

  const handleUnlock = (level: 1 | 2 | 3) => {
    const res = onUnlockHintLevel(level);
    setHintNotice(res.message);
    window.setTimeout(() => setHintNotice(null), 3000);
  };

  return (
    <aside className="h-full flex flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden">
      {/* Challenge Header */}
      <div className="p-4 border-b-2 border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
          <span
            className={`text-[10px] font-display font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
              challenge.track === 'official'
                ? 'bg-[#FDF2F8] text-[#A50076] border-[#FBCFE8]'
                : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
            }`}
          >
            {challenge.track === 'official' ? 'Oficial SCC-1010' : 'Profundización'}
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-display font-extrabold px-2 py-0.5 rounded-full bg-[#F7F7F7] text-[#333333] border border-[#E5E5E5]">
              {challenge.difficulty}
            </span>
            <span className="text-[11px] font-display font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A] flex items-center gap-1">
              <Sparkles className="w-3 h-3" />+{challenge.xpReward} XP
            </span>
          </div>
        </div>

        <h1 className="font-display text-lg font-black text-[#333333] leading-snug">
          {challenge.title}
        </h1>
        <p className="text-xs text-[#6B7280] mt-0.5">{challenge.subtitle}</p>

        {/* Mastery Badge Preview */}
        <div className="mt-3 px-3 py-2 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Award
              className={`w-4 h-4 shrink-0 ${
                isCompleted ? 'text-[#F59E0B]' : 'text-[#6B7280]'
              }`}
            />
            <span className="text-[#333333] font-display font-bold truncate">
              {challenge.badgeTitle}
            </span>
          </div>
          <span
            className={`text-[10px] font-display font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${
              isCompleted
                ? 'bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0]'
                : 'bg-[#FFFFFF] text-[#6B7280] border border-[#E5E5E5]'
            }`}
          >
            {isCompleted ? 'Completado' : `${challenge.gridWidth}×${challenge.gridHeight} px`}
          </span>
        </div>
      </div>

      {/* Scrollable Didactic Guide */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed">
        {/* Objective Card */}
        <section className="p-3.5 rounded-2xl bg-[#FDF2F8] border-2 border-[#FBCFE8]">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#A50076] flex items-center gap-1.5 mb-1.5">
            <Target className="w-4 h-4" />
            Objetivo del Micro-Reto
          </h2>
          <p className="text-[#333333] font-medium leading-relaxed">{challenge.objective}</p>
        </section>

        {/* Step-by-step Tasks */}
        <section className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5]">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#333333] flex items-center gap-1.5 mb-2">
            <CheckSquare className="w-4 h-4 text-[#10B981]" />
            Pasos para Resolverlo
          </h2>
          <ol className="space-y-1.5 list-decimal list-inside text-[#333333]">
            {challenge.tasks.map((task, index) => (
              <li key={index} className="leading-snug">
                {task}
              </li>
            ))}
          </ol>
        </section>

        {/* Mathematical Formulas rendered with KaTeX */}
        <section className="space-y-2">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#333333] flex items-center gap-1.5">
            <Sigma className="w-4 h-4 text-[#A50076]" />
            Fórmula Matemática (KaTeX)
          </h2>
          {challenge.formulas.map((f, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] space-y-1.5"
            >
              <div className="text-[11px] font-display font-extrabold text-[#A50076]">
                {f.label}
              </div>
              <div className="bg-[#FFFFFF] px-3 py-2 rounded-xl border border-[#E5E5E5]">
                <KaTeXBlock latex={f.latex} displayMode={true} />
              </div>
              <p className="text-[11px] text-[#6B7280]">{f.explanation}</p>
            </div>
          ))}
        </section>

        {/* Brief Theory */}
        <section className="space-y-2">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#333333] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#A50076]" />
            Fundamento Teórico
          </h2>
          <div className="space-y-2 text-[#333333]">
            {challenge.theoryMarkdown.map((paragraph, idx) => (
              <p key={idx} className="leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* 3-LEVEL PROGRESSIVE HINTS SYSTEM + TOKEN ECONOMY */}
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#333333] flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-[#A50076]" strokeWidth={2.25} />
              Pistas Escalonadas (3 Niveles)
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold px-2.5 py-1 rounded-full bg-[#FDF2F8] text-[#333333] border border-[#F5D0FE]">
              <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
              <span>{hintTokens} fichas</span>
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#6B7280] font-semibold">
              Recarga automática (+1 cada 3 retos)
            </span>
            <span className="font-display font-extrabold text-[#A50076] whitespace-nowrap">
              Próxima pista: {nextHintProgress}/3 retos
            </span>
          </div>

          {hintNotice && (
            <div className="px-3 py-2 rounded-xl bg-[#FDF2F8] border border-[#F5D0FE] text-[11px] font-display font-bold text-[#A50076]">
              {hintNotice}
            </div>
          )}

          <div className="space-y-2">
            {challenge.hintLevels.map((hint) => {
              const isUnlocked = unlockedHintLevels.includes(hint.level);
              return (
                <div
                  key={hint.level}
                  className={`rounded-2xl border-2 overflow-hidden ${
                    isUnlocked
                      ? 'border-[#F5D0FE] bg-[#FDF2F8]'
                      : 'border-[#E5E5E5] bg-[#FFFFFF]'
                  }`}
                >
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-xs text-[#333333] flex items-center gap-1.5">
                      {isUnlocked ? (
                        <Unlock className="w-3.5 h-3.5 text-[#A50076]" strokeWidth={2.25} />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#6B7280]" strokeWidth={2.25} />
                      )}
                      {hint.title}
                    </span>

                    {!isUnlocked ? (
                      <button
                        onClick={() => handleUnlock(hint.level)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-display font-bold bg-[#FDF2F8] hover:bg-[#FCE7F3] text-[#333333] border border-[#F5D0FE] transition shrink-0"
                      >
                        <Lightbulb className="w-4 h-4 text-[#A50076] shrink-0" strokeWidth={2.25} />
                        <span>{teacherMode ? 'Abrir' : 'Usar 1'}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-display font-extrabold uppercase text-[#A50076]">
                        Desbloqueada
                      </span>
                    )}
                  </div>

                  {isUnlocked && (
                    <div className="px-3.5 pb-3 pt-1.5 border-t border-[#F5D0FE] space-y-2 text-xs text-[#333333]">
                      <p className="leading-relaxed">{hint.content}</p>
                      {hint.codeSkeleton && (
                        <pre className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#F5D0FE] font-mono text-[11px] text-[#333333] overflow-x-auto whitespace-pre-wrap">
                          {hint.codeSkeleton}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
};
