import {
  ArrowRight,
  Brain,
  Calculator,
  Compass,
  FlaskConical,
  Globe2,
  LayoutGrid,
  X,
} from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  getQuickSubjectMetrics,
  OverviewSubjectFilter,
  QUICK_SUBJECT_OPTIONS,
} from '../utils/quickSubjects';
import { getDomainMetrics } from '../utils/storage';

interface QuickSubjectsNavProps {
  progress: StudentProgress;
  selectedSubject: OverviewSubjectFilter;
  onSelectSubject: (subject: OverviewSubjectFilter) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
}

function getSubjectIcon(id: OverviewSubjectFilter) {
  switch (id) {
    case 'math':
      return Calculator;
    case 'science':
      return FlaskConical;
    case 'social':
      return Globe2;
    case 'mental':
      return Brain;
    default:
      return LayoutGrid;
  }
}

export function QuickSubjectsNav({
  progress,
  selectedSubject,
  onSelectSubject,
  onStartDomainTest,
  onOpenLab,
}: QuickSubjectsNavProps) {
  const { activeClass, combinedGrades } = useClassTrack();

  const activeMetrics =
    selectedSubject !== 'all'
      ? getQuickSubjectMetrics(progress, selectedSubject, activeClass, combinedGrades)
      : null;

  return (
    <nav
      aria-label="Quick Subjects dashboard filter"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg"
    >
      {/* Primary Horizontal Navigation Row */}
      <div className="px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#57564F] dark:text-[#A3A095] shrink-0">
          <Compass
            className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF] shrink-0"
            aria-hidden="true"
          />
          <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap">
            Quick Subjects
          </span>
          <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
            ·
          </span>
          <span className="text-[#6B6A62] dark:text-[#8D8A7F] truncate">
            {selectedSubject === 'all'
              ? 'Filter Overview by domain'
              : `Focused on ${activeMetrics?.meta.shortName}`}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Filter dashboard by subject"
          className="flex items-center gap-1 p-1 bg-[#F2F0E9] dark:bg-[#141613] border border-[#E5E2D9] dark:border-[#262924] rounded-md overflow-x-auto max-w-full min-w-0"
        >
          {QUICK_SUBJECT_OPTIONS.map((option) => {
            const Icon = getSubjectIcon(option.id);
            const isActive = selectedSubject === option.id;
            const domainAccuracy =
              option.id !== 'all' ? getDomainMetrics(progress, option.id).accuracy : null;

            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSubject(option.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] shadow-xs'
                    : 'text-[#52524E] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-white/70 dark:hover:bg-[#1E211C]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{option.label}</span>
                {domainAccuracy !== null && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'text-[#CCFBF1]'
                        : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                    }`}
                  >
                    {domainAccuracy}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Domain Action Strip when a Specific Subject is Selected */}
      {activeMetrics && (
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] rounded-b-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
              <span className="font-display text-sm sm:text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {activeMetrics.meta.name}
              </span>
              <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                ·
              </span>
              <span className="font-mono text-xs text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {activeMetrics.accuracy !== null
                  ? `${activeMetrics.accuracy}% accuracy · ${activeMetrics.solved} solved · ${activeMetrics.avgSeconds}s avg`
                  : `${activeMetrics.classTopicCount} ${activeMetrics.classLabel} syllabus topics ready`}
              </span>
            </div>
            <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              Showing {activeMetrics.meta.shortName} quick study priorities, monthly challenges,
              spaced repetition reviews, NCERT chapters, and cheat sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onStartDomainTest(activeMetrics.domain)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Practice {activeMetrics.meta.shortName}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenLab(activeMetrics.domain)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              Open {activeMetrics.meta.labTitle}
            </button>

            <button
              type="button"
              onClick={() => onSelectSubject('all')}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              All Subjects
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
