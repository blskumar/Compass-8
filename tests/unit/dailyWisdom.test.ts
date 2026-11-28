import { describe, expect, it } from 'vitest';
import {
  DAILY_WISDOM_QUOTES,
  getDailyWisdomIndex,
  getDailyWisdomSnapshot,
  getLocalCalendarDayKey,
  getTimeUntilNextWisdomLabel,
} from '../../src/data/dailyWisdom';

describe('dailyWisdom', () => {
  it('keeps the exact same motivational quote within a 24-hour local calendar day', () => {
    const morning = new Date(2026, 10, 28, 7, 30, 0);
    const lateNight = new Date(2026, 10, 28, 23, 59, 0);

    const morningSnap = getDailyWisdomSnapshot(morning);
    const nightSnap = getDailyWisdomSnapshot(lateNight);

    expect(morningSnap.dateKey).toBe('2026-11-28');
    expect(nightSnap.dateKey).toBe('2026-11-28');
    expect(morningSnap.quote.id).toBe(nightSnap.quote.id);
    expect(morningSnap.dayNumber).toBe(nightSnap.dayNumber);
  });

  it('rotates deterministically to the next quote every 24 hours across consecutive days', () => {
    const seenIds = new Set<string>();
    const total = DAILY_WISDOM_QUOTES.length;

    for (let offset = 0; offset < total; offset++) {
      const date = new Date(2026, 10, 1 + offset, 9, 0, 0);
      const snap = getDailyWisdomSnapshot(date);
      seenIds.add(snap.quote.id);
    }

    expect(seenIds.size).toBe(total);

    const day1 = new Date(2026, 10, 28, 23, 59, 0);
    const day2 = new Date(2026, 10, 29, 0, 0, 0);
    expect(getDailyWisdomIndex(day2)).toBe((getDailyWisdomIndex(day1) + 1) % total);
    expect(getDailyWisdomSnapshot(day1).quote.id).not.toBe(
      getDailyWisdomSnapshot(day2).quote.id
    );
  });

  it('formats local date keys and time remaining until the next 24-hour refresh', () => {
    const sample = new Date(2026, 10, 28, 22, 15, 0);
    expect(getLocalCalendarDayKey(sample)).toBe('2026-11-28');
    expect(getTimeUntilNextWisdomLabel(sample)).toBe('Next quote in 1h 45m');

    const beforeMidnight = new Date(2026, 10, 28, 23, 45, 0);
    expect(getTimeUntilNextWisdomLabel(beforeMidnight)).toBe('Next quote in 15m');

    const exactHour = new Date(2026, 10, 28, 12, 0, 0);
    expect(getTimeUntilNextWisdomLabel(exactHour)).toBe('Next quote in 12h');
  });
});
