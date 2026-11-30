import { CLASS_TRACKS, FULL_SYLLABUS_TOPICS, GRADE_LEVELS } from '../data/syllabusCatalog';
import {
  ClassTrackId,
  DOMAIN_META,
  DomainId,
  GradeLevel,
  StudentProgress,
} from '../types/aptitude';
import { getAllowedGradesForTrack } from './quickStudy';
import { getDomainMetrics } from './storage';

export const CORE_RADAR_DOMAINS: DomainId[] = ['math', 'science', 'social', 'mental'];
export const MASTERY_BENCHMARK_PCT = 85;

export type DomainProficiencyTier = 'Expert' | 'Proficient' | 'Developing' | 'Untested';

export interface DomainRadarDatum {
  domain: DomainId;
  label: string;
  fullName: string;
  proficiency: number;
  benchmark: number;
  accuracy: number | null;
  attempts: number;
  correct: number;
  avgSeconds: number | null;
  topicsCovered: number;
  totalClassTopics: number;
  coveragePct: number;
  tier: DomainProficiencyTier;
}

export interface DomainProficiencyRadarSummary {
  data: DomainRadarDatum[];
  testedDomainsCount: number;
  averageProficiency: number | null;
  balanceScore: number | null;
  strongestDomain: DomainRadarDatum | null;
  growthDomain: DomainRadarDatum | null;
  classLabel: string;
}

const DOMAIN_SHORT_AXIS_LABELS: Record<DomainId, string> = {
  math: 'Math',
  science: 'Science',
  social: 'Social Studies',
  mental: 'Mental Ability',
};

export function classifyDomainProficiencyTier(
  accuracy: number | null,
  attempts: number
): DomainProficiencyTier {
  if (accuracy === null || attempts === 0) return 'Untested';
  if (accuracy >= 85 && attempts >= 3) return 'Expert';
  if (accuracy >= 70) return 'Proficient';
  return 'Developing';
}

export function buildDomainProficiencyRadarData(
  progress: StudentProgress,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): DomainProficiencyRadarSummary {
  const allowedGrades = getAllowedGradesForTrack(classTrack, combinedGrades);
  const classLabel = CLASS_TRACKS[classTrack].shortLabel;

  const data: DomainRadarDatum[] = CORE_RADAR_DOMAINS.map((domain) => {
    const metrics = getDomainMetrics(progress, domain);
    const totalClassTopics = FULL_SYLLABUS_TOPICS.filter(
      (entry) => entry.domain === domain && allowedGrades.includes(entry.grade)
    ).length;

    const practicedInClass = Object.values(progress.topicStats).filter((stat) => {
      if (stat.domain !== domain || stat.attempts === 0) return false;
      if (stat.grade !== undefined) return allowedGrades.includes(stat.grade);
      return true;
    }).length;

    const topicsCovered = Math.min(totalClassTopics, practicedInClass);
    const coveragePct =
      totalClassTopics > 0 ? Math.round((topicsCovered / totalClassTopics) * 100) : 0;

    return {
      domain,
      label: DOMAIN_SHORT_AXIS_LABELS[domain],
      fullName: DOMAIN_META[domain].name,
      proficiency: metrics.accuracy ?? 0,
      benchmark: MASTERY_BENCHMARK_PCT,
      accuracy: metrics.accuracy,
      attempts: metrics.attempts,
      correct: metrics.correct,
      avgSeconds: metrics.avgSeconds,
      topicsCovered,
      totalClassTopics,
      coveragePct,
      tier: classifyDomainProficiencyTier(metrics.accuracy, metrics.attempts),
    };
  });

  const tested = data.filter((item) => item.accuracy !== null);
  const testedDomainsCount = tested.length;

  const averageProficiency =
    testedDomainsCount > 0
      ? Math.round(tested.reduce((sum, item) => sum + item.proficiency, 0) / testedDomainsCount)
      : null;

  let strongestDomain: DomainRadarDatum | null = null;
  let lowestTestedDomain: DomainRadarDatum | null = null;

  for (const item of tested) {
    if (
      !strongestDomain ||
      item.proficiency > strongestDomain.proficiency ||
      (item.proficiency === strongestDomain.proficiency && item.attempts > strongestDomain.attempts)
    ) {
      strongestDomain = item;
    }
    if (
      !lowestTestedDomain ||
      item.proficiency < lowestTestedDomain.proficiency ||
      (item.proficiency === lowestTestedDomain.proficiency &&
        item.attempts < lowestTestedDomain.attempts)
    ) {
      lowestTestedDomain = item;
    }
  }

  const firstUntested = data.find((item) => item.accuracy === null) ?? null;
  const growthDomain =
    testedDomainsCount === CORE_RADAR_DOMAINS.length
      ? lowestTestedDomain
      : lowestTestedDomain && lowestTestedDomain.proficiency < 75
        ? lowestTestedDomain
        : firstUntested ?? lowestTestedDomain;

  const balanceScore =
    testedDomainsCount >= 2 && strongestDomain && lowestTestedDomain
      ? Math.max(0, 100 - (strongestDomain.proficiency - lowestTestedDomain.proficiency))
      : null;

  return {
    data,
    testedDomainsCount,
    averageProficiency,
    balanceScore,
    strongestDomain,
    growthDomain,
    classLabel,
  };
}
