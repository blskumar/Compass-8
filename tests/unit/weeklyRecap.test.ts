import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude';
import { buildWeeklyActivityRecap, formatStudyHoursDecimal } from '../../src/utils/weeklyRecap';

function createEmptyProgress(): StudentProgress {
  return {
    totalSolved: 0,
    totalCorrect: 0,
    bestSprintScore: 0,
    streakDays: 0,
    lastActiveDate: '',
    topicStats: {},
    sessions: [],
  };
}

describe('weekly activity recap utility', () => {
  const fixedNow = new Date(2026, 10, 29, 14, 30, 0); // Nov 29, 2026 14:30 local
  const dayMs = 24 * 60 * 60 * 1000;

  it('formats study hours cleanly across zero, short, and multi-hour durations', () => {
    expect(formatStudyHoursDecimal(0)).toBe('0.0 hrs');
    expect(formatStudyHoursDecimal(120)).toBe('<0.1 hrs');
    expect(formatStudyHoursDecimal(1800)).toBe('0.5 hrs');
    expect(formatStudyHoursDecimal(5400)).toBe('1.5 hrs');
  });

  it('returns a clean empty recap when no activity occurred in the last 7 days', () => {
    const progress = createEmptyProgress();
    // Session from 10 days ago should be excluded from the rolling 7-day window
    progress.sessions.push({
      id: 'old-session',
      timestamp: fixedNow.getTime() - 10 * dayMs,
      mode: 'diagnostic',
      totalQuestions: 12,
      correctCount: 10,
      accuracy: 83,
      avgSeconds: 30,
      domainBreakdown: {
        math: { correct: 3, total: 3, avgSeconds: 30 },
      },
    });

    const recap = buildWeeklyActivityRecap(progress, fixedNow);
    expect(recap.completedChallenges).toBe(0);
    expect(recap.totalStudySeconds).toBe(0);
    expect(recap.studyHoursDecimal).toBe('0.0 hrs');
    expect(recap.activeDaysCount).toBe(0);
    expect(recap.dailySlots).toHaveLength(7);
    expect(recap.dailySlots[6].isToday).toBe(true);
    expect(recap.achievedMilestones).toHaveLength(0);
    expect(recap.weeklyAccuracy).toBeNull();
  });

  it('aggregates study hours, completed challenges, subject breakdown, and milestones over the last 7 days', () => {
    const progress = createEmptyProgress();
    progress.streakDays = 5;
    progress.totalSolved = 34;
    progress.totalCorrect = 30;
    progress.bestSprintScore = 9;

    // Day 0 (Today): 12-question diagnostic (10m total = 600s)
    progress.sessions.push({
      id: 'sess-today',
      timestamp: fixedNow.getTime() - 60 * 60 * 1000,
      mode: 'diagnostic',
      totalQuestions: 12,
      correctCount: 11,
      accuracy: 92,
      avgSeconds: 50,
      domainBreakdown: {
        math: { correct: 3, total: 3, avgSeconds: 45 },
        science: { correct: 3, total: 3, avgSeconds: 50 },
        mental: { correct: 3, total: 3, avgSeconds: 40 },
        social: { correct: 2, total: 3, avgSeconds: 65 },
      },
    });

    // 2 days ago: Focused Math Drill (12 questions * 100s = 1200s = 20m)
    progress.sessions.push({
      id: 'sess-2d',
      timestamp: fixedNow.getTime() - 2 * dayMs,
      mode: 'domain',
      focusDomain: 'math',
      totalQuestions: 12,
      correctCount: 10,
      accuracy: 83,
      avgSeconds: 100,
      domainBreakdown: {
        math: { correct: 10, total: 12, avgSeconds: 100 },
      },
    });

    // 5 days ago: 90-second speed sprint (90s)
    progress.sessions.push({
      id: 'sess-5d',
      timestamp: fixedNow.getTime() - 5 * dayMs,
      mode: 'sprint',
      focusDomain: 'mental',
      totalQuestions: 10,
      correctCount: 9,
      accuracy: 90,
      avgSeconds: 9,
      domainBreakdown: {
        mental: { correct: 9, total: 10, avgSeconds: 9 },
      },
    });

    // Out-of-window session (8 days ago) must be ignored
    progress.sessions.push({
      id: 'sess-8d-old',
      timestamp: fixedNow.getTime() - 8 * dayMs,
      mode: 'domain',
      focusDomain: 'social',
      totalQuestions: 10,
      correctCount: 4,
      accuracy: 40,
      avgSeconds: 60,
      domainBreakdown: {
        social: { correct: 4, total: 10, avgSeconds: 60 },
      },
    });

    progress.topicStats['math::Ratio & Proportion'] = {
      topic: 'Ratio & Proportion',
      domain: 'math',
      axis: 'quantitative',
      attempts: 4,
      correct: 4,
      totalSeconds: 60,
      targetSecondsTotal: 100,
      lastPracticed: fixedNow.getTime() - dayMs,
    };

    const recap = buildWeeklyActivityRecap(progress, fixedNow);

    expect(recap.completedChallenges).toBe(3);
    expect(recap.diagnosticsCompleted).toBe(1);
    expect(recap.drillsCompleted).toBe(1);
    expect(recap.sprintsCompleted).toBe(1);
    expect(recap.questionsSolved).toBe(34);
    expect(recap.questionsCorrect).toBe(30);
    expect(recap.weeklyAccuracy).toBe(88);
    expect(recap.activeDaysCount).toBe(3);
    expect(recap.totalStudySeconds).toBe(600 + 1200 + 90);
    expect(recap.studyHoursDecimal).toBe('0.5 hrs');
    expect(recap.domainBreakdown.length).toBe(4);

    const milestoneIds = recap.achievedMilestones.map((m) => m.id);
    expect(milestoneIds).toContain('weekly-streak-active');
    expect(milestoneIds).toContain('weekly-perfect-math');
    expect(milestoneIds).toContain('weekly-topic-math-Ratio & Proportion');
    expect(milestoneIds).toContain('weekly-high-precision');
    expect(milestoneIds).toContain('weekly-multi-subject');
    expect(milestoneIds).toContain('weekly-sprint-run');
  });
});
