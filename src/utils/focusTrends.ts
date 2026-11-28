import { DomainId } from '../types/aptitude';

export const FOCUS_TREND_WINDOW_MINUTES = 30;
export const FOCUS_TREND_BUCKET_MINUTES = 5;
export const FOCUS_TREND_BUCKET_COUNT = 6;
export const FOCUS_TREND_WINDOW_MS = FOCUS_TREND_WINDOW_MINUTES * 60 * 1000;
export const FOCUS_TREND_STORAGE_PREFIX = 'compass8_focus_trends_v1';

export type FocusTrendSource = 'stream' | 'simulator';
export type FocusTrendFilter = 'all' | FocusTrendSource;

export interface FocusTrendEvent {
  id: string;
  timestamp: number;
  domain: DomainId;
  source: FocusTrendSource;
  label: string;
  isCorrect: boolean;
  responseSeconds: number;
}

export interface FocusTrendBucket {
  index: number; // 0 = oldest (-30..-25m) .. 5 = newest (-5..0m)
  startMs: number;
  endMs: number;
  shortLabel: string;
  rangeLabel: string;
  attempts: number;
  correct: number;
  accuracyPct: number | null;
  avgSeconds: number | null;
}

export interface FocusTrendsSnapshot {
  windowMinutes: number;
  totalAttempts: number;
  correctCount: number;
  streamCount: number;
  simulatorCount: number;
  overallAccuracyPct: number | null;
  avgSpeedSeconds: number | null;
  accuracyDeltaPct: number | null;
  speedDeltaSeconds: number | null; // negative means faster (good!)
  accuracyTrendLabel: string;
  speedTrendLabel: string;
  buckets: FocusTrendBucket[];
  recentEvents: FocusTrendEvent[];
}

function getStorageKey(userId?: string | null): string {
  return `${FOCUS_TREND_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function filterEventsToWindow(
  events: FocusTrendEvent[],
  now: number = Date.now(),
  windowMs: number = FOCUS_TREND_WINDOW_MS
): FocusTrendEvent[] {
  const cutoff = now - windowMs;
  return events
    .filter(
      (ev) =>
        Number.isFinite(ev.timestamp) &&
        ev.timestamp >= cutoff &&
        ev.timestamp <= now + 5000
    )
    .sort((a, b) => a.timestamp - b.timestamp);
}

export function loadFocusTrendEvents(
  userId?: string | null,
  now: number = Date.now()
): FocusTrendEvent[] {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return [];
    const raw = window.sessionStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is FocusTrendEvent =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.timestamp === 'number' &&
        typeof item.domain === 'string' &&
        (item.source === 'stream' || item.source === 'simulator') &&
        typeof item.label === 'string' &&
        typeof item.isCorrect === 'boolean' &&
        typeof item.responseSeconds === 'number'
    );
    return filterEventsToWindow(valid, now);
  } catch {
    return [];
  }
}

export function saveFocusTrendEvents(
  events: FocusTrendEvent[],
  userId?: string | null,
  now: number = Date.now()
): FocusTrendEvent[] {
  const pruned = filterEventsToWindow(events, now).slice(-120);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(getStorageKey(userId), JSON.stringify(pruned));
    }
  } catch {
    // Ignore storage quota errors
  }
  return pruned;
}

export function clearStoredFocusTrendEvents(userId?: string | null): void {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(getStorageKey(userId));
    }
  } catch {
    // Ignore storage errors
  }
}

const BUCKET_LABELS: Array<{ shortLabel: string; rangeLabel: string }> = [
  { shortLabel: '30–25m', rangeLabel: '25 to 30 min ago' },
  { shortLabel: '25–20m', rangeLabel: '20 to 25 min ago' },
  { shortLabel: '20–15m', rangeLabel: '15 to 20 min ago' },
  { shortLabel: '15–10m', rangeLabel: '10 to 15 min ago' },
  { shortLabel: '10–5m', rangeLabel: '5 to 10 min ago' },
  { shortLabel: 'Last 5m', rangeLabel: 'Last 5 minutes' },
];

export function buildFocusTrendsSnapshot(
  events: FocusTrendEvent[],
  options?: {
    now?: number;
    filter?: FocusTrendFilter;
  }
): FocusTrendsSnapshot {
  const now = options?.now ?? Date.now();
  const filter = options?.filter ?? 'all';
  const windowMs = FOCUS_TREND_WINDOW_MS;
  const bucketMs = FOCUS_TREND_BUCKET_MINUTES * 60 * 1000;
  const startWindow = now - windowMs;

  const inWindowAll = filterEventsToWindow(events, now, windowMs);
  const streamCount = inWindowAll.filter((e) => e.source === 'stream').length;
  const simulatorCount = inWindowAll.filter((e) => e.source === 'simulator').length;

  const scoped =
    filter === 'all' ? inWindowAll : inWindowAll.filter((e) => e.source === filter);

  const buckets: FocusTrendBucket[] = Array.from(
    { length: FOCUS_TREND_BUCKET_COUNT },
    (_, idx) => {
      const startMs = startWindow + idx * bucketMs;
      const endMs = startMs + bucketMs;
      const meta = BUCKET_LABELS[idx];
      const bucketEvents = scoped.filter((ev) => {
        if (idx === FOCUS_TREND_BUCKET_COUNT - 1) {
          return ev.timestamp >= startMs && ev.timestamp <= now + 5000;
        }
        return ev.timestamp >= startMs && ev.timestamp < endMs;
      });

      const attempts = bucketEvents.length;
      const correct = bucketEvents.filter((ev) => ev.isCorrect).length;
      const totalSecs = bucketEvents.reduce((sum, ev) => sum + ev.responseSeconds, 0);

      return {
        index: idx,
        startMs,
        endMs,
        shortLabel: meta.shortLabel,
        rangeLabel: meta.rangeLabel,
        attempts,
        correct,
        accuracyPct: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
        avgSeconds: attempts > 0 ? Math.round(totalSecs / attempts) : null,
      };
    }
  );

  const totalAttempts = scoped.length;
  const correctCount = scoped.filter((e) => e.isCorrect).length;
  const totalSeconds = scoped.reduce((sum, e) => sum + e.responseSeconds, 0);
  const overallAccuracyPct =
    totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : null;
  const avgSpeedSeconds =
    totalAttempts > 0 ? Math.round(totalSeconds / totalAttempts) : null;

  // Compare earlier active half vs recent active half (or first vs latest active bucket)
  const activeBuckets = buckets.filter((b) => b.attempts > 0);
  let accuracyDeltaPct: number | null = null;
  let speedDeltaSeconds: number | null = null;
  let accuracyTrendLabel = 'Waiting for session checks';
  let speedTrendLabel = 'Waiting for session checks';

  if (activeBuckets.length >= 2) {
    const first = activeBuckets[0];
    const last = activeBuckets[activeBuckets.length - 1];
    if (first.accuracyPct !== null && last.accuracyPct !== null) {
      accuracyDeltaPct = last.accuracyPct - first.accuracyPct;
      if (accuracyDeltaPct >= 5) {
        accuracyTrendLabel = `Improving (+${accuracyDeltaPct}%)`;
      } else if (accuracyDeltaPct <= -5) {
        accuracyTrendLabel = `Dipping (${accuracyDeltaPct}%)`;
      } else {
        accuracyTrendLabel = 'Steady pace';
      }
    }
    if (first.avgSeconds !== null && last.avgSeconds !== null) {
      speedDeltaSeconds = last.avgSeconds - first.avgSeconds;
      if (speedDeltaSeconds <= -3) {
        speedTrendLabel = `Faster (${Math.abs(speedDeltaSeconds)}s quicker)`;
      } else if (speedDeltaSeconds >= 3) {
        speedTrendLabel = `Slower (+${speedDeltaSeconds}s)`;
      } else {
        speedTrendLabel = 'Steady rhythm';
      }
    }
  } else if (totalAttempts > 0) {
    accuracyTrendLabel =
      (overallAccuracyPct ?? 0) >= 75 ? 'Strong start' : 'Building baseline';
    speedTrendLabel = 'Baseline established';
  }

  return {
    windowMinutes: FOCUS_TREND_WINDOW_MINUTES,
    totalAttempts,
    correctCount,
    streamCount,
    simulatorCount,
    overallAccuracyPct,
    avgSpeedSeconds,
    accuracyDeltaPct,
    speedDeltaSeconds,
    accuracyTrendLabel,
    speedTrendLabel,
    buckets,
    recentEvents: [...scoped].reverse().slice(0, 6),
  };
}
