import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpenCheck, CheckCircle2, X, XCircle } from 'lucide-react';
import { DOMAIN_META } from '../types/aptitude';
import { KnowledgeCheckpointQuestion } from '../data/knowledgeCheckpoints';
import { useSound } from '../context/SoundContext';

interface KnowledgeCheckpointPopupProps {
  question: KnowledgeCheckpointQuestion;
  milestoneCount: number;
  onAnswer?: (selectedIndex: number, isCorrect: boolean) => void;
  onDismiss: () => void;
}

export function KnowledgeCheckpointPopup({
  question,
  milestoneCount,
  onAnswer,
  onDismiss,
}: KnowledgeCheckpointPopupProps) {
  const { playCorrectAnswerSound } = useSound();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedIndex(null);
  }, [question.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onDismiss]);

  const isAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correctIndex;
  const domainName = DOMAIN_META[question.domain].shortName;

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="knowledge-checkpoint-title"
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 14, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[440px] z-50 bg-white dark:bg-[#191B17] border border-[#D4B475] dark:border-[#B45309]/70 rounded-lg shadow-xl shadow-black/10 dark:shadow-black/45 p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Knowledge Checkpoint
            </span>
            <span aria-hidden="true">·</span>
            <span>{domainName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {milestoneCount > 0 ? `${milestoneCount} solved` : 'Quick check'}
            </span>
          </div>
          <h2
            id="knowledge-checkpoint-title"
            className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug"
          >
            {question.conceptTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss knowledge checkpoint"
          className="p-1.5 -m-1 rounded-md text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Conceptual Prompt */}
      <p className="text-sm text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
        {question.prompt}
      </p>

      {/* Single-Question MCQ Options */}
      <div className="space-y-2" role="radiogroup" aria-label="Checkpoint answer choices">
        {question.options.map((opt, idx) => {
          const isThisSelected = selectedIndex === idx;
          const isThisCorrect = idx === question.correctIndex;

          let optionStyle =
            'bg-[#FAF9F5] dark:bg-[#151714] border-[#DEDAD0] dark:border-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-white dark:hover:bg-[#1D201B]';

          if (isAnswered) {
            if (isThisCorrect) {
              optionStyle =
                'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100';
            } else if (isThisSelected && !isThisCorrect) {
              optionStyle =
                'bg-rose-50 dark:bg-rose-950/50 border-rose-600 dark:border-rose-500 text-rose-950 dark:text-rose-100';
            } else {
              optionStyle =
                'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924] text-[#8C8A80] dark:text-[#66645D]';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => {
                setSelectedIndex(idx);
                const answeredCorrectly = idx === question.correctIndex;
                if (answeredCorrectly) {
                  playCorrectAnswerSound();
                }
                onAnswer?.(idx, answeredCorrectly);
              }}
              className={`w-full px-3.5 py-2.5 rounded-md border text-left text-xs sm:text-[13px] transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${optionStyle}`}
            >
              <span className="font-mono font-semibold text-[#6B6A62] dark:text-[#8D8A7F] shrink-0 mt-0.5">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span className="flex-1 leading-snug">{opt}</span>
              {isAnswered && isThisCorrect && (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              {isAnswered && isThisSelected && !isThisCorrect && (
                <XCircle
                  className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer / Reinforcement Feedback */}
      {isAnswered ? (
        <div className="space-y-3 pt-2 border-t border-[#EFECE5] dark:border-[#262924]">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-800 dark:text-emerald-300">
                  Core concept verified
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <span className="text-amber-800 dark:text-amber-300">
                  Concept reinforcement note
                </span>
              </>
            )}
          </div>

          <p className="text-xs text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 leading-relaxed">
            {question.reinforcementNote}
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onDismiss}
              className="px-4 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Continue
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between pt-1 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
          <span>Quick 1-question check · Esc to close</span>
          <button
            type="button"
            onClick={onDismiss}
            className="font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] underline-offset-4 hover:underline cursor-pointer"
          >
            Skip
          </button>
        </div>
      )}
    </motion.aside>
  );
}
