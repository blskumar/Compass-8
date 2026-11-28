import { describe, expect, it } from 'vitest';
import {
  buildStreakHeatmap,
  classifyActivityIntensity,
  formatDateKey,
} from '../../src/utils/streakHeatmap.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import type { StudentProgress } from '../../src/types/aptitude.ts';

describe('Unit Tests: Daily Learning Streak & Activity Heatmap', () => {
  it('builds a 14-week calendar grid with zero active days for a fresh profile', () => {
    const refDate = new Date(2026, 10, 27, 14, 0, 0); // Fri Nov 27, 2026
    const summary = buildStreakHeatmap(getInitialProgress(), 14, refDate);

    expect(summary.weeks).toHaveLength(14);
    expect(summary.weeks.every((w) => w.length === 7)).toBe(true);
    expect(summary.currentStreak).toBe(0);
    expect(summary.activeDaysInWindow).toBe(0);
    expect(summary.totalQuestionsInWindow).toBe(0);
    expect(summary.practicedToday).toBe(false);
    expect(summary.todayKey).toBe('2026-11-27');

    const lastWeek = summary.weeks[summary.weeks.length - 1];
    // Fri is index 5; Sat (index 6) should be marked future
    expect(lastWeek[5].isToday).toBe(true);
    expect(lastWeek[5].isFuture).toBe(false);
    expect(lastWeek[6].isFuture).toBe(true);
  });

  it('aggregates multiple sessions on the same day and assigns intensity levels accurately', () => {
    const refDate = new Date(2026, 10, 27, 16, 0, 0);
    const todayTs = new Date(2026, 10, 27, 10, 30, 0).getTime();
    const twoDaysAgoTs = new Date(2026, 10, 25, 18, 0, 0).getTime();

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 22,
      totalCorrect: 18,
      streakDays: 1,
      lastActiveDate: '2026-11-27',
      sessions: [
        {
          id: 's1',
          timestamp: todayTs,
          mode: 'diagnostic',
          totalQuestions: 12,
          correctCount: 10,
          accuracy: 83,
          avgSeconds: 18,
          domainBreakdown: {},
        },
        {
          id: 's2',
          timestamp: todayTs + 3600_000,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 7,
          accuracy: 88,
          avgSeconds: 16,
          domainBreakdown: {},
        },
        {
          id: 's3',
          timestamp: twoDaysAgoTs,
          mode: 'sprint',
          totalQuestions: 2,
          correctCount: 1,
          accuracy: 50,
          avgSeconds: 12,
          domainBreakdown: {},
        },
      ],
    };

    const summary = buildStreakHeatmap(progress, 14, refDate);
    expect(summary.practicedToday).toBe(true);
    expect(summary.activeDaysInWindow).toBe(2);
    expect(summary.totalQuestionsInWindow).toBe(22);

    const flatDays = summary.weeks.flat();
    const todayCell = flatDays.find((d) => d.dateKey === formatDateKey(refDate));
    const twoDaysAgoCell = flatDays.find((d) => d.dateKey === '2026-11-25');

    expect(todayCell?.questionsSolved).toBe(20);
    expect(todayCell?.sessionCount).toBe(2);
    expect(todayCell?.intensity).toBe(4);
    expect(todayCell?.isInCurrentStreak).toBe(true);

    expect(twoDaysAgoCell?.questionsSolved).toBe(2);
    expect(twoDaysAgoCell?.intensity).toBe(1);
    expect(twoDaysAgoCell?.isInCurrentStreak).toBe(false);
  });

  it('backfills consecutive streak days ending on lastActiveDate and prompts when last active yesterday', () => {
    const refDate = new Date(2026, 10, 27, 12, 0, 0);
    const yesterdayKey = '2026-11-26';

    const progress: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 5,
      lastActiveDate: yesterdayKey,
      sessions: [
        {
          id: 's-yday',
          timestamp: new Date(2026, 10, 26, 15, 0, 0).getTime(),
          mode: 'domain',
          focusDomain: 'mental',
          totalQuestions: 8,
          correctCount: 7,
          accuracy: 88,
          avgSeconds: 15,
          domainBreakdown: {},
        },
      ],
    };

    const summary = buildStreakHeatmap(progress, 14, refDate);
    expect(summary.currentStreak).toBe(5);
    expect(summary.practicedToday).toBe(false);
    expect(summary.activeDaysInWindow).toBe(5);
    expect(summary.streakStatusMessage).toContain('reach 6 days');

    const flatDays = summary.weeks.flat();
    const streakKeys = ['2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26'];
    for (const key of streakKeys) {
      const cell = flatDays.find((d) => d.dateKey === key);
      expect(cell?.isInCurrentStreak).toBe(true);
      expect(cell?.intensity).toBeGreaterThanOrEqual(1);
    }
  });

  it('classifies activity intensity thresholds cleanly', () => {
    expect(classifyActivityIntensity(0, false)).toBe(0);
    expect(classifyActivityIntensity(3, true)).toBe(1);
    expect(classifyActivityIntensity(7, true)).toBe(2);
    expect(classifyActivityIntensity(12, true)).toBe(3);
    expect(classifyActivityIntensity(18, true)).toBe(4);
  });
});
