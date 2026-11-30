import { DOMAIN_META, DomainId, SessionRecord, StudentProgress } from '../types/aptitude';
import { getDomainMetrics } from './storage';

export const SUMMARY_CORE_DOMAINS: DomainId[] = ['math', 'science', 'social', 'mental'];
export const DEFAULT_RECENT_SESSION_WINDOW = 5;

export interface RecentDomainPerformance {
  domain: DomainId;
  label: string;
  fullName: string;
  accuracy: number;
  correct: number;
  total: number;
  avgSeconds: number | null;
  sessionsCount: number;
  latestTimestamp: number | null;
  recentDelta: number | null;
  standoutTopic: string | null;
  focusTopic: string | null;
}

export type DomainSummarySource = 'recent-sessions' | 'topic-stats' | 'empty';

export interface DomainKnowledgeSummaryReport {
  dataSource: DomainSummarySource;
  sessionsAnalyzed: number;
  totalAvailableSessions: number;
  questionsAnalyzed: number;
  overallRecentAccuracy: number | null;
  rankedDomains: RecentDomainPerformance[];
  topDomain: RecentDomainPerformance | null;
  lowestDomain: RecentDomainPerformance | null;
  untestedDomains: DomainId[];
  spreadPct: number | null;
  isTied: boolean;
  headlineSummary: string;
  topDomainNarrative: string | null;
  lowestDomainNarrative: string | null;
  actionRecommendation: string;
}

interface DomainAccumulator {
  correct: number;
  total: number;
  weightedSeconds: number;
  sessionsCount: number;
  latestTimestamp: number | null;
  sessionAccuracies: number[];
}

function getTopicHighlights(
  progress: StudentProgress,
  domain: DomainId
): { standoutTopic: string | null; focusTopic: string | null } {
  const domainTopics = Object.values(progress.topicStats).filter(
    (stat) => stat.domain === domain && stat.attempts > 0
  );
  if (domainTopics.length === 0) {
    return { standoutTopic: null, focusTopic: null };
  }

  const scored = domainTopics.map((stat) => ({
    topic: stat.topic,
    accuracy: (stat.correct / stat.attempts) * 100,
    attempts: stat.attempts,
  }));

  const sortedBest = [...scored].sort((a, b) => {
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.attempts - a.attempts;
  });

  const sortedWeakest = [...scored].sort((a, b) => {
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    return b.attempts - a.attempts;
  });

  return {
    standoutTopic: sortedBest[0]?.topic ?? null,
    focusTopic: sortedWeakest[0]?.topic ?? null,
  };
}

function extractSessionDomains(
  session: SessionRecord
): { domain: DomainId; correct: number; total: number; avgSeconds: number }[] {
  const entries: { domain: DomainId; correct: number; total: number; avgSeconds: number }[] = [];
  const breakdown = session.domainBreakdown ?? {};

  for (const domain of SUMMARY_CORE_DOMAINS) {
    const item = breakdown[domain];
    if (item && item.total > 0) {
      entries.push({
        domain,
        correct: item.correct,
        total: item.total,
        avgSeconds: item.avgSeconds,
      });
    }
  }

  if (entries.length === 0 && session.focusDomain && session.totalQuestions > 0) {
    entries.push({
      domain: session.focusDomain,
      correct: session.correctCount,
      total: session.totalQuestions,
      avgSeconds: session.avgSeconds,
    });
  }

  return entries;
}

function formatDomainList(domains: DomainId[]): string {
  const names = domains.map((d) => DOMAIN_META[d].shortName);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function buildDomainKnowledgeSummary(
  progress: StudentProgress,
  options?: { recentSessionLimit?: number | null }
): DomainKnowledgeSummaryReport {
  const totalAvailableSessions = progress.sessions.length;
  const sortedSessions = [...progress.sessions].sort((a, b) => b.timestamp - a.timestamp);
  const limit =
    options?.recentSessionLimit === undefined
      ? DEFAULT_RECENT_SESSION_WINDOW
      : options.recentSessionLimit;
  const scopedSessions =
    limit && limit > 0 ? sortedSessions.slice(0, limit) : sortedSessions;

  const accumulators = new Map<DomainId, DomainAccumulator>();

  for (const session of scopedSessions) {
    const domainEntries = extractSessionDomains(session);
    for (const entry of domainEntries) {
      const current = accumulators.get(entry.domain) ?? {
        correct: 0,
        total: 0,
        weightedSeconds: 0,
        sessionsCount: 0,
        latestTimestamp: null,
        sessionAccuracies: [],
      };
      current.correct += entry.correct;
      current.total += entry.total;
      current.weightedSeconds += entry.avgSeconds * entry.total;
      current.sessionsCount += 1;
      if (current.latestTimestamp === null || session.timestamp > current.latestTimestamp) {
        current.latestTimestamp = session.timestamp;
      }
      current.sessionAccuracies.push(Math.round((entry.correct / entry.total) * 100));
      accumulators.set(entry.domain, current);
    }
  }

  let dataSource: DomainSummarySource = 'recent-sessions';
  let rankedDomains: RecentDomainPerformance[] = [];

  if (accumulators.size > 0) {
    rankedDomains = Array.from(accumulators.entries()).map(([domain, acc]) => {
      const accuracy = Math.round((acc.correct / acc.total) * 100);
      const avgSeconds = acc.total > 0 ? Math.round(acc.weightedSeconds / acc.total) : null;
      let recentDelta: number | null = null;
      if (acc.sessionAccuracies.length >= 2) {
        const latestAcc = acc.sessionAccuracies[0];
        const priorSlice = acc.sessionAccuracies.slice(1);
        const priorAvg = Math.round(
          priorSlice.reduce((sum, val) => sum + val, 0) / priorSlice.length
        );
        recentDelta = latestAcc - priorAvg;
      }
      const { standoutTopic, focusTopic } = getTopicHighlights(progress, domain);

      return {
        domain,
        label: DOMAIN_META[domain].shortName,
        fullName: DOMAIN_META[domain].name,
        accuracy,
        correct: acc.correct,
        total: acc.total,
        avgSeconds,
        sessionsCount: acc.sessionsCount,
        latestTimestamp: acc.latestTimestamp,
        recentDelta,
        standoutTopic,
        focusTopic,
      };
    });
  } else {
    // Fallback to cumulative topicStats when no session breakdowns exist yet
    const fallbackItems: RecentDomainPerformance[] = [];
    for (const domain of SUMMARY_CORE_DOMAINS) {
      const metrics = getDomainMetrics(progress, domain);
      if (metrics.attempts > 0 && metrics.accuracy !== null) {
        const { standoutTopic, focusTopic } = getTopicHighlights(progress, domain);
        fallbackItems.push({
          domain,
          label: DOMAIN_META[domain].shortName,
          fullName: DOMAIN_META[domain].name,
          accuracy: metrics.accuracy,
          correct: metrics.correct,
          total: metrics.attempts,
          avgSeconds: metrics.avgSeconds,
          sessionsCount: 0,
          latestTimestamp: null,
          recentDelta: null,
          standoutTopic,
          focusTopic,
        });
      }
    }

    if (fallbackItems.length > 0) {
      dataSource = 'topic-stats';
      rankedDomains = fallbackItems;
    } else {
      dataSource = 'empty';
    }
  }

  rankedDomains.sort((a, b) => {
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    if (b.total !== a.total) return b.total - a.total;
    return (a.avgSeconds ?? Number.MAX_SAFE_INTEGER) - (b.avgSeconds ?? Number.MAX_SAFE_INTEGER);
  });

  const testedSet = new Set(rankedDomains.map((item) => item.domain));
  const untestedDomains = SUMMARY_CORE_DOMAINS.filter((domain) => !testedSet.has(domain));

  const sessionsAnalyzed = dataSource === 'recent-sessions' ? scopedSessions.length : 0;
  const questionsAnalyzed = rankedDomains.reduce((sum, item) => sum + item.total, 0);
  const totalCorrectAnalyzed = rankedDomains.reduce((sum, item) => sum + item.correct, 0);
  const overallRecentAccuracy =
    questionsAnalyzed > 0 ? Math.round((totalCorrectAnalyzed / questionsAnalyzed) * 100) : null;

  if (dataSource === 'empty' || rankedDomains.length === 0) {
    return {
      dataSource: 'empty',
      sessionsAnalyzed: 0,
      totalAvailableSessions,
      questionsAnalyzed: 0,
      overallRecentAccuracy: null,
      rankedDomains: [],
      topDomain: null,
      lowestDomain: null,
      untestedDomains: [...SUMMARY_CORE_DOMAINS],
      spreadPct: null,
      isTied: false,
      headlineSummary:
        'No recent test sessions have been recorded yet. Complete a diagnostic or subject drill to generate a concise summary of your strongest and lowest-performing domains.',
      topDomainNarrative: null,
      lowestDomainNarrative: null,
      actionRecommendation:
        'Start with the 4-subject diagnostic to establish your baseline across Mathematics, Science, Social Studies, and Mental Ability.',
    };
  }

  const topDomain = rankedDomains[0];
  const lowestDomain = rankedDomains.length >= 2 ? rankedDomains[rankedDomains.length - 1] : null;
  const spreadPct = lowestDomain ? topDomain.accuracy - lowestDomain.accuracy : null;
  const isTied = lowestDomain !== null && spreadPct === 0;

  const scopePrefix =
    dataSource === 'recent-sessions'
      ? `Across your last ${pluralize(sessionsAnalyzed, 'test', 'tests')} (${pluralize(questionsAnalyzed, 'question', 'questions')}, ${overallRecentAccuracy}% overall)`
      : `Across your recorded practice (${pluralize(questionsAnalyzed, 'question', 'questions')}, ${overallRecentAccuracy}% overall)`;

  let headlineSummary: string;
  if (!lowestDomain) {
    headlineSummary = `${scopePrefix}, you have only tested ${topDomain.label} so far at ${topDomain.accuracy}% accuracy. Test ${formatDomainList(untestedDomains)} next to reveal your strongest and lowest-performing subjects.`;
  } else if (isTied) {
    headlineSummary = `${scopePrefix}, your tested domains are evenly matched at ${topDomain.accuracy}% accuracy, with ${topDomain.label} holding the edge on volume and pace over ${lowestDomain.label}.`;
  } else if (spreadPct !== null && spreadPct <= 8) {
    headlineSummary = `${scopePrefix}, your domain accuracy is closely balanced: ${topDomain.label} leads at ${topDomain.accuracy}%, only ${spreadPct} points ahead of ${lowestDomain.label} at ${lowestDomain.accuracy}%.`;
  } else {
    headlineSummary = `${scopePrefix}, ${topDomain.label} is your top-performing domain at ${topDomain.accuracy}% accuracy, while ${lowestDomain.label} currently trails at ${lowestDomain.accuracy}%—a ${spreadPct}-point gap.`;
  }

  const topPaceText =
    topDomain.avgSeconds !== null ? `, averaging ${topDomain.avgSeconds}s per question` : '';
  const topSessionText =
    topDomain.sessionsCount > 0
      ? ` across ${pluralize(topDomain.sessionsCount, 'recent test', 'recent tests')}`
      : '';
  const topTopicText = topDomain.standoutTopic
    ? `, anchored by solid accuracy in ${topDomain.standoutTopic}`
    : '';
  const topDomainNarrative = `${topDomain.label} leads your recent results at ${topDomain.accuracy}% (${topDomain.correct}/${topDomain.total} correct${topPaceText})${topSessionText}${topTopicText}.`;

  let lowestDomainNarrative: string | null = null;
  if (lowestDomain) {
    const lowPaceText =
      lowestDomain.avgSeconds !== null ? `, averaging ${lowestDomain.avgSeconds}s per question` : '';
    const lowSessionText =
      lowestDomain.sessionsCount > 0
        ? ` across ${pluralize(lowestDomain.sessionsCount, 'recent test', 'recent tests')}`
        : '';
    if (lowestDomain.accuracy >= 85) {
      lowestDomainNarrative = `Even your lowest recent domain, ${lowestDomain.label}, is performing at ${lowestDomain.accuracy}% (${lowestDomain.correct}/${lowestDomain.total} correct${lowPaceText})${lowSessionText}—ready for higher-difficulty challenge sets.`;
    } else {
      const focusPhrase = lowestDomain.focusTopic
        ? ` Reviewing ${lowestDomain.focusTopic} is the quickest lever to lift this score.`
        : ` A focused 8-question drill here will strengthen your overall balance.`;
      lowestDomainNarrative = `${lowestDomain.label} sits lowest in your recent window at ${lowestDomain.accuracy}% (${lowestDomain.correct}/${lowestDomain.total} correct${lowPaceText})${lowSessionText}.${focusPhrase}`;
    }
  }

  let actionRecommendation: string;
  if (!lowestDomain) {
    actionRecommendation = `Run a full 4-subject diagnostic to benchmark ${formatDomainList(untestedDomains)} alongside ${topDomain.label}.`;
  } else if (lowestDomain.accuracy < 75) {
    actionRecommendation = lowestDomain.focusTopic
      ? `Prioritize a targeted ${lowestDomain.label} drill focusing on ${lowestDomain.focusTopic} to narrow the ${spreadPct}-point gap with ${topDomain.label}.`
      : `Prioritize a focused ${lowestDomain.label} drill to raise recent accuracy above 75% and narrow the ${spreadPct}-point spread.`;
  } else if (untestedDomains.length > 0) {
    actionRecommendation = `Your tested domains are above 75%—add a recent check-in for ${formatDomainList(untestedDomains)} to keep all four pillars measured.`;
  } else {
    actionRecommendation = `All four core domains are tracking smoothly; keep ${lowestDomain.label} sharp while pushing ${topDomain.label} into Olympiad-tier drills.`;
  }

  return {
    dataSource,
    sessionsAnalyzed,
    totalAvailableSessions,
    questionsAnalyzed,
    overallRecentAccuracy,
    rankedDomains,
    topDomain,
    lowestDomain,
    untestedDomains,
    spreadPct,
    isTied,
    headlineSummary,
    topDomainNarrative,
    lowestDomainNarrative,
    actionRecommendation,
  };
}
