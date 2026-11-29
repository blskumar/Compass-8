import { ConceptCheatSheet } from '../data/conceptLibrary';
import { CLASS_TRACKS, GRADE_LEVELS, inferTopicGrade } from '../data/syllabusCatalog';
import { ClassTrackId, DomainId, GradeLevel, StudentProgress, TopicStat } from '../types/aptitude';
import { resolveConceptForTopic } from './knowledgeGaps';
import { classifyQuadrant, SpeedAccuracyQuadrant } from './storage';

export const SPACED_REP_STORAGE_KEY = 'compass8_spaced_rep_reviews_v1';

const DAY_MS = 1000 * 60 * 60 * 24;

export type SpacedRepetitionStatus = 'due-week' | 'due-reinforce' | 'upcoming' | 'reviewed-today';

export interface SpacedRepetitionItem {
  key: string;
  domain: DomainId;
  topic: string;
  grade?: GradeLevel;
  attempts: number;
  correct: number;
  accuracy: number;
  avgSeconds: number;
  targetSeconds: number;
  quadrant: SpeedAccuracyQuadrant;
  lastPracticed: number;
  effectiveLastReviewed: number;
  daysSinceLast: number;
  daysSincePracticed: number;
  recommendedIntervalDays: number;
  daysUntilDue: number;
  isDueToday: boolean;
  isFromWeekAgo: boolean;
  reviewedToday: boolean;
  status: SpacedRepetitionStatus;
  reasonText: string;
  conceptSheet: ConceptCheatSheet;
}

export interface SpacedRepetitionPlan {
  dueToday: SpacedRepetitionItem[];
  upcoming: SpacedRepetitionItem[];
  allItems: SpacedRepetitionItem[];
  dueCount: number;
  weekOldDueCount: number;
  reviewedTodayCount: number;
  totalTrackedTopics: number;
}

function isSameLocalDay(tsA: number, tsB: number): boolean {
  if (tsA <= 0 || tsB <= 0) return false;
  const a = new Date(tsA);
  const b = new Date(tsB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function loadSpacedRepetitionReviews(): Record<string, number> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(SPACED_REP_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const sanitized: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        sanitized[k] = v;
      }
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function saveSpacedRepetitionReview(
  topicKey: string,
  timestamp: number = Date.now()
): Record<string, number> {
  const current = loadSpacedRepetitionReviews();
  const next = { ...current, [topicKey]: timestamp };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SPACED_REP_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore private browsing / storage quota errors
  }
  return next;
}

export function getRecommendedReviewIntervalDays(quadrant: SpeedAccuracyQuadrant): number {
  switch (quadrant) {
    case 'Needs Concept Review':
      return 3;
    case 'Rushed · Check Steps':
      return 4;
    case 'Accurate · Build Speed':
      return 5;
    case 'Mastered':
    default:
      return 7;
  }
}

function formatAgoText(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days === 7) return '1 week ago';
  return `${days} days ago`;
}

function buildItem(
  stat: TopicStat,
  now: number,
  manualReviews: Record<string, number>
): SpacedRepetitionItem | null {
  if (stat.attempts <= 0 || stat.lastPracticed <= 0) return null;

  const key = `${stat.domain}::${stat.topic}`;
  const accuracy = Math.round((stat.correct / stat.attempts) * 100);
  const avgSeconds = Math.round(stat.totalSeconds / stat.attempts);
  const targetSeconds = Math.max(10, Math.round(stat.targetSecondsTotal / stat.attempts));
  const quadrant = classifyQuadrant(accuracy, avgSeconds, targetSeconds);

  const manualTs = manualReviews[key] ?? 0;
  const effectiveLastReviewed = Math.max(stat.lastPracticed, manualTs);
  const daysSinceLast = Math.max(0, Math.floor((now - effectiveLastReviewed) / DAY_MS));
  const daysSincePracticed = Math.max(0, Math.floor((now - stat.lastPracticed) / DAY_MS));
  const recommendedIntervalDays = getRecommendedReviewIntervalDays(quadrant);
  const daysUntilDue = Math.max(0, recommendedIntervalDays - daysSinceLast);
  const isDueToday = daysSinceLast >= recommendedIntervalDays;
  const isFromWeekAgo = daysSincePracticed >= 7;
  const reviewedToday = manualTs > stat.lastPracticed && isSameLocalDay(manualTs, now);

  let status: SpacedRepetitionStatus = 'upcoming';
  if (reviewedToday) {
    status = 'reviewed-today';
  } else if (isDueToday && daysSinceLast >= 7) {
    status = 'due-week';
  } else if (isDueToday) {
    status = 'due-reinforce';
  }

  let reasonText = '';
  if (reviewedToday) {
    reasonText = `Refreshed today · Next ${recommendedIntervalDays}-day recall check in ${recommendedIntervalDays}d`;
  } else if (status === 'due-week') {
    reasonText =
      accuracy < 75
        ? `Practiced ${formatAgoText(daysSinceLast)} at ${accuracy}% accuracy — overdue for concept reinforcement`
        : quadrant === 'Accurate · Build Speed'
          ? `Practiced ${formatAgoText(daysSinceLast)} (${avgSeconds}s avg vs ${targetSeconds}s target) — 1-week speed refresh due`
          : `Mastered ${formatAgoText(daysSinceLast)} (${accuracy}%) — 1-week retention check due today`;
  } else if (status === 'due-reinforce') {
    reasonText =
      accuracy < 75
        ? `Practiced ${formatAgoText(daysSinceLast)} at ${accuracy}% accuracy (${quadrant}) — reinforce today`
        : `Practiced ${formatAgoText(daysSinceLast)} (${avgSeconds}s pace) — timed shortcut review due today`;
  } else {
    const targetDesc =
      recommendedIntervalDays === 7
        ? '1-week retention check'
        : `${recommendedIntervalDays}-day reinforcement check`;
    reasonText = `Last practiced ${formatAgoText(daysSinceLast)} (${accuracy}%) · ${targetDesc} in ${daysUntilDue} ${daysUntilDue === 1 ? 'day' : 'days'}`;
  }

  return {
    key,
    domain: stat.domain,
    topic: stat.topic,
    grade: stat.grade,
    attempts: stat.attempts,
    correct: stat.correct,
    accuracy,
    avgSeconds,
    targetSeconds,
    quadrant,
    lastPracticed: stat.lastPracticed,
    effectiveLastReviewed,
    daysSinceLast,
    daysSincePracticed,
    recommendedIntervalDays,
    daysUntilDue,
    isDueToday,
    isFromWeekAgo,
    reviewedToday,
    status,
    reasonText,
    conceptSheet: resolveConceptForTopic(stat.domain, stat.topic, stat.grade),
  };
}

function scoreUrgency(item: SpacedRepetitionItem): number {
  const overdueDays = item.daysSinceLast - item.recommendedIntervalDays;
  const accuracyPenalty = Math.max(0, 100 - item.accuracy);
  const weekBonus = item.daysSinceLast >= 7 ? 35 : 0;
  return overdueDays * 8 + accuracyPenalty + weekBonus;
}

export function buildSpacedRepetitionPlan(
  progress: StudentProgress,
  options?: {
    now?: number;
    manualReviews?: Record<string, number>;
    limit?: number;
    classTrack?: ClassTrackId;
    combinedGrades?: GradeLevel[];
  }
): SpacedRepetitionPlan {
  const now = options?.now ?? Date.now();
  const manualReviews = options?.manualReviews ?? {};
  const limit = options?.limit ?? 6;
  const classTrack = options?.classTrack;
  const allowedGrades: GradeLevel[] | null = classTrack
    ? classTrack === 'combined'
      ? options?.combinedGrades && options.combinedGrades.length > 0
        ? options.combinedGrades
        : [...GRADE_LEVELS]
      : CLASS_TRACKS[classTrack].grade
        ? [CLASS_TRACKS[classTrack].grade!]
        : null
    : null;

  const allItems: SpacedRepetitionItem[] = [];
  for (const stat of Object.values(progress.topicStats)) {
    if (allowedGrades) {
      const statGrade = inferTopicGrade(stat.domain, stat.topic, stat.grade);
      if (!allowedGrades.includes(statGrade)) continue;
    }
    const item = buildItem(stat, now, manualReviews);
    if (item) {
      allItems.push(item);
    }
  }

  const dueToday = allItems
    .filter((item) => item.isDueToday)
    .sort((a, b) => {
      const scoreDiff = scoreUrgency(b) - scoreUrgency(a);
      if (scoreDiff !== 0) return scoreDiff;
      return a.effectiveLastReviewed - b.effectiveLastReviewed;
    });

  const upcoming = allItems
    .filter((item) => !item.isDueToday)
    .sort((a, b) => {
      if (a.reviewedToday !== b.reviewedToday) {
        return a.reviewedToday ? 1 : -1;
      }
      if (a.daysUntilDue !== b.daysUntilDue) {
        return a.daysUntilDue - b.daysUntilDue;
      }
      if (a.accuracy !== b.accuracy) {
        return a.accuracy - b.accuracy;
      }
      return a.effectiveLastReviewed - b.effectiveLastReviewed;
    });

  const slicedDue = limit > 0 ? dueToday.slice(0, limit) : dueToday;
  const slicedUpcoming = limit > 0 ? upcoming.slice(0, limit) : upcoming;

  return {
    dueToday: slicedDue,
    upcoming: slicedUpcoming,
    allItems: [...dueToday, ...upcoming],
    dueCount: dueToday.length,
    weekOldDueCount: dueToday.filter((item) => item.isFromWeekAgo).length,
    reviewedTodayCount: allItems.filter((item) => item.reviewedToday).length,
    totalTrackedTopics: allItems.length,
  };
}
