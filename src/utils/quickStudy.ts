import { ConceptCheatSheet } from '../data/conceptLibrary';
import {
  CLASS_TRACKS,
  FULL_SYLLABUS_TOPICS,
  GRADE_LEVELS,
  inferTopicGrade,
} from '../data/syllabusCatalog';
import {
  ClassTrackId,
  DomainId,
  GradeLevel,
  StudentProgress,
} from '../types/aptitude';
import { analyzeKnowledgeGaps, KnowledgeGap, resolveConceptForTopic } from './knowledgeGaps';

export type QuickStudyUrgency = 'high' | 'medium' | 'pace' | 'unassessed';

export interface QuickStudyTopicCard {
  key: string;
  domain: DomainId;
  topic: string;
  grade: GradeLevel;
  urgency: QuickStudyUrgency;
  urgencyLabel: string;
  diagnosis: string;
  attempts: number;
  accuracy: number | null;
  avgSeconds: number | null;
  targetSeconds: number | null;
  conceptSheet: ConceptCheatSheet;
}

export interface QuickStudySelection {
  topics: QuickStudyTopicCard[];
  weakAreaCount: number;
  poolSize: number;
  totalClassTopics: number;
  classLabel: string;
  hasWeakAreas: boolean;
}

export function getAllowedGradesForTrack(
  classTrack: ClassTrackId,
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): GradeLevel[] {
  if (classTrack === 'combined') {
    return combinedGrades.length > 0 ? combinedGrades : [...GRADE_LEVELS];
  }
  if (classTrack === 'class6') return [6];
  if (classTrack === 'class7') return [7];
  if (classTrack === 'class9') return [9];
  if (classTrack === 'class10') return [10];
  return [8];
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sampleFromPool<T extends { key: string }>(
  pool: T[],
  count: number,
  excludeKeys: Set<string>,
  rng: () => number
): T[] {
  if (count <= 0 || pool.length === 0) return [];
  if (pool.length <= count) return shuffleWithRng(pool, rng);

  const fresh = pool.filter((item) => !excludeKeys.has(item.key));
  const seen = pool.filter((item) => excludeKeys.has(item.key));

  const picked = shuffleWithRng(fresh, rng).slice(0, count);
  if (picked.length < count) {
    const extra = shuffleWithRng(seen, rng).slice(0, count - picked.length);
    picked.push(...extra);
  }
  return picked;
}

function mapGapToCard(gap: KnowledgeGap, grade: GradeLevel): QuickStudyTopicCard {
  const urgencyLabel =
    gap.severity === 'high'
      ? 'Urgent · Needs Review'
      : gap.severity === 'medium'
        ? 'Urgent · Reinforce'
        : 'Urgent · Build Speed';

  return {
    key: gap.key,
    domain: gap.domain,
    topic: gap.topic,
    grade,
    urgency: gap.severity,
    urgencyLabel,
    diagnosis: gap.reasonLabel,
    attempts: gap.attempts,
    accuracy: gap.accuracy,
    avgSeconds: gap.avgSeconds,
    targetSeconds: gap.targetSeconds,
    conceptSheet: gap.conceptSheet,
  };
}

export function selectQuickStudyTopics(
  progress: StudentProgress,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS],
  options?: {
    count?: number;
    excludeKeys?: string[];
    rng?: () => number;
    domainFilter?: DomainId | 'all';
  }
): QuickStudySelection {
  const count = options?.count ?? 3;
  const rng = options?.rng ?? Math.random;
  const excludeSet = new Set(options?.excludeKeys ?? []);
  const domainFilter = options?.domainFilter ?? 'all';
  const allowedGrades = getAllowedGradesForTrack(classTrack, combinedGrades);
  const classLabel = CLASS_TRACKS[classTrack].shortLabel;

  const classSyllabus = FULL_SYLLABUS_TOPICS.filter(
    (entry) =>
      allowedGrades.includes(entry.grade) &&
      (domainFilter === 'all' || entry.domain === domainFilter)
  );

  // 1. Collect all flagged weak areas strictly belonging to the active class track (and subject filter)
  const allGaps = analyzeKnowledgeGaps(progress, 0);
  const classGaps: Array<{ gap: KnowledgeGap; grade: GradeLevel }> = [];

  for (const gap of allGaps) {
    if (domainFilter !== 'all' && gap.domain !== domainFilter) continue;
    const grade = inferTopicGrade(gap.domain, gap.topic, gap.grade);
    if (allowedGrades.includes(grade)) {
      classGaps.push({ gap, grade });
    }
  }

  const accuracyGapCards = classGaps
    .filter(({ gap }) => gap.severity === 'high' || gap.severity === 'medium')
    .map(({ gap, grade }) => mapGapToCard(gap, grade));

  const paceGapCards = classGaps
    .filter(({ gap }) => gap.severity === 'pace')
    .map(({ gap, grade }) => mapGapToCard(gap, grade));

  const allWeakCards = [...accuracyGapCards, ...paceGapCards];
  const weakKeys = new Set(allWeakCards.map((c) => c.key));

  // 2. Build fallback class-specific syllabus cards (unassessed first, then non-mastered)
  const unassessedCards: QuickStudyTopicCard[] = [];
  const practicedNonGapCards: QuickStudyTopicCard[] = [];

  for (const entry of classSyllabus) {
    const key = `${entry.domain}::${entry.topic}`;
    if (weakKeys.has(key)) continue;

    const stat = progress.topicStats[key];
    const sheet = resolveConceptForTopic(entry.domain, entry.topic, entry.grade);

    if (!stat || stat.attempts === 0) {
      unassessedCards.push({
        key,
        domain: entry.domain,
        topic: entry.topic,
        grade: entry.grade,
        urgency: 'unassessed',
        urgencyLabel: 'Urgent · Unassessed',
        diagnosis: `No baseline attempts logged in Class ${entry.grade} yet — review the core rule and test your speed.`,
        attempts: 0,
        accuracy: null,
        avgSeconds: null,
        targetSeconds: 25,
        conceptSheet: sheet,
      });
    } else {
      const acc = Math.round((stat.correct / stat.attempts) * 100);
      const avgSec = Math.round(stat.totalSeconds / stat.attempts);
      const targetSec = Math.max(10, Math.round(stat.targetSecondsTotal / stat.attempts));
      practicedNonGapCards.push({
        key,
        domain: entry.domain,
        topic: entry.topic,
        grade: entry.grade,
        urgency: 'unassessed',
        urgencyLabel: acc < 90 ? 'Urgent · Sharpen' : 'Priority · Keep Fresh',
        diagnosis:
          acc < 90
            ? `Currently at ${acc}% accuracy — push past 90% mastery with one focused drill.`
            : `Strong ${acc}% accuracy — keep Class ${entry.grade} retention sharp with a quick refresher.`,
        attempts: stat.attempts,
        accuracy: acc,
        avgSeconds: avgSec,
        targetSeconds: targetSec,
        conceptSheet: sheet,
      });
    }
  }

  // 3. Randomly pick 3 urgent topics prioritizing actual weak areas
  let selected: QuickStudyTopicCard[] = [];
  let poolSize = 0;

  if (accuracyGapCards.length >= count) {
    poolSize = accuracyGapCards.length;
    selected = sampleFromPool(accuracyGapCards, count, excludeSet, rng);
  } else if (allWeakCards.length >= count) {
    poolSize = allWeakCards.length;
    const remaining = count - accuracyGapCards.length;
    selected = [
      ...shuffleWithRng(accuracyGapCards, rng),
      ...sampleFromPool(paceGapCards, remaining, excludeSet, rng),
    ];
  } else if (allWeakCards.length > 0) {
    const fallbackPool =
      unassessedCards.length > 0 ? unassessedCards : practicedNonGapCards;
    poolSize = allWeakCards.length + fallbackPool.length;
    const remaining = count - allWeakCards.length;
    selected = [
      ...shuffleWithRng(allWeakCards, rng),
      ...sampleFromPool(fallbackPool, remaining, excludeSet, rng),
    ];
  } else {
    const fallbackPool =
      unassessedCards.length >= count
        ? unassessedCards
        : [...unassessedCards, ...practicedNonGapCards];
    poolSize = fallbackPool.length;
    selected = sampleFromPool(fallbackPool, count, excludeSet, rng);
  }

  return {
    topics: selected.slice(0, count),
    weakAreaCount: allWeakCards.length,
    poolSize,
    totalClassTopics: classSyllabus.length,
    classLabel,
    hasWeakAreas: allWeakCards.length > 0,
  };
}
