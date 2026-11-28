import { AppView } from '../types/aptitude';
import { ScrollProgressRule } from './Reveal';
import { ThemeSwitcher } from './ThemeSwitcher';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickStartDiagnostic: () => void;
  hasActiveSession: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'diagnostic', label: 'Diagnostic' },
  { id: 'lab', label: 'Skill Lab' },
  { id: 'progress', label: 'Progress' },
];

export function Header({
  activeView,
  onNavigate,
  onQuickStartDiagnostic,
  hasActiveSession,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 dark:bg-[#111210]/95 backdrop-blur-sm border-b border-[#E5E2D9] dark:border-[#262924] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element editorial serif wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="font-display text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap shrink-0 hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
        >
          Compass 8
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-5 sm:gap-8 overflow-x-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#18181B] dark:text-[#F3F1EA]'
                    : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#134E4A] dark:bg-[#2DD4BF]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme selector & primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeSwitcher variant="dropdown" />
          <button
            type="button"
            onClick={onQuickStartDiagnostic}
            className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActiveSession ? 'Resume Test' : 'Start Diagnostic'}
          </button>
        </div>
      </div>
      <ScrollProgressRule />
    </header>
  );
}
