import { describe, expect, it } from 'vitest';
import { ALL_CONCEPT_SHEETS } from '../../src/data/multiClassConcepts';
import { getInitialProgress } from '../../src/utils/storage';
import {
  buildSyllabusExplorerModel,
  classifyTopicStatus,
  findConceptIdForTopic,
  getExplorerProgressionPathways,
} from '../../src/utils/syllabusExplorer';

describe('Syllabus Explorer data model', () => {
  it('builds complete curriculum summaries for grades 7, 8, 9, and 10', () => {
    const progress = getInitialProgress();
    const summaries = buildSyllabusExplorerModel(progress, 'all');

    expect(summaries.map((s) => s.grade)).toEqual([7, 8, 9, 10]);
    for (const summary of summaries) {
      expect(summary.topicsTotal).toBeGreaterThanOrEqual(18);
      expect(summary.domains.math.length).toBeGreaterThanOrEqual(5);
      expect(summary.domains.mental.length).toBeGreaterThanOrEqual(4);
      expect(summary.domains.science.length).toBeGreaterThanOrEqual(5);
      expect(summary.domains.social.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('tracks live topic accuracy and mastery status from student progress', () => {
    const progress = getInitialProgress();
    progress.topicStats['math::Quadratic Equations'] = {
      topic: 'Quadratic Equations',
      domain: 'math',
      axis: 'geometryAlgebra',
      grade: 10,
      attempts: 4,
      correct: 4,
      totalSeconds: 60,
      targetSecondsTotal: 100,
      lastPracticed: 1700000000000,
    };
    progress.topicStats['science::Laws of Motion & Inertia'] = {
      topic: 'Laws of Motion & Inertia',
      domain: 'science',
      axis: 'scientificInquiry',
      grade: 9,
      attempts: 2,
      correct: 1,
      totalSeconds: 40,
      targetSecondsTotal: 60,
      lastPracticed: 1700000000000,
    };

    const summaries = buildSyllabusExplorerModel(progress, 'all');
    const grade10 = summaries.find((s) => s.grade === 10)!;
    const grade9 = summaries.find((s) => s.grade === 9)!;

    const quadraticTopic = grade10.domains.math.find((t) => t.topic === 'Quadratic Equations');
    expect(quadraticTopic?.accuracy).toBe(100);
    expect(quadraticTopic?.status).toBe('mastered');
    expect(quadraticTopic?.conceptId).toBe('c10-math-quadratics');
    expect(grade10.topicsPracticed).toBe(1);
    expect(grade10.accuracy).toBe(100);

    const motionTopic = grade9.domains.science.find(
      (t) => t.topic === 'Laws of Motion & Inertia'
    );
    expect(motionTopic?.accuracy).toBe(50);
    expect(motionTopic?.status).toBe('in-progress');
    expect(classifyTopicStatus(0, null)).toBe('unstarted');
  });

  it('filters topics and progression pathways cleanly by subject pillar', () => {
    const progress = getInitialProgress();
    const mathOnly = buildSyllabusExplorerModel(progress, 'math');

    for (const summary of mathOnly) {
      expect(summary.domains.math.length).toBeGreaterThan(0);
      expect(summary.domains.mental).toHaveLength(0);
      expect(summary.domains.science).toHaveLength(0);
      expect(summary.domains.social).toHaveLength(0);
    }

    const sciencePathways = getExplorerProgressionPathways('science');
    expect(sciencePathways.every((p) => p.domain === 'science')).toBe(true);
    expect(sciencePathways.length).toBeGreaterThan(0);
  });

  it('links matching curriculum topics directly to Concept Library cheat sheets', () => {
    const sheetIds = new Set(ALL_CONCEPT_SHEETS.map((s) => s.id));
    const linked = findConceptIdForTopic(7, 'math', 'Simple Equations');
    expect(linked).toBe('c7-math-simple-equations');
    expect(sheetIds.has(linked!)).toBe(true);

    const class8Linked = findConceptIdForTopic(8, 'science', 'Force & Pressure');
    expect(class8Linked).toBe('science-force-pressure');
    expect(sheetIds.has(class8Linked!)).toBe(true);
  });
});
