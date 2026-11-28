import { describe, expect, it } from 'vitest';
import { getInitialProgress } from '../../src/utils/storage';
import {
  buildMonthlyConsistencyHeatmap,
  classifyMonthlyIntensity,
} from '../../src/utils/consistencyHeatmap';
import { StudentProgress } from '../../src/types/aptitude';

describe('consistencyHeatmap', () => {
  it('classifies monthly intensity across question volume thresholds', () => {
    expect(classifyMonthlyIntensity(0, false)).toBe(0);
    expect(classifyMonthlyIntensity(1, true)).toBe(1);
    expect(classifyMonthlyIntensity(4, true)).toBe(1);
    expect(classifyMonthlyIntensity(5, true)).toBe(2);
    expect(classifyMonthlyIntensity(9, true)).toBe(2);
    expect(classifyMonthlyIntensity(10, true)).toBe(3);
    expect(classifyMonthlyIntensity(17, true)).toBe(3);
    expect(classifyMonthlyIntensity(18, true)).toBe(4);
    expect(classifyMonthlyIntensity(32, true)).toBe(4);
  });

  it('builds a full calendar grid scoped strictly to the current month with accurate weekday offsets', () => {
    // Nov 2026 starts on Sunday (offset 0) and has 30 days -> 5 week rows
    const refNov = new Date(2026, 10, 15, 10, 0, 0);
    const novSummary = buildMonthlyConsistencyHeatmap(getInitialProgress(), refNov);

    expect(novSummary.monthLabel).toBe('November 2026');
    expect(novSummary.daysInMonth).toBe(30);
    expect(novSummary.days).toHaveLength(30);
    expect(novSummary.days[0].weekdayIndex).toBe(0); // Nov 1 2026 is Sunday
    expect(novSummary.days[0].weekRowIndex).toBe(0);
    expect(novSummary.elapsedDaysCount).toBe(15);
    expect(novSummary.days[14].isToday).toBe(true);
    expect(novSummary.days[14].isFuture).toBe(false);
    expect(novSummary.days[15].isFuture).toBe(true);

    // Feb 2024 is a leap year with 29 days
    const refFebLeap = new Date(2024, 1, 20, 12, 0, 0);
    const febSummary = buildMonthlyConsistencyHeatmap(getInitialProgress(), refFebLeap);
    expect(febSummary.daysInMonth).toBe(29);
    expect(febSummary.days).toHaveLength(29);
  });

  it('aggregates current-month sessions, ignores prior-month sessions, and computes peak & consistency', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 2,
      lastActiveDate: '2026-11-10',
      sessions: [
        {
          id: 'prev-month',
          timestamp: new Date(2026, 9, 28, 15, 0, 0).getTime(), // Oct 28 (previous month)
          mode: 'diagnostic',
          totalQuestions: 20,
          correctCount: 16,
          accuracy: 80,
          avgSeconds: 18,
          domainBreakdown: {},
        },
        {
          id: 'nov-10-a',
          timestamp: new Date(2026, 10, 10, 9, 30, 0).getTime(),
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 7,
          accuracy: 88,
          avgSeconds: 20,
          domainBreakdown: {},
        },
        {
          id: 'nov-10-b',
          timestamp: new Date(2026, 10, 10, 18, 0, 0).getTime(),
          mode: 'sprint',
          totalQuestions: 12,
          correctCount: 10,
          accuracy: 83,
          avgSeconds: 10,
          domainBreakdown: {},
        },
        {
          id: 'nov-04',
          timestamp: new Date(2026, 10, 4, 14, 0, 0).getTime(),
          mode: 'diagnostic',
          totalQuestions: 6,
          correctCount: 5,
          accuracy: 83,
          avgSeconds: 25,
          domainBreakdown: {},
        },
      ],
    };

    const ref = new Date(2026, 10, 10, 20, 0, 0); // Nov 10 (10 elapsed days)
    const summary = buildMonthlyConsistencyHeatmap(progress, ref);

    // Active days: Nov 4 (session), Nov 9 (streak fallback), Nov 10 (2 sessions) = 3 active days
    expect(summary.activeDaysCount).toBe(3);
    expect(summary.elapsedDaysCount).toBe(10);
    expect(summary.consistencyPct).toBe(30);
    // Total solved: Nov 4 (6) + Nov 9 fallback (1) + Nov 10 (8+12=20) = 27 (Oct 28 excluded!)
    expect(summary.totalQuestions).toBe(27);
    expect(summary.peakDay?.dateKey).toBe('2026-11-10');
    expect(summary.peakDay?.questionsSolved).toBe(20);
    expect(summary.peakDay?.intensity).toBe(4);
    expect(summary.peakDay?.accuracyPct).toBe(85);
    expect(summary.practicedToday).toBe(true);
  });
});
