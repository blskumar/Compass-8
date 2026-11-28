import { useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import {
  ActivityIntensity,
  buildStreakHeatmap,
  DayActivityCell,
} from '../utils/streakHeatmap';

interface DailyStreakTrackerProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
}

const INTENSITY_CLASSES: Record<ActivityIntensity, string> = {
  0: 'bg-[#F1EFE9] dark:bg-[#232620] border-[#E4E0D6] dark:border-[#2F332B]',
  1: 'bg-[#99F6E4]/70 dark:bg-[#115E59]/75 border-[#5EEAD4]/60 dark:border-[#0F766E]',
  2: 'bg-[#5EEAD4]/85 dark:bg-[#0F766E] border-[#2DD4BF]/70 dark:border-[#14B8A6]/60',
  3: 'bg-[#0F766E] dark:bg-[#14B8A6] border-[#134E4A] dark:border-[#2DD4BF]',
  4: 'bg-[#134E4A] dark:bg-[#2DD4BF] border-[#0B3532] dark:border-[#5EEAD4]',
};

const WEEKDAY_AXIS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function DailyStreakTracker({ progress, onStartDiagnostic }: DailyStreakTrackerProps) {
  const summary = useMemo(() => buildStreakHeatmap(progress, 14), [progress]);
  const [inspectedDateKey, setInspectedDateKey] = useState<string>(summary.todayKey);

  const monthByWeek = useMemo(() => {
    const map = new Map<number, string>();
    for (const marker of summary.monthLabels) {
      map.set(marker.weekIndex, marker.label);
    }
    return map;
  }, [summary.monthLabels]);

  const inspectedCell: DayActivityCell | null = useMemo(() => {
    for (const week of summary.weeks) {
      for (const day of week) {
        if (day.dateKey === inspectedDateKey && !day.isFuture) {
          return day;
        }
      }
    }
    // Fallback to today cell
    for (const week of summary.weeks) {
      for (const day of week) {
        if (day.isToday) return day;
      }
    }
    return null;
  }, [summary.weeks, inspectedDateKey]);

  return (
    <section
      aria-label="Daily learning streak and activity calendar"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-5"
    >
      {/* Top Row: Streak Counter + Summary Metadata */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              Consistency &amp; Cadence
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.activeDaysInWindow} active {summary.activeDaysInWindow === 1 ? 'day' : 'days'} in
              14 weeks
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.totalQuestionsInWindow} solved
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Daily Learning Streak
          </h2>

          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095]">
            {summary.streakStatusMessage}
          </p>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 ${
                summary.currentStreak > 0
                  ? 'bg-[#FEF3C7]/75 dark:bg-[#78350F]/35 border-[#D97706]/50 dark:border-[#F59E0B]/50 text-[#B45309] dark:text-[#FBBF24]'
                  : 'bg-[#F0EEE8] dark:bg-[#20231E] border-[#DEDAD0] dark:border-[#2F322C] text-[#8C8A80] dark:text-[#78756C]'
              }`}
            >
              <Flame className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none">
                  {summary.currentStreak}
                </span>
                <span className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                  {summary.currentStreak === 1 ? 'consecutive day' : 'consecutive days'}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                7d goal: {Math.min(7, summary.currentStreak)} / 7 days
              </p>
            </div>
          </div>

          {!summary.practicedToday && (
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Log Today’s Practice
            </button>
          )}
        </div>
      </div>

      {/* Calendar Heatmap Grid */}
      <div className="space-y-4">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1.5 min-w-max">
            {/* Month Labels */}
            <div className="flex items-center gap-1.5 pl-8">
              {summary.weeks.map((_, weekIdx) => {
                const label = monthByWeek.get(weekIdx);
                return (
                  <div
                    key={weekIdx}
                    className="w-4 sm:w-[18px] md:w-5 text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F] leading-none"
                  >
                    {label ? <span className="whitespace-nowrap">{label}</span> : null}
                  </div>
                );
              })}
            </div>

            {/* Weekday Rows + Day Cells */}
            <div className="flex items-start gap-2">
              <div className="flex flex-col gap-1.5 w-6 pt-0.5 select-none" aria-hidden="true">
                {WEEKDAY_AXIS.map((label, idx) => (
                  <span
                    key={idx}
                    className="h-4 sm:h-[18px] md:h-5 flex items-center text-[10px] font-medium text-[#75736A] dark:text-[#8D8A7F] leading-none"
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div
                className="flex items-start gap-1.5"
                role="grid"
                aria-label="Recent 14-week daily study activity heatmap"
              >
                {summary.weeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-1.5" role="row">
                    {week.map((day) => {
                      if (day.isFuture) {
                        return (
                          <div
                            key={day.dateKey}
                            aria-hidden="true"
                            className="w-4 h-4 sm:w-[18px] sm:h-[18px] md:w-5 md:h-5 rounded-[3px] opacity-0 pointer-events-none"
                          />
                        );
                      }

                      const isSelected = inspectedCell?.dateKey === day.dateKey;
                      const ariaText =
                        day.questionsSolved > 0
                          ? `${day.fullDateLabel}: ${day.questionsSolved} questions solved across ${day.sessionCount} session${day.sessionCount === 1 ? '' : 's'}`
                          : `${day.fullDateLabel}: No activity recorded`;

                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          onClick={() => setInspectedDateKey(day.dateKey)}
                          onMouseEnter={() => setInspectedDateKey(day.dateKey)}
                          onFocus={() => setInspectedDateKey(day.dateKey)}
                          aria-label={ariaText}
                          title={ariaText}
                          className={`w-4 h-4 sm:w-[18px] sm:h-[18px] md:w-5 md:h-5 rounded-[3px] border transition-transform duration-150 cursor-pointer focus-visible:outline-none ${
                            INTENSITY_CLASSES[day.intensity]
                          } ${
                            isSelected
                              ? 'ring-2 ring-[#18181B] dark:ring-[#F3F1EA] ring-offset-1 ring-offset-white dark:ring-offset-[#191B17] scale-105'
                              : day.isToday
                                ? 'ring-1 ring-[#B45309] dark:ring-[#FBBF24] ring-offset-1 ring-offset-white dark:ring-offset-[#191B17]'
                                : 'hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Day Readout & Intensity Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#EFECE5] dark:border-[#262924] text-xs">
          <div className="text-[#57564F] dark:text-[#A3A095] min-h-[18px]">
            {inspectedCell ? (
              <span>
                <strong className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  {inspectedCell.fullDateLabel}
                </strong>
                {inspectedCell.isToday ? ' (Today)' : ''}
                <span aria-hidden="true"> · </span>
                {inspectedCell.questionsSolved > 0 ? (
                  <>
                    <span className="font-mono font-medium text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                      {inspectedCell.questionsSolved} solved
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">
                      {inspectedCell.sessionCount}{' '}
                      {inspectedCell.sessionCount === 1 ? 'session' : 'sessions'}
                    </span>
                    {inspectedCell.isInCurrentStreak && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#B45309] dark:text-[#FBBF24] font-medium">
                          Active streak day
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span>No practice logged</span>
                )}
              </span>
            ) : (
              <span>Select any calendar day to inspect study activity</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={`w-3 h-3 rounded-[2px] border ${INTENSITY_CLASSES[level]}`}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </section>
  );
}
