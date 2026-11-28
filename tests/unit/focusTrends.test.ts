import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildFocusTrendsSnapshot,
  clearStoredFocusTrendEvents,
  filterEventsToWindow,
  FOCUS_TREND_BUCKET_COUNT,
  FocusTrendEvent,
  loadFocusTrendEvents,
  saveFocusTrendEvents,
} from '../../src/utils/focusTrends';

const MIN = 60 * 1000;

function makeEvent(
  overrides: Partial<FocusTrendEvent> & { timestamp: number }
): FocusTrendEvent {
  return {
    id: `ev-${overrides.timestamp}-${Math.random().toString(36).slice(2, 6)}`,
    domain: 'math',
    source: 'simulator',
    label: 'Selling Price Check',
    isCorrect: true,
    responseSeconds: 18,
    ...overrides,
  };
}

function installMockSessionStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    value: {
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
        clear: () => {
          store.clear();
        },
      },
    },
    configurable: true,
    writable: true,
  });
}

describe('focusTrends', () => {
  beforeEach(() => {
    installMockSessionStorage();
  });

  afterEach(() => {
    if ('window' in globalThis) {
      delete (globalThis as { window?: unknown }).window;
    }
  });

  it('filters events strictly to the rolling 30-minute window', () => {
    const now = 1_700_000_000_000;
    const events: FocusTrendEvent[] = [
      makeEvent({ id: 'old', timestamp: now - 31 * MIN }),
      makeEvent({ id: 'edge', timestamp: now - 30 * MIN }),
      makeEvent({ id: 'recent', timestamp: now - 4 * MIN }),
    ];

    const filtered = filterEventsToWindow(events, now);
    expect(filtered.map((e) => e.id)).toEqual(['edge', 'recent']);
  });

  it('returns an explicit empty snapshot when no checks exist in the last 30 minutes', () => {
    const now = 1_700_000_000_000;
    const snapshot = buildFocusTrendsSnapshot([], { now });

    expect(snapshot.totalAttempts).toBe(0);
    expect(snapshot.overallAccuracyPct).toBeNull();
    expect(snapshot.avgSpeedSeconds).toBeNull();
    expect(snapshot.accuracyTrendLabel).toBe('Waiting for session checks');
    expect(snapshot.speedTrendLabel).toBe('Waiting for session checks');
    expect(snapshot.buckets).toHaveLength(FOCUS_TREND_BUCKET_COUNT);
    expect(snapshot.buckets.every((b) => b.attempts === 0 && b.accuracyPct === null)).toBe(true);
  });

  it('buckets events into 6 five-minute intervals and computes accuracy & speed trends', () => {
    const now = 1_700_000_000_000;
    const events: FocusTrendEvent[] = [
      // Bucket 0 (-30 to -25m): 1/2 correct (50%), avg 30s
      makeEvent({
        id: 'b0-1',
        timestamp: now - 28 * MIN,
        source: 'stream',
        domain: 'science',
        isCorrect: false,
        responseSeconds: 34,
      }),
      makeEvent({
        id: 'b0-2',
        timestamp: now - 26 * MIN,
        source: 'stream',
        domain: 'science',
        isCorrect: true,
        responseSeconds: 26,
      }),
      // Bucket 5 (-5 to 0m): 2/2 correct (100%), avg 12s
      makeEvent({
        id: 'b5-1',
        timestamp: now - 3 * MIN,
        source: 'simulator',
        domain: 'math',
        isCorrect: true,
        responseSeconds: 14,
      }),
      makeEvent({
        id: 'b5-2',
        timestamp: now - 1 * MIN,
        source: 'simulator',
        domain: 'math',
        isCorrect: true,
        responseSeconds: 10,
      }),
    ];

    const allSnapshot = buildFocusTrendsSnapshot(events, { now, filter: 'all' });
    expect(allSnapshot.totalAttempts).toBe(4);
    expect(allSnapshot.correctCount).toBe(3);
    expect(allSnapshot.streamCount).toBe(2);
    expect(allSnapshot.simulatorCount).toBe(2);
    expect(allSnapshot.overallAccuracyPct).toBe(75);
    expect(allSnapshot.avgSpeedSeconds).toBe(21);
    expect(allSnapshot.accuracyDeltaPct).toBe(50);
    expect(allSnapshot.speedDeltaSeconds).toBe(-18);
    expect(allSnapshot.accuracyTrendLabel).toBe('Improving (+50%)');
    expect(allSnapshot.speedTrendLabel).toBe('Faster (18s quicker)');
    expect(allSnapshot.buckets[0].accuracyPct).toBe(50);
    expect(allSnapshot.buckets[0].avgSeconds).toBe(30);
    expect(allSnapshot.buckets[5].accuracyPct).toBe(100);
    expect(allSnapshot.buckets[5].avgSeconds).toBe(12);
    expect(allSnapshot.recentEvents[0].id).toBe('b5-2');

    const simOnly = buildFocusTrendsSnapshot(events, { now, filter: 'simulator' });
    expect(simOnly.totalAttempts).toBe(2);
    expect(simOnly.overallAccuracyPct).toBe(100);
    expect(simOnly.avgSpeedSeconds).toBe(12);

    const streamOnly = buildFocusTrendsSnapshot(events, { now, filter: 'stream' });
    expect(streamOnly.totalAttempts).toBe(2);
    expect(streamOnly.overallAccuracyPct).toBe(50);
    expect(streamOnly.avgSpeedSeconds).toBe(30);
  });

  it('persists, prunes, isolates, and clears Focus Trend events per user in sessionStorage', () => {
    const now = 1_700_000_000_000;
    saveFocusTrendEvents(
      [
        makeEvent({ id: 'expired', timestamp: now - 40 * MIN }),
        makeEvent({ id: 'u1-recent', timestamp: now - 2 * MIN }),
      ],
      'student-1',
      now
    );
    saveFocusTrendEvents(
      [makeEvent({ id: 'u2-recent', timestamp: now - 1 * MIN })],
      'student-2',
      now
    );

    expect(loadFocusTrendEvents('student-1', now).map((e) => e.id)).toEqual(['u1-recent']);
    expect(loadFocusTrendEvents('student-2', now).map((e) => e.id)).toEqual(['u2-recent']);

    clearStoredFocusTrendEvents('student-1');
    expect(loadFocusTrendEvents('student-1', now)).toEqual([]);
    expect(loadFocusTrendEvents('student-2', now).map((e) => e.id)).toEqual(['u2-recent']);
  });
});
