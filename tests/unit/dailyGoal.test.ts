import { afterEach, describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import {
  clampDailyGoal,
  computeDailyGoalSummary,
  DAILY_GOAL_PRESETS,
  DEFAULT_DAILY_GOAL,
  loadDailyGoal,
  MAX_DAILY_GOAL,
  MIN_DAILY_GOAL,
  saveDailyGoal,
} from '../../src/utils/dailyGoal.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    },
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  if ('window' in globalThis) {
    delete (globalThis as { window?: unknown }).window;
  }
});

describe('Unit Tests: Daily Question Goal Planner', () => {
  it('defaults safely in SSR/Node and persists per-user targets within valid bounds', () => {
    expect(loadDailyGoal()).toBe(DEFAULT_DAILY_GOAL);
    expect(DAILY_GOAL_PRESETS).toEqual([8, 12, 20, 30]);
    expect(clampDailyGoal(1)).toBe(MIN_DAILY_GOAL);
    expect(clampDailyGoal(200)).toBe(MAX_DAILY_GOAL);

    installMockLocalStorage();
    expect(saveDailyGoal(20, 'student-1')).toBe(20);
    expect(loadDailyGoal('student-1')).toBe(20);
    expect(loadDailyGoal('student-2')).toBe(DEFAULT_DAILY_GOAL);
  });

  it('aggregates only today’s completed sessions and tracks partial vs completed goal progress', () => {
    const refDate = new Date(2026, 10, 28, 16, 0, 0);
    const yesterday = new Date(2026, 10, 27, 18, 0, 0);
    const todayMorning = new Date(2026, 10, 28, 9, 30, 0);
    const todayAfternoon = new Date(2026, 10, 28, 14, 15, 0);

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 24,
      totalCorrect: 19,
      sessions: [
        {
          id: 's3',
          timestamp: todayAfternoon.getTime(),
          mode: 'sprint',
          totalQuestions: 5,
          correctCount: 4,
          accuracy: 80,
          avgSeconds: 18,
          domainBreakdown: {},
        },
        {
          id: 's2',
          timestamp: todayMorning.getTime(),
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 4,
          correctCount: 3,
          accuracy: 75,
          avgSeconds: 22,
          domainBreakdown: {},
        },
        {
          id: 's1',
          timestamp: yesterday.getTime(),
          mode: 'diagnostic',
          totalQuestions: 15,
          correctCount: 12,
          accuracy: 80,
          avgSeconds: 25,
          domainBreakdown: {},
        },
      ],
    };

    const partial = computeDailyGoalSummary(progress, 12, refDate);
    expect(partial.solvedToday).toBe(9);
    expect(partial.correctToday).toBe(7);
    expect(partial.sessionsToday).toBe(2);
    expect(partial.accuracyToday).toBe(78);
    expect(partial.remainingQuestions).toBe(3);
    expect(partial.progressPct).toBe(75);
    expect(partial.goalMet).toBe(false);

    const completed = computeDailyGoalSummary(progress, 8, refDate);
    expect(completed.progressPct).toBe(100);
    expect(completed.remainingQuestions).toBe(0);
    expect(completed.goalMet).toBe(true);
    expect(completed.statusMessage).toContain('+1 extra question');
  });
});
