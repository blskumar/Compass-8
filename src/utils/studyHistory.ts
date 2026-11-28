import { DOMAIN_META, DomainId, SessionRecord, StudentProgress, TestMode } from '../types/aptitude';
import { classifyQuadrant, getDomainMetrics, SpeedAccuracyQuadrant } from './storage';

export interface SessionDomainSummary {
  domain: DomainId;
  name: string;
  shortName: string;
  correct: number;
  total: number;
  accuracy: number;
  avgSeconds: number;
  quadrant: SpeedAccuracyQuadrant;
}

export interface SessionAnalysisSummary {
  session: SessionRecord;
  title: string;
  reportLabel: string;
  modeLabel: string;
  timeSpentSeconds: number;
  timeSpentLabel: string;
  overallQuadrant: SpeedAccuracyQuadrant;
  domainSummaries: SessionDomainSummary[];
  strongestDomain: DomainId | null;
  weakestDomain: DomainId;
  coachingTakeaway: string;
  vsOverallDelta: number | null;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];
const DEFAULT_TARGET_SECONDS = 25;

export function getSessionModeLabel(mode: TestMode): string {
  switch (mode) {
    case 'diagnostic':
      return 'Adaptive Diagnostic';
    case 'domain':
      return 'Focused Drill';
    case 'sprint':
      return '90s Speed Sprint';
  }
}

export function getSessionTitle(session: SessionRecord): string {
  if (session.mode === 'diagnostic') {
    return '4-Subject Adaptive Diagnostic';
  }
  if (session.mode === 'sprint') {
    return '90-Second Mental Speed Sprint';
  }
  if (session.focusDomain) {
    return `${DOMAIN_META[session.focusDomain].shortName} Focused Drill`;
  }
  return 'Focused Domain Drill';
}

export function getSessionReportLabel(session: SessionRecord): string {
  if (session.mode === 'sprint') {
    return '90-Second Mental Sprint Report';
  }
  if (session.mode === 'diagnostic') {
    return '4-Subject Adaptive Diagnostic Report';
  }
  if (session.focusDomain) {
    return `${DOMAIN_META[session.focusDomain].name} Report`;
  }
  return 'Focused Subject Report';
}

export function getSessionTimeSpentSeconds(session: SessionRecord): number {
  const raw = Math.max(0, Math.round(session.avgSeconds * session.totalQuestions));
  if (session.mode === 'sprint') {
    return Math.min(90, raw || 90);
  }
  return raw;
}

export function formatSessionDuration(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.round(totalSeconds));
  if (safeSec < 60) {
    return `${safeSec}s`;
  }
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export function formatSessionTimestamp(
  timestamp: number,
  nowMs: number = Date.now()
): { dateLabel: string; timeLabel: string } {
  const date = new Date(timestamp);
  const now = new Date(nowMs);

  const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffDays = Math.round((todayStart - dayStart) / (1000 * 60 * 60 * 24));

  let dateLabel: string;
  if (diffDays === 0) {
    dateLabel = 'Today';
  } else if (diffDays === 1) {
    dateLabel = 'Yesterday';
  } else {
    const sameYear = date.getFullYear() === now.getFullYear();
    dateLabel = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      ...(sameYear ? {} : { year: 'numeric' }),
    });
  }

  const timeLabel = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return { dateLabel, timeLabel };
}

export function getStudyHistoryTotals(sessions: SessionRecord[]): {
  sessionCount: number;
  totalProblemsSolved: number;
  totalTimeSeconds: number;
  totalTimeLabel: string;
  averageAccuracy: number | null;
} {
  if (sessions.length === 0) {
    return {
      sessionCount: 0,
      totalProblemsSolved: 0,
      totalTimeSeconds: 0,
      totalTimeLabel: '0s',
      averageAccuracy: null,
    };
  }

  let totalProblemsSolved = 0;
  let totalCorrect = 0;
  let totalTimeSeconds = 0;

  for (const sess of sessions) {
    totalProblemsSolved += sess.totalQuestions;
    totalCorrect += sess.correctCount;
    totalTimeSeconds += getSessionTimeSpentSeconds(sess);
  }

  return {
    sessionCount: sessions.length,
    totalProblemsSolved,
    totalTimeSeconds,
    totalTimeLabel: formatSessionDuration(totalTimeSeconds),
    averageAccuracy:
      totalProblemsSolved > 0 ? Math.round((totalCorrect / totalProblemsSolved) * 100) : null,
  };
}

export function buildSessionAnalysis(
  session: SessionRecord,
  progress?: StudentProgress
): SessionAnalysisSummary {
  const timeSpentSeconds = getSessionTimeSpentSeconds(session);
  const targetSec = session.mode === 'sprint' ? 14 : DEFAULT_TARGET_SECONDS;
  const overallQuadrant = classifyQuadrant(session.accuracy, session.avgSeconds, targetSec);

  const domainSummaries: SessionDomainSummary[] = [];

  for (const dom of DOMAIN_ORDER) {
    const entry = session.domainBreakdown?.[dom];
    if (!entry || entry.total === 0) continue;
    const acc = Math.round((entry.correct / entry.total) * 100);
    domainSummaries.push({
      domain: dom,
      name: DOMAIN_META[dom].name,
      shortName: DOMAIN_META[dom].shortName,
      correct: entry.correct,
      total: entry.total,
      accuracy: acc,
      avgSeconds: entry.avgSeconds,
      quadrant: classifyQuadrant(acc, entry.avgSeconds, targetSec),
    });
  }

  // Fallback for compact or legacy session records without per-domain breakdown
  if (domainSummaries.length === 0 && session.focusDomain) {
    const dom = session.focusDomain;
    domainSummaries.push({
      domain: dom,
      name: DOMAIN_META[dom].name,
      shortName: DOMAIN_META[dom].shortName,
      correct: session.correctCount,
      total: session.totalQuestions,
      accuracy: session.accuracy,
      avgSeconds: session.avgSeconds,
      quadrant: overallQuadrant,
    });
  }

  const sortedByStrength = [...domainSummaries].sort(
    (a, b) => b.accuracy - a.accuracy || a.avgSeconds - b.avgSeconds
  );
  const strongestDomain = sortedByStrength[0]?.domain ?? session.focusDomain ?? null;
  const weakestDomain =
    sortedByStrength[sortedByStrength.length - 1]?.domain ?? session.focusDomain ?? 'math';

  let vsOverallDelta: number | null = null;
  if (progress) {
    if (session.mode === 'domain' && session.focusDomain) {
      const m = getDomainMetrics(progress, session.focusDomain);
      if (m.accuracy !== null) {
        vsOverallDelta = session.accuracy - m.accuracy;
      }
    } else if (progress.totalSolved > 0) {
      const overallAcc = Math.round((progress.totalCorrect / progress.totalSolved) * 100);
      vsOverallDelta = session.accuracy - overallAcc;
    }
  }

  let coachingTakeaway: string;
  if (overallQuadrant === 'Mastered') {
    coachingTakeaway = `Strong pace (${session.avgSeconds}s/Q) and high precision (${session.accuracy}%). Step up to Olympiad-level drills or target another Class 8 pillar to widen your lead.`;
  } else if (overallQuadrant === 'Accurate · Build Speed') {
    coachingTakeaway = `Solid conceptual accuracy (${session.accuracy}%), with room to trim solving time below ${targetSec}s per question using shortcut tricks in the Skill Lab.`;
  } else if (overallQuadrant === 'Rushed · Check Steps') {
    coachingTakeaway = `Fast pace (${session.avgSeconds}s/Q), but hurried steps cost accuracy (${session.accuracy}%). Pause briefly to verify units and signs before locking answers.`;
  } else {
    coachingTakeaway = `Prioritize ${DOMAIN_META[weakestDomain].shortName} concepts in the Skill Lab before re-testing to build steady confidence and accuracy.`;
  }

  return {
    session,
    title: getSessionTitle(session),
    reportLabel: getSessionReportLabel(session),
    modeLabel: getSessionModeLabel(session.mode),
    timeSpentSeconds,
    timeSpentLabel: formatSessionDuration(timeSpentSeconds),
    overallQuadrant,
    domainSummaries,
    strongestDomain,
    weakestDomain,
    coachingTakeaway,
    vsOverallDelta,
  };
}
