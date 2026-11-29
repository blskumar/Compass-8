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

export type HeatmapAccuracyBand = 'untested' | 'critical' | 'developing' | 'proficient' | 'strong';

export interface HeatmapSubTopicCell {
  key: string;
  domain: DomainId;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number | null;
  avgSeconds: number | null;
  targetSeconds: number | null;
  lastPracticed: number | null;
  band: HeatmapAccuracyBand;
  bandLabel: string;
  conceptSheet: ConceptCheatSheet;
}

export interface DomainHeatmapRow {
  domain: DomainId;
  name: string;
  shortName: string;
  cells: HeatmapSubTopicCell[];
  attemptedTopics: number;
  totalTopics: number;
  totalAttempts: number;
  totalCorrect: number;
  domainAccuracy: number | null;
  isStrongest: boolean;
  isWeakest: boolean;
}

export interface MasteryHeatmapSummary {
  rows: DomainHeatmapRow[];
  totalTopics: number;
  testedTopics: number;
  strongestDomain: { domain: DomainId; label: string; accuracy: number } | null;
  weakestDomain: { domain: DomainId; label: string; accuracy: number } | null;
  defaultInspectedCell: HeatmapSubTopicCell;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];

export function classifyAccuracyBand(accuracy: number | null): {
  band: HeatmapAccuracyBand;
  label: string;
} {
  if (accuracy === null) {
    return { band: 'untested', label: 'Untested' };
  }
  if (accuracy < 50) {
    return { band: 'critical', label: 'Needs Review' };
  }
  if (accuracy < 75) {
    return { band: 'developing', label: 'Building' };
  }
  if (accuracy < 90) {
    return { band: 'proficient', label: 'Proficient' };
  }
  return { band: 'strong', label: 'Strong' };
}

export function buildSubjectMasteryHeatmap(
  progress: StudentProgress,
  classTrack: ClassTrackId = 'class8',
  combinedGrades?: GradeLevel[]
): MasteryHeatmapSummary {
  const rawCatalog = getAllTopicCatalog(classTrack);
  const catalog =
    classTrack === 'combined' && combinedGrades && combinedGrades.length > 0
      ? rawCatalog.filter((entry) => combinedGrades.includes(entry.grade))
      : rawCatalog;
  const seenKeys = new Set<string>();

  const cellsByDomain: Record<DomainId, HeatmapSubTopicCell[]> = {
    math: [],
    mental: [],
    science: [],
    social: [],
  };

  const addTopicEntry = (domain: DomainId, topic: string, grade?: GradeLevel) => {
    const key = `${domain}::${topic}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);

    const stat = progress.topicStats[key];
    const attempts = stat?.attempts ?? 0;
    const correct = stat?.correct ?? 0;
    const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
    const avgSeconds = attempts > 0 ? Math.round(stat.totalSeconds / attempts) : null;
    const targetSeconds =
      attempts > 0 ? Math.max(10, Math.round(stat.targetSecondsTotal / attempts)) : null;
    const { band, label } = classifyAccuracyBand(accuracy);

    cellsByDomain[domain].push({
      key,
      domain,
      topic,
      attempts,
      correct,
      accuracy,
      avgSeconds,
      targetSeconds,
      lastPracticed: stat?.lastPracticed ?? null,
      band,
      bandLabel: label,
      conceptSheet: resolveConceptForTopic(domain, topic, grade ?? stat?.grade),
    });
  };

  for (const entry of catalog) {
    addTopicEntry(entry.domain, entry.topic, entry.grade);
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
    const g = stat.grade ?? 8;
    if (targetGrade !== null && g !== targetGrade) continue;
    if (
      targetGrade === null &&
      combinedGrades &&
      combinedGrades.length > 0 &&
      !combinedGrades.includes(g)
    ) {
      continue;
    }
    addTopicEntry(stat.domain, stat.topic, g);
  }

  const rawRows: DomainHeatmapRow[] = DOMAIN_ORDER.map((domain) => {
    const cells = cellsByDomain[domain];
    const attemptedTopics = cells.filter((c) => c.attempts > 0).length;
    const totalAttempts = cells.reduce((sum, c) => sum + c.attempts, 0);
    const totalCorrect = cells.reduce((sum, c) => sum + c.correct, 0);
    const domainAccuracy =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    return {
      domain,
      name: DOMAIN_META[domain].name,
      shortName: DOMAIN_META[domain].shortName,
      cells,
      attemptedTopics,
      totalTopics: cells.length,
      totalAttempts,
      totalCorrect,
      domainAccuracy,
      isStrongest: false,
      isWeakest: false,
    };
  });

  const attemptedRows = rawRows.filter((r) => r.domainAccuracy !== null);
  let strongestDomain: MasteryHeatmapSummary['strongestDomain'] = null;
  let weakestDomain: MasteryHeatmapSummary['weakestDomain'] = null;

  if (attemptedRows.length > 0) {
    const sorted = [...attemptedRows].sort(
      (a, b) => (b.domainAccuracy ?? 0) - (a.domainAccuracy ?? 0)
    );
    const top = sorted[0];
    strongestDomain = {
      domain: top.domain,
      label: top.shortName,
      accuracy: top.domainAccuracy ?? 0,
    };

    if (sorted.length > 1) {
      const bottom = sorted[sorted.length - 1];
      if ((bottom.domainAccuracy ?? 0) < (top.domainAccuracy ?? 0)) {
        weakestDomain = {
          domain: bottom.domain,
          label: bottom.shortName,
          accuracy: bottom.domainAccuracy ?? 0,
        };
      }
    } else if ((top.domainAccuracy ?? 100) < 75) {
      weakestDomain = {
        domain: top.domain,
        label: top.shortName,
        accuracy: top.domainAccuracy ?? 0,
      };
    }
  }

  const rows = rawRows.map((row) => ({
    ...row,
    isStrongest: strongestDomain?.domain === row.domain,
    isWeakest: weakestDomain?.domain === row.domain,
  }));

  const allCells = rows.flatMap((r) => r.cells);
  const testedCells = allCells.filter((c) => c.attempts > 0);
  const lowestAccuracyCell =
    [...testedCells].sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))[0] ?? allCells[0];

  return {
    rows,
    totalTopics: allCells.length,
    testedTopics: testedCells.length,
    strongestDomain,
    weakestDomain,
    defaultInspectedCell: lowestAccuracyCell,
  };
}
