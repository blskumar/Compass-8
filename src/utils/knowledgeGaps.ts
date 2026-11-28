import { CONCEPT_LIBRARY, ConceptCheatSheet } from '../data/conceptLibrary';
import { ALL_CONCEPT_SHEETS } from '../data/multiClassConcepts';
import { DomainId, GradeLevel, StudentProgress, TopicStat } from '../types/aptitude';
import { classifyQuadrant, SpeedAccuracyQuadrant } from './storage';

export type GapSeverity = 'high' | 'medium' | 'pace';

export interface KnowledgeGap {
  key: string;
  domain: DomainId;
  topic: string;
  grade?: GradeLevel;
  attempts: number;
  correct: number;
  accuracy: number;
  avgSeconds: number;
  targetSeconds: number;
  lastPracticed: number;
  quadrant: SpeedAccuracyQuadrant;
  severity: GapSeverity;
  reasonLabel: string;
  conceptSheet: ConceptCheatSheet;
}

const CURATED_TOPIC_TO_CONCEPT_ID: Record<string, string> = {
  'math::Exponents & Powers': 'math-linear-equations',
  'math::Algebraic Identities': 'math-linear-equations',
  'mental::Ranking & Order Logic': 'mental-syllogisms',
  'mental::Blood Relations': 'mental-syllogisms',
  'mental::Number Patterns & Classification': 'mental-number-series',
};

export function resolveConceptForTopic(
  domain: DomainId,
  topic: string,
  grade?: GradeLevel
): ConceptCheatSheet {
  if (grade) {
    const exactWithGrade = ALL_CONCEPT_SHEETS.find(
      (entry) => entry.domain === domain && entry.topic === topic && (entry.grade ?? 8) === grade
    );
    if (exactWithGrade) return exactWithGrade;
  }

  const exact = ALL_CONCEPT_SHEETS.find(
    (entry) => entry.domain === domain && entry.topic === topic
  );
  if (exact) return exact;

  const mappedId = CURATED_TOPIC_TO_CONCEPT_ID[`${domain}::${topic}`];
  if (mappedId) {
    const mapped = ALL_CONCEPT_SHEETS.find((entry) => entry.id === mappedId);
    if (mapped) return mapped;
  }

  if (grade) {
    const gradeFallback = ALL_CONCEPT_SHEETS.find(
      (entry) => entry.domain === domain && (entry.grade ?? 8) === grade
    );
    if (gradeFallback) return gradeFallback;
  }

  return ALL_CONCEPT_SHEETS.find((entry) => entry.domain === domain) ?? CONCEPT_LIBRARY[0];
}

function evaluateStatGap(stat: TopicStat): KnowledgeGap | null {
  if (stat.attempts <= 0) return null;

  const accuracy = Math.round((stat.correct / stat.attempts) * 100);
  const avgSeconds = Math.round(stat.totalSeconds / stat.attempts);
  const targetSeconds = Math.max(10, Math.round(stat.targetSecondsTotal / stat.attempts));
  const quadrant = classifyQuadrant(accuracy, avgSeconds, targetSeconds);

  let severity: GapSeverity | null = null;
  let reasonLabel = '';

  if (accuracy < 60) {
    severity = 'high';
    reasonLabel =
      quadrant === 'Rushed · Check Steps'
        ? 'Low accuracy with rushed steps — review core rules before speeding up'
        : 'Needs concept review — accuracy below 60% in recent practice';
  } else if (accuracy < 75) {
    severity = 'medium';
    reasonLabel =
      quadrant === 'Rushed · Check Steps'
        ? 'Rushed mistakes under target pace — refresh key steps'
        : 'Inconsistent accuracy under 75% — reinforce formulas';
  } else if (quadrant === 'Accurate · Build Speed') {
    severity = 'pace';
    reasonLabel = `Accurate (${accuracy}%), but solving pace (${avgSeconds}s) exceeds ${targetSeconds}s target — review shortcuts`;
  }

  if (!severity) return null;

  return {
    key: `${stat.domain}::${stat.topic}`,
    domain: stat.domain,
    topic: stat.topic,
    grade: stat.grade,
    attempts: stat.attempts,
    correct: stat.correct,
    accuracy,
    avgSeconds,
    targetSeconds,
    lastPracticed: stat.lastPracticed,
    quadrant,
    severity,
    reasonLabel,
    conceptSheet: resolveConceptForTopic(stat.domain, stat.topic, stat.grade),
  };
}

const SEVERITY_RANK: Record<GapSeverity, number> = {
  high: 0,
  medium: 1,
  pace: 2,
};

export function analyzeKnowledgeGaps(
  progress: StudentProgress,
  limit: number = 6
): KnowledgeGap[] {
  const gaps: KnowledgeGap[] = [];

  for (const stat of Object.values(progress.topicStats)) {
    const gap = evaluateStatGap(stat);
    if (gap) {
      gaps.push(gap);
    }
  }

  gaps.sort((a, b) => {
    const sevDiff = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (sevDiff !== 0) return sevDiff;

    if (a.accuracy !== b.accuracy) {
      return a.accuracy - b.accuracy;
    }

    // Most recently practiced gap first so recent struggles surface at the top
    if (a.lastPracticed !== b.lastPracticed) {
      return b.lastPracticed - a.lastPracticed;
    }

    const missedA = a.attempts - a.correct;
    const missedB = b.attempts - b.correct;
    return missedB - missedA;
  });

  return limit > 0 ? gaps.slice(0, limit) : gaps;
}
