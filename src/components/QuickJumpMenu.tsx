import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, FlaskConical } from 'lucide-react';
import { AppView, DOMAIN_META } from '../types/aptitude';
import { SkillModuleMeta, SkillSubModuleId } from '../utils/labRotation';

interface QuickJumpMenuProps {
  recentLabs: SkillModuleMeta[];
  activeView: AppView;
  activeModuleId?: SkillSubModuleId;
  onJumpToModule: (module: SkillModuleMeta) => void;
  onOpenAllLabs: () => void;
}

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
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Quick Jump to recent Skill Labs"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isOpen
            ? 'bg-[#FAF9F5] dark:bg-[#22251F] border-[#134E4A] dark:border-[#2DD4BF] text-[#134E4A] dark:text-[#2DD4BF]'
            : 'bg-white dark:bg-[#191B17] border-[#D6D2C7] dark:border-[#32352E] text-[#3F3E38] dark:text-[#D6D3C8] hover:bg-[#F0EEE8] dark:hover:bg-[#232620]'
        }`}
      >
        <FlaskConical className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
        <span className="hidden xs:inline sm:inline">Quick Jump</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Last three active Skill Lab modules"
          className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg shadow-xl shadow-black/12 dark:shadow-black/50 overflow-hidden z-50"
        >
          <div className="px-3.5 py-2.5 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] flex items-center justify-between text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Recent Skill Labs
            </span>
            <span className="font-mono tabular-nums">Last {Math.max(1, recentLabs.length)} active</span>
          </div>

          <div className="divide-y divide-[#EFECE5] dark:divide-[#262924]">
            {recentLabs.length === 0 ? (
              <div className="px-3.5 py-4 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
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
                      setIsOpen(false);
                      onJumpToModule(lab);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#FAF9F5] dark:bg-[#22251F]'
                        : 'hover:bg-[#FAF9F5] dark:hover:bg-[#1E211C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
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
          </div>

          <div className="px-3.5 py-2 bg-[#FAF9F5] dark:bg-[#151714] border-t border-[#EFECE5] dark:border-[#262924]">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onOpenAllLabs();
              }}
              className="w-full inline-flex items-center justify-between text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 py-0.5 cursor-pointer"
            >
              <span>Browse all 12 Skill Labs</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
