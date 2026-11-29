import { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Flame } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import { computeFocusStreaksSummary } from '../utils/focusStreaks';

interface DailyStreakCounterProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
  onStartSprint: () => void;
}

/**
 * Compact 'Daily Streak' counter displayed right alongside the Overview
 * dashboard's progress summary to motivate daily engagement with aptitude challenges.
 */
export function DailyStreakCounter({
  progress,
  onStartDiagnostic,
  onStartSprint,
}: DailyStreakCounterProps) {
  const summary = useMemo(() => computeFocusStreaksSummary(progress), [progress]);
  const lastSevenDays = useMemo(() => summary.recentDays.slice(-7), [summary.recentDays]);

  const statusLabel =
    summary.streakState === 'secured'
      ? 'Today logged'
      : summary.streakState === 'at-risk'
        ? '1 challenge due today'
        : 'Start Day 1 today';

  const handlePrimaryAction = () => {
    if (summary.practicedToday) {
      document.getElementById('focus-streaks')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      return;
    }
    if (progress.sessions.length > 0) {
      onStartSprint();
    } else {
      onStartDiagnostic();
    }
  };

  return (
    <div
      aria-label={`Daily Streak: ${summary.currentStreak} ${summary.currentStreak === 1 ? 'day' : 'days'}`}
      className="flex flex-col justify-between gap-3 min-w-0"
    >
      {/* Quiet label & explicit status (zero-pill metadata) */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
          <Flame
            className={`w-3.5 h-3.5 shrink-0 ${
              summary.streakState === 'secured'
                ? 'text-[#B45309] dark:text-[#FBBF24]'
                : summary.streakState === 'at-risk'
                  ? 'text-[#B45309] dark:text-[#F59E0B]'
                  : 'text-[#8C8A80] dark:text-[#78756C]'
            }`}
            aria-hidden="true"
          />
          <span>Daily Streak</span>
        </span>
        <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
          ·
        </span>
        <span
          className={`inline-flex items-center gap-1 font-medium ${
            summary.streakState === 'secured'
              ? 'text-emerald-700 dark:text-emerald-400'
              : summary.streakState === 'at-risk'
                ? 'text-[#B45309] dark:text-[#FBBF24]'
                : 'text-[#6B6A62] dark:text-[#8D8A7F]'
          }`}
        >
          {summary.practicedToday && (
            <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
          <span>{statusLabel}</span>
        </span>
      </div>

      {/* Prominent Tabular Readout + 7-Day Rolling Habit Bar */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span
            data-testid="daily-streak-count"
            className="font-mono text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none"
          >
            {summary.currentStreak}
          </span>
          <span className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
            {summary.currentStreak === 1 ? 'day' : 'days'}
          </span>
          <span aria-hidden="true" className="text-xs text-[#C4BFB2] dark:text-[#4A4E45]">
            ·
          </span>
          <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
            Best {summary.bestStreak}d
          </span>
        </div>

        {/* 7-Day Compact Completion Indicators */}
        <div
          role="list"
          aria-label="Last 7 days daily challenge completion"
          className="flex items-center gap-1"
        >
          {lastSevenDays.map((day) => {
            const label = `${day.dateLabel}${day.isToday ? ' (Today)' : ''}: ${
              day.isActive ? 'Completed' : 'Not yet completed'
            }`;
            return (
              <div
                key={day.dateKey}
                role="listitem"
                title={label}
                aria-label={label}
                className="flex flex-col items-center gap-1"
              >
                <span
                  className={`w-5 h-2 rounded-xs transition-colors ${
                    day.isInCurrentStreak
                      ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                      : day.isActive
                        ? 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                        : day.isToday
                          ? 'bg-transparent border border-[#B45309] dark:border-[#FBBF24]'
                          : 'bg-[#E5E2D9] dark:bg-[#2A2D27]'
                  }`}
                />
                <span className="font-mono text-[9px] leading-none text-[#6B6A62] dark:text-[#8D8A7F]">
                  {day.weekdayShort[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contextual Daily Engagement Prompt */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="inline-flex items-center gap-1 font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
        >
          <span>
            {summary.practicedToday
              ? 'View 14-day Focus Streaks'
              : summary.streakState === 'at-risk'
                ? `Extend to ${summary.currentStreak + 1}d with a 90s Sprint`
                : 'Start today’s aptitude challenge'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
