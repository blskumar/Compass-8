import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Compass,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import {
  generateWeeklyStudyRoadmap,
  loadRoadmapCompletions,
  makeRoadmapCompletionKey,
  RoadmapDayPlan,
  saveRoadmapCompletion,
} from '../utils/weeklyRoadmap';

interface WeeklyRoadmapModuleProps {
  progress: StudentProgress;
  userId?: string | null;
  onReviewConcept: (conceptId: string, domain: DomainId) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
  onStartSprint: () => void;
  onOpenLab: (domain?: DomainId) => void;
}

function getActionBadgeLabel(day: RoadmapDayPlan): { label: string; colorClass: string } {
  if (day.isCompleted) {
    return {
      label: 'Completed',
      colorClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (day.gapSeverity === 'high') {
    return {
      label: 'Priority Gap',
      colorClass: 'text-rose-700 dark:text-rose-400',
    };
  }
  if (day.gapSeverity === 'medium' || day.gapSeverity === 'pace') {
    return {
      label: day.actionKind === 'speed-drill' ? 'Speed Focus' : 'Gap Review',
      colorClass: 'text-[#B45309] dark:text-[#FBBF24]',
    };
  }
  return {
    label: day.actionLabel,
    colorClass: 'text-[#134E4A] dark:text-[#2DD4BF]',
  };
}

export function WeeklyRoadmapModule({
  progress,
  userId,
  onReviewConcept,
  onStartDomainTest,
  onStartDiagnostic,
  onStartSprint,
  onOpenLab,
}: WeeklyRoadmapModuleProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const [manualCompletions, setManualCompletions] = useState<Record<string, boolean>>(() =>
    loadRoadmapCompletions(userId)
  );
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  useEffect(() => {
    setManualCompletions(loadRoadmapCompletions(userId));
    setSelectedDayIndex(0);
  }, [userId]);

  useEffect(() => {
    setSelectedDayIndex(0);
  }, [activeClass]);

  const roadmap = useMemo(
    () =>
      generateWeeklyStudyRoadmap(progress, {
        manualCompletions,
        classTrack: activeClass,
        combinedGrades,
      }),
    [progress, manualCompletions, activeClass, combinedGrades]
  );

  const activeDay = roadmap.days[selectedDayIndex] ?? roadmap.days[0];
  const activeBadge = getActionBadgeLabel(activeDay);

  const handleToggleDayComplete = (day: RoadmapDayPlan) => {
    const key = makeRoadmapCompletionKey(day.dateKey, day.topic);
    const next = saveRoadmapCompletion(key, !day.completedManually, userId);
    setManualCompletions(next);
  };

  const handleLaunchDayPractice = (day: RoadmapDayPlan) => {
    if (day.actionKind === 'diagnostic') {
      onStartDiagnostic();
    } else if (day.actionKind === 'sprint') {
      onStartSprint();
    } else if (day.topic.toLowerCase().includes('skill lab')) {
      onOpenLab(day.domain);
    } else {
      onStartDomainTest(day.domain);
    }
  };

  const primaryCtaLabel = (day: RoadmapDayPlan): string => {
    if (day.actionKind === 'diagnostic') return 'Start 12Q Diagnostic';
    if (day.actionKind === 'sprint') return 'Start 90s Sprint';
    if (day.topic.toLowerCase().includes('skill lab')) {
      return `Open ${DOMAIN_META[day.domain].shortName} Lab`;
    }
    return `Start ${day.questionTarget}Q ${DOMAIN_META[day.domain].shortName} Drill`;
  };

  return (
    <section
      aria-label="Weekly Study Roadmap"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <CalendarRange className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {CLASS_TRACKS[activeClass].shortLabel} Weekly Roadmap
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {roadmap.completedCount}/7 days completed
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              ~{Math.round(roadmap.totalEstimatedMinutes / 7)} min/day
            </span>
            {roadmap.gapCountTargeted > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                  {roadmap.gapCountTargeted} knowledge{' '}
                  {roadmap.gapCountTargeted === 1 ? 'gap' : 'gaps'} scheduled
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Personalized 7-Day Study Plan
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            {roadmap.headlineNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleLaunchDayPractice(roadmap.days[0])}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
        >
          {roadmap.days[0].isCompleted ? 'Continue Today’s Practice' : 'Start Today’s Plan'}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* 7-Day Bite-Sized Strip */}
      <div
        role="tablist"
        aria-label="7-day study roadmap days"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
      >
        {roadmap.days.map((day) => {
          const isSelected = day.dayIndex === activeDay.dayIndex;
          const statusMeta = getActionBadgeLabel(day);

          return (
            <button
              key={day.dateKey}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedDayIndex(day.dayIndex)}
              className={`text-left p-3 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 min-h-[112px] ${
                isSelected
                  ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                  : day.isCompleted
                    ? 'bg-[#FAF9F5]/80 dark:bg-[#151714]/80 border-[#D6D2C7] dark:border-[#2C2F29] hover:border-[#134E4A]/60 dark:hover:border-[#2DD4BF]/60'
                    : 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <span className="text-[11px] font-semibold text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap">
                  {day.dayShortLabel}
                </span>
                <span className="font-mono text-[10px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums whitespace-nowrap">
                  {day.dateLabel}
                </span>
              </div>

              <div className="space-y-0.5">
                <p className="text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] truncate">
                  {DOMAIN_META[day.domain].shortName}
                </p>
                <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug line-clamp-2">
                  {day.topic}
                </p>
              </div>

              <div className="flex items-center justify-between gap-1 text-[10px] font-medium pt-1 border-t border-[#EFECE5] dark:border-[#262924]">
                <span className={`inline-flex items-center gap-1 ${statusMeta.colorClass}`}>
                  {day.isCompleted && (
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{statusMeta.label}</span>
                </span>
                <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums shrink-0">
                  {day.estimatedMinutes}m
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Bite-Sized Plan Card */}
      <div className="p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
              Day {activeDay.dayIndex + 1} · {activeDay.dayShortLabel} ({activeDay.dateLabel})
            </span>
            <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
              ·
            </span>
            <span className={`font-semibold ${activeBadge.colorClass}`}>{activeBadge.label}</span>
            <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[#57564F] dark:text-[#A3A095] tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ~{activeDay.estimatedMinutes} min · {activeDay.questionTarget} questions
            </span>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {activeDay.topic}
            </h3>
            <p className="mt-1 text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              {activeDay.rationale}
            </p>
          </div>

          <ol className="space-y-1.5 text-xs text-[#3F3E38] dark:text-[#D6D3C8]">
            {activeDay.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLaunchDayPractice(activeDay)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            {primaryCtaLabel(activeDay)}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onReviewConcept(activeDay.conceptSheet.id, activeDay.domain)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Concept Sheet
            </button>

            <button
              type="button"
              onClick={() => onOpenLab(activeDay.domain)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              Skill Lab
            </button>

            {!activeDay.completedBySession && (
              <button
                type="button"
                onClick={() => handleToggleDayComplete(activeDay)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  activeDay.completedManually
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#D6D2C7] dark:border-[#32352E] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {activeDay.completedManually ? 'Marked Done' : 'Mark Done'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
