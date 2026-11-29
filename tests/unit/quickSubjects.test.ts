import { describe, expect, it } from 'vitest';
import { DomainId, StudentProgress } from '../../src/types/aptitude';
import { buildDefaultGuestBoard } from '../../src/utils/communityChallenges';
import { selectQuickStudyTopics } from '../../src/utils/quickStudy';
import {
  filterChallengesBySubject,
  filterSpacedPlanBySubject,
  getQuickSubjectMetrics,
  QUICK_SUBJECT_OPTIONS,
} from '../../src/utils/quickSubjects';
import { buildSpacedRepetitionPlan } from '../../src/utils/spacedRepetition';

function createSampleProgress(): StudentProgress {
  const tenDaysAgo = Date.now() - 10 * 24 * 60 * 60 * 1000;
  return {
    totalSolved: 24,
    totalCorrect: 18,
    bestSprintScore: 9,
    streakDays: 3,
    lastActiveDate: '2026-11-29',
    topicStats: {
      'math::Ratio & Proportion': {
        topic: 'Ratio & Proportion',
        domain: 'math',
        axis: 'quantitative',
        grade: 8,
        attempts: 6,
        correct: 3,
        totalSeconds: 180,
        targetSecondsTotal: 150,
        lastPracticed: tenDaysAgo,
      },
      'science::Force & Pressure': {
        topic: 'Force & Pressure',
        domain: 'science',
        axis: 'scientificInquiry',
        grade: 8,
        attempts: 6,
        correct: 5,
        totalSeconds: 120,
        targetSecondsTotal: 150,
        lastPracticed: tenDaysAgo,
      },
      'social::Longitude & Time Zones': {
        topic: 'Longitude & Time Zones',
        domain: 'social',
        axis: 'socialData',
        grade: 8,
        attempts: 6,
        correct: 4,
        totalSeconds: 160,
        targetSecondsTotal: 150,
        lastPracticed: tenDaysAgo,
      },
      'mental::Number Series': {
        topic: 'Number Series',
        domain: 'mental',
        axis: 'logicalPatterns',
        grade: 8,
        attempts: 6,
        correct: 6,
        totalSeconds: 100,
        targetSecondsTotal: 150,
        lastPracticed: tenDaysAgo,
      },
    },
    sessions: [],
  };
}

describe('Quick Subjects navigation & filtering helpers', () => {
  it('exposes All Subjects followed by Math, Science, Social Studies, and Mental Ability', () => {
    expect(QUICK_SUBJECT_OPTIONS.map((opt) => opt.id)).toEqual([
      'all',
      'math',
      'science',
      'social',
      'mental',
    ]);
    expect(QUICK_SUBJECT_OPTIONS.map((opt) => opt.label)).toEqual([
      'All Subjects',
      'Math',
      'Science',
      'Social Studies',
      'Mental Ability',
    ]);
  });

  it('filters Quick Study topics strictly to the active subject', () => {
    const progress = createSampleProgress();
    const subjects: DomainId[] = ['math', 'science', 'social', 'mental'];

    for (const domain of subjects) {
      const selection = selectQuickStudyTopics(progress, 'class8', [8], {
        domainFilter: domain,
        rng: () => 0.42,
      });

      expect(selection.topics.length).toBeGreaterThan(0);
      expect(selection.topics.every((item) => item.domain === domain)).toBe(true);
    }
  });

  it('filters Community Challenges strictly to the selected subject', () => {
    const board = buildDefaultGuestBoard('2026-11');
    expect(filterChallengesBySubject(board.challenges, 'all')).toHaveLength(
      board.challenges.length
    );

    const mathOnly = filterChallengesBySubject(board.challenges, 'math');
    expect(mathOnly.every((challenge) => challenge.domain === 'math')).toBe(true);

    const scienceOnly = filterChallengesBySubject(board.challenges, 'science');
    expect(scienceOnly.every((challenge) => challenge.domain === 'science')).toBe(true);
  });

  it('filters Spaced Repetition plan items and recalculates counts per subject', () => {
    const progress = createSampleProgress();
    const fullPlan = buildSpacedRepetitionPlan(progress, {
      limit: 20,
      classTrack: 'class8',
      combinedGrades: [8],
    });

    expect(fullPlan.totalTrackedTopics).toBe(4);

    const socialPlan = filterSpacedPlanBySubject(fullPlan, 'social');
    expect(socialPlan.totalTrackedTopics).toBe(1);
    expect([...socialPlan.dueToday, ...socialPlan.upcoming].every((i) => i.domain === 'social')).toBe(
      true
    );
  });

  it('computes domain accuracy, solved count, and class topic totals accurately', () => {
    const progress = createSampleProgress();
    const mathMetrics = getQuickSubjectMetrics(progress, 'math', 'class8', [8]);

    expect(mathMetrics.solved).toBe(6);
    expect(mathMetrics.accuracy).toBe(50);
    expect(mathMetrics.classTopicCount).toBeGreaterThan(0);
    expect(mathMetrics.meta.id).toBe('math');
  });
});
