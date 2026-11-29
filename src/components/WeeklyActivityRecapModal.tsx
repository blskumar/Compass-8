import { useEffect, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CalendarRange,
  CheckCircle2,
  Clock,
  Target,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { buildWeeklyActivityRecap } from '../utils/weeklyRecap';

interface WeeklyActivityRecapModalProps {
  progress: StudentProgress;
  onClose: () => void;
  onStartDiagnostic: () => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartSprint: () => void;
  onViewProgress?: () => void;
}

export function WeeklyActivityRecapModal({
  progress,
  onClose,
  onStartDiagnostic,
  onStartDomainTest,
  onStartSprint,
  onViewProgress,
}: WeeklyActivityRecapModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const recap = useMemo(() => buildWeeklyActivityRecap(progress), [progress]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const challengeBreakdownLine =
    recap.completedChallenges > 0
      ? [
          recap.diagnosticsCompleted > 0
            ? `${recap.diagnosticsCompleted} ${recap.diagnosticsCompleted === 1 ? 'diagnostic' : 'diagnostics'}`
            : null,
          recap.drillsCompleted > 0
            ? `${recap.drillsCompleted} ${recap.drillsCompleted === 1 ? 'drill' : 'drills'}`
            : null,
          recap.sprintsCompleted > 0
            ? `${recap.sprintsCompleted} ${recap.sprintsCompleted === 1 ? 'sprint' : 'sprints'}`
            : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : 'No challenges logged yet';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 dark:bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="weekly-recap-modal-title"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#F7F6F2] dark:bg-[#141613] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg shadow-2xl"
      >
        {/* Sticky Editorial Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-[#191B17] border-b border-[#DEDAD0] dark:border-[#2C2F29] px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                <CalendarRange className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Last 7 Days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{recap.dateRangeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{recap.activeDaysCount}/7 active days</span>
            </div>
            <h2
              id="weekly-recap-modal-title"
              className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]"
            >
              Weekly Activity Recap
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close weekly activity recap"
            className="p-2.5 -m-1 rounded-md text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Primary 3 KPIs: Study Hours, Completed Challenges, Achieved Milestones */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                <span>Study Hours</span>
                <Clock className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {recap.studyHoursDecimal}
              </p>
              <p className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {recap.studyDurationLabel} total · {recap.dailyAverageLabel}
              </p>
            </div>

            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                <span>Completed Challenges</span>
                <Target className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {recap.completedChallenges}
              </p>
              <p className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {recap.questionsSolved > 0
                  ? `${recap.questionsSolved} Qs · ${recap.weeklyAccuracy}% accuracy`
                  : 'Diagnostics, drills & sprints'}
              </p>
            </div>

            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                <span>Achieved Milestones</span>
                <Award className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {recap.achievedMilestones.length}
              </p>
              <p className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {recap.totalBadgesEarned}/{recap.totalBadgesAvailable} total badges earned
              </p>
            </div>
          </div>

          {/* 7-Day Daily Study Rhythm Bar Chart */}
          <section
            aria-label="Daily study activity over the last 7 days"
            className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                7-Day Study Cadence
              </h3>
              <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {challengeBreakdownLine}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end pt-2">
              {recap.dailySlots.map((slot) => {
                const heightPct =
                  slot.studyMinutes > 0
                    ? Math.max(18, Math.round((slot.studyMinutes / recap.maxDayMinutes) * 100))
                    : 8;
                const isActive = slot.sessionCount > 0;
                return (
                  <div
                    key={slot.dateKey}
                    className="flex flex-col items-center gap-2 min-w-0"
                    title={`${slot.shortDateLabel}: ${slot.studyMinutes}m · ${slot.sessionCount} ${slot.sessionCount === 1 ? 'challenge' : 'challenges'} (${slot.questionsSolved} Qs)`}
                  >
                    <span className="font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
                      {isActive ? `${slot.studyMinutes}m` : '—'}
                    </span>
                    <div className="w-full h-24 flex items-end justify-center px-1">
                      <div
                        aria-hidden="true"
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[34px] rounded-t transition-colors ${
                          isActive
                            ? slot.isToday
                              ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                              : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                            : 'bg-[#EDEAE2] dark:bg-[#262924]'
                        }`}
                      />
                    </div>
                    <div className="text-center space-y-0.5">
                      <p
                        className={`text-xs font-medium ${
                          slot.isToday
                            ? 'text-[#134E4A] dark:text-[#2DD4BF] font-semibold'
                            : 'text-[#3F3E38] dark:text-[#D6D3C8]'
                        }`}
                      >
                        {slot.dayLabel}
                      </p>
                      <p className="font-mono text-[10px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                        {slot.sessionCount} {slot.sessionCount === 1 ? 'run' : 'runs'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Empty State OR 2-Column Detailed Breakdown */}
          {recap.completedChallenges === 0 ? (
            <div className="bg-white dark:bg-[#191B17] border border-dashed border-[#D6D2C7] dark:border-[#32352E] rounded-lg p-6 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {recap.summaryHeadline}
              </p>
              <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-lg mx-auto leading-relaxed">
                {recap.coachingNote}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartDiagnostic();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Start Adaptive Diagnostic
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartSprint();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Timer className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                  Try 90s Mental Sprint
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Left: Subject & Challenge Breakdown */}
              <section
                aria-label="Subject activity breakdown"
                className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-4"
              >
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#EFECE5] dark:border-[#262924]">
                  <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Subjects Practiced
                  </h3>
                  <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                    {recap.domainBreakdown.length} of 4 pillars
                  </span>
                </div>

                {recap.domainBreakdown.length > 0 ? (
                  <div className="space-y-4">
                    {recap.domainBreakdown.map((item) => (
                      <div key={item.domain} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {item.shortName}
                          </span>
                          <span className="font-mono text-[#57564F] dark:text-[#A3A095] tabular-nums">
                            {item.questionsSolved} Qs · {item.accuracy}% · {item.studyLabel}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EFECE5] dark:bg-[#262924] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.accuracy >= 75
                                ? 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                                : item.accuracy >= 50
                                  ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                                  : 'bg-rose-600 dark:bg-rose-500'
                            }`}
                            style={{ width: `${Math.max(8, item.accuracy)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                    Subject details appear once diagnostic or domain drills are completed.
                  </p>
                )}

                <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Weekly Takeaway
                  </div>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                    {recap.coachingNote}
                  </p>
                </div>
              </section>

              {/* Right: Achieved Milestones */}
              <section
                aria-label="Milestones achieved over the last 7 days"
                className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-4"
              >
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#EFECE5] dark:border-[#262924]">
                  <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Achieved Milestones
                  </h3>
                  <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                    {recap.achievedMilestones.length} this week
                  </span>
                </div>

                {recap.achievedMilestones.length > 0 ? (
                  <ul className="divide-y divide-[#EFECE5] dark:divide-[#262924]">
                    {recap.achievedMilestones.map((milestone) => (
                      <li
                        key={milestone.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-start gap-2.5"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {milestone.title}
                          </p>
                          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-snug">
                            <span>{milestone.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{milestone.detail}</span>
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                    Keep practicing to unlock weekly accuracy, speed sprint, and topic mastery
                    milestones.
                  </p>
                )}

                {recap.nextMilestoneTitle && (
                  <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] text-xs text-[#57564F] dark:text-[#A3A095]">
                    <span>Next badge to unlock: </span>
                    <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {recap.nextMilestoneTitle}
                    </strong>
                    {recap.nextMilestoneProgress && (
                      <span className="font-mono tabular-nums text-[#6B6A62] dark:text-[#8D8A7F]">
                        {' '}
                        ({recap.nextMilestoneProgress})
                      </span>
                    )}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DEDAD0] dark:border-[#2C2F29]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
            >
              Close Recap
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {onViewProgress && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewProgress();
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Mastery Profile
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (recap.completedChallenges > 0) {
                    onStartDomainTest(recap.recommendedDomain);
                  } else {
                    onStartDiagnostic();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                {recap.completedChallenges > 0
                  ? `Practice ${DOMAIN_META[recap.recommendedDomain].shortName}`
                  : 'Start Adaptive Diagnostic'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
