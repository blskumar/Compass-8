import { describe, expect, it } from 'vitest';
import type { SessionRecord, StudentProgress } from '../../src/types/aptitude';
import { getInitialProgress } from '../../src/utils/storage';
import { computeFocusStreaksSummary } from '../../src/utils/focusStreaks';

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

describe('focusStreaks utility', () => {
  it('returns an inactive 0-day streak for a fresh profile', () => {
    const refDate = new Date(2026, 10, 28, 10, 0, 0);
    const summary = computeFocusStreaksSummary(getInitialProgress(), refDate);

    expect(summary.currentStreak).toBe(0);
    expect(summary.bestStreak).toBe(0);
    expect(summary.streakState).toBe('inactive');
    expect(summary.practicedToday).toBe(false);
    expect(summary.nextMilestoneDays).toBe(3);
    expect(summary.daysToNextMilestone).toBe(3);
    expect(summary.recentDays).toHaveLength(14);
    expect(summary.recentDays[13].isToday).toBe(true);
    expect(summary.activeDaysLast14).toBe(0);
  });

  it('marks streak as secured when a session is completed today and counts consecutive prior days', () => {
    const refDate = new Date(2026, 10, 28, 15, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 4,
      lastActiveDate: '2026-11-28',
      sessions: [
        makeSession('s-today-1', new Date(2026, 10, 28, 9, 0, 0), 10, 8),
        makeSession('s-today-2', new Date(2026, 10, 28, 12, 0, 0), 6, 5),
        makeSession('s-d2', new Date(2026, 10, 27, 17, 0, 0), 8, 7),
        makeSession('s-d3', new Date(2026, 10, 26, 19, 0, 0), 8, 6),
        makeSession('s-d4', new Date(2026, 10, 25, 16, 0, 0), 8, 6),
        makeSession('s-gap', new Date(2026, 10, 22, 16, 0, 0), 8, 6),
      ],
    };

    const summary = computeFocusStreaksSummary(progress, refDate);

    expect(summary.currentStreak).toBe(4);
    expect(summary.bestStreak).toBe(4);
    expect(summary.streakState).toBe('secured');
    expect(summary.practicedToday).toBe(true);
    expect(summary.sessionsToday).toBe(2);
    expect(summary.questionsToday).toBe(16);
    expect(summary.nextMilestoneDays).toBe(7);
    expect(summary.daysToNextMilestone).toBe(3);
    expect(summary.activeDaysLast14).toBe(5);
    expect(summary.recentDays.filter((d) => d.isInCurrentStreak)).toHaveLength(4);
  });

  it('marks streak as at-risk when last active yesterday and resets active streak when missed 2+ days', () => {
    const refDate = new Date(2026, 10, 28, 11, 0, 0);

    const yesterdayActive: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 5,
      lastActiveDate: '2026-11-27',
      sessions: [
        makeSession('s-y', new Date(2026, 10, 27, 18, 0, 0), 12, 10),
      ],
    };

    const atRisk = computeFocusStreaksSummary(yesterdayActive, refDate);
    expect(atRisk.currentStreak).toBe(5);
    expect(atRisk.streakState).toBe('at-risk');
    expect(atRisk.practicedToday).toBe(false);
    expect(atRisk.statusHeadline).toContain('5-day streak');
    expect(atRisk.statusDescription).toContain('6 consecutive days');

    const lapsedProfile: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 6,
      lastActiveDate: '2026-11-25',
      sessions: [
        makeSession('s-old', new Date(2026, 10, 25, 18, 0, 0), 10, 8),
      ],
    };

    const lapsed = computeFocusStreaksSummary(lapsedProfile, refDate);
    expect(lapsed.currentStreak).toBe(0);
    expect(lapsed.previousStreak).toBe(6);
    expect(lapsed.bestStreak).toBe(6);
    expect(lapsed.streakState).toBe('inactive');
  });
});
