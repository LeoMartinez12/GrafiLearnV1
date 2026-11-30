import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  Sigma,
  Sparkles,
  Target,
} from 'lucide-react';
import { ChallengeDefinition } from '../types/challenge';
import { KaTeXBlock } from './KaTeXBlock';

interface TheoryPanelProps {
  challenge: ChallengeDefinition;
  isCompleted: boolean;
}

export const TheoryPanel: React.FC<TheoryPanelProps> = ({ challenge, isCompleted }) => {
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});

  const toggleHint = (idx: number) => {
    setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <aside className="h-full flex flex-col bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-2xl overflow-hidden">
      {/* Challenge Header */}
      <div className="p-4 border-b-2 border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#A50076]">
            {challenge.category}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-display font-extrabold px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#A50076]">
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
        <div className="mt-3 px-3 py-2 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Award className={`w-4 h-4 ${isCompleted ? 'text-[#F59E0B]' : 'text-[#6B7280]'}`} />
            <span className="text-[#333333] font-display font-bold truncate">
              Insignia: {challenge.badgeTitle}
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

        {/* Mathematical Formulas rendered with KaTeX inside #F7F7F7 box */}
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
            Explicación Teórica
          </h2>
          <div className="space-y-2 text-[#333333]">
            {challenge.theoryMarkdown.map((paragraph, idx) => (
              <p key={idx} className="leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* Soft Accordion for Hints */}
        <section className="space-y-2 pt-1">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wide text-[#333333] flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
            Pistas ({challenge.hints.length})
          </h2>
          <div className="space-y-2">
            {challenge.hints.map((hint, idx) => {
              const isOpen = Boolean(openHints[idx]);
              return (
                <div
                  key={idx}
                  className="rounded-2xl border-2 border-[#E5E5E5] bg-[#FFFFFF] overflow-hidden"
                >
                  <button
                    onClick={() => toggleHint(idx)}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between text-xs font-display font-extrabold text-[#333333] hover:bg-[#F7F7F7] transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                      Pista #{idx + 1}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3 pt-2 text-xs text-[#333333] bg-[#FFFBEB] border-t border-[#FDE68A] font-mono">
                      {hint}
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
