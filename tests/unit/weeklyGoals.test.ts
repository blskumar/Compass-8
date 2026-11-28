import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionRecord, StudentProgress } from '../../src/types/aptitude';
import { getInitialProgress } from '../../src/utils/storage';
import {
  clampWeeklySessionGoal,
  computeWeeklyGoalsSummary,
  DEFAULT_WEEKLY_SESSIONS_GOAL,
  loadWeeklySessionGoal,
  saveWeeklySessionGoal,
} from '../../src/utils/weeklyGoals';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function makeSession(id: string, date: Date, totalQuestions = 8, correctCount = 6): SessionRecord {
  return {
    id,
    timestamp: date.getTime(),
    mode: 'domain',
    focusDomain: 'math',
    totalQuestions,
    correctCount,
    accuracy: Math.round((correctCount / totalQuestions) * 100),
    avgSeconds: 18,
    domainBreakdown: {
      math: { correct: correctCount, total: totalQuestions, avgSeconds: 18 },
    },
  };
}

describe('weeklyGoals utility', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createMemoryStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('persists and clamps weekly session targets per userId', () => {
    expect(loadWeeklySessionGoal('user-1')).toBe(DEFAULT_WEEKLY_SESSIONS_GOAL);
    expect(clampWeeklySessionGoal(0)).toBe(1);
    expect(clampWeeklySessionGoal(50)).toBe(21);

    saveWeeklySessionGoal(7, 'user-1');
    saveWeeklySessionGoal(3, 'user-2');

    expect(loadWeeklySessionGoal('user-1')).toBe(7);
    expect(loadWeeklySessionGoal('user-2')).toBe(3);
  });

  it('counts only sessions within the current Monday-Sunday week and builds 7 day slots', () => {
    // Saturday, Nov 28, 2026 -> week is Mon Nov 23 .. Sun Nov 29
    const refDate = new Date(2026, 10, 28, 14, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      sessions: [
        makeSession('prior-week', new Date(2026, 10, 22, 18, 0, 0), 10, 9), // Sunday prior week (excluded)
        makeSession('mon', new Date(2026, 10, 23, 10, 0, 0), 8, 6),
        makeSession('wed-1', new Date(2026, 10, 25, 11, 0, 0), 12, 10),
        makeSession('wed-2', new Date(2026, 10, 25, 19, 0, 0), 8, 8),
        makeSession('sat', new Date(2026, 10, 28, 9, 30, 0), 10, 8),
      ],
    };

    const summary = computeWeeklyGoalsSummary(progress, 5, refDate);
    expect(summary.weekStartKey).toBe('2026-11-23');
    expect(summary.weekEndKey).toBe('2026-11-29');
    expect(summary.completedSessions).toBe(4);
    expect(summary.remainingSessions).toBe(1);
    expect(summary.progressPct).toBe(80);
    expect(summary.goalMet).toBe(false);
    expect(summary.questionsThisWeek).toBe(38);
    expect(summary.avgAccuracyThisWeek).toBe(84);
    expect(summary.activeDaysCount).toBe(3);
    expect(summary.daysLeftInWeek).toBe(1);

    expect(summary.daySlots).toHaveLength(7);
    expect(summary.daySlots[0].sessionCount).toBe(1); // Mon
    expect(summary.daySlots[2].sessionCount).toBe(2); // Wed
    expect(summary.daySlots[5].isToday).toBe(true); // Sat
    expect(summary.daySlots[6].isFuture).toBe(true); // Sun
  });

  it('caps progressPct at 100 and marks goalMet when target is exceeded', () => {
    const refDate = new Date(2026, 10, 28, 12, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      sessions: [
        makeSession('s1', new Date(2026, 10, 24, 10, 0, 0)),
        makeSession('s2', new Date(2026, 10, 25, 10, 0, 0)),
        makeSession('s3', new Date(2026, 10, 26, 10, 0, 0)),
        makeSession('s4', new Date(2026, 10, 28, 10, 0, 0)),
      ],
    };

    const summary = computeWeeklyGoalsSummary(progress, 3, refDate);
    expect(summary.completedSessions).toBe(4);
    expect(summary.remainingSessions).toBe(0);
    expect(summary.progressPct).toBe(100);
    expect(summary.goalMet).toBe(true);
    expect(summary.statusMessage).toContain('+1 bonus session');
  });
});
