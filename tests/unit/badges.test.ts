import { describe, expect, it } from 'vitest';
import { getAllTopicCatalog } from '../../src/data/questionEngine.ts';
import {
  CORE_BADGE_COUNT,
  DOMAIN_EXPERT_MIN_ATTEMPTS,
  detectNewlyUnlockedBadges,
  evaluateBadges,
  evaluateCoreBadges,
  evaluateDomainExpertBadges,
  getDomainExpertBadgeId,
  getNextClosestBadge,
} from '../../src/utils/badges.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import type { StudentProgress } from '../../src/types/aptitude.ts';

describe('Unit Tests: Achievement Badges System', () => {
  it('starts with all core and Domain Expert virtual badges locked for a fresh student profile', () => {
    const initial = getInitialProgress();
    const coreBadges = evaluateCoreBadges(initial);
    const domainExpertBadges = evaluateDomainExpertBadges(initial);
    const allBadges = evaluateBadges(initial);

    expect(coreBadges).toHaveLength(CORE_BADGE_COUNT);
    expect(domainExpertBadges).toHaveLength(getAllTopicCatalog().length);
    expect(allBadges).toHaveLength(CORE_BADGE_COUNT + getAllTopicCatalog().length);
    expect(allBadges.every((b) => !b.unlocked)).toBe(true);
  });

  it('unlocks 5-Day Study Streak, Baseline Explorer, and Mental Speed Sprinter at exact thresholds', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      streakDays: 5,
      bestSprintScore: 9,
      sessions: [
        {
          id: 'sess-diag-1',
          timestamp: Date.now(),
          mode: 'diagnostic',
          totalQuestions: 12,
          correctCount: 10,
          accuracy: 83,
          avgSeconds: 20,
          domainBreakdown: {
            math: { correct: 3, total: 3, avgSeconds: 18 },
            mental: { correct: 2, total: 3, avgSeconds: 22 },
            science: { correct: 3, total: 3, avgSeconds: 20 },
            social: { correct: 2, total: 3, avgSeconds: 24 },
          },
        },
      ],
    };

    const byId = Object.fromEntries(evaluateBadges(progress).map((b) => [b.id, b]));
    expect(byId['first-diagnostic'].unlocked).toBe(true);
    expect(byId['five-day-streak'].unlocked).toBe(true);
    expect(byId['weekly-consistency-streak'].unlocked).toBe(false);
    expect(byId['sprint-ace'].unlocked).toBe(true);
    expect(byId['perfect-math'].unlocked).toBe(true);
    expect(byId['perfect-science'].unlocked).toBe(true);
    expect(byId['perfect-mental'].unlocked).toBe(false);
    expect(byId['perfect-social'].unlocked).toBe(false);
  });

  it('unlocks 10 Math Problems Solved, 10 Logic Puzzles Solved, Quarter-Century Scholar, and Weekly Consistency Streak', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 25,
      totalCorrect: 21,
      streakDays: 7,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 6,
          correct: 5,
          totalSeconds: 110,
          targetSecondsTotal: 150,
          lastPracticed: Date.now(),
        },
        'math::Linear Equations': {
          topic: 'Linear Equations',
          domain: 'math',
          axis: 'geometryAlgebra',
          attempts: 4,
          correct: 4,
          totalSeconds: 80,
          targetSecondsTotal: 100,
          lastPracticed: Date.now(),
        },
        'mental::Number Series': {
          topic: 'Number Series',
          domain: 'mental',
          axis: 'logicalPatterns',
          attempts: 10,
          correct: 8,
          totalSeconds: 180,
          targetSecondsTotal: 200,
          lastPracticed: Date.now(),
        },
      },
    };

    const byId = Object.fromEntries(evaluateBadges(progress).map((b) => [b.id, b]));
    expect(byId['math-10-solved'].unlocked).toBe(true);
    expect(byId['math-10-solved'].progressLabel).toBe('10 / 10 solved');
    expect(byId['mental-10-solved'].unlocked).toBe(true);
    expect(byId['total-25-solved'].unlocked).toBe(true);
    expect(byId['weekly-consistency-streak'].unlocked).toBe(true);
    expect(byId['weekly-consistency-streak'].progressLabel).toBe('7 / 7 days');

    const linearExpertId = getDomainExpertBadgeId('math', 'Linear Equations');
    expect(byId[linearExpertId].unlocked).toBe(true);
    expect(byId[linearExpertId].category).toBe('Domain Expert');
    expect(byId[linearExpertId].progressLabel).toBe('100% mastery (4/4)');
  });

  it('triggers Domain Expert badge only upon achieving 100% mastery across minimum attempts in a sub-topic', () => {
    const oneCorrect: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 1,
      totalCorrect: 1,
      topicStats: {
        'science::Light & Reflection': {
          topic: 'Light & Reflection',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 1,
          correct: 1,
          totalSeconds: 20,
          targetSecondsTotal: 30,
          lastPracticed: Date.now(),
        },
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 3,
          correct: 2,
          totalSeconds: 70,
          targetSecondsTotal: 90,
          lastPracticed: Date.now(),
        },
      },
    };

    const lightExpertId = getDomainExpertBadgeId('science', 'Light & Reflection');
    const ratioExpertId = getDomainExpertBadgeId('math', 'Ratio & Proportion');

    const beforeMap = Object.fromEntries(evaluateBadges(oneCorrect).map((b) => [b.id, b]));
    expect(beforeMap[lightExpertId].unlocked).toBe(false);
    expect(beforeMap[lightExpertId].progressLabel).toBe(
      `1 / ${DOMAIN_EXPERT_MIN_ATTEMPTS} at 100%`
    );
    expect(beforeMap[ratioExpertId].unlocked).toBe(false);
    expect(beforeMap[ratioExpertId].progressLabel).toContain('67%');

    const afterSecondCorrect: StudentProgress = {
      ...oneCorrect,
      totalSolved: 2,
      totalCorrect: 2,
      topicStats: {
        ...oneCorrect.topicStats,
        'science::Light & Reflection': {
          ...oneCorrect.topicStats['science::Light & Reflection'],
          attempts: DOMAIN_EXPERT_MIN_ATTEMPTS,
          correct: DOMAIN_EXPERT_MIN_ATTEMPTS,
        },
      },
    };

    const newlyUnlocked = detectNewlyUnlockedBadges(oneCorrect, afterSecondCorrect);
    expect(newlyUnlocked.map((b) => b.id)).toContain(lightExpertId);
    const unlockedBadge = newlyUnlocked.find((b) => b.id === lightExpertId);
    expect(unlockedBadge?.title).toBe('Domain Expert: Light & Reflection');
    expect(unlockedBadge?.category).toBe('Domain Expert');
    expect(unlockedBadge?.tier).toBe('Gold');
  });

  it('detects newly unlocked badges between two progress snapshots and identifies next closest milestone', () => {
    const before: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 9,
      totalCorrect: 7,
      streakDays: 6,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 9,
          correct: 7,
          totalSeconds: 180,
          targetSecondsTotal: 225,
          lastPracticed: Date.now(),
        },
      },
    };

    const closestBefore = getNextClosestBadge(evaluateBadges(before));
    expect(closestBefore?.id).toBe('math-10-solved');

    const after: StudentProgress = {
      ...before,
      totalSolved: 10,
      totalCorrect: 8,
      streakDays: 7,
      topicStats: {
        'math::Ratio & Proportion': {
          ...before.topicStats['math::Ratio & Proportion'],
          attempts: 10,
          correct: 8,
        },
      },
    };

    const newlyUnlocked = detectNewlyUnlockedBadges(before, after).map((b) => b.id);
    expect(newlyUnlocked).toContain('math-10-solved');
    expect(newlyUnlocked).toContain('weekly-consistency-streak');
    expect(newlyUnlocked).not.toContain('total-25-solved');
  });

  it('unlocks Class 8 All-Rounder when 6 distinct topics reach Mastered quadrant', () => {
    const topicStats: StudentProgress['topicStats'] = {};
    const topics = [
      ['math', 'Ratio & Proportion', 'quantitative'],
      ['math', 'Linear Equations', 'geometryAlgebra'],
      ['mental', 'Number Series', 'logicalPatterns'],
      ['science', 'Force & Pressure', 'scientificInquiry'],
      ['science', 'Light & Reflection', 'scientificInquiry'],
      ['social', 'Longitude & Time Zones', 'socialData'],
    ] as const;

    for (const [domain, topic, axis] of topics) {
      topicStats[`${domain}::${topic}`] = {
        topic,
        domain,
        axis,
        attempts: 4,
        correct: 4,
        totalSeconds: 80,
        targetSecondsTotal: 100,
        lastPracticed: Date.now(),
      };
    }

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 24,
      totalCorrect: 24,
      topicStats,
    };

    const byId = Object.fromEntries(evaluateBadges(progress).map((b) => [b.id, b]));
    expect(byId['all-rounder'].unlocked).toBe(true);
    expect(byId['all-rounder'].progressCurrent).toBe(6);
  });
});
