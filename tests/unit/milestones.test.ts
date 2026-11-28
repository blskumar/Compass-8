import { describe, expect, it } from 'vitest';
import { getInitialProgress } from '../../src/utils/storage';
import {
  CLASS_8_PROFICIENCY_GOAL,
  computeInspirationalMilestones,
} from '../../src/utils/milestones';

describe('computeInspirationalMilestones', () => {
  it('computes baseline 0% state cleanly before any questions are answered', () => {
    const progress = getInitialProgress();
    const summary = computeInspirationalMilestones(progress);

    expect(summary.totalSolved).toBe(0);
    expect(summary.goal).toBe(CLASS_8_PROFICIENCY_GOAL);
    expect(summary.percentComplete).toBe(0);
    expect(summary.remaining).toBe(CLASS_8_PROFICIENCY_GOAL);
    expect(summary.goalReached).toBe(false);
    expect(summary.accuracyPct).toBeNull();
    expect(summary.currentTier).toBeNull();
    expect(summary.nextTier?.id).toBe('first-spark');
    expect(summary.nextTier?.remainingToTier).toBe(25);
  });

  it('tracks mid-journey milestone progression and remaining counts accurately', () => {
    const progress = getInitialProgress();
    progress.totalSolved = 100;
    progress.totalCorrect = 84;
    progress.topicStats = {
      'math::Ratio & Proportion': {
        topic: 'Ratio & Proportion',
        domain: 'math',
        axis: 'quantitative',
        attempts: 12,
        correct: 10,
        totalSeconds: 240,
        targetSecondsTotal: 300,
        lastPracticed: Date.now(),
      },
      'science::Force & Pressure': {
        topic: 'Force & Pressure',
        domain: 'science',
        axis: 'scientificInquiry',
        attempts: 8,
        correct: 7,
        totalSeconds: 180,
        targetSecondsTotal: 240,
        lastPracticed: Date.now(),
      },
    };

    const summary = computeInspirationalMilestones(progress);
    expect(summary.percentComplete).toBe(40);
    expect(summary.remaining).toBe(150);
    expect(summary.goalReached).toBe(false);
    expect(summary.topicsTouched).toBe(2);
    expect(summary.accuracyPct).toBe(84);
    expect(summary.currentTier?.id).toBe('pattern-seeker');
    expect(summary.nextTier?.id).toBe('analytical-stride');
    expect(summary.nextTier?.remainingToTier).toBe(50);
  });

  it('caps circular progress at 100% and reports bonus questions when goal is exceeded', () => {
    const progress = getInitialProgress();
    progress.totalSolved = 290;
    progress.totalCorrect = 261;

    const summary = computeInspirationalMilestones(progress);
    expect(summary.percentComplete).toBe(100);
    expect(summary.remaining).toBe(0);
    expect(summary.exceededBy).toBe(40);
    expect(summary.goalReached).toBe(true);
    expect(summary.currentTier?.id).toBe('proficiency-goal');
    expect(summary.nextTier).toBeNull();
    expect(summary.tiers.every((t) => t.reached)).toBe(true);
  });
});
