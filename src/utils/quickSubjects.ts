import { CLASS_TRACKS, FULL_SYLLABUS_TOPICS, GRADE_LEVELS } from '../data/syllabusCatalog';
import {
  ClassTrackId,
  DOMAIN_META,
  DomainId,
  DomainMeta,
  GradeLevel,
  StudentProgress,
} from '../types/aptitude';
import { CommunityChallenge } from './communityChallenges';
import { getAllowedGradesForTrack } from './quickStudy';
import { SpacedRepetitionPlan } from './spacedRepetition';
import { getDomainMetrics } from './storage';

export type OverviewSubjectFilter = 'all' | DomainId;

export interface QuickSubjectOption {
  id: OverviewSubjectFilter;
  label: string;
  shortLabel: string;
}

export const QUICK_SUBJECT_OPTIONS: QuickSubjectOption[] = [
  { id: 'all', label: 'All Subjects', shortLabel: 'All' },
  { id: 'math', label: 'Math', shortLabel: 'Math' },
  { id: 'science', label: 'Science', shortLabel: 'Science' },
  { id: 'social', label: 'Social Studies', shortLabel: 'Social' },
  { id: 'mental', label: 'Mental Ability', shortLabel: 'Mental' },
];

export const SUBJECT_DISPLAY_ORDER: DomainId[] = ['math', 'science', 'social', 'mental'];

export interface QuickSubjectMetrics {
  domain: DomainId;
  meta: DomainMeta;
  accuracy: number | null;
  solved: number;
  avgSeconds: number | null;
  classTopicCount: number;
  classLabel: string;
}

export function getQuickSubjectMetrics(
  progress: StudentProgress,
  domain: DomainId,
  classTrack: ClassTrackId,
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): QuickSubjectMetrics {
  const stats = getDomainMetrics(progress, domain);
  const allowedGrades = getAllowedGradesForTrack(classTrack, combinedGrades);
  const classTopicCount = FULL_SYLLABUS_TOPICS.filter(
    (entry) => entry.domain === domain && allowedGrades.includes(entry.grade)
  ).length;

  return {
    domain,
    meta: DOMAIN_META[domain],
    accuracy: stats.accuracy,
    solved: stats.attempts,
    avgSeconds: stats.avgSeconds,
    classTopicCount,
    classLabel: CLASS_TRACKS[classTrack].shortLabel,
  };
}

export function filterChallengesBySubject(
  challenges: CommunityChallenge[],
  subject: OverviewSubjectFilter
): CommunityChallenge[] {
  if (subject === 'all') return challenges;
  return challenges.filter((challenge) => challenge.domain === subject);
}

export function filterSpacedPlanBySubject(
  plan: SpacedRepetitionPlan,
  subject: OverviewSubjectFilter
): SpacedRepetitionPlan {
  if (subject === 'all') return plan;

  const dueToday = plan.dueToday.filter((item) => item.domain === subject);
  const upcoming = plan.upcoming.filter((item) => item.domain === subject);
  const allItems = plan.allItems.filter((item) => item.domain === subject);

  return {
    dueToday,
    upcoming,
    allItems,
    totalTrackedTopics: allItems.length,
    dueCount: dueToday.length,
    weekOldDueCount: dueToday.filter((item) => item.status === 'due-week').length,
    reviewedTodayCount: allItems.filter((item) => item.reviewedToday).length,
  };
}

export function getQuickSubjectLabel(subject: OverviewSubjectFilter): string {
  const found = QUICK_SUBJECT_OPTIONS.find((opt) => opt.id === subject);
  return found ? found.label : 'All Subjects';
}
