import { describe, expect, it } from 'vitest';
import type { StudentProgress } from '../../src/types/aptitude.ts';
import {
  buildSubjectMasteryHeatmap,
  classifyAccuracyBand,
} from '../../src/utils/masteryHeatmap.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

describe('Subject Mastery Heatmap analysis', () => {
  it('classifies accuracy scores into clean heatmap bands', () => {
    expect(classifyAccuracyBand(null).band).toBe('untested');
    expect(classifyAccuracyBand(40).band).toBe('critical');
    expect(classifyAccuracyBand(65).band).toBe('developing');
    expect(classifyAccuracyBand(82).band).toBe('proficient');
    expect(classifyAccuracyBand(95).band).toBe('strong');
  });

  it('includes all 22 syllabus sub-topics and handles fresh zero-history progress cleanly', () => {
    const empty = getInitialProgress();
    const summary = buildSubjectMasteryHeatmap(empty);

    expect(summary.rows).toHaveLength(4);
    expect(summary.totalTopics).toBe(22);
    expect(summary.testedTopics).toBe(0);
    expect(summary.strongestDomain).toBeNull();
    expect(summary.weakestDomain).toBeNull();
  });

  it('identifies strongest and weakest domains and assigns accurate per-topic heatmap colors', () => {
    const now = Date.now();
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 20,
      totalCorrect: 14,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 5,
          correct: 5,
          totalSeconds: 90,
          targetSecondsTotal: 125,
          lastPracticed: now,
        },
        'math::Linear Equations': {
          topic: 'Linear Equations',
          domain: 'math',
          axis: 'geometryAlgebra',
          attempts: 5,
          correct: 4,
          totalSeconds: 100,
          targetSecondsTotal: 125,
          lastPracticed: now,
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 5,
          correct: 2,
          totalSeconds: 140,
          targetSecondsTotal: 125,
          lastPracticed: now,
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 5,
          correct: 3,
          totalSeconds: 110,
          targetSecondsTotal: 125,
          lastPracticed: now,
        },
      },
    };

    const summary = buildSubjectMasteryHeatmap(progress);

    expect(summary.testedTopics).toBe(4);
    expect(summary.strongestDomain).toEqual({ domain: 'math', label: 'Mathematics', accuracy: 90 });
    expect(summary.weakestDomain).toEqual({ domain: 'social', label: 'Social Studies', accuracy: 40 });

    const mathRow = summary.rows.find((r) => r.domain === 'math')!;
    const socialRow = summary.rows.find((r) => r.domain === 'social')!;
    const scienceRow = summary.rows.find((r) => r.domain === 'science')!;

    expect(mathRow.isStrongest).toBe(true);
    expect(socialRow.isWeakest).toBe(true);

    expect(mathRow.cells.find((c) => c.topic === 'Ratio & Proportion')?.band).toBe('strong');
    expect(mathRow.cells.find((c) => c.topic === 'Linear Equations')?.band).toBe('proficient');
    expect(scienceRow.cells.find((c) => c.topic === 'Force & Pressure')?.band).toBe('developing');
    expect(socialRow.cells.find((c) => c.topic === 'Longitude & Time Zones')?.band).toBe('critical');
    expect(summary.defaultInspectedCell.topic).toBe('Longitude & Time Zones');
  });
});
