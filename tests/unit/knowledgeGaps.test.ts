import { describe, expect, it } from 'vitest';
import { getAllTopicCatalog } from '../../src/data/questionEngine.ts';
import { StudentProgress } from '../../src/types/aptitude.ts';
import { analyzeKnowledgeGaps, resolveConceptForTopic } from '../../src/utils/knowledgeGaps.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

describe('Unit Tests: Knowledge Gaps Analyzer & Concept Library Linking', () => {
  it('resolves every catalog topic and curated sub-topic to a valid Concept Library cheat sheet', () => {
    for (const entry of getAllTopicCatalog()) {
      const sheet = resolveConceptForTopic(entry.domain, entry.topic);
      expect(sheet.domain).toBe(entry.domain);
      expect(sheet.topic).toBe(entry.topic);
    }

    expect(resolveConceptForTopic('math', 'Exponents & Powers').id).toBe('math-linear-equations');
    expect(resolveConceptForTopic('math', 'Algebraic Identities').id).toBe('math-linear-equations');
    expect(resolveConceptForTopic('mental', 'Blood Relations').id).toBe('mental-syllogisms');
    expect(resolveConceptForTopic('mental', 'Ranking & Order Logic').id).toBe('mental-syllogisms');
    expect(
      resolveConceptForTopic('mental', 'Number Patterns & Classification').id
    ).toBe('mental-number-series');
  });

  it('returns an empty list for fresh progress or when all practiced topics are mastered', () => {
    const empty = getInitialProgress();
    expect(analyzeKnowledgeGaps(empty)).toEqual([]);

    const mastered: StudentProgress = {
      ...empty,
      totalSolved: 8,
      totalCorrect: 8,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 4,
          totalSeconds: 68,
          targetSecondsTotal: 96,
          lastPracticed: 1700000000000,
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 4,
          totalSeconds: 72,
          targetSecondsTotal: 100,
          lastPracticed: 1700000000000,
        },
      },
    };
    expect(analyzeKnowledgeGaps(mastered)).toEqual([]);
  });

  it('ranks high-severity gaps ahead of medium accuracy gaps and slow-pace gaps', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 16,
      totalCorrect: 10,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 4,
          totalSeconds: 180, // 45s avg vs 24s target -> pace gap
          targetSecondsTotal: 96,
          lastPracticed: 1700000003000,
        },
        'science::Light & Reflection': {
          topic: 'Light & Reflection',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 3,
          correct: 2, // 67% -> medium gap
          totalSeconds: 70,
          targetSecondsTotal: 75,
          lastPracticed: 1700000004000,
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 4,
          correct: 1, // 25% -> high gap
          totalSeconds: 140,
          targetSecondsTotal: 100,
          lastPracticed: 1700000005000,
        },
        'mental::Number Series': {
          topic: 'Number Series',
          domain: 'mental',
          axis: 'logicalPatterns',
          attempts: 5,
          correct: 5, // 100% fast -> mastered (excluded)
          totalSeconds: 85,
          targetSecondsTotal: 120,
          lastPracticed: 1700000006000,
        },
      },
    };

    const gaps = analyzeKnowledgeGaps(progress);
    expect(gaps.map((g) => g.topic)).toEqual([
      'Longitude & Time Zones',
      'Light & Reflection',
      'Ratio & Proportion',
    ]);
    expect(gaps[0].severity).toBe('high');
    expect(gaps[0].conceptSheet.id).toBe('social-longitude-time');
    expect(gaps[1].severity).toBe('medium');
    expect(gaps[1].conceptSheet.id).toBe('science-light-reflection');
    expect(gaps[2].severity).toBe('pace');
    expect(gaps[2].conceptSheet.id).toBe('math-ratio-proportion');
  });
});
