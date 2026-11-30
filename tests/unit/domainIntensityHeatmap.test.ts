import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude';
import {
  buildDomainIntensityHeatmap,
  classifyStudyIntensity,
  formatRecencyLabel,
  formatStudyDuration,
} from '../../src/utils/domainIntensityHeatmap';

function makeEmptyProgress(): StudentProgress {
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

describe('Unit Tests: Domain Study Intensity Heatmap', () => {
  it('classifies study intensity from Cold to Intense and flags cold or stale sub-topics', () => {
    expect(
      classifyStudyIntensity({ attempts: 0, totalSeconds: 0, daysSinceLastPracticed: null })
    ).toMatchObject({ band: 'cold', label: 'Cold', isColdSpot: true, score: 0 });

    expect(
      classifyStudyIntensity({ attempts: 2, totalSeconds: 45, daysSinceLastPracticed: 1 })
    ).toMatchObject({ band: 'cool', label: 'Cool', isColdSpot: true });

    // Stale 3-attempt topic cools down into a cold spot needing attention
    expect(
      classifyStudyIntensity({ attempts: 3, totalSeconds: 90, daysSinceLastPracticed: 25 })
    ).toMatchObject({ band: 'cool', isColdSpot: true });

    expect(
      classifyStudyIntensity({ attempts: 4, totalSeconds: 120, daysSinceLastPracticed: 2 })
    ).toMatchObject({ band: 'steady', label: 'Steady', isColdSpot: false });

    expect(
      classifyStudyIntensity({ attempts: 7, totalSeconds: 210, daysSinceLastPracticed: 1 })
    ).toMatchObject({ band: 'active', label: 'Active', isColdSpot: false });

    expect(
      classifyStudyIntensity({ attempts: 11, totalSeconds: 320, daysSinceLastPracticed: 0 })
    ).toMatchObject({ band: 'intense', label: 'Intense', isColdSpot: false });
  });

  it('builds a 4-domain sub-topic grid and surfaces cold spots accurately', () => {
    const now = new Date('2026-11-30T12:00:00Z').getTime();
    const dayMs = 24 * 60 * 60 * 1000;

    const progress: StudentProgress = {
      ...makeEmptyProgress(),
      totalSolved: 16,
      totalCorrect: 13,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          grade: 8,
          attempts: 11,
          correct: 10,
          totalSeconds: 280,
          targetSecondsTotal: 330,
          lastPracticed: now - dayMs,
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          grade: 8,
          attempts: 5,
          correct: 3,
          totalSeconds: 150,
          targetSecondsTotal: 150,
          lastPracticed: now - 2 * dayMs,
        },
      },
    };

    const report = buildDomainIntensityHeatmap(progress, 'class8', undefined, now);
    expect(report.domains).toHaveLength(4);
    expect(report.totalTopics).toBeGreaterThan(10);
    expect(report.totalStudySeconds).toBe(430);
    expect(report.activeOrIntenseCount).toBe(1);

    const mathGroup = report.domains.find((d) => d.domain === 'math')!;
    const ratioCell = mathGroup.cells.find((c) => c.topic === 'Ratio & Proportion')!;
    expect(ratioCell.band).toBe('intense');
    expect(ratioCell.isColdSpot).toBe(false);

    // Untouched topics across domains are marked as cold spots
    expect(report.coldSpotCount).toBe(report.totalTopics - 2);
    expect(report.defaultInspectedCell.isColdSpot).toBe(true);
    expect(report.coldestDomain).not.toBeNull();
  });

  it('formats study duration and recency labels cleanly', () => {
    expect(formatStudyDuration(0)).toBe('0m');
    expect(formatStudyDuration(45)).toBe('45s');
    expect(formatStudyDuration(125)).toBe('2m 5s');
    expect(formatStudyDuration(3720)).toBe('1h 2m');

    expect(formatRecencyLabel(null)).toBe('Not studied yet');
    expect(formatRecencyLabel(0)).toBe('Studied today');
    expect(formatRecencyLabel(1)).toBe('Studied yesterday');
    expect(formatRecencyLabel(5)).toBe('Studied 5d ago');
  });
});
