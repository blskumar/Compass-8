import { describe, expect, it } from 'vitest';
import {
  classifyQuadrant,
  getAxisScores,
  getDomainMetrics,
  getInitialProgress,
  getWeakestDomain,
} from '../../src/utils/storage.ts';
import type { StudentProgress } from '../../src/types/aptitude.ts';

describe('Unit Tests: Mastery Analytics & Speed-Accuracy Classification', () => {
  it('classifies all four Speed-Accuracy Quadrants at exact boundary conditions', () => {
    expect(classifyQuadrant(75, 25, 25)).toBe('Mastered');
    expect(classifyQuadrant(90, 28, 25)).toBe('Mastered'); // 28 <= 28.75 (1.15 * 25)
    expect(classifyQuadrant(85, 35, 25)).toBe('Accurate · Build Speed');
    expect(classifyQuadrant(60, 18, 25)).toBe('Rushed · Check Steps');
    expect(classifyQuadrant(50, 40, 25)).toBe('Needs Concept Review');
  });

  it('computes domain metrics, 6-axis radar scores, and weakest domain accurately', () => {
    const mockProgress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 12,
      totalCorrect: 9,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 4,
          totalSeconds: 80,
          targetSecondsTotal: 100,
          lastPracticed: Date.now(),
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 3,
          totalSeconds: 100,
          targetSecondsTotal: 100,
          lastPracticed: Date.now(),
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 4,
          correct: 2,
          totalSeconds: 120,
          targetSecondsTotal: 100,
          lastPracticed: Date.now(),
        },
      },
    };

    const mathMetrics = getDomainMetrics(mockProgress, 'math');
    expect(mathMetrics.accuracy).toBe(100);
    expect(mathMetrics.avgSeconds).toBe(20);

    const socialMetrics = getDomainMetrics(mockProgress, 'social');
    expect(socialMetrics.accuracy).toBe(50);
    expect(socialMetrics.avgSeconds).toBe(30);

    expect(getWeakestDomain(mockProgress)).toBe('social');

    const radar = getAxisScores(mockProgress);
    expect(radar.quantitative.score).toBe(100);
    expect(radar.scientificInquiry.score).toBe(75);
    expect(radar.socialData.score).toBe(50);
    expect(radar.mentalSpeed.score).toBeGreaterThan(0);
    expect(radar.mentalSpeed.score).toBeLessThanOrEqual(100);
  });

  it('returns null weakest domain when no questions have been attempted', () => {
    const fresh = getInitialProgress();
    expect(getWeakestDomain(fresh)).toBeNull();
    expect(getAxisScores(fresh).mentalSpeed.score).toBe(0);
  });
});
