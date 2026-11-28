import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import { computeInspirationalMilestones } from '../utils/milestones';

interface InspirationalMilestonesCardProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
  onOpenLab: () => void;
}

const RING_SIZE = 160;
const STROKE_WIDTH = 11;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function InspirationalMilestonesCard({
  progress,
  onStartDiagnostic,
  onOpenLab,
}: InspirationalMilestonesCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const { activeClass, combinedGrades } = useClassTrack();
  const summary = useMemo(
    () => computeInspirationalMilestones(progress, undefined, activeClass, combinedGrades),
    [progress, activeClass, combinedGrades]
  );

  const strokeDashoffset = CIRCUMFERENCE * (1 - summary.percentComplete / 100);

  return (
    <section
      aria-label="Inspirational Milestones and ScholarQuest Proficiency Goal"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-7"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Left: Circular Progress Indicator */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#EFECE5] dark:border-[#262924] space-y-3">
          <div
            role="progressbar"
            aria-label="ScholarQuest Proficiency Goal progress"
            aria-valuemin={0}
            aria-valuemax={summary.goal}
            aria-valuenow={Math.min(summary.totalSolved, summary.goal)}
            className="relative inline-flex items-center justify-center"
            style={{ width: RING_SIZE, height: RING_SIZE }}
          >
            <svg
              width={RING_SIZE}
              height={RING_SIZE}
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              {/* Background Track */}
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                className="stroke-[#E8E4D9] dark:stroke-[#262924]"
              />
              {/* Active Progress Arc */}
              <motion.circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={
                  prefersReducedMotion
                    ? { strokeDashoffset }
                    : { strokeDashoffset: CIRCUMFERENCE }
                }
                animate={{ strokeDashoffset }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
                }
                className={
                  summary.goalReached
                    ? 'stroke-emerald-600 dark:stroke-emerald-400'
                    : 'stroke-[#134E4A] dark:stroke-[#2DD4BF]'
                }
              />
            </svg>

            {/* Centered Metric Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-3">
              <span className="font-mono text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none">
                {summary.percentComplete}%
              </span>
              <span className="mt-1.5 font-mono text-xs font-medium text-[#57564F] dark:text-[#A3A095] tabular-nums">
                {summary.totalSolved} / {summary.goal}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
                Questions
              </span>
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {summary.goalTitle}
            </p>
            <p className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {summary.goalReached
                ? summary.exceededBy > 0
                  ? `+${summary.exceededBy} above ${summary.goal}-question goal`
                  : `All ${summary.goal} questions completed`
                : `${summary.remaining} remaining to ${summary.goal}`}
            </p>
          </div>
        </div>

        {/* Right: Narrative & 4-Step Milestone Climb */}
        <div className="lg:col-span-8 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Inspirational Milestones
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {summary.topicsTouched} / {summary.topicsTotal} topics practiced
              </span>
              {summary.accuracyPct !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {summary.accuracyPct}% lifetime accuracy
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {summary.headlineTitle}
            </h2>
            <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
              {summary.headlineMessage}
            </p>
          </div>

          {/* Four-Stage Milestone Ladder */}
          <div
            role="list"
            aria-label={`${summary.goalTitle} milestone stages`}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
          >
            {summary.tiers.map((tier) => (
              <div
                key={tier.id}
                role="listitem"
                className={`p-3 rounded-md border space-y-1.5 transition-colors ${
                  tier.reached
                    ? 'bg-[#F2F7F6] dark:bg-[#13211F] border-[#B9D6D0] dark:border-[#24403C]'
                    : tier.isNext
                    ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A]/45 dark:border-[#2DD4BF]/45'
                    : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#18181B] dark:text-[#F3F1EA]">
                    {tier.threshold}Q
                  </span>
                  {tier.reached ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  ) : tier.isNext ? (
                    <Sparkles
                      className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24] shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                  {tier.title}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-[#6B6A62] dark:text-[#8D8A7F]">
                  {tier.reached
                    ? 'Unlocked'
                    : tier.isNext
                    ? `${tier.remainingToTier} Q to go`
                    : 'Upcoming'}
                </p>
              </div>
            ))}
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Every diagnostic, domain practice set, and 90-second sprint counts toward your goal.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenLab}
                className="px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Skill Labs
              </button>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                {summary.goalReached ? 'Keep Advancing' : 'Answer More Questions'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
