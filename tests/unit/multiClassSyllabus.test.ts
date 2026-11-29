import { describe, expect, it } from 'vitest';
import {
  CLASS_TRACK_ORDER,
  CLASS_TRACKS,
  COMBINED_PATHWAYS,
  FULL_SYLLABUS_TOPICS,
  getGradeReadinessSummaries,
} from '../../src/data/syllabusCatalog';
import {
  generateFreshQuestion,
  generateSprintQuestion,
  getAllTopicCatalog,
} from '../../src/data/questionEngine';
import { ALL_CONCEPT_SHEETS, getConceptSheetsForClass } from '../../src/data/multiClassConcepts';
import { pickNextSkillLearning } from '../../src/data/skillLabLearnings';
import { pickCheckpointQuestion } from '../../src/data/knowledgeCheckpoints';
import { pickRandomDidYouKnow } from '../../src/data/didYouKnow';
import { searchConceptLibrary } from '../../src/utils/conceptSearch';
import { getCommunityTipConcepts, CURATED_COMMUNITY_TIPS } from '../../src/utils/communityTips';
import { resolveConceptForTopic } from '../../src/utils/knowledgeGaps';
import { generateWeeklyStudyRoadmap } from '../../src/utils/weeklyRoadmap';
import { computeInspirationalMilestones, getClassProficiencyGoal } from '../../src/utils/milestones';
import { analyzeAllLearningVelocities } from '../../src/utils/learningVelocity';
import { buildSubjectMasteryHeatmap } from '../../src/utils/masteryHeatmap';
import { computeUpdatedProgress, getInitialProgress } from '../../src/utils/storage';
import type { AnswerAttempt, ClassTrackId, GradeLevel } from '../../src/types/aptitude';

describe('ScholarQuest Multi-Class Syllabus (Classes 6, 7, 8, 9, 10 & Combined)', () => {
  it('defines distinct separate syllabi for Classes 6, 7, 8, 9, 10 and one combined track', () => {
    expect(CLASS_TRACK_ORDER).toEqual(['class6', 'class7', 'class8', 'class9', 'class10', 'combined']);

    for (const grade of [6, 7, 8, 9, 10] as const) {
      const topics = getAllTopicCatalog(`class${grade}`);
      expect(topics.length).toBeGreaterThanOrEqual(18);
      expect(topics.every((t) => t.grade === grade)).toBe(true);
      expect(new Set(topics.map((t) => t.domain)).size).toBe(4);
    }

    const combinedCatalog = getAllTopicCatalog('combined');
    expect(combinedCatalog.length).toBe(FULL_SYLLABUS_TOPICS.length);
    expect(new Set(combinedCatalog.map((t) => t.grade))).toEqual(new Set([6, 7, 8, 9, 10]));
    expect(CLASS_TRACKS.combined.label).toContain('6–10');
  });

  it('connects all 5 grades inside interactive Combined Pathways', () => {
    expect(COMBINED_PATHWAYS).toHaveLength(4);
    for (const pathway of COMBINED_PATHWAYS) {
      expect(pathway.stages.map((s) => s.grade)).toEqual([6, 7, 8, 9, 10]);
      for (const stage of pathway.stages) {
        const sheetExists = ALL_CONCEPT_SHEETS.some((sheet) => sheet.id === stage.conceptId);
        expect(sheetExists).toBe(true);
      }
    }
  });

  it('generates valid grade-specific questions for Class 6, Class 7, Class 8, Class 9, Class 10, and Combined blends', () => {
    const grades: GradeLevel[] = [6, 7, 8, 9, 10];
    for (const grade of grades) {
      for (const domain of ['math', 'mental', 'science', 'social'] as const) {
        const q = generateFreshQuestion(domain, 2, new Set(), 2.0, `class${grade}`);
        expect(q.grade).toBe(grade);
        expect(q.domain).toBe(domain);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      }
    }

    // Combined mode respects custom selected grade subsets (e.g., [9, 10])
    const combinedQ = generateFreshQuestion('math', 2, new Set(), 2.0, 'combined', [9, 10]);
    expect([9, 10]).toContain(combinedQ.grade);

    const sprintQ = generateSprintQuestion(2, 2.0, 'math', 'class10');
    expect(sprintQ.grade).toBe(10);
  });

  it('provides concept library cheat sheets and keyword search across Classes 6 through 10', () => {
    expect(getConceptSheetsForClass('class6').length).toBeGreaterThanOrEqual(8);
    expect(getConceptSheetsForClass('class7').length).toBeGreaterThanOrEqual(5);
    expect(getConceptSheetsForClass('class8')).toHaveLength(22);
    expect(getConceptSheetsForClass('class9').length).toBeGreaterThanOrEqual(4);
    expect(getConceptSheetsForClass('class10').length).toBeGreaterThanOrEqual(4);
    expect(getConceptSheetsForClass('combined').length).toBe(ALL_CONCEPT_SHEETS.length);

    const trigResults = searchConceptLibrary('trigonometry', 8, 'class10');
    expect(trigResults[0].sheet.id).toBe('c10-math-trigonometry');

    const heronResults = searchConceptLibrary('Heron', 8, 'combined');
    expect(heronResults[0].sheet.id).toBe('c9-math-heron');
  });

  it('computes per-grade readiness summaries across separate classes as sessions complete', () => {
    const q7 = generateFreshQuestion('math', 2, new Set(), 2.0, 'class7');
    const q10 = generateFreshQuestion('math', 2, new Set(), 2.0, 'class10');

    const attempts: AnswerAttempt[] = [
      {
        questionId: q7.id,
        domain: q7.domain,
        topic: q7.topic,
        axis: q7.axis,
        difficulty: q7.difficulty,
        grade: 7,
        selectedIndex: q7.correctIndex,
        correctIndex: q7.correctIndex,
        isCorrect: true,
        timeSeconds: 12,
        targetSeconds: q7.targetSeconds,
        usedHint: false,
        question: q7,
      },
      {
        questionId: q10.id,
        domain: q10.domain,
        topic: q10.topic,
        axis: q10.axis,
        difficulty: q10.difficulty,
        grade: 10,
        selectedIndex: q10.correctIndex,
        correctIndex: q10.correctIndex,
        isCorrect: true,
        timeSeconds: 15,
        targetSeconds: q10.targetSeconds,
        usedHint: false,
        question: q10,
      },
    ];

    const updated = computeUpdatedProgress(
      getInitialProgress(),
      'diagnostic',
      attempts,
      undefined,
      'combined'
    );
    expect(updated.sessions[0].classTrack).toBe('combined');

    const summaries = getGradeReadinessSummaries(updated);
    const c7 = summaries.find((s) => s.grade === 7);
    const c10 = summaries.find((s) => s.grade === 10);
    expect(c7?.attempts).toBe(1);
    expect(c7?.accuracy).toBe(100);
    expect(c10?.attempts).toBe(1);
    expect(c10?.accuracy).toBe(100);
  });

  it('serves multiple distinct NCERT questions across all subjects for Classes 6, 7, 9, and 10 without Class 8 leakage', () => {
    for (const grade of [6, 7, 9, 10] as const) {
      const classTrack: ClassTrackId = `class${grade}`;
      for (const domain of ['math', 'mental', 'science', 'social'] as const) {
        const seen = new Set<string>();
        for (let i = 0; i < 6; i++) {
          const q = generateFreshQuestion(domain, 2, seen, 2.0, classTrack);
          expect(q.grade).toBe(grade);
          expect(q.domain).toBe(domain);
          expect(q.options).toHaveLength(4);
          seen.add(q.id);
        }
        expect(seen.size).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('extends Skill Lab learnings, checkpoints, DidYouKnow, roadmap, milestones, tips, velocity, and heatmap to Classes 6, 7, 9, 10, and Combined', () => {
    for (const grade of [6, 7, 9, 10] as const) {
      const track: ClassTrackId = `class${grade}`;

      const learning = pickNextSkillLearning('all', new Set(), 0, track);
      expect(learning.grade).toBe(grade);

      const cp = pickCheckpointQuestion('science', new Set(), track);
      expect(cp.grade).toBe(grade);

      const fact = pickRandomDidYouKnow(undefined, 'all', track);
      expect(fact.grade).toBe(grade);

      const concepts = getCommunityTipConcepts('all', track);
      expect(concepts.length).toBeGreaterThanOrEqual(4);
      expect(concepts.every((c) => c.grade === grade)).toBe(true);

      const roadmap = generateWeeklyStudyRoadmap(getInitialProgress(), { classTrack: track });
      expect(roadmap.headlineNote).toContain(`Class ${grade}`);

      const milestones = computeInspirationalMilestones(getInitialProgress(), undefined, track);
      expect(milestones.goal).toBe(getClassProficiencyGoal(track));
      expect(milestones.goalTitle).toContain(`Class ${grade}`);

      const velocity = analyzeAllLearningVelocities(getInitialProgress(), new Date(), track);
      expect(velocity.orderedDomains.every((d) => d.totalTopics > 0)).toBe(true);

      const heatmap = buildSubjectMasteryHeatmap(getInitialProgress(), track);
      expect(heatmap.totalTopics).toBe(getAllTopicCatalog(track).length);
    }

    expect(CURATED_COMMUNITY_TIPS.some((t) => t.grade === 6)).toBe(true);
    expect(CURATED_COMMUNITY_TIPS.some((t) => t.grade === 7)).toBe(true);
    expect(CURATED_COMMUNITY_TIPS.some((t) => t.grade === 9)).toBe(true);
    expect(CURATED_COMMUNITY_TIPS.some((t) => t.grade === 10)).toBe(true);

    // Every topic in the combined 7–10 catalog resolves cleanly to a concept sheet
    for (const entry of getAllTopicCatalog('combined')) {
      const sheet = resolveConceptForTopic(entry.domain, entry.topic, entry.grade);
      expect(sheet.domain).toBe(entry.domain);
    }
  });
});
