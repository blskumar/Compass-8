import { ALL_CONCEPT_SHEETS } from '../data/multiClassConcepts';
import {
  CLASS_TRACKS,
  COMBINED_PATHWAYS,
  CombinedPathway,
  FULL_SYLLABUS_TOPICS,
  GRADE_LEVELS,
} from '../data/syllabusCatalog';
import { ClassTrackId, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';

export type ExplorerGradeScope = 'all' | GradeLevel;
export type ExplorerDomainScope = 'all' | DomainId;

export type TopicProgressStatus = 'mastered' | 'in-progress' | 'unstarted';

export interface SyllabusTopicItem {
  grade: GradeLevel;
  domain: DomainId;
  topic: string;
  conceptId: string | null;
  attempts: number;
  accuracy: number | null;
  status: TopicProgressStatus;
}

export interface GradeSyllabusSummary {
  grade: GradeLevel;
  classTrackId: ClassTrackId;
  label: string;
  stageSubtitle: string;
  outcomeSummary: string;
  topicsTotal: number;
  topicsPracticed: number;
  accuracy: number | null;
  domains: Record<DomainId, SyllabusTopicItem[]>;
}

const STAGE_SUBTITLES: Record<GradeLevel, string> = {
  6: 'Middle School NCERT Launch',
  7: 'Foundation & Number Sense',
  8: 'Core Quantitative Habits',
  9: 'High School Proofs & Laws',
  10: 'Board & Olympiad Fluency',
};

const CONCEPT_LOOKUP = new Map<string, string>(
  ALL_CONCEPT_SHEETS.map((sheet) => [`${sheet.grade ?? 8}::${sheet.domain}::${sheet.topic}`, sheet.id])
);

export function findConceptIdForTopic(
  grade: GradeLevel,
  domain: DomainId,
  topic: string
): string | null {
  return CONCEPT_LOOKUP.get(`${grade}::${domain}::${topic}`) ?? null;
}

export function classifyTopicStatus(
  attempts: number,
  accuracy: number | null
): TopicProgressStatus {
  if (attempts === 0 || accuracy === null) return 'unstarted';
  if (attempts >= 2 && accuracy >= 75) return 'mastered';
  return 'in-progress';
}

export function buildSyllabusExplorerModel(
  progress: StudentProgress,
  domainScope: ExplorerDomainScope = 'all'
): GradeSyllabusSummary[] {
  return GRADE_LEVELS.map((grade) => {
    const classTrackId = `class${grade}` as ClassTrackId;
    const trackMeta = CLASS_TRACKS[classTrackId];
    const allGradeTopics = FULL_SYLLABUS_TOPICS.filter((entry) => entry.grade === grade);

    const domains: Record<DomainId, SyllabusTopicItem[]> = {
      math: [],
      mental: [],
      science: [],
      social: [],
    };

    let totalAttempts = 0;
    let totalCorrect = 0;
    let topicsPracticed = 0;

    for (const entry of allGradeTopics) {
      const stat = progress.topicStats[`${entry.domain}::${entry.topic}`];
      const attempts = stat?.attempts ?? 0;
      const correct = stat?.correct ?? 0;
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;

      if (attempts > 0) {
        topicsPracticed += 1;
        totalAttempts += attempts;
        totalCorrect += correct;
      }

      if (domainScope !== 'all' && entry.domain !== domainScope) {
        continue;
      }

      domains[entry.domain].push({
        grade,
        domain: entry.domain,
        topic: entry.topic,
        conceptId: findConceptIdForTopic(grade, entry.domain, entry.topic),
        attempts,
        accuracy,
        status: classifyTopicStatus(attempts, accuracy),
      });
    }

    return {
      grade,
      classTrackId,
      label: trackMeta.label,
      stageSubtitle: STAGE_SUBTITLES[grade],
      outcomeSummary: trackMeta.targetOutcome,
      topicsTotal: allGradeTopics.length,
      topicsPracticed,
      accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
      domains,
    };
  });
}

export function getExplorerProgressionPathways(
  domainScope: ExplorerDomainScope = 'all'
): CombinedPathway[] {
  if (domainScope === 'all') return COMBINED_PATHWAYS;
  const filtered = COMBINED_PATHWAYS.filter((pathway) => pathway.domain === domainScope);
  return filtered.length > 0 ? filtered : COMBINED_PATHWAYS;
}
