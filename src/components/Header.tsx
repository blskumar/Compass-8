import { useEffect, useRef, useState } from 'react';
import { AppView } from '../types/aptitude';
import { SkillModuleMeta, SkillSubModuleId } from '../utils/labRotation';
import { QuickJumpDrawer, QuickJumpToggleButton } from './QuickJumpMenu';
import { ScrollProgressRule } from './Reveal';
import { ThemeSwitcher } from './ThemeSwitcher';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickStartDiagnostic: () => void;
  hasActiveSession: boolean;
  recentLabs: SkillModuleMeta[];
  activeModuleId?: SkillSubModuleId;
  onJumpToLabModule: (module: SkillModuleMeta) => void;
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
  recentLabs,
  activeModuleId,
  onJumpToLabModule,
}: HeaderProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);

  // Close Quick Jump drawer on outside click or Escape key
  useEffect(() => {
    if (!isQuickJumpOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsQuickJumpOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsQuickJumpOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isQuickJumpOpen]);

  // Close drawer when switching top-level views
  useEffect(() => {
    setIsQuickJumpOpen(false);
  }, [activeView]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-[#F7F6F2]/95 dark:bg-[#111210]/95 backdrop-blur-sm border-b border-[#E5E2D9] dark:border-[#262924] transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center md:justify-between md:h-16 md:gap-4 lg:gap-6">
        {/* Top Row on Mobile (< md): Wordmark + Utility Actions; on md+ participates directly in the 3-zone flex row */}
        <div className="h-14 md:h-auto flex items-center justify-between gap-2 md:contents">
          {/* Zone 1: Single-element editorial serif wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="font-display text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap shrink-0 hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer md:order-1"
          >
            ScholarQuest
          </button>

          {/* Zone 3: Quick Jump, theme selector & primary action */}
          <div className="flex items-center gap-2 shrink-0 md:order-3">
            <QuickJumpToggleButton
              isOpen={isQuickJumpOpen}
              onToggle={() => setIsQuickJumpOpen((prev) => !prev)}
            />
            <ThemeSwitcher variant="dropdown" />
            <button
              type="button"
              onClick={onQuickStartDiagnostic}
              className="hidden sm:inline-flex items-center px-3.5 lg:px-4 py-2 text-xs lg:text-sm font-medium text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {hasActiveSession ? 'Resume Test' : 'Start Diagnostic'}
            </button>
          </div>
        </div>

        {/* Zone 2: Clean single-line navigation links — evenly gridded on mobile, centered flex row on md+ */}
        <nav
          className="grid grid-cols-4 md:flex md:items-center md:gap-4 lg:gap-7 border-t border-[#EFECE5] dark:border-[#232620] md:border-t-0 md:order-2"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2.5 md:py-2 text-center text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#18181B] dark:text-[#F3F1EA]'
                    : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-2 right-2 md:left-0 md:right-0 h-[2px] bg-[#134E4A] dark:bg-[#2DD4BF]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* In-flow Quick Jump Drawer — pushes ClassTrackBar & QuickConceptSearchBar cleanly without overlapping */}
      {isQuickJumpOpen && (
        <QuickJumpDrawer
          recentLabs={recentLabs}
          activeView={activeView}
          activeModuleId={activeModuleId}
          onJumpToModule={onJumpToLabModule}
          onOpenAllLabs={() => onNavigate('lab')}
          onClose={() => setIsQuickJumpOpen(false)}
        />
      )}

      <ScrollProgressRule />
    </header>
  );
}
