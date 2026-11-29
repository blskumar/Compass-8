import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Flame, Timer } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import { computeFocusStreaksSummary, FocusStreakDay } from '../utils/focusStreaks';

interface FocusStreaksCardProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
  onStartSprint: () => void;
}

export function FocusStreaksCard({
  progress,
  onStartDiagnostic,
  onStartSprint,
}: FocusStreaksCardProps) {
  const prefersReduced = useReducedMotion();
  const summary = useMemo(() => computeFocusStreaksSummary(progress), [progress]);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const inspectedDay: FocusStreakDay = useMemo(() => {
    if (selectedDayKey) {
      const found = summary.recentDays.find((d) => d.dateKey === selectedDayKey);
      if (found) return found;
    }
    return summary.recentDays[summary.recentDays.length - 1];
  }, [selectedDayKey, summary.recentDays]);

  const isActiveStreak = summary.currentStreak > 0;

  return (
    <section
      id="focus-streaks"
      aria-label="Focus Streaks consecutive daily session tracker"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-7 scroll-mt-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        {/* Left: Consecutive Days Readout */}
        <div className="lg:col-span-4 flex flex-col justify-between p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#EFECE5] dark:border-[#262924] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                Consecutive Days
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-4xl sm:text-5xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none">
                  {summary.currentStreak}
                </span>
                <span className="text-sm font-medium text-[#57564F] dark:text-[#A3A095]">
                  {summary.currentStreak === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>

            <div
              className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                summary.streakState === 'secured'
                  ? 'bg-[#FEF3C7]/80 dark:bg-[#78350F]/40 border-[#D97706]/55 dark:border-[#F59E0B]/55 text-[#B45309] dark:text-[#FBBF24]'
                  : summary.streakState === 'at-risk'
                    ? 'bg-[#FEF3C7]/45 dark:bg-[#78350F]/25 border-[#D97706]/40 dark:border-[#F59E0B]/40 text-[#B45309] dark:text-[#F59E0B]'
                    : 'bg-[#F0EEE8] dark:bg-[#20231E] border-[#DEDAD0] dark:border-[#2F322C] text-[#8C8A80] dark:text-[#78756C]'
              }`}
              aria-hidden="true"
            >
              <Flame className="w-6 h-6" />
            </div>
          </div>

          {/* Next Milestone Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
                Next: {summary.nextMilestoneTitle}
              </span>
              <span className="font-mono text-[#134E4A] dark:text-[#2DD4BF] font-semibold tabular-nums">
                {Math.min(summary.currentStreak, summary.nextMilestoneDays)}/
                {summary.nextMilestoneDays}d
              </span>
            </div>

            <div
              role="progressbar"
              aria-label={`Progress toward ${summary.nextMilestoneTitle}`}
              aria-valuemin={0}
              aria-valuemax={summary.nextMilestoneDays}
              aria-valuenow={Math.min(summary.currentStreak, summary.nextMilestoneDays)}
              className="h-2 w-full rounded-full bg-[#E8E4D9] dark:bg-[#262924] overflow-hidden"
            >
              <motion.div
                initial={
                  prefersReduced
                    ? { width: `${summary.milestoneProgressPct}%` }
                    : { width: 0 }
                }
                whileInView={{ width: `${summary.milestoneProgressPct}%` }}
                viewport={{ once: true }}
                transition={
                  prefersReduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
                }
                className={`h-full rounded-full ${
                  summary.streakState === 'secured'
                    ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                    : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums pt-0.5">
              <span>Best run: {summary.bestStreak}d</span>
              <span>
                {summary.practicedToday ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold font-sans">
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    Today complete
                  </span>
                ) : (
                  '1 session needed today'
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Narrative, 14-Day Streak Strip & Action CTAs */}
        <div className="lg:col-span-8 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Focus Streaks
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {summary.activeDaysLast14}/14 active days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {summary.sessionsToday}{' '}
                {summary.sessionsToday === 1 ? 'session' : 'sessions'} today
              </span>
              {summary.questionsToday > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {summary.questionsToday} Qs solved today
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
              {summary.statusHeadline}
            </h2>
            <p className="text-sm text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              {summary.statusDescription}
            </p>
          </div>

          {/* 14-Day Consecutive Habit Strip */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              <span>Last 14 Days · At Least 1 Completed Session Per Day</span>
              <span className="font-mono tabular-nums text-[#3F3E38] dark:text-[#D6D3C8]">
                {inspectedDay.dateLabel}
                {inspectedDay.isToday ? ' (Today)' : ''} ·{' '}
                {inspectedDay.sessionCount > 0
                  ? `${inspectedDay.sessionCount} ${inspectedDay.sessionCount === 1 ? 'session' : 'sessions'}${
                      inspectedDay.questionsSolved > 0 ? ` · ${inspectedDay.questionsSolved} Qs` : ''
                    }`
                  : 'No session yet'}
              </span>
            </div>

            <div
              role="group"
              aria-label="Last 14 days session completion streak"
              className="grid grid-cols-7 sm:grid-cols-14 gap-1.5"
            >
              {summary.recentDays.map((day) => {
                const isSelected = inspectedDay.dateKey === day.dateKey;
                const ariaLabel = `${day.dateLabel}${day.isToday ? ' (Today)' : ''}: ${
                  day.isActive
                    ? `${day.sessionCount} ${day.sessionCount === 1 ? 'session' : 'sessions'} completed`
                    : 'No session completed'
                }`;

                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() => setSelectedDayKey(day.dateKey)}
                    aria-label={ariaLabel}
                    aria-pressed={isSelected}
                    className={`rounded-md border px-1 py-2 text-center transition-colors cursor-pointer ${
                      day.isInCurrentStreak
                        ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#0F3F3C] dark:border-[#2DD4BF]/60 text-[#FAF9F6]'
                        : day.isActive
                          ? 'bg-[#E6F4F1] dark:bg-[#12332F] border-[#99D5C9] dark:border-[#1E5952] text-[#134E4A] dark:text-[#5EEAD4]'
                          : day.isToday
                            ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#B45309] dark:border-[#FBBF24] text-[#18181B] dark:text-[#F3F1EA]'
                            : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#2C2F29] text-[#6B6A62] dark:text-[#8D8A7F]'
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#18181B] dark:ring-[#F3F1EA] ring-offset-1 ring-offset-white dark:ring-offset-[#191B17]'
                        : 'hover:border-[#134E4A] dark:hover:border-[#2DD4BF]'
                    }`}
                  >
                    <span className="block text-[10px] font-medium leading-none opacity-85">
                      {day.isToday ? 'Today' : day.weekdayShort.slice(0, 2)}
                    </span>
                    <span className="mt-1.5 block font-mono text-xs font-semibold tabular-nums leading-none">
                      {day.dayNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer CTA Row */}
          <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              {summary.milestones.map((m, idx) => (
                <span key={m.days} className="inline-flex items-center gap-1">
                  {idx > 0 && (
                    <span aria-hidden="true" className="mr-2 text-[#C4BFB2] dark:text-[#4A4E45]">
                      ·
                    </span>
                  )}
                  <span
                    className={`font-mono tabular-nums ${
                      m.reached
                        ? 'font-semibold text-[#134E4A] dark:text-[#2DD4BF]'
                        : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                    }`}
                  >
                    {m.days}d{m.reached ? ' ✓' : ''}
                  </span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onStartSprint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Timer className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                90s Quick Sprint
              </button>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                {summary.practicedToday
                  ? 'Practice Another Session'
                  : isActiveStreak
                    ? 'Keep Streak Alive'
                    : 'Start Day 1 Session'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
