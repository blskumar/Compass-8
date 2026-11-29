import { Layers } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACK_ORDER, CLASS_TRACKS } from '../data/syllabusCatalog';
import { ClassTrackId } from '../types/aptitude';

interface ClassTrackBarProps {
  onSelectTrack?: (track: ClassTrackId) => void;
}

export function ClassTrackBar({ onSelectTrack }: ClassTrackBarProps) {
  const { activeClass, setActiveClass, combinedGrades } = useClassTrack();
  const activeMeta = CLASS_TRACKS[activeClass];

  const handleSelect = (trackId: ClassTrackId) => {
    setActiveClass(trackId);
    onSelectTrack?.(trackId);
  };

  return (
    <div
      role="region"
      aria-label="Class and syllabus selector"
      className="border-b border-[#E5E2D9] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 text-xs text-[#57564F] dark:text-[#A3A095] min-w-0">
          <Layers className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap">
            {activeMeta.badgeText}
          </span>
          <span aria-hidden="true" className="hidden md:inline text-[#C4BFB2] dark:text-[#4A4E45]">
            ·
          </span>
          <span className="hidden md:inline truncate">
            {activeClass === 'combined'
              ? `Blending Classes ${combinedGrades.join(', ')} for vertical mastery`
              : activeMeta.targetOutcome}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Select syllabus class"
          className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto min-w-0 max-w-full"
        >
          {CLASS_TRACK_ORDER.map((trackId) => {
            const meta = CLASS_TRACKS[trackId];
            const isSelected = activeClass === trackId;
            return (
              <button
                key={trackId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(trackId)}
                className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? trackId === 'combined'
                      ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] shadow-xs'
                      : 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
