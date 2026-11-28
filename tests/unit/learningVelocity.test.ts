import { describe, expect, it } from 'vitest';
import { getAllTopicCatalog } from '../../src/data/questionEngine.ts';
import type { StudentProgress } from '../../src/types/aptitude.ts';
import {
  analyzeAllLearningVelocities,
  analyzeDomainVelocity,
  formatEstimatedDuration,
} from '../../src/utils/learningVelocity.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('Learning Velocity & Domain Mastery Forecast', () => {
  it('formats duration labels cleanly across day, week, and month thresholds', () => {
    expect(formatEstimatedDuration(null)).toBe('Needs baseline');
    expect(formatEstimatedDuration(0)).toBe('Mastered');
    expect(formatEstimatedDuration(1)).toBe('~1 day');
    expect(formatEstimatedDuration(6)).toBe('~6 days');
    expect(formatEstimatedDuration(14)).toBe('~2 weeks');
    expect(formatEstimatedDuration(62)).toBe('~2 months');
  });

  it('reports not-started baseline state for domains with zero solved questions', () => {
    const empty = getInitialProgress();
    const summary = analyzeAllLearningVelocities(empty, new Date('2026-11-27T12:00:00Z'));

    expect(summary.overallQuestionsPerWeek).toBe(0);
    expect(summary.domains.math.status).toBe('not-started');
    expect(summary.domains.math.estimatedDaysToMastery).toBeNull();
    expect(summary.domains.math.estimatedTimeLabel).toBe('Needs baseline');
    expect(summary.domains.math.estimatedQuestionsRemaining).toBe(18); // 6 math topics * 3
  });

  it('estimates shorter mastery time for faster historical completion pace and detects mastered domains', () => {
    const refDate = new Date('2026-11-27T12:00:00Z');
    const now = refDate.getTime();
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 48,
      totalCorrect: 40,
      sessions: [
        // 3 Math-focused drills over 14 days (24 math questions -> 12 Q/wk, ~1.7 Q/day)
        {
          id: 's1',
          timestamp: now - 13 * DAY_MS,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 7,
          accuracy: 88,
          avgSeconds: 22,
          domainBreakdown: { math: { correct: 7, total: 8, avgSeconds: 22 } },
        },
        {
          id: 's2',
          timestamp: now - 6 * DAY_MS,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 7,
          accuracy: 88,
          avgSeconds: 20,
          domainBreakdown: { math: { correct: 7, total: 8, avgSeconds: 20 } },
        },
        {
          id: 's3',
          timestamp: now - 1 * DAY_MS,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 8,
          accuracy: 100,
          avgSeconds: 18,
          domainBreakdown: { math: { correct: 8, total: 8, avgSeconds: 18 } },
        },
        // 1 light Science drill (8 science questions -> 4 Q/wk)
        {
          id: 's4',
          timestamp: now - 4 * DAY_MS,
          mode: 'domain',
          focusDomain: 'science',
          totalQuestions: 8,
          correctCount: 5,
          accuracy: 63,
          avgSeconds: 26,
          domainBreakdown: { science: { correct: 5, total: 8, avgSeconds: 26 } },
        },
      ],
      topicStats: {
        // 3 of 6 Math topics already mastered
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 6,
          correct: 5,
          totalSeconds: 120,
          targetSecondsTotal: 150,
          lastPracticed: now - 1 * DAY_MS,
        },
        'math::Percentages & Profit-Loss': {
          topic: 'Percentages & Profit-Loss',
          domain: 'math',
          axis: 'quantitative',
          attempts: 6,
          correct: 5,
          totalSeconds: 120,
          targetSecondsTotal: 150,
          lastPracticed: now - 1 * DAY_MS,
        },
        'math::Linear Equations': {
          topic: 'Linear Equations',
          domain: 'math',
          axis: 'geometryAlgebra',
          attempts: 6,
          correct: 5,
          totalSeconds: 120,
          targetSecondsTotal: 150,
          lastPracticed: now - 6 * DAY_MS,
        },
        // Science has 1 struggling topic (<60%) and 5 unstarted
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 2,
          totalSeconds: 110,
          targetSecondsTotal: 100,
          lastPracticed: now - 4 * DAY_MS,
        },
      },
    };

    // Mark all Mental Ability topics as Mastered to test mastered domain detection
    const mentalTopics = getAllTopicCatalog().filter((t) => t.domain === 'mental');
    for (const item of mentalTopics) {
      progress.topicStats[`mental::${item.topic}`] = {
        topic: item.topic,
        domain: 'mental',
        axis: 'logicalPatterns',
        attempts: 4,
        correct: 4,
        totalSeconds: 70,
        targetSecondsTotal: 100,
        lastPracticed: now - 2 * DAY_MS,
      };
    }

    const mathEst = analyzeDomainVelocity(progress, 'math', refDate);
    const scienceEst = analyzeDomainVelocity(progress, 'science', refDate);
    const mentalEst = analyzeDomainVelocity(progress, 'mental', refDate);

    expect(mathEst.status).toBe('steady');
    expect(mathEst.masteredTopics).toBe(3);
    expect(mathEst.estimatedQuestionsRemaining).toBe(9);
    expect(mathEst.questionsPerWeek).toBeGreaterThan(scienceEst.questionsPerWeek);
    expect(mathEst.estimatedDaysToMastery).toBeLessThan(scienceEst.estimatedDaysToMastery!);

    expect(scienceEst.status).toBe('light');
    expect(scienceEst.estimatedQuestionsRemaining).toBe(19); // 1 topic*4 + 5 topics*3

    expect(mentalEst.status).toBe('mastered');
    expect(mentalEst.estimatedDaysToMastery).toBe(0);
    expect(mentalEst.estimatedTimeLabel).toBe('Mastered');
  });
});
