import { afterEach, describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import {
  countSentences,
  deleteJournalEntry,
  formatJournalDateLabel,
  getRecentStudyDateKeys,
  getSessionContextForDate,
  loadJournalEntries,
  MAX_REFLECTION_CHARS,
  summarizeJournal,
  upsertJournalEntry,
} from '../../src/utils/learningJournal.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    },
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  if ('window' in globalThis) {
    delete (globalThis as { window?: unknown }).window;
  }
});

describe('Unit Tests: Learning Journal', () => {
  it('persists daily 1-2 sentence reflections per user and updates same-day entries without duplicating', () => {
    expect(loadJournalEntries()).toEqual([]);
    installMockLocalStorage();

    const first = upsertJournalEntry(
      [],
      {
        dateKey: '2026-11-27',
        promptType: 'challenging',
        domain: 'math',
        reflection: 'Discount after markup took an extra read. Writing MP first made it clear.',
        now: 1000,
      },
      'student-a'
    );
    expect(first.savedEntry).not.toBeNull();
    expect(loadJournalEntries('student-a')).toHaveLength(1);
    expect(loadJournalEntries('student-b')).toHaveLength(0);

    const updated = upsertJournalEntry(
      first.entries,
      {
        dateKey: '2026-11-27',
        promptType: 'interesting',
        domain: 'science',
        reflection: 'Converting cm2 to m2 shifts pressure by 10,000x.',
        now: 2000,
      },
      'student-a'
    );
    expect(updated.entries).toHaveLength(1);
    expect(updated.entries[0].promptType).toBe('interesting');
    expect(updated.entries[0].domain).toBe('science');

    const addedOlder = upsertJournalEntry(
      updated.entries,
      {
        dateKey: '2026-11-25',
        promptType: 'challenging',
        domain: 'social',
        reflection: 'East vs West longitude sign flip needed a quick sketch.',
        now: 3000,
      },
      'student-a'
    );
    expect(addedOlder.entries.map((e) => e.dateKey)).toEqual(['2026-11-27', '2026-11-25']);

    const afterDelete = deleteJournalEntry(addedOlder.entries, addedOlder.entries[1].id, 'student-a');
    expect(afterDelete).toHaveLength(1);
    expect(afterDelete[0].dateKey).toBe('2026-11-27');
  });

  it('matches session context by calendar date and computes journal summary counts', () => {
    const refDate = new Date(2026, 10, 27, 15, 0, 0);
    const todayTs = new Date(2026, 10, 27, 10, 30, 0).getTime();
    const prevTs = new Date(2026, 10, 25, 18, 0, 0).getTime();

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 18,
      totalCorrect: 14,
      sessions: [
        {
          id: 's-today',
          timestamp: todayTs,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 10,
          correctCount: 8,
          accuracy: 80,
          avgSeconds: 20,
          domainBreakdown: { math: { correct: 8, total: 10, avgSeconds: 20 } },
        },
        {
          id: 's-prev',
          timestamp: prevTs,
          mode: 'diagnostic',
          totalQuestions: 8,
          correctCount: 6,
          accuracy: 75,
          avgSeconds: 24,
          domainBreakdown: { science: { correct: 6, total: 8, avgSeconds: 24 } },
        },
      ],
    };

    const todayCtx = getSessionContextForDate(progress, '2026-11-27');
    expect(todayCtx.sessionCount).toBe(1);
    expect(todayCtx.questionsSolved).toBe(10);
    expect(todayCtx.accuracy).toBe(80);
    expect(todayCtx.domainsPracticed).toEqual(['math']);

    const emptyCtx = getSessionContextForDate(progress, '2026-11-26');
    expect(emptyCtx.sessionCount).toBe(0);
    expect(emptyCtx.accuracy).toBeNull();

    expect(getRecentStudyDateKeys(progress, refDate)).toEqual(['2026-11-27', '2026-11-25']);
    expect(formatJournalDateLabel('2026-11-27', refDate)).toBe('Today · Nov 27');
    expect(formatJournalDateLabel('2026-11-26', refDate)).toBe('Yesterday · Nov 26');

    expect(countSentences('First point. Second point!')).toBe(2);
    expect(countSentences('One. Two. Three.')).toBe(3);

    const summary = summarizeJournal(
      [
        {
          id: 'j1',
          dateKey: '2026-11-27',
          promptType: 'challenging',
          domain: 'math',
          reflection: 'Tracked discount step carefully.',
          createdAt: 1,
          updatedAt: 1,
        },
        {
          id: 'j2',
          dateKey: '2026-11-25',
          promptType: 'interesting',
          domain: 'science',
          reflection: 'Parallel mirrors make infinite images.',
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      refDate
    );
    expect(summary.totalEntries).toBe(2);
    expect(summary.challengingCount).toBe(1);
    expect(summary.interestingCount).toBe(1);
    expect(summary.reflectedToday).toBe(true);

    const longInput = 'A'.repeat(MAX_REFLECTION_CHARS + 50);
    installMockLocalStorage();
    const clamped = upsertJournalEntry(
      [],
      {
        dateKey: '2026-11-27',
        promptType: 'interesting',
        domain: 'general',
        reflection: longInput,
      },
      'u1'
    );
    expect(clamped.savedEntry?.reflection.length).toBe(MAX_REFLECTION_CHARS);
  });
});
