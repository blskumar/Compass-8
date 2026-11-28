import { getAllTopicCatalog } from '../data/questionEngine';
import {
  ClassTrackId,
  DOMAIN_META,
  DomainId,
  GradeLevel,
  SessionRecord,
  StudentProgress,
} from '../types/aptitude';
import { classifyQuadrant, getDomainMetrics } from './storage';

const DAY_MS = 24 * 60 * 60 * 1000;
const HISTORY_WINDOW_DAYS = 28;
const ALL_DOMAINS: DomainId[] = ['math', 'mental', 'science', 'social'];

export type VelocityStatus = 'not-started' | 'light' | 'steady' | 'fast' | 'mastered';

export interface DomainVelocityEstimate {
  domain: DomainId;
  label: string;
  status: VelocityStatus;
  masteredTopics: number;
  totalTopics: number;
  masteryPercent: number;
  domainAttempts: number;
  domainAccuracy: number | null;
  questionsInWindow: number;
  sessionsInWindow: number;
  questionsPerDay: number;
  questionsPerWeek: number;
  sessionsPerWeek: number;
  recent7dQuestions: number;
  prior7dQuestions: number;
  paceTrendDeltaPct: number | null;
  estimatedQuestionsRemaining: number;
  estimatedDaysToMastery: number | null;
  estimatedTimeLabel: string;
  projectedMasteryDateLabel: string | null;
  acceleratedDaysToMastery: number | null;
  acceleratedTimeLabel: string | null;
  recommendation: string;
}

export interface LearningVelocitySummary {
  domains: Record<DomainId, DomainVelocityEstimate>;
  orderedDomains: DomainVelocityEstimate[];
  activeWindowDays: number;
  overallQuestionsPerDay: number;
  overallQuestionsPerWeek: number;
  overallSessionsPerWeek: number;
  recommendedDomain: DomainId | null;
}

function getSessionDomainQuestions(session: SessionRecord, domain: DomainId): number {
  const breakdown = session.domainBreakdown?.[domain];
  if (breakdown && breakdown.total > 0) {
    return breakdown.total;
  }
  if (session.mode === 'domain' && session.focusDomain === domain) {
    return session.totalQuestions;
  }
  if (session.mode === 'diagnostic' && Object.keys(session.domainBreakdown ?? {}).length === 0) {
    return Math.round(session.totalQuestions / 4);
  }
  return 0;
}

export function formatEstimatedDuration(days: number | null): string {
  if (days === null) return 'Needs baseline';
  if (days <= 0) return 'Mastered';
  if (days === 1) return '~1 day';
  if (days <= 13) return `~${days} days`;
  if (days <= 45) {
    const weeks = Math.max(2, Math.round(days / 7));
    return `~${weeks} weeks`;
  }
  const months = Math.max(2, Math.round(days / 30));
  return `~${months} months`;
}

function formatProjectedDate(days: number, referenceDate: Date): string {
  const target = new Date(referenceDate.getTime() + days * DAY_MS);
  return target.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function analyzeDomainVelocity(
  progress: StudentProgress,
  domain: DomainId,
  referenceDate: Date = new Date(),
  classTrack: ClassTrackId = 'class8',
  combinedGrades?: GradeLevel[]
): DomainVelocityEstimate {
  const nowMs = referenceDate.getTime();
  const cutoffMs = nowMs - HISTORY_WINDOW_DAYS * DAY_MS;
  const recent7CutoffMs = nowMs - 7 * DAY_MS;
  const prior7CutoffMs = nowMs - 14 * DAY_MS;

  const rawTopics = getAllTopicCatalog(classTrack).filter((t) => t.domain === domain);
  const catalogTopics =
    classTrack === 'combined' && combinedGrades && combinedGrades.length > 0
      ? rawTopics.filter((t) => combinedGrades.includes(t.grade))
      : rawTopics;
  const totalTopics = catalogTopics.length;
  const domainMetrics = getDomainMetrics(progress, domain);

  let masteredTopics = 0;
  let estimatedQuestionsRemaining = 0;

  for (const item of catalogTopics) {
    const stat = progress.topicStats[`${domain}::${item.topic}`];
    if (!stat || stat.attempts <= 0) {
      estimatedQuestionsRemaining += 3;
      continue;
    }

    const acc = Math.round((stat.correct / stat.attempts) * 100);
    const avgSec = Math.round(stat.totalSeconds / stat.attempts);
    const targetSec = Math.max(10, Math.round(stat.targetSecondsTotal / stat.attempts));
    const quadrant = classifyQuadrant(acc, avgSec, targetSec);

    if (quadrant === 'Mastered') {
      masteredTopics += 1;
    } else if (acc < 60) {
      estimatedQuestionsRemaining += 4;
    } else if (acc < 75) {
      estimatedQuestionsRemaining += 3;
    } else {
      // Accurate · Build Speed
      estimatedQuestionsRemaining += 2;
    }
  }

  const masteryPercent = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

  // Historical session completion window
  const validSessions = progress.sessions.filter(
    (s) => s.timestamp <= nowMs && s.totalQuestions > 0
  );
  const windowSessions = validSessions.filter((s) => s.timestamp >= cutoffMs);
  const activeSessions = windowSessions.length > 0 ? windowSessions : validSessions;

  let earliestTs = nowMs;
  let domainQuestionsInWindow = 0;
  let domainSessionsInWindow = 0;
  let overallQuestionsInWindow = 0;
  let recent7dQuestions = 0;
  let prior7dQuestions = 0;

  for (const sess of activeSessions) {
    if (sess.timestamp < earliestTs) {
      earliestTs = sess.timestamp;
    }
    overallQuestionsInWindow += sess.totalQuestions;
    const domQ = getSessionDomainQuestions(sess, domain);
    if (domQ > 0) {
      domainQuestionsInWindow += domQ;
      domainSessionsInWindow += 1;
      if (sess.timestamp >= recent7CutoffMs) {
        recent7dQuestions += domQ;
      } else if (sess.timestamp >= prior7CutoffMs) {
        prior7dQuestions += domQ;
      }
    }
  }

  const rawSpanDays =
    activeSessions.length > 0
      ? Math.max(1, Math.min(HISTORY_WINDOW_DAYS, Math.floor((nowMs - earliestTs) / DAY_MS) + 1))
      : 0;
  const effectiveWindowDays = Math.max(7, rawSpanDays || 7);

  // Fallback gracefully if topicStats exist without matching session breakdowns
  if (domainQuestionsInWindow === 0 && domainMetrics.attempts > 0) {
    domainQuestionsInWindow = domainMetrics.attempts;
    domainSessionsInWindow = Math.max(1, Math.round(domainMetrics.attempts / 8));
  }

  const rawDomainPerDay = domainQuestionsInWindow / effectiveWindowDays;
  const overallPerDay = overallQuestionsInWindow / effectiveWindowDays;

  // When a student has very little domain-specific history (e.g., 1 diagnostic), blend lightly with overall cadence
  const effectivePerDay =
    domainQuestionsInWindow > 0
      ? domainQuestionsInWindow >= 6 || domainSessionsInWindow >= 2
        ? rawDomainPerDay
        : Math.max(rawDomainPerDay, overallPerDay * 0.3)
      : 0;

  const questionsPerDay = Number(effectivePerDay.toFixed(1));
  const questionsPerWeek = Number((effectivePerDay * 7).toFixed(1));
  const sessionsPerWeek = Number(((domainSessionsInWindow / effectiveWindowDays) * 7).toFixed(1));

  const paceTrendDeltaPct =
    prior7dQuestions > 0
      ? Math.round(((recent7dQuestions - prior7dQuestions) / prior7dQuestions) * 100)
      : null;

  // Fully mastered domain check
  if (
    masteredTopics === totalTopics &&
    totalTopics > 0 &&
    domainMetrics.attempts > 0 &&
    (domainMetrics.accuracy ?? 0) >= 75
  ) {
    return {
      domain,
      label: DOMAIN_META[domain].shortName,
      status: 'mastered',
      masteredTopics,
      totalTopics,
      masteryPercent: 100,
      domainAttempts: domainMetrics.attempts,
      domainAccuracy: domainMetrics.accuracy,
      questionsInWindow: domainQuestionsInWindow,
      sessionsInWindow: domainSessionsInWindow,
      questionsPerDay,
      questionsPerWeek,
      sessionsPerWeek,
      recent7dQuestions,
      prior7dQuestions,
      paceTrendDeltaPct,
      estimatedQuestionsRemaining: 0,
      estimatedDaysToMastery: 0,
      estimatedTimeLabel: 'Mastered',
      projectedMasteryDateLabel: null,
      acceleratedDaysToMastery: null,
      acceleratedTimeLabel: null,
      recommendation: `All ${totalTopics} ${DOMAIN_META[domain].shortName} syllabus topics meet speed and accuracy benchmarks. Maintain with periodic drills.`,
    };
  }

  // Not yet started in this domain
  if (domainMetrics.attempts === 0 && domainQuestionsInWindow === 0) {
    return {
      domain,
      label: DOMAIN_META[domain].shortName,
      status: 'not-started',
      masteredTopics: 0,
      totalTopics,
      masteryPercent: 0,
      domainAttempts: 0,
      domainAccuracy: null,
      questionsInWindow: 0,
      sessionsInWindow: 0,
      questionsPerDay: 0,
      questionsPerWeek: 0,
      sessionsPerWeek: 0,
      recent7dQuestions: 0,
      prior7dQuestions: 0,
      paceTrendDeltaPct: null,
      estimatedQuestionsRemaining,
      estimatedDaysToMastery: null,
      estimatedTimeLabel: 'Needs baseline',
      projectedMasteryDateLabel: null,
      acceleratedDaysToMastery: null,
      acceleratedTimeLabel: null,
      recommendation: `Complete one 8-question ${DOMAIN_META[domain].shortName} drill (~${estimatedQuestionsRemaining} questions across ${totalTopics} topics) to establish your mastery timeline.`,
    };
  }

  const safePerDay = Math.max(0.25, effectivePerDay);
  const estimatedDaysToMastery = Math.max(
    1,
    Math.ceil(estimatedQuestionsRemaining / safePerDay)
  );
  const estimatedTimeLabel = formatEstimatedDuration(estimatedDaysToMastery);
  const projectedMasteryDateLabel = formatProjectedDate(estimatedDaysToMastery, referenceDate);

  // Accelerated reference pace: +1 focused 8-question drill every 2 days (or 2x current pace, whichever is greater)
  const targetFastDailyPace = Math.max(effectivePerDay * 1.75, 4);
  const rawAccelDays = Math.max(1, Math.ceil(estimatedQuestionsRemaining / targetFastDailyPace));
  const acceleratedDaysToMastery =
    rawAccelDays < estimatedDaysToMastery ? rawAccelDays : null;
  const acceleratedTimeLabel = acceleratedDaysToMastery
    ? formatEstimatedDuration(acceleratedDaysToMastery)
    : null;

  let status: VelocityStatus = 'steady';
  if (questionsPerWeek >= 16) {
    status = 'fast';
  } else if (questionsPerWeek < 7) {
    status = 'light';
  }

  const remainingTopics = totalTopics - masteredTopics;
  const recommendation =
    status === 'fast'
      ? `Strong pace (${questionsPerWeek} Q/week). Roughly ${estimatedQuestionsRemaining} targeted questions remain across ${remainingTopics} unmastered ${remainingTopics === 1 ? 'topic' : 'topics'}.`
      : status === 'steady'
        ? `Steady rhythm (${questionsPerWeek} Q/week). Adding one extra 8-question drill per week trims mastery to ${acceleratedTimeLabel ?? estimatedTimeLabel}.`
        : `Light cadence (${questionsPerWeek} Q/week). Completing one 8-question ${DOMAIN_META[domain].shortName} drill every 2 days accelerates mastery to ${acceleratedTimeLabel ?? '~1 week'}.`;

  return {
    domain,
    label: DOMAIN_META[domain].shortName,
    status,
    masteredTopics,
    totalTopics,
    masteryPercent,
    domainAttempts: domainMetrics.attempts,
    domainAccuracy: domainMetrics.accuracy,
    questionsInWindow: domainQuestionsInWindow,
    sessionsInWindow: domainSessionsInWindow,
    questionsPerDay,
    questionsPerWeek,
    sessionsPerWeek,
    recent7dQuestions,
    prior7dQuestions,
    paceTrendDeltaPct,
    estimatedQuestionsRemaining,
    estimatedDaysToMastery,
    estimatedTimeLabel,
    projectedMasteryDateLabel,
    acceleratedDaysToMastery,
    acceleratedTimeLabel,
    recommendation,
  };
}

export function analyzeAllLearningVelocities(
  progress: StudentProgress,
  referenceDate: Date = new Date(),
  classTrack: ClassTrackId = 'class8',
  combinedGrades?: GradeLevel[]
): LearningVelocitySummary {
  const nowMs = referenceDate.getTime();
  const cutoffMs = nowMs - HISTORY_WINDOW_DAYS * DAY_MS;

  const validSessions = progress.sessions.filter(
    (s) => s.timestamp <= nowMs && s.totalQuestions > 0
  );
  const windowSessions = validSessions.filter((s) => s.timestamp >= cutoffMs);
  const activeSessions = windowSessions.length > 0 ? windowSessions : validSessions;

  let earliestTs = nowMs;
  let totalQuestions = 0;
  for (const s of activeSessions) {
    if (s.timestamp < earliestTs) earliestTs = s.timestamp;
    totalQuestions += s.totalQuestions;
  }

  const rawSpanDays =
    activeSessions.length > 0
      ? Math.max(1, Math.min(HISTORY_WINDOW_DAYS, Math.floor((nowMs - earliestTs) / DAY_MS) + 1))
      : 0;
  const effectiveDays = Math.max(7, rawSpanDays || 7);

  if (totalQuestions === 0 && progress.totalSolved > 0) {
    totalQuestions = progress.totalSolved;
  }

  const overallQuestionsPerDay = Number((totalQuestions / effectiveDays).toFixed(1));
  const overallQuestionsPerWeek = Number(((totalQuestions / effectiveDays) * 7).toFixed(1));
  const overallSessionsPerWeek = Number(
    (((activeSessions.length || (totalQuestions > 0 ? 1 : 0)) / effectiveDays) * 7).toFixed(1)
  );

  const domains = {} as Record<DomainId, DomainVelocityEstimate>;
  const orderedDomains: DomainVelocityEstimate[] = [];

  for (const dom of ALL_DOMAINS) {
    const est = analyzeDomainVelocity(
      progress,
      dom,
      referenceDate,
      classTrack,
      combinedGrades
    );
    domains[dom] = est;
    orderedDomains.push(est);
  }

  // Pick highest-priority in-progress domain (or first not-started domain if none started)
  const inProgress = orderedDomains
    .filter((d) => d.status !== 'mastered' && d.status !== 'not-started')
    .sort((a, b) => (b.estimatedDaysToMastery ?? 0) - (a.estimatedDaysToMastery ?? 0));
  const notStarted = orderedDomains.find((d) => d.status === 'not-started');

  const recommendedDomain = inProgress[0]?.domain ?? notStarted?.domain ?? 'math';

  return {
    domains,
    orderedDomains,
    activeWindowDays: rawSpanDays || 0,
    overallQuestionsPerDay,
    overallQuestionsPerWeek,
    overallSessionsPerWeek,
    recommendedDomain,
  };
}
