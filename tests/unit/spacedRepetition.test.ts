import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import {
  buildSpacedRepetitionPlan,
  getRecommendedReviewIntervalDays,
  loadSpacedRepetitionReviews,
  saveSpacedRepetitionReview,
  SPACED_REP_STORAGE_KEY,
} from '../../src/utils/spacedRepetition.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

const DAY_MS = 1000 * 60 * 60 * 24;

describe('Unit Tests: Spaced Repetition Planner', () => {
  it('handles storage reads and writes safely in non-browser environments', () => {
    expect(SPACED_REP_STORAGE_KEY).toBe('compass8_spaced_rep_reviews_v1');
    expect(loadSpacedRepetitionReviews()).toEqual({});
    expect(() => saveSpacedRepetitionReview('math::Ratio & Proportion', 1700000000000)).not.toThrow();
  });

  it('assigns shorter reinforcement intervals to struggling quadrants and 7-day intervals to mastered topics', () => {
    expect(getRecommendedReviewIntervalDays('Needs Concept Review')).toBe(3);
    expect(getRecommendedReviewIntervalDays('Rushed · Check Steps')).toBe(4);
    expect(getRecommendedReviewIntervalDays('Accurate · Build Speed')).toBe(5);
    expect(getRecommendedReviewIntervalDays('Mastered')).toBe(7);
  });

  it('flags concepts from a week ago and mastery gaps due today while scheduling fresh topics for later', () => {
    const now = Date.UTC(2026, 10, 28, 12, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 16,
      totalCorrect: 12,
      topicStats: {
        // Mastered 8 days ago -> 1-week retention check due today
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 4,
          totalSeconds: 60,
          targetSecondsTotal: 96,
          lastPracticed: now - 8 * DAY_MS,
        },
        // Struggling 7 days ago -> highest urgency due today
        'science::Light & Reflection': {
          topic: 'Light & Reflection',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 2, // 50% -> Needs Concept Review (3d interval)
          totalSeconds: 140,
          targetSecondsTotal: 100,
          lastPracticed: now - 7 * DAY_MS,
        },
        // Struggling 4 days ago -> due today (3d interval exceeded)
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 4,
          correct: 2, // 50% -> Needs Concept Review
          totalSeconds: 130,
          targetSecondsTotal: 100,
          lastPracticed: now - 4 * DAY_MS,
        },
        // Mastered 2 days ago -> upcoming in 5 days
        'mental::Number Series': {
          topic: 'Number Series',
          domain: 'mental',
          axis: 'logicalPatterns',
          attempts: 4,
          correct: 4,
          totalSeconds: 64,
          targetSecondsTotal: 96,
          lastPracticed: now - 2 * DAY_MS,
        },
      },
    };

    const plan = buildSpacedRepetitionPlan(progress, { now, limit: 6 });

    expect(plan.totalTrackedTopics).toBe(4);
    expect(plan.dueCount).toBe(3);
    expect(plan.weekOldDueCount).toBe(2);
    expect(plan.dueToday.map((item) => item.topic)).toEqual([
      'Light & Reflection',
      'Longitude & Time Zones',
      'Ratio & Proportion',
    ]);
    expect(plan.dueToday[0].status).toBe('due-week');
    expect(plan.dueToday[1].status).toBe('due-reinforce');
    expect(plan.dueToday[2].status).toBe('due-week');

    expect(plan.upcoming).toHaveLength(1);
    expect(plan.upcoming[0].topic).toBe('Number Series');
    expect(plan.upcoming[0].daysUntilDue).toBe(5);
    expect(plan.upcoming[0].conceptSheet.id).toBe('mental-number-series');
  });

  it('moves a topic out of Due Today and into Reviewed Today once marked reviewed', () => {
    const now = Date.UTC(2026, 10, 28, 15, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 4,
      totalCorrect: 4,
      topicStats: {
        'math::Linear Equations': {
          topic: 'Linear Equations',
          domain: 'math',
          axis: 'geometryAlgebra',
          attempts: 4,
          correct: 4,
          totalSeconds: 60,
          targetSecondsTotal: 100,
          lastPracticed: now - 8 * DAY_MS,
        },
      },
    };

    const before = buildSpacedRepetitionPlan(progress, { now });
    expect(before.dueCount).toBe(1);
    expect(before.reviewedTodayCount).toBe(0);

    const after = buildSpacedRepetitionPlan(progress, {
      now,
      manualReviews: {
        'math::Linear Equations': now - 1000 * 60 * 30, // 30 minutes ago today
      },
    });
    expect(after.dueCount).toBe(0);
    expect(after.reviewedTodayCount).toBe(1);
    expect(after.upcoming[0].reviewedToday).toBe(true);
    expect(after.upcoming[0].status).toBe('reviewed-today');
    expect(after.upcoming[0].daysUntilDue).toBe(7);
  });

  it('filters spaced repetition items by classTrack so Class 8 topics do not appear under Class 7', () => {
    const now = Date.UTC(2026, 10, 28, 15, 0, 0);
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 8,
      totalCorrect: 6,
      topicStats: {
        'math::Linear Equations': {
          topic: 'Linear Equations',
          domain: 'math',
          grade: 8,
          axis: 'geometryAlgebra',
          attempts: 4,
          correct: 3,
          totalSeconds: 80,
          targetSecondsTotal: 100,
          lastPracticed: now - 8 * DAY_MS,
        },
        'math::Simple Equations': {
          topic: 'Simple Equations',
          domain: 'math',
          grade: 7,
          axis: 'geometryAlgebra',
          attempts: 4,
          correct: 3,
          totalSeconds: 80,
          targetSecondsTotal: 100,
          lastPracticed: now - 8 * DAY_MS,
        },
      },
    };

    const class7Plan = buildSpacedRepetitionPlan(progress, { now, classTrack: 'class7' });
    expect(class7Plan.totalTrackedTopics).toBe(1);
    expect(class7Plan.dueToday[0].topic).toBe('Simple Equations');

    const class9Plan = buildSpacedRepetitionPlan(progress, { now, classTrack: 'class9' });
    expect(class9Plan.totalTrackedTopics).toBe(0);
  });
});
