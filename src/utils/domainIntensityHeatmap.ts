import { ConceptCheatSheet } from '../data/conceptLibrary';
import { getAllTopicCatalog } from '../data/questionEngine';
import {
  ClassTrackId,
  DOMAIN_META,
  DomainId,
  GradeLevel,
  StudentProgress,
} from '../types/aptitude';
import { resolveConceptForTopic } from './knowledgeGaps';

export type StudyIntensityBand = 'cold' | 'cool' | 'steady' | 'active' | 'intense';

export interface StudyIntensitySubTopicCell {
  key: string;
  domain: DomainId;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number | null;
  totalSeconds: number;
  lastPracticed: number | null;
  daysSinceLastPracticed: number | null;
  intensityScore: number; // 0 to 100
  band: StudyIntensityBand;
  bandLabel: string;
  isColdSpot: boolean;
  conceptSheet: ConceptCheatSheet;
}

export interface DomainIntensityGroup {
  domain: DomainId;
  name: string;
  shortName: string;
  cells: StudyIntensitySubTopicCell[];
  totalTopics: number;
  coldSpotCount: number;
  untouchedCount: number;
  totalAttempts: number;
  totalStudySeconds: number;
  averageIntensity: number;
}

export interface DomainIntensityHeatmapReport {
  domains: DomainIntensityGroup[];
  totalTopics: number;
  coldSpotCount: number;
  untouchedCount: number;
  activeOrIntenseCount: number;
  totalStudySeconds: number;
  coldestDomain: { domain: DomainId; label: string; coldSpotCount: number } | null;
  priorityColdSpots: StudyIntensitySubTopicCell[];
  defaultInspectedCell: StudyIntensitySubTopicCell;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'science', 'social', 'mental'];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function classifyStudyIntensity(params: {
  attempts: number;
  totalSeconds: number;
  daysSinceLastPracticed: number | null;
}): { band: StudyIntensityBand; label: string; score: number; isColdSpot: boolean } {
  const { attempts, totalSeconds, daysSinceLastPracticed } = params;

  if (attempts <= 0) {
    return { band: 'cold', label: 'Cold', score: 0, isColdSpot: true };
  }

  // Volume contributes up to 75 pts (10 attempts = full volume), time up to 15 pts, recency up to 10 pts
  const volumeScore = Math.min(75, Math.round((attempts / 10) * 75));
  const timeScore = Math.min(15, Math.round((totalSeconds / 300) * 15));
  const recencyScore =
    daysSinceLastPracticed === null
      ? 0
      : daysSinceLastPracticed <= 3
        ? 10
        : daysSinceLastPracticed <= 7
          ? 7
          : daysSinceLastPracticed <= 14
            ? 4
            : 0;

  const isStale = daysSinceLastPracticed !== null && daysSinceLastPracticed > 14;
  const rawScore = Math.min(100, volumeScore + timeScore + recencyScore);
  const score = isStale ? Math.max(10, Math.round(rawScore * 0.7)) : rawScore;

  if (attempts >= 10 && !isStale) {
    return { band: 'intense', label: 'Intense', score: Math.max(85, score), isColdSpot: false };
  }
  if (attempts >= 12) {
    return { band: 'intense', label: 'Intense', score: Math.max(85, score), isColdSpot: false };
  }
  if (attempts >= 6 || score >= 60) {
    return { band: 'active', label: 'Active', score: Math.max(60, score), isColdSpot: false };
  }
  if (attempts >= 3 && !isStale) {
    return { band: 'steady', label: 'Steady', score: Math.max(35, score), isColdSpot: false };
  }
  return { band: 'cool', label: 'Cool', score: Math.max(12, score), isColdSpot: true };
}

export function formatStudyDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0m';
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export function formatRecencyLabel(daysSinceLastPracticed: number | null): string {
  if (daysSinceLastPracticed === null) return 'Not studied yet';
  if (daysSinceLastPracticed <= 0) return 'Studied today';
  if (daysSinceLastPracticed === 1) return 'Studied yesterday';
  if (daysSinceLastPracticed < 30) return `Studied ${daysSinceLastPracticed}d ago`;
  const months = Math.floor(daysSinceLastPracticed / 30);
  return `Studied ${months}mo ago`;
}

export function buildDomainIntensityHeatmap(
  progress: StudentProgress,
  classTrack: ClassTrackId = 'class8',
  combinedGrades?: GradeLevel[],
  now: number = Date.now()
): DomainIntensityHeatmapReport {
  const rawCatalog = getAllTopicCatalog(classTrack);
  const catalog =
    classTrack === 'combined' && combinedGrades && combinedGrades.length > 0
      ? rawCatalog.filter((entry) => combinedGrades.includes(entry.grade))
      : rawCatalog;

  const seenKeys = new Set<string>();
  const cellsByDomain: Record<DomainId, StudyIntensitySubTopicCell[]> = {
    math: [],
    science: [],
    social: [],
    mental: [],
  };

  const addTopicCell = (domain: DomainId, topic: string, grade?: GradeLevel) => {
    const key = `${domain}::${topic}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);

    const stat = progress.topicStats[key];
    const attempts = stat?.attempts ?? 0;
    const correct = stat?.correct ?? 0;
    const totalSeconds = stat?.totalSeconds ?? 0;
    const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
    const lastPracticed = stat?.lastPracticed ?? null;
    const daysSinceLastPracticed =
      lastPracticed !== null && attempts > 0
        ? Math.max(0, Math.floor((now - lastPracticed) / MS_PER_DAY))
        : null;

    const intensity = classifyStudyIntensity({
      attempts,
      totalSeconds,
      daysSinceLastPracticed,
    });

    cellsByDomain[domain].push({
      key,
      domain,
      topic,
      attempts,
      correct,
      accuracy,
      totalSeconds,
      lastPracticed,
      daysSinceLastPracticed,
      intensityScore: intensity.score,
      band: intensity.band,
      bandLabel: intensity.label,
      isColdSpot: intensity.isColdSpot,
      conceptSheet: resolveConceptForTopic(domain, topic, grade ?? stat?.grade),
    });
  };

  for (const entry of catalog) {
    addTopicCell(entry.domain, entry.topic, entry.grade);
  }

  const targetGrade: GradeLevel | null =
    classTrack === 'class6'
      ? 6
      : classTrack === 'class7'
        ? 7
        : classTrack === 'class8'
          ? 8
          : classTrack === 'class9'
            ? 9
            : classTrack === 'class10'
              ? 10
              : null;

  for (const stat of Object.values(progress.topicStats)) {
    const grade = stat.grade ?? 8;
    if (targetGrade !== null && grade !== targetGrade) continue;
    if (
      targetGrade === null &&
      combinedGrades &&
      combinedGrades.length > 0 &&
      !combinedGrades.includes(grade)
    ) {
      continue;
    }
    addTopicCell(stat.domain, stat.topic, grade);
  }

  const domains: DomainIntensityGroup[] = DOMAIN_ORDER.map((domain) => {
    const cells = cellsByDomain[domain];
    const totalTopics = cells.length;
    const coldSpotCount = cells.filter((c) => c.isColdSpot).length;
    const untouchedCount = cells.filter((c) => c.attempts === 0).length;
    const totalAttempts = cells.reduce((sum, c) => sum + c.attempts, 0);
    const totalStudySeconds = cells.reduce((sum, c) => sum + c.totalSeconds, 0);
    const averageIntensity =
      totalTopics > 0
        ? Math.round(cells.reduce((sum, c) => sum + c.intensityScore, 0) / totalTopics)
        : 0;

    return {
      domain,
      name: DOMAIN_META[domain].name,
      shortName: DOMAIN_META[domain].shortName,
      cells,
      totalTopics,
      coldSpotCount,
      untouchedCount,
      totalAttempts,
      totalStudySeconds,
      averageIntensity,
    };
  });

  const allCells = domains.flatMap((d) => d.cells);
  const coldSpotCount = allCells.filter((c) => c.isColdSpot).length;
  const untouchedCount = allCells.filter((c) => c.attempts === 0).length;
  const activeOrIntenseCount = allCells.filter(
    (c) => c.band === 'active' || c.band === 'intense'
  ).length;
  const totalStudySeconds = allCells.reduce((sum, c) => sum + c.totalSeconds, 0);

  const domainsWithColdSpots = [...domains]
    .filter((d) => d.coldSpotCount > 0)
    .sort((a, b) => {
      if (b.coldSpotCount !== a.coldSpotCount) return b.coldSpotCount - a.coldSpotCount;
      return a.averageIntensity - b.averageIntensity;
    });

  const coldestDomain = domainsWithColdSpots[0]
    ? {
        domain: domainsWithColdSpots[0].domain,
        label: domainsWithColdSpots[0].shortName,
        coldSpotCount: domainsWithColdSpots[0].coldSpotCount,
      }
    : null;

  const priorityColdSpots = allCells
    .filter((c) => c.isColdSpot)
    .sort((a, b) => {
      if (a.intensityScore !== b.intensityScore) return a.intensityScore - b.intensityScore;
      return a.attempts - b.attempts;
    })
    .slice(0, 6);

  const defaultInspectedCell = priorityColdSpots[0] ?? allCells[0];

  return {
    domains,
    totalTopics: allCells.length,
    coldSpotCount,
    untouchedCount,
    activeOrIntenseCount,
    totalStudySeconds,
    coldestDomain,
    priorityColdSpots,
    defaultInspectedCell,
  };
}
