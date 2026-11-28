import { useEffect, useId, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eraser,
  Maximize2,
  Minimize2,
  NotebookPen,
} from 'lucide-react';
import {
  clearScratchpadNote,
  countScratchpadLines,
  insertMathToken,
  loadScratchpadNote,
  saveScratchpadNote,
  SCRATCHPAD_MATH_SYMBOLS,
} from '../utils/scratchpad';

interface LabScratchpadProps {
  contextKey: string;
  questionLabel?: string;
}

export function LabScratchpad({ contextKey, questionLabel }: LabScratchpadProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [note, setNote] = useState<string>(() => loadScratchpadNote(contextKey));
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaId = useId();

  useEffect(() => {
    setNote(loadScratchpadNote(contextKey));
  }, [contextKey]);

  const handleChange = (nextValue: string) => {
    setNote(nextValue);
    saveScratchpadNote(contextKey, nextValue);
  };

  const handleClear = () => {
    setNote('');
    clearScratchpadNote(contextKey);
    textareaRef.current?.focus();
  };

  const handleInsertSymbol = (symbol: string) => {
    const el = textareaRef.current;
    const selStart = el ? el.selectionStart : note.length;
    const selEnd = el ? el.selectionEnd : note.length;
    const { nextValue, nextCursor } = insertMathToken(note, symbol, selStart, selEnd);
    setNote(nextValue);
    saveScratchpadNote(contextKey, nextValue);

    requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(nextCursor, nextCursor);
    });
  };

  const lineCount = countScratchpadLines(note);
  const hasNotes = note.trim().length > 0;

  return (
    <div className="pt-2 border-t border-[#E5E2D9] dark:border-[#262924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls={textareaId}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57564F] dark:text-[#9D9A8F] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer whitespace-nowrap"
        >
          <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isOpen ? 'Hide Scratchpad' : 'Scratchpad'}</span>
          {hasNotes && (
            <span className="font-mono text-[11px] tabular-nums text-[#134E4A] dark:text-[#2DD4BF]">
              · {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>

        {isOpen && (
          <div className="flex items-center gap-2">
            {questionLabel && (
              <span className="hidden sm:inline font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate max-w-[200px]">
                {questionLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-pressed={isExpanded}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#32352E] rounded hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Compact
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Expand
                </>
              )}
            </button>
            {hasNotes && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#57564F] dark:text-[#9D9A8F] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#32352E] rounded hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eraser className="w-3 h-3 shrink-0" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="mt-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Insert math symbol"
              className="flex flex-wrap items-center gap-1"
            >
              {SCRATCHPAD_MATH_SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => handleInsertSymbol(sym)}
                  aria-label={`Insert ${sym}`}
                  className="px-2 py-0.5 text-xs font-mono font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#32352E] rounded hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                >
                  {sym}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[#6B6A62] dark:text-[#8D8A7F]">
              {note.length} chars · auto-saved for this question
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id={textareaId}
            value={note}
            onChange={(e) => handleChange(e.target.value)}
            rows={isExpanded ? 8 : 3}
            placeholder="Jot down intermediate steps, ratios, or rough calculations..."
            aria-label="Scratchpad notes for current question"
            className="w-full px-3 py-2 text-xs sm:text-[13px] font-mono tabular-nums leading-relaxed bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] resize-y"
          />
        </div>
      )}
    </div>
  );
}
