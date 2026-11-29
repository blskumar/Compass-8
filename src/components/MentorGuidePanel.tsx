import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Lightbulb } from 'lucide-react';

interface MentorGuidePanelProps {
  hint: string;
  steps: string[];
  contextKey: string;
  defaultHintOpen?: boolean;
}

export function MentorGuidePanel({
  hint,
  steps,
  contextKey,
  defaultHintOpen = true,
}: MentorGuidePanelProps) {
  const [hintOpen, setHintOpen] = useState<boolean>(defaultHintOpen);
  const [revealedCount, setRevealedCount] = useState<number>(0);

  // Reset hint & step progression neatly whenever parameters, question, or Mentor Mode change
  useEffect(() => {
    setHintOpen(defaultHintOpen);
    setRevealedCount(0);
  }, [contextKey, defaultHintOpen]);

  const totalSteps = steps.length;
  const allRevealed = revealedCount >= totalSteps;

  if (!hintOpen) {
    return (
      <div
        aria-label="Question hint control"
        className="pt-2.5 border-t border-[#E5E2D9] dark:border-[#282B25] flex items-center justify-between gap-2"
      >
        <button
          type="button"
          onClick={() => setHintOpen(true)}
          aria-expanded={false}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Show Hint
        </button>
      </div>
    );
  }

  return (
    <div
      aria-label="Question hint and reasoning guide"
      className="pt-3 border-t border-[#E5E2D9] dark:border-[#282B25] space-y-2.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed flex items-start gap-2 max-w-2xl">
          {defaultHintOpen ? (
            <Compass
              className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <Lightbulb
              className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <span>
            <strong className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              {defaultHintOpen ? 'Mentor Hint:' : 'Hint:'}
            </strong>{' '}
            {hint}
          </span>
        </p>

        <div className="flex items-center gap-3 shrink-0">
          {!defaultHintOpen && (
            <button
              type="button"
              onClick={() => {
                setHintOpen(false);
                setRevealedCount(0);
              }}
              className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] whitespace-nowrap cursor-pointer"
            >
              Hide hint
            </button>
          )}
          {revealedCount > 0 && !allRevealed && (
            <button
              type="button"
              onClick={() => setRevealedCount(totalSteps)}
              className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] whitespace-nowrap cursor-pointer"
            >
              Show all
            </button>
          )}
          {totalSteps > 0 && (
            <button
              type="button"
              onClick={() =>
                setRevealedCount((prev) => (prev >= totalSteps ? 0 : prev + 1))
              }
              aria-expanded={revealedCount > 0}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              {revealedCount === 0 ? (
                <>
                  Step-by-step logic
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : allRevealed ? (
                <>
                  Hide steps
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Reveal step {revealedCount + 1} of {totalSteps}
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {revealedCount > 0 && (
        <ol className="space-y-1.5 pl-5 pt-1 text-xs text-[#3F3E38] dark:text-[#D6D3C8]">
          {steps.slice(0, revealedCount).map((step, idx) => (
            <li key={idx} className="flex items-baseline gap-2 leading-relaxed">
              <span className="font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums shrink-0">
                0{idx + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
