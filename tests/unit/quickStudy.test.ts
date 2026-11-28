import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude';
import { selectQuickStudyTopics } from '../../src/utils/quickStudy';
import { getInitialProgress } from '../../src/utils/storage';

function makeSeededRng(seed = 42): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('Quick Study urgent weak-area topic selector', () => {
  it('always selects three grade-appropriate topics for Classes 7, 8, 9, 10, and Combined', () => {
    const empty = getInitialProgress();

    for (const grade of [7, 8, 9, 10] as const) {
      const result = selectQuickStudyTopics(empty, `class${grade}`, [grade], {
        rng: makeSeededRng(grade * 13),
      });
      expect(result.topics).toHaveLength(3);
      expect(result.hasWeakAreas).toBe(false);
      expect(result.topics.every((t) => t.grade === grade)).toBe(true);
      expect(new Set(result.topics.map((t) => t.key)).size).toBe(3);
    }

    const combined = selectQuickStudyTopics(empty, 'combined', [7, 10], {
      rng: makeSeededRng(99),
    });
    expect(combined.topics).toHaveLength(3);
    expect(combined.topics.every((t) => t.grade === 7 || t.grade === 10)).toBe(true);
  });

  it('prioritizes urgent weak areas strictly for the currently selected class without cross-grade leakage', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 28,
      totalCorrect: 12,
      topicStats: {
        // Class 8 weak areas (must NOT appear when Class 9 is active)
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          grade: 8,
          attempts: 5,
          correct: 1,
          totalSeconds: 140,
          targetSecondsTotal: 125,
          lastPracticed: 1700000005000,
        },
        // Class 9 urgent weak areas
        'math::Polynomials & Factorisation': {
          topic: 'Polynomials & Factorisation',
          domain: 'math',
          axis: 'geometryAlgebra',
          grade: 9,
          attempts: 4,
          correct: 1,
          totalSeconds: 120,
          targetSecondsTotal: 100,
          lastPracticed: 1700000004000,
        },
        'science::Laws of Motion & Inertia': {
          topic: 'Laws of Motion & Inertia',
          domain: 'science',
          axis: 'scientificInquiry',
          grade: 9,
          attempts: 4,
          correct: 2,
          totalSeconds: 110,
          targetSecondsTotal: 100,
          lastPracticed: 1700000003000,
        },
        'social::Constitutional Design & Elections': {
          topic: 'Constitutional Design & Elections',
          domain: 'social',
          axis: 'socialData',
          grade: 9,
          attempts: 4,
          correct: 2,
          totalSeconds: 95,
          targetSecondsTotal: 100,
          lastPracticed: 1700000002000,
        },
        'mental::Logical Venn & Syllogisms': {
          topic: 'Logical Venn & Syllogisms',
          domain: 'mental',
          axis: 'logicalPatterns',
          grade: 9,
          attempts: 4,
          correct: 2,
          totalSeconds: 90,
          targetSecondsTotal: 100,
          lastPracticed: 1700000001000,
        },
      },
    };

    const class9Pick = selectQuickStudyTopics(progress, 'class9', [9], {
      rng: makeSeededRng(7),
    });

    expect(class9Pick.topics).toHaveLength(3);
    expect(class9Pick.hasWeakAreas).toBe(true);
    expect(class9Pick.weakAreaCount).toBe(4);
    expect(class9Pick.topics.every((t) => t.grade === 9)).toBe(true);
    expect(class9Pick.topics.every((t) => t.urgency === 'high' || t.urgency === 'medium')).toBe(
      true
    );
    expect(class9Pick.topics.some((t) => t.topic === 'Ratio & Proportion')).toBe(false);

    // Shuffling with excludeKeys rotates to the remaining 4th weak area
    const shuffled = selectQuickStudyTopics(progress, 'class9', [9], {
      excludeKeys: class9Pick.topics.map((t) => t.key),
      rng: makeSeededRng(11),
    });
    expect(shuffled.topics).toHaveLength(3);
    const firstKeys = new Set(class9Pick.topics.map((t) => t.key));
    expect(shuffled.topics.some((t) => !firstKeys.has(t.key))).toBe(true);
  });

  it('fills remaining slots with unassessed class topics when fewer than 3 weak areas exist', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 4,
      totalCorrect: 1,
      topicStats: {
        'science::Heat & Temperature Scales': {
          topic: 'Heat & Temperature Scales',
          domain: 'science',
          axis: 'scientificInquiry',
          grade: 7,
          attempts: 4,
          correct: 1,
          totalSeconds: 100,
          targetSecondsTotal: 100,
          lastPracticed: 1700000000000,
        },
      },
    };

    const class7Pick = selectQuickStudyTopics(progress, 'class7', [7], {
      rng: makeSeededRng(21),
    });

    expect(class7Pick.topics).toHaveLength(3);
    expect(class7Pick.weakAreaCount).toBe(1);
    expect(class7Pick.topics[0].topic).toBe('Heat & Temperature Scales');
    expect(class7Pick.topics[0].urgency).toBe('high');
    expect(class7Pick.topics.slice(1).every((t) => t.urgency === 'unassessed' && t.grade === 7)).toBe(
      true
    );
  });
});
