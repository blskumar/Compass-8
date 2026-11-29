import { DOMAIN_META, DomainId, SessionRecord, StudentProgress } from '../types/aptitude';

export type DomainTrendDirection = 'improving' | 'steady' | 'declining' | 'insufficient';

export interface DomainSessionPoint {
  sessionId: string;
  timestamp: number;
  accuracy: number;
  correct: number;
  total: number;
}

export interface DomainTrendSeries {
  domain: DomainId;
  points: DomainSessionPoint[];
  direction: DomainTrendDirection;
  deltaPct: number | null;
  slopePerSession: number | null;
  latestAccuracy: number | null;
  summaryLabel: string;
  tooltipText: string;
  ariaSummary: string;
}

export interface SparklinePointCoord {
  x: number;
  y: number;
  point: DomainSessionPoint;
}

export interface SparklineGeometry {
  width: number;
  height: number;
  coords: SparklinePointCoord[];
  linePath: string;
  areaPath: string;
}

function extractDomainPoint(
  session: SessionRecord,
  domain: DomainId
): DomainSessionPoint | null {
  const breakdown = session.domainBreakdown?.[domain];
  if (breakdown && breakdown.total > 0) {
    return {
      sessionId: session.id,
      timestamp: session.timestamp,
      accuracy: Math.round((breakdown.correct / breakdown.total) * 100),
      correct: breakdown.correct,
      total: breakdown.total,
    };
  }

  if (session.focusDomain === domain && session.totalQuestions > 0) {
    return {
      sessionId: session.id,
      timestamp: session.timestamp,
      accuracy: Math.round((session.correctCount / session.totalQuestions) * 100),
      correct: session.correctCount,
      total: session.totalQuestions,
    };
  }

  return null;
}

function computeLinearSlope(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }

  const denominator = n * sumXX - sumX * sumX;
  if (denominator === 0) return 0;
  return (n * sumXY - sumX * sumY) / denominator;
}

export function extractDomainTrendSeries(
  progress: StudentProgress,
  domain: DomainId,
  maxSessions = 5
): DomainTrendSeries {
  const domainName = DOMAIN_META[domain].shortName;

  // Sort chronologically ascending so the sparkline flows oldest -> newest
  const chronologicalSessions = [...progress.sessions].sort(
    (a, b) => a.timestamp - b.timestamp
  );

  const allPoints: DomainSessionPoint[] = [];
  for (const session of chronologicalSessions) {
    const pt = extractDomainPoint(session, domain);
    if (pt) allPoints.push(pt);
  }

  const points = allPoints.slice(-Math.max(1, maxSessions));

  if (points.length === 0) {
    return {
      domain,
      points: [],
      direction: 'insufficient',
      deltaPct: null,
      slopePerSession: null,
      latestAccuracy: null,
      summaryLabel: 'No data',
      tooltipText: `No ${domainName} sessions logged yet.`,
      ariaSummary: `${domainName} 5-session trend: no sessions logged yet`,
    };
  }

  if (points.length === 1) {
    const acc = points[0].accuracy;
    return {
      domain,
      points,
      direction: 'insufficient',
      deltaPct: null,
      slopePerSession: null,
      latestAccuracy: acc,
      summaryLabel: '1 session',
      tooltipText: `1 ${domainName} session logged (${acc}%). Complete another session to chart improvement.`,
      ariaSummary: `${domainName} trend: 1 session at ${acc}% accuracy`,
    };
  }

  const accuracies = points.map((p) => p.accuracy);
  const firstAcc = accuracies[0];
  const latestAcc = accuracies[accuracies.length - 1];
  const deltaPct = latestAcc - firstAcc;
  const slopePerSession = Math.round(computeLinearSlope(accuracies) * 10) / 10;

  let direction: DomainTrendDirection;
  if (deltaPct >= 4 || (deltaPct >= 2 && slopePerSession >= 2)) {
    direction = 'improving';
  } else if (deltaPct <= -4 || (deltaPct <= -2 && slopePerSession <= -2)) {
    direction = 'declining';
  } else {
    direction = 'steady';
  }

  const signedDelta = deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`;
  const summaryLabel =
    direction === 'steady' && deltaPct === 0 ? 'Steady' : signedDelta;

  const sequenceStr = accuracies.map((a) => `${a}%`).join(' → ');
  const directionWord =
    direction === 'improving'
      ? 'improving'
      : direction === 'declining'
        ? 'dipping'
        : 'steady';

  const tooltipText = `Last ${points.length} ${domainName} sessions: ${sequenceStr} (${signedDelta} net, ${directionWord})`;
  const ariaSummary = `${domainName} trend over last ${points.length} sessions: ${directionWord} (${signedDelta}), sequence ${sequenceStr}`;

  return {
    domain,
    points,
    direction,
    deltaPct,
    slopePerSession,
    latestAccuracy: latestAcc,
    summaryLabel,
    tooltipText,
    ariaSummary,
  };
}

export function buildSparklineGeometry(
  points: DomainSessionPoint[],
  width = 76,
  height = 24,
  padX = 4,
  padY = 4
): SparklineGeometry {
  if (points.length === 0) {
    return { width, height, coords: [], linePath: '', areaPath: '' };
  }

  const innerW = Math.max(1, width - padX * 2);
  const innerH = Math.max(1, height - padY * 2);

  if (points.length === 1) {
    const y = padY + innerH * (1 - points[0].accuracy / 100);
    const x = width / 2;
    return {
      width,
      height,
      coords: [{ x, y, point: points[0] }],
      linePath: '',
      areaPath: '',
    };
  }

  const values = points.map((p) => p.accuracy);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);

  // Maintain at least a 24-point visual span so tiny fluctuations stay calm
  const minSpan = 24;
  let minVal = rawMin;
  let maxVal = rawMax;
  if (maxVal - minVal < minSpan) {
    const mid = (maxVal + minVal) / 2;
    minVal = Math.max(0, mid - minSpan / 2);
    maxVal = Math.min(100, minVal + minSpan);
    minVal = Math.max(0, maxVal - minSpan);
  }
  const span = Math.max(1, maxVal - minVal);

  const coords: SparklinePointCoord[] = points.map((point, index) => {
    const x = padX + (index / (points.length - 1)) * innerW;
    const normalized = (point.accuracy - minVal) / span;
    const y = padY + (1 - normalized) * innerH;
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      point,
    };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
    .join(' ');

  const bottomY = height - 2;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;

  return {
    width,
    height,
    coords,
    linePath,
    areaPath,
  };
}
