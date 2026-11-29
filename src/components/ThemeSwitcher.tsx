import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { ThemeMode, useTheme } from '../context/ThemeContext';

interface ThemeSwitcherProps {
  variant?: 'dropdown' | 'segmented';
}

const OPTIONS: { id: ThemeMode; label: string; shortLabel: string }[] = [
  { id: 'light', label: 'Light', shortLabel: 'Light' },
  { id: 'dark', label: 'Dark', shortLabel: 'Dark' },
  { id: 'system', label: 'System', shortLabel: 'System' },
];

function ModeIcon({ mode, className = 'w-4 h-4' }: { mode: ThemeMode; className?: string }) {
  if (mode === 'light') return <Sun className={className} aria-hidden="true" />;
  if (mode === 'dark') return <Moon className={className} aria-hidden="true" />;
  return <Monitor className={className} aria-hidden="true" />;
}

export function ThemeSwitcher({ variant = 'dropdown' }: ThemeSwitcherProps) {
  const { themeMode, systemTheme, setThemeMode } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label="Color theme"
        className="inline-flex items-center gap-0.5 p-1 rounded-md bg-[#EDEAE2] dark:bg-[#1E201C] border border-[#E2DED4] dark:border-[#2E312B]"
      >
        {OPTIONS.map((opt) => {
          const isSelected = themeMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setThemeMode(opt.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              <ModeIcon mode={opt.id} className="w-3.5 h-3.5" />
              <span>{opt.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const currentLabel =
    themeMode === 'system'
      ? `System (${systemTheme === 'dark' ? 'Dark' : 'Light'})`
      : themeMode === 'dark'
        ? 'Dark'
        : 'Light';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Appearance theme: ${currentLabel}. Click to switch between Light, Dark, and System modes.`}
        title={`Theme: ${currentLabel}`}
        className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#DEDAD0] dark:border-[#2F322C] bg-[#FAF9F5] dark:bg-[#1B1D19] text-[#3F3E38] dark:text-[#D6D3C8] hover:bg-[#EFECE5] dark:hover:bg-[#262924] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors shrink-0 cursor-pointer"
      >
        <ModeIcon mode={themeMode} className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Theme options"
          className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] rounded-lg border border-[#DEDAD0] dark:border-[#32352E] bg-white dark:bg-[#191B17] shadow-lg py-1.5 z-50"
        >
          <p className="px-3 py-1 text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Appearance
          </p>
          {OPTIONS.map((opt) => {
            const isSelected = themeMode === opt.id;
            const subtext =
              opt.id === 'system'
                ? systemTheme === 'dark'
                  ? 'Dark'
                  : 'Light'
                : null;

            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setThemeMode(opt.id);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F3F1EB] dark:bg-[#242721] text-[#134E4A] dark:text-[#2DD4BF]'
                    : 'text-[#3F3E38] dark:text-[#D6D3C8] hover:bg-[#F7F6F2] dark:hover:bg-[#20221E]'
                }`}
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <ModeIcon mode={opt.id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{opt.label}</span>
                  {subtext && (
                    <span className="text-[11px] font-normal text-[#6B6A62] dark:text-[#8D8A7F]">
                      ({subtext})
                    </span>
                  )}
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
