import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, FlaskConical, X } from 'lucide-react';
import { AppView, DOMAIN_META } from '../types/aptitude';
import { SkillModuleMeta, SkillSubModuleId } from '../utils/labRotation';

interface QuickJumpToggleButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  controlsId?: string;
}

export function QuickJumpToggleButton({
  isOpen,
  onToggle,
  controlsId = 'quick-jump-drawer',
}: QuickJumpToggleButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={controlsId}
      aria-label="Quick Jump to recent Skill Labs"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        isOpen
          ? 'bg-[#FAF9F5] dark:bg-[#22251F] border-[#134E4A] dark:border-[#2DD4BF] text-[#134E4A] dark:text-[#2DD4BF]'
          : 'bg-white dark:bg-[#191B17] border-[#D6D2C7] dark:border-[#32352E] text-[#3F3E38] dark:text-[#D6D3C8] hover:bg-[#F0EEE8] dark:hover:bg-[#232620]'
      }`}
    >
      <FlaskConical className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
      <span>Quick Jump</span>
      <ChevronDown
        className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </button>
  );
}

interface QuickJumpDrawerProps {
  id?: string;
  recentLabs: SkillModuleMeta[];
  activeView: AppView;
  activeModuleId?: SkillSubModuleId;
  onJumpToModule: (module: SkillModuleMeta) => void;
  onOpenAllLabs: () => void;
  onClose: () => void;
}

/**
 * In-flow responsive CSS Grid drawer rendered directly below the Header navigation row.
 * Using in-flow layout ensures Quick Jump pushes page controls downward cleanly and never
 * overlaps ClassTrackBar or QuickConceptSearchBar at any viewport size.
 */
export function QuickJumpDrawer({
  id = 'quick-jump-drawer',
  recentLabs,
  activeView,
  activeModuleId,
  onJumpToModule,
  onOpenAllLabs,
  onClose,
}: QuickJumpDrawerProps) {
  return (
    <div
      id={id}
      role="menu"
      aria-label="Last three active Skill Lab modules"
      className="border-t border-[#E5E2D9] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Recent Skill Labs
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] tabular-nums">
              Last {Math.max(1, recentLabs.length)} active
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Jump menu"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] rounded hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {recentLabs.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 px-3.5 py-3 rounded-md bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] text-xs text-[#6B6A62] dark:text-[#8D8A7F] flex items-center">
              Open any Skill Lab module to build your quick-jump list.
            </div>
          ) : (
            recentLabs.map((lab, idx) => {
              const isCurrent = activeView === 'lab' && activeModuleId === lab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onClose();
                    onJumpToModule(lab);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-md border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-white dark:bg-[#22251F] border-[#134E4A] dark:border-[#2DD4BF]'
                      : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29] hover:border-[#134E4A] dark:hover:border-[#2DD4BF]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
                      <span className="font-mono tabular-nums mr-1.5">0{idx + 1}.</span>
                      {DOMAIN_META[lab.domain].shortName}
                    </p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#18181B] dark:text-[#F3F1EA] truncate">
                      {lab.label}
                    </p>
                  </div>

                  <span
                    className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                        : 'text-[#57564F] dark:text-[#A3A095]'
                    }`}
                  >
                    {isCurrent ? 'Active' : 'Jump →'}
                  </span>
                </button>
              );
            })
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onOpenAllLabs();
            }}
            className="w-full px-3.5 py-2.5 rounded-md border border-[#134E4A]/35 dark:border-[#2DD4BF]/40 bg-white dark:bg-[#191B17] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] text-left flex items-center justify-between gap-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] transition-colors cursor-pointer"
          >
            <span>Browse all 12 Skill Labs</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface QuickJumpMenuProps {
  recentLabs: SkillModuleMeta[];
  activeView: AppView;
  activeModuleId?: SkillSubModuleId;
  onJumpToModule: (module: SkillModuleMeta) => void;
  onOpenAllLabs: () => void;
}

/**
 * Standalone QuickJumpMenu (kept for direct usage/tests), also using in-flow layout.
 */
export function QuickJumpMenu({
  recentLabs,
  activeView,
  activeModuleId,
  onJumpToModule,
  onOpenAllLabs,
}: QuickJumpMenuProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="flex flex-col gap-2">
      <QuickJumpToggleButton isOpen={isOpen} onToggle={() => setIsOpen((prev) => !prev)} />
      {isOpen && (
        <QuickJumpDrawer
          recentLabs={recentLabs}
          activeView={activeView}
          activeModuleId={activeModuleId}
          onJumpToModule={onJumpToModule}
          onOpenAllLabs={onOpenAllLabs}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
