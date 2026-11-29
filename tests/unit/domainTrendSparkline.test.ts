import { describe, expect, it } from 'vitest';
import { DomainId, SessionRecord, StudentProgress } from '../../src/types/aptitude';
import {
  buildSparklineGeometry,
  extractDomainTrendSeries,
} from '../../src/utils/domainTrendSparkline';

function makeSession(
  id: string,
  timestamp: number,
  domain: DomainId,
  correct: number,
  total: number,
  options?: { omitBreakdown?: boolean }
): SessionRecord {
  const accuracy = Math.round((correct / total) * 100);
  return {
    id,
    timestamp,
    mode: 'domain',
    focusDomain: domain,
    totalQuestions: total,
    correctCount: correct,
    accuracy,
    avgSeconds: 20,
    domainBreakdown: options?.omitBreakdown
      ? {}
      : {
          [domain]: { correct, total, avgSeconds: 20 },
        },
  };
}

function makeProgress(sessions: SessionRecord[]): StudentProgress {
  return {
    totalSolved: sessions.reduce((s, r) => s + r.totalQuestions, 0),
    totalCorrect: sessions.reduce((s, r) => s + r.correctCount, 0),
    bestSprintScore: 0,
    streakDays: 1,
    lastActiveDate: '2026-11-29',
    topicStats: {},
    sessions,
  };
}

describe('Unit Tests: Domain Trend Sparkline', () => {
  it('handles zero and single session gracefully as insufficient trend', () => {
    const emptySeries = extractDomainTrendSeries(makeProgress([]), 'math');
    expect(emptySeries.direction).toBe('insufficient');
    expect(emptySeries.points).toHaveLength(0);
    expect(emptySeries.deltaPct).toBeNull();

    const singleSeries = extractDomainTrendSeries(
      makeProgress([makeSession('s1', 1000, 'math', 4, 5)]),
      'math'
    );
    expect(singleSeries.direction).toBe('insufficient');
    expect(singleSeries.points).toHaveLength(1);
    expect(singleSeries.latestAccuracy).toBe(80);
  });

  it('caps series to the last 5 sessions in chronological order and detects improving trend', () => {
    // 7 sessions stored newest-first as in app storage
    const sessions = [
      makeSession('s7', 7000, 'math', 9, 10), // 90%
      makeSession('s6', 6000, 'math', 8, 10), // 80%
      makeSession('s5', 5000, 'math', 7, 10), // 70%
      makeSession('s4', 4000, 'math', 6, 10), // 60%
      makeSession('s3', 3000, 'math', 5, 10), // 50%
      makeSession('s2', 2000, 'math', 9, 10), // older, excluded
      makeSession('s1', 1000, 'math', 10, 10), // oldest, excluded
    ];

    const series = extractDomainTrendSeries(makeProgress(sessions), 'math', 5);
    expect(series.points.map((p) => p.sessionId)).toEqual(['s3', 's4', 's5', 's6', 's7']);
    expect(series.points.map((p) => p.accuracy)).toEqual([50, 60, 70, 80, 90]);
    expect(series.direction).toBe('improving');
    expect(series.deltaPct).toBe(40);
    expect(series.slopePerSession).toBe(10);
    expect(series.summaryLabel).toBe('+40%');
  });

  it('detects declining and steady trends accurately', () => {
    const declining = extractDomainTrendSeries(
      makeProgress([
        makeSession('s4', 4000, 'science', 6, 10), // 60%
        makeSession('s3', 3000, 'science', 7, 10), // 70%
        makeSession('s2', 2000, 'science', 8, 10), // 80%
        makeSession('s1', 1000, 'science', 9, 10), // 90%
      ]),
      'science'
    );
    expect(declining.direction).toBe('declining');
    expect(declining.deltaPct).toBe(-30);
    expect(declining.summaryLabel).toBe('-30%');

    const steady = extractDomainTrendSeries(
      makeProgress([
        makeSession('s3', 3000, 'social', 8, 10), // 80%
        makeSession('s2', 2000, 'social', 8, 10), // 80%
        makeSession('s1', 1000, 'social', 8, 10), // 80%
      ]),
      'social'
    );
    expect(steady.direction).toBe('steady');
    expect(steady.deltaPct).toBe(0);
    expect(steady.summaryLabel).toBe('Steady');
  });

  it('falls back to focusDomain accuracy when domainBreakdown is absent', () => {
    const sessions = [
      makeSession('s2', 2000, 'mental', 9, 10, { omitBreakdown: true }),
      makeSession('s1', 1000, 'mental', 6, 10, { omitBreakdown: true }),
    ];
    const series = extractDomainTrendSeries(makeProgress(sessions), 'mental');
    expect(series.points).toHaveLength(2);
    expect(series.direction).toBe('improving');
    expect(series.deltaPct).toBe(30);
  });

  it('builds valid SVG sparkline line and area paths with monotonic x coordinates', () => {
    const series = extractDomainTrendSeries(
      makeProgress([
        makeSession('s3', 3000, 'math', 9, 10),
        makeSession('s2', 2000, 'math', 7, 10),
        makeSession('s1', 1000, 'math', 5, 10),
      ]),
      'math'
    );

    const geom = buildSparklineGeometry(series.points, 76, 24);
    expect(geom.coords).toHaveLength(3);
    expect(geom.coords[0].x).toBeLessThan(geom.coords[1].x);
    expect(geom.coords[1].x).toBeLessThan(geom.coords[2].x);
    // Improving accuracy means later y is higher up (smaller SVG y coordinate)
    expect(geom.coords[2].y).toBeLessThan(geom.coords[0].y);
    expect(geom.linePath.startsWith('M ')).toBe(true);
    expect(geom.areaPath.endsWith(' Z')).toBe(true);
  });
});
