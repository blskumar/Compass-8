import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CalendarCheck2, CheckCircle2, Minus, Plus } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import {
  clampWeeklySessionGoal,
  computeWeeklyGoalsSummary,
  loadWeeklySessionGoal,
  MAX_WEEKLY_SESSIONS_GOAL,
  MIN_WEEKLY_SESSIONS_GOAL,
  saveWeeklySessionGoal,
  WEEKLY_GOAL_PRESETS,
} from '../utils/weeklyGoals';

interface WeeklyGoalsWidgetProps {
  progress: StudentProgress;
  userId?: string | null;
  onStartDiagnostic: () => void;
  onStartSprint: () => void;
  onOpenWeeklyRecap?: () => void;
}

const RING_SIZE = 156;
const STROKE_WIDTH = 11;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function WeeklyGoalsWidget({
  progress,
  userId,
  onStartDiagnostic,
  onStartSprint,
  onOpenWeeklyRecap,
}: WeeklyGoalsWidgetProps) {
  const prefersReduced = useReducedMotion();
  const [targetSessions, setTargetSessions] = useState<number>(() =>
    loadWeeklySessionGoal(userId)
  );

  useEffect(() => {
    setTargetSessions(loadWeeklySessionGoal(userId));
  }, [userId]);

  const summary = useMemo(
    () => computeWeeklyGoalsSummary(progress, targetSessions),
    [progress, targetSessions]
  );

  const updateTarget = (nextValue: number) => {
    const saved = saveWeeklySessionGoal(clampWeeklySessionGoal(nextValue), userId);
    setTargetSessions(saved);
  };

  const strokeDashoffset = CIRCUMFERENCE * (1 - summary.progressPct / 100);

  return (
    <section
      aria-label="Weekly Goals session tracker"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-7"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Left: Circular Progress Indicator */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#EFECE5] dark:border-[#262924] space-y-3">
          <div
            role="progressbar"
            aria-label="Weekly session goal progress"
            aria-valuemin={0}
            aria-valuemax={summary.targetSessions}
            aria-valuenow={Math.min(summary.completedSessions, summary.targetSessions)}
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
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                className="stroke-[#E8E4D9] dark:stroke-[#262924]"
              />
              <motion.circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={
                  prefersReduced
                    ? { strokeDashoffset }
                    : { strokeDashoffset: CIRCUMFERENCE }
                }
                animate={{ strokeDashoffset }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
                }
                className={
                  summary.goalMet
                    ? 'stroke-emerald-600 dark:stroke-emerald-400'
                    : 'stroke-[#134E4A] dark:stroke-[#2DD4BF]'
                }
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-3">
              <span className="font-mono text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none">
                {summary.completedSessions}
                <span className="text-lg font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  /{summary.targetSessions}
                </span>
              </span>
              <span className="mt-1.5 font-mono text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {summary.progressPct}%
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
                Sessions
              </span>
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {summary.weekRangeLabel}
            </p>
            <p className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {summary.goalMet ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Weekly goal reached
                </span>
              ) : (
                `${summary.remainingSessions} ${summary.remainingSessions === 1 ? 'session' : 'sessions'} remaining`
              )}
            </p>
          </div>
        </div>

        {/* Right: Target Controls, Mon–Sun Cadence & Actions */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                  <CalendarCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Weekly Goals
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.activeDaysCount}/7 active days
                </span>
                {summary.questionsThisWeek > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {summary.questionsThisWeek} Qs solved
                    </span>
                  </>
                )}
                {summary.avgAccuracyThisWeek !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {summary.avgAccuracyThisWeek}% accuracy
                    </span>
                  </>
                )}
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
                Weekly Session Target
              </h2>
              <p className="text-sm text-[#57564F] dark:text-[#A3A095]">
                {summary.statusMessage}
              </p>
            </div>

            {/* Preset + Stepper Target Controls */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div
                role="group"
                aria-label="Weekly session target presets"
                className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
              >
                {WEEKLY_GOAL_PRESETS.map((preset) => {
                  const isSelected = targetSessions === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateTarget(preset)}
                      className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                        isSelected
                          ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                          : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                      }`}
                    >
                      {preset}x
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md p-1">
                <button
                  type="button"
                  onClick={() => updateTarget(targetSessions - 1)}
                  disabled={targetSessions <= MIN_WEEKLY_SESSIONS_GOAL}
                  aria-label="Decrease weekly session target"
                  className="p-1.5 rounded text-[#57564F] dark:text-[#A3A095] hover:bg-[#EDEAE2] dark:hover:bg-[#232620] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="px-2 font-mono text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums whitespace-nowrap">
                  {targetSessions} / wk
                </span>
                <button
                  type="button"
                  onClick={() => updateTarget(targetSessions + 1)}
                  disabled={targetSessions >= MAX_WEEKLY_SESSIONS_GOAL}
                  aria-label="Increase weekly session target"
                  className="p-1.5 rounded text-[#57564F] dark:text-[#A3A095] hover:bg-[#EDEAE2] dark:hover:bg-[#232620] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Mon–Sun Weekly Session Cadence Strip */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              <span>Current Week Breakdown (Mon–Sun)</span>
              <span className="font-mono tabular-nums">
                {summary.daysLeftInWeek === 0
                  ? 'Final day of week'
                  : `${summary.daysLeftInWeek} ${summary.daysLeftInWeek === 1 ? 'day' : 'days'} remaining`}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {summary.daySlots.map((slot) => {
                const hasSessions = slot.sessionCount > 0;
                return (
                  <div
                    key={slot.dateKey}
                    className={`rounded-md border px-2 py-2.5 text-center transition-colors ${
                      hasSessions
                        ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#0F3F3C] dark:border-[#2DD4BF]/60 text-[#FAF9F6]'
                        : slot.isToday
                          ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] text-[#18181B] dark:text-[#F3F1EA]'
                          : slot.isFuture
                            ? 'bg-[#FAF9F5]/60 dark:bg-[#151714]/60 border-[#ECE8DE] dark:border-[#232620] text-[#8C8A80] dark:text-[#6E6C64]'
                            : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#2C2F29] text-[#57564F] dark:text-[#9D9A8F]'
                    }`}
                  >
                    <p className="text-[11px] font-medium">
                      {slot.isToday ? 'Today' : slot.label}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                      {slot.sessionCount}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer CTA Row */}
          <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Every completed diagnostic, subject drill, or 90s sprint counts as 1 session.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenWeeklyRecap && (
                <button
                  type="button"
                  onClick={onOpenWeeklyRecap}
                  className="px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Weekly Recap
                </button>
              )}
              <button
                type="button"
                onClick={onStartSprint}
                className="px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                90s Quick Sprint
              </button>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                {summary.goalMet ? 'Log Bonus Session' : 'Start Next Session'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
