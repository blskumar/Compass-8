import { KnowledgeCheckpointQuestion } from '../data/knowledgeCheckpoints';
import { DOMAIN_META, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';

export const CHECKPOINT_HISTORY_STORAGE_PREFIX = 'compass8_checkpoint_history_v1';
const MAX_CHECKPOINT_HISTORY_RECORDS = 200;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type CheckpointOutcomeFilter = 'all' | 'correct' | 'review';
export type CheckpointDomainFilter = 'all' | DomainId;
export type CheckpointDateRangeFilter = 'all' | 'today' | '7d' | '30d' | '90d';
export type ConceptMasteryLevel = 'Beginner' | 'Proficient' | 'Expert';
export type CheckpointMasteryFilter = 'all' | ConceptMasteryLevel;

export interface KnowledgeCheckpointRecord {
  id: string;
  checkpointId: string;
  domain: DomainId;
  grade?: GradeLevel;
  conceptTitle: string;
  prompt: string;
  selectedIndex: number;
  selectedOption: string;
  correctIndex: number;
  correctOption: string;
  isCorrect: boolean;
  reinforcementNote: string;
  milestoneCount: number;
  answeredAt: number;
}

export interface DomainCheckpointStat {
  domain: DomainId;
  total: number;
  correct: number;
  accuracyPct: number | null;
}

export interface ConceptMasteryInfo {
  level: ConceptMasteryLevel;
  attempts: number;
  correctCount: number;
  accuracyPct: number;
  latestIsCorrect: boolean;
  summaryText: string;
}

export interface CheckpointConceptStatus {
  checkpointId: string;
  conceptTitle: string;
  domain: DomainId;
  grade?: GradeLevel;
  attempts: number;
  correctCount: number;
  accuracyPct: number;
  latestIsCorrect: boolean;
  lastAnsweredAt: number;
  masteryLevel: ConceptMasteryLevel;
}

export interface CheckpointHistorySummary {
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number | null;
  recentTrendDelta: number | null;
  domainBreakdown: DomainCheckpointStat[];
  masteredConcepts: CheckpointConceptStatus[];
  needsReviewConcepts: CheckpointConceptStatus[];
  masteryCounts: Record<ConceptMasteryLevel, number>;
}

export function getCheckpointConceptKey(domain: DomainId, conceptTitle: string): string {
  return `${domain}::${conceptTitle}`;
}

export function classifyConceptMastery(params: {
  attempts: number;
  correctCount: number;
  latestIsCorrect: boolean;
  topicAccuracy?: number | null;
  topicAttempts?: number;
}): ConceptMasteryInfo {
  const { attempts, correctCount, latestIsCorrect, topicAccuracy = null, topicAttempts = 0 } = params;
  const accuracyPct = attempts > 0 ? Math.round((correctCount / attempts) * 100) : 0;

  let level: ConceptMasteryLevel;
  if (
    latestIsCorrect &&
    ((attempts >= 2 && accuracyPct >= 85) ||
      (correctCount >= 1 && topicAttempts >= 3 && topicAccuracy !== null && topicAccuracy >= 85))
  ) {
    level = 'Expert';
  } else if (latestIsCorrect || (attempts >= 2 && accuracyPct >= 60)) {
    level = 'Proficient';
  } else {
    level = 'Beginner';
  }

  const attemptWord = attempts === 1 ? 'checkpoint' : 'checkpoints';
  const summaryText = `${level} · ${correctCount}/${attempts} ${attemptWord} verified (${accuracyPct}%)`;

  return {
    level,
    attempts,
    correctCount,
    accuracyPct,
    latestIsCorrect,
    summaryText,
  };
}

function findMatchingTopicStat(
  progress: StudentProgress | undefined,
  domain: DomainId,
  conceptTitle: string
): { accuracy: number | null; attempts: number } {
  if (!progress) return { accuracy: null, attempts: 0 };

  const exactKey = `${domain}::${conceptTitle}`;
  const exact = progress.topicStats[exactKey];
  if (exact && exact.attempts > 0) {
    return {
      accuracy: Math.round((exact.correct / exact.attempts) * 100),
      attempts: exact.attempts,
    };
  }

  const normalizedConcept = conceptTitle.toLowerCase();
  for (const stat of Object.values(progress.topicStats)) {
    if (stat.domain !== domain || stat.attempts === 0) continue;
    const normalizedTopic = stat.topic.toLowerCase();
    if (
      normalizedConcept.includes(normalizedTopic) ||
      normalizedTopic.includes(normalizedConcept)
    ) {
      return {
        accuracy: Math.round((stat.correct / stat.attempts) * 100),
        attempts: stat.attempts,
      };
    }
  }

  return { accuracy: null, attempts: 0 };
}

export function buildConceptMasteryMap(
  records: KnowledgeCheckpointRecord[],
  progress?: StudentProgress
): Map<string, ConceptMasteryInfo> {
  const sortedNewestFirst = [...records].sort((a, b) => b.answeredAt - a.answeredAt);
  const grouped = new Map<
    string,
    { domain: DomainId; conceptTitle: string; attempts: number; correctCount: number; latestIsCorrect: boolean }
  >();

  for (const record of sortedNewestFirst) {
    const key = getCheckpointConceptKey(record.domain, record.conceptTitle);
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, {
        domain: record.domain,
        conceptTitle: record.conceptTitle,
        attempts: 1,
        correctCount: record.isCorrect ? 1 : 0,
        latestIsCorrect: record.isCorrect,
      });
    } else {
      existing.attempts += 1;
      if (record.isCorrect) existing.correctCount += 1;
    }
  }

  const result = new Map<string, ConceptMasteryInfo>();
  for (const [key, item] of grouped.entries()) {
    const topicStat = findMatchingTopicStat(progress, item.domain, item.conceptTitle);
    result.set(
      key,
      classifyConceptMastery({
        attempts: item.attempts,
        correctCount: item.correctCount,
        latestIsCorrect: item.latestIsCorrect,
        topicAccuracy: topicStat.accuracy,
        topicAttempts: topicStat.attempts,
      })
    );
  }

  return result;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'science', 'social', 'mental'];

function getStorageKey(userId?: string | null): string {
  return `${CHECKPOINT_HISTORY_STORAGE_PREFIX}:${userId && userId.trim() ? userId.trim() : 'guest'}`;
}

function isValidDomain(value: unknown): value is DomainId {
  return value === 'math' || value === 'mental' || value === 'science' || value === 'social';
}

function isValidRecord(raw: unknown): raw is KnowledgeCheckpointRecord {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.checkpointId === 'string' &&
    isValidDomain(r.domain) &&
    typeof r.conceptTitle === 'string' &&
    typeof r.prompt === 'string' &&
    typeof r.selectedIndex === 'number' &&
    typeof r.selectedOption === 'string' &&
    typeof r.correctIndex === 'number' &&
    typeof r.correctOption === 'string' &&
    typeof r.isCorrect === 'boolean' &&
    typeof r.reinforcementNote === 'string' &&
    typeof r.milestoneCount === 'number' &&
    typeof r.answeredAt === 'number'
  );
}

export function loadCheckpointHistory(userId?: string | null): KnowledgeCheckpointRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidRecord)
      .sort((a, b) => b.answeredAt - a.answeredAt)
      .slice(0, MAX_CHECKPOINT_HISTORY_RECORDS);
  } catch {
    return [];
  }
}

export function saveCheckpointHistory(
  records: KnowledgeCheckpointRecord[],
  userId?: string | null
): KnowledgeCheckpointRecord[] {
  const normalized = [...records]
    .sort((a, b) => b.answeredAt - a.answeredAt)
    .slice(0, MAX_CHECKPOINT_HISTORY_RECORDS);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getStorageKey(userId), JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage quota or restricted iframe storage errors
  }
  return normalized;
}

export function createCheckpointRecord(params: {
  question: KnowledgeCheckpointQuestion;
  selectedIndex: number;
  milestoneCount: number;
  answeredAt?: number;
}): KnowledgeCheckpointRecord {
  const { question, selectedIndex, milestoneCount } = params;
  const answeredAt = params.answeredAt ?? Date.now();
  const safeSelected =
    selectedIndex >= 0 && selectedIndex < question.options.length ? selectedIndex : 0;
  const safeCorrect =
    question.correctIndex >= 0 && question.correctIndex < question.options.length
      ? question.correctIndex
      : 0;

  return {
    id: `kcr_${answeredAt}_${Math.random().toString(36).slice(2, 7)}`,
    checkpointId: question.id,
    domain: question.domain,
    grade: question.grade,
    conceptTitle: question.conceptTitle,
    prompt: question.prompt,
    selectedIndex: safeSelected,
    selectedOption: question.options[safeSelected],
    correctIndex: safeCorrect,
    correctOption: question.options[safeCorrect],
    isCorrect: safeSelected === safeCorrect,
    reinforcementNote: question.reinforcementNote,
    milestoneCount,
    answeredAt,
  };
}

export function recordCheckpointAttempt(
  params: {
    question: KnowledgeCheckpointQuestion;
    selectedIndex: number;
    milestoneCount: number;
    answeredAt?: number;
  },
  userId?: string | null
): KnowledgeCheckpointRecord[] {
  const existing = loadCheckpointHistory(userId);
  const nextRecord = createCheckpointRecord(params);
  return saveCheckpointHistory([nextRecord, ...existing], userId);
}

export function clearCheckpointHistory(userId?: string | null): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(getStorageKey(userId));
    }
  } catch {
    // Ignore storage errors
  }
}

export function matchesCheckpointDateRange(
  answeredAt: number,
  dateRange: CheckpointDateRangeFilter,
  now: number = Date.now()
): boolean {
  if (dateRange === 'all') return true;
  if (!Number.isFinite(answeredAt)) return false;

  if (dateRange === 'today') {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    return answeredAt >= startOfToday.getTime() && answeredAt <= now + MS_PER_DAY;
  }

  const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
  return answeredAt >= now - days * MS_PER_DAY;
}

export function filterCheckpointHistory(
  records: KnowledgeCheckpointRecord[],
  filters: {
    domain?: CheckpointDomainFilter;
    outcome?: CheckpointOutcomeFilter;
    mastery?: CheckpointMasteryFilter;
    dateRange?: CheckpointDateRangeFilter;
    searchQuery?: string;
    masteryMap?: Map<string, ConceptMasteryInfo>;
    now?: number;
  }
): KnowledgeCheckpointRecord[] {
  const domain = filters.domain ?? 'all';
  const outcome = filters.outcome ?? 'all';
  const mastery = filters.mastery ?? 'all';
  const dateRange = filters.dateRange ?? 'all';
  const now = filters.now ?? Date.now();
  const searchTokens = (filters.searchQuery ?? '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const needsMasteryLookup = mastery !== 'all' || searchTokens.length > 0;
  const resolvedMasteryMap = needsMasteryLookup
    ? (filters.masteryMap ?? buildConceptMasteryMap(records))
    : null;

  return records.filter((record) => {
    if (domain !== 'all' && record.domain !== domain) return false;
    if (outcome === 'correct' && !record.isCorrect) return false;
    if (outcome === 'review' && record.isCorrect) return false;
    if (!matchesCheckpointDateRange(record.answeredAt, dateRange, now)) return false;

    const conceptKey = getCheckpointConceptKey(record.domain, record.conceptTitle);
    const masteryInfo = resolvedMasteryMap?.get(conceptKey);

    if (mastery !== 'all') {
      if (!masteryInfo || masteryInfo.level !== mastery) return false;
    }

    if (searchTokens.length > 0) {
      const domainMeta = DOMAIN_META[record.domain];
      const searchableText = [
        record.conceptTitle,
        record.prompt,
        record.reinforcementNote,
        record.selectedOption,
        record.correctOption,
        record.domain,
        domainMeta.name,
        domainMeta.shortName,
        record.grade ? `class ${record.grade}` : '',
        masteryInfo?.level ?? '',
      ]
        .join(' ')
        .toLowerCase();

      for (const token of searchTokens) {
        if (!searchableText.includes(token)) return false;
      }
    }

    return true;
  });
}

export function summarizeCheckpointHistory(
  records: KnowledgeCheckpointRecord[],
  progress?: StudentProgress
): CheckpointHistorySummary {
  const sortedNewestFirst = [...records].sort((a, b) => b.answeredAt - a.answeredAt);
  const totalAnswered = sortedNewestFirst.length;
  const correctCount = sortedNewestFirst.filter((r) => r.isCorrect).length;
  const incorrectCount = totalAnswered - correctCount;
  const accuracyPct =
    totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : null;

  // Compare recent half vs earlier half when at least 4 checkpoints are logged
  let recentTrendDelta: number | null = null;
  if (totalAnswered >= 4) {
    const windowSize = Math.min(5, Math.floor(totalAnswered / 2));
    const recentSlice = sortedNewestFirst.slice(0, windowSize);
    const earlierSlice = sortedNewestFirst.slice(windowSize, windowSize * 2);
    if (recentSlice.length > 0 && earlierSlice.length > 0) {
      const recentPct = Math.round(
        (recentSlice.filter((r) => r.isCorrect).length / recentSlice.length) * 100
      );
      const earlierPct = Math.round(
        (earlierSlice.filter((r) => r.isCorrect).length / earlierSlice.length) * 100
      );
      recentTrendDelta = recentPct - earlierPct;
    }
  }

  const domainBreakdown: DomainCheckpointStat[] = DOMAIN_ORDER.map((domain) => {
    const domainItems = sortedNewestFirst.filter((r) => r.domain === domain);
    const domainCorrect = domainItems.filter((r) => r.isCorrect).length;
    return {
      domain,
      total: domainItems.length,
      correct: domainCorrect,
      accuracyPct:
        domainItems.length > 0 ? Math.round((domainCorrect / domainItems.length) * 100) : null,
    };
  });

  const masteryMap = buildConceptMasteryMap(sortedNewestFirst, progress);

  // Track concept-level mastery using most recent attempt status + attempt counts
  const conceptMap = new Map<string, CheckpointConceptStatus>();
  for (const record of sortedNewestFirst) {
    const key = getCheckpointConceptKey(record.domain, record.conceptTitle);
    const existing = conceptMap.get(key);
    if (!existing) {
      const masteryInfo = masteryMap.get(key);
      conceptMap.set(key, {
        checkpointId: record.checkpointId,
        conceptTitle: record.conceptTitle,
        domain: record.domain,
        grade: record.grade,
        attempts: 1,
        correctCount: record.isCorrect ? 1 : 0,
        accuracyPct: record.isCorrect ? 100 : 0,
        latestIsCorrect: record.isCorrect,
        lastAnsweredAt: record.answeredAt,
        masteryLevel: masteryInfo?.level ?? (record.isCorrect ? 'Proficient' : 'Beginner'),
      });
    } else {
      existing.attempts += 1;
      if (record.isCorrect) existing.correctCount += 1;
      existing.accuracyPct = Math.round((existing.correctCount / existing.attempts) * 100);
    }
  }

  const concepts = Array.from(conceptMap.values());
  const masteredConcepts = concepts
    .filter((c) => c.latestIsCorrect)
    .sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);
  const needsReviewConcepts = concepts
    .filter((c) => !c.latestIsCorrect)
    .sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);

  const masteryCounts: Record<ConceptMasteryLevel, number> = {
    Beginner: 0,
    Proficient: 0,
    Expert: 0,
  };
  for (const concept of concepts) {
    masteryCounts[concept.masteryLevel] += 1;
  }

  return {
    totalAnswered,
    correctCount,
    incorrectCount,
    accuracyPct,
    recentTrendDelta,
    domainBreakdown,
    masteredConcepts,
    needsReviewConcepts,
    masteryCounts,
  };
}
