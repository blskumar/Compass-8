import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CalendarClock, Check, RotateCw } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import {
  buildSpacedRepetitionPlan,
  loadSpacedRepetitionReviews,
  saveSpacedRepetitionReview,
  SpacedRepetitionItem,
} from '../utils/spacedRepetition';
import { filterSpacedPlanBySubject, OverviewSubjectFilter } from '../utils/quickSubjects';

interface SpacedRepetitionModuleProps {
  progress: StudentProgress;
  selectedSubject?: OverviewSubjectFilter;
  onReviewConcept: (conceptId: string, domain: DomainId) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
}

export function SpacedRepetitionModule({
  progress,
  selectedSubject = 'all',
  onReviewConcept,
  onStartDomainTest,
  onStartDiagnostic,
}: SpacedRepetitionModuleProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const classLabel = CLASS_TRACKS[activeClass].shortLabel;
  const subjectLabel =
    selectedSubject !== 'all' ? DOMAIN_META[selectedSubject].shortName : null;
  const [manualReviews, setManualReviews] = useState<Record<string, number>>(() =>
    loadSpacedRepetitionReviews()
  );
  const [showUpcoming, setShowUpcoming] = useState(false);

  const plan = useMemo(() => {
    const rawPlan = buildSpacedRepetitionPlan(progress, {
      manualReviews,
      limit: selectedSubject === 'all' ? 5 : 20,
      classTrack: activeClass,
      combinedGrades,
    });
    return filterSpacedPlanBySubject(rawPlan, selectedSubject);
  }, [progress, manualReviews, activeClass, combinedGrades, selectedSubject]);

  const handleMarkReviewed = (item: SpacedRepetitionItem) => {
    const updated = saveSpacedRepetitionReview(item.key, Date.now());
    setManualReviews(updated);
  };

  const renderItemRow = (item: SpacedRepetitionItem) => {
    const isWeekCheck = item.status === 'due-week';
    const isReinforce = item.status === 'due-reinforce';

    return (
      <li
        key={item.key}
        className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C] transition-colors"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              {DOMAIN_META[item.domain].shortName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {item.accuracy}% accuracy ({item.attempts} solved)
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.quadrant}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-medium ${
                isWeekCheck || isReinforce
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : item.reviewedToday
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#6B6A62] dark:text-[#8D8A7F]'
              }`}
            >
              {isWeekCheck
                ? '1-week review due'
                : isReinforce
                  ? 'Reinforcement due'
                  : item.reviewedToday
                    ? 'Reviewed today'
                    : `Due in ${item.daysUntilDue}d`}
            </span>
          </div>

          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] truncate">
            {item.topic}
          </h3>

          <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
            {item.reasonText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onReviewConcept(item.conceptSheet.id, item.domain)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Review Sheet
          </button>

          <button
            type="button"
            onClick={() => onStartDomainTest(item.domain)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
          >
            Reinforce Now
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>

          {item.isDueToday && (
            <button
              type="button"
              onClick={() => handleMarkReviewed(item)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
              title="Mark this concept as reviewed today"
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Mark Reviewed
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <section
      aria-label="Spaced Repetition Review Queue"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header Row */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {subjectLabel
                ? `${classLabel} · ${subjectLabel} Spaced Repetition`
                : `${classLabel} Spaced Repetition`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {plan.dueCount} {plan.dueCount === 1 ? 'topic' : 'topics'} due today
            </span>
            {plan.weekOldDueCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                  {plan.weekOldDueCount} from 1+ week ago
                </span>
              </>
            )}
            {plan.reviewedTodayCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {plan.reviewedTodayCount} refreshed today
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            {subjectLabel
              ? `${subjectLabel} Retention & Reinforcement Queue`
              : '7-Day Retention & Reinforcement Queue'}
          </h2>
          <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Topics practiced a week ago—and earlier weak spots from your Progress Tracker—surface
            here automatically before memory fades.
          </p>
        </div>

        {plan.totalTrackedTopics > 0 && (
          <div
            role="group"
            aria-label="Spaced repetition queue filter"
            className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md self-start lg:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setShowUpcoming(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                !showUpcoming
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              Due Today ({plan.dueCount})
            </button>
            <button
              type="button"
              onClick={() => setShowUpcoming(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                showUpcoming
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              Upcoming Schedule ({plan.upcoming.length})
            </button>
          </div>
        )}
      </div>

      {/* Body Content */}
      {plan.totalTrackedTopics === 0 ? (
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
              No {classLabel}
              {subjectLabel ? ` ${subjectLabel}` : ''} topic history recorded yet.
            </p>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              {selectedSubject !== 'all'
                ? `Complete a ${subjectLabel} practice drill to start your personalized 7-day retention schedule.`
                : `Complete a ${classLabel} adaptive diagnostic or domain quiz to start your personalized 7-day spaced repetition schedule.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              selectedSubject !== 'all'
                ? onStartDomainTest(selectedSubject)
                : onStartDiagnostic()
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {selectedSubject !== 'all'
              ? `Practice ${subjectLabel}`
              : 'Start Baseline Diagnostic'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : !showUpcoming ? (
        plan.dueToday.length > 0 ? (
          <ul className="divide-y divide-[#EFECE5] dark:divide-[#242721]">
            {plan.dueToday.map(renderItemRow)}
          </ul>
        ) : (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  All caught up for today
                </p>
                <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                  None of your {plan.totalTrackedTopics} practiced topics have reached their
                  3-to-7 day reinforcement window yet. Next scheduled check appears below.
                </p>
              </div>
              {plan.upcoming.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowUpcoming(true)}
                  className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Full Schedule →
                </button>
              )}
            </div>

            {plan.upcoming.length > 0 && (
              <ul className="divide-y divide-[#EFECE5] dark:divide-[#242721] border-t border-[#EFECE5] dark:border-[#242721] -mx-6 -mb-6">
                {plan.upcoming.slice(0, 2).map(renderItemRow)}
              </ul>
            )}
          </div>
        )
      ) : (
        <ul className="divide-y divide-[#EFECE5] dark:divide-[#242721]">
          {plan.upcoming.length > 0 ? (
            plan.upcoming.map(renderItemRow)
          ) : (
            <li className="p-6 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              All tracked topics are currently due in your Due Today queue.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
