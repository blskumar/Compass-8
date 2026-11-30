import { beforeEach, describe, expect, it } from 'vitest';
import { getCheckpointBankForDomain } from '../../src/data/knowledgeCheckpoints';
import { StudentProgress } from '../../src/types/aptitude';
import {
  buildConceptMasteryMap,
  classifyConceptMastery,
  clearCheckpointHistory,
  createCheckpointRecord,
  filterCheckpointHistory,
  getCheckpointConceptKey,
  loadCheckpointHistory,
  recordCheckpointAttempt,
  summarizeCheckpointHistory,
} from '../../src/utils/checkpointHistory';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });
}

describe('Unit Tests: Knowledge Checkpoint History', () => {
  beforeEach(() => {
    installMemoryLocalStorage();
  });

  it('records, loads newest-first, isolates by userId, and clears history', () => {
    const mathQ = getCheckpointBankForDomain('math')[0];
    const scienceQ = getCheckpointBankForDomain('science')[0];

    recordCheckpointAttempt(
      {
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 1_700_000_000_000,
      },
      'student-1'
    );
    recordCheckpointAttempt(
      {
        question: scienceQ,
        selectedIndex: (scienceQ.correctIndex + 1) % 4,
        milestoneCount: 8,
        answeredAt: 1_700_000_060_000,
      },
      'student-1'
    );

    const loaded = loadCheckpointHistory('student-1');
    expect(loaded).toHaveLength(2);
    expect(loaded[0].checkpointId).toBe(scienceQ.id);
    expect(loaded[0].isCorrect).toBe(false);
    expect(loaded[1].checkpointId).toBe(mathQ.id);
    expect(loaded[1].isCorrect).toBe(true);

    // Separate user/guest storage remains unaffected
    expect(loadCheckpointHistory('guest')).toHaveLength(0);

    clearCheckpointHistory('student-1');
    expect(loadCheckpointHistory('student-1')).toHaveLength(0);
  });

  it('filters checkpoint history by subject and correctness outcome', () => {
    const mathQ = getCheckpointBankForDomain('math')[0];
    const scienceQ = getCheckpointBankForDomain('science')[0];
    const socialQ = getCheckpointBankForDomain('social')[0];

    const records = [
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 3000,
      }),
      createCheckpointRecord({
        question: scienceQ,
        selectedIndex: (scienceQ.correctIndex + 1) % 4,
        milestoneCount: 4,
        answeredAt: 2000,
      }),
      createCheckpointRecord({
        question: socialQ,
        selectedIndex: socialQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 1000,
      }),
    ];

    expect(filterCheckpointHistory(records, { domain: 'math' })).toHaveLength(1);
    expect(filterCheckpointHistory(records, { outcome: 'correct' })).toHaveLength(2);
    expect(filterCheckpointHistory(records, { outcome: 'review' })).toHaveLength(1);
    expect(
      filterCheckpointHistory(records, { domain: 'science', outcome: 'review' })
    ).toHaveLength(1);
    expect(
      filterCheckpointHistory(records, { domain: 'science', outcome: 'correct' })
    ).toHaveLength(0);
  });

  it('summarizes accuracy, mastered vs needs-review concepts, and positive mastery trend over time', () => {
    const mathQ = getCheckpointBankForDomain('math')[0];
    const scienceQ = getCheckpointBankForDomain('science')[0];
    const socialQ = getCheckpointBankForDomain('social')[0];
    const mentalQ = getCheckpointBankForDomain('mental')[0];

    // Earlier two wrong, latest two right (including retry of mathQ)
    const records = [
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: (mathQ.correctIndex + 1) % 4,
        milestoneCount: 4,
        answeredAt: 1000,
      }),
      createCheckpointRecord({
        question: scienceQ,
        selectedIndex: (scienceQ.correctIndex + 1) % 4,
        milestoneCount: 4,
        answeredAt: 2000,
      }),
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 8,
        answeredAt: 3000,
      }),
      createCheckpointRecord({
        question: mentalQ,
        selectedIndex: mentalQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 4000,
      }),
    ];

    const summary = summarizeCheckpointHistory(records);
    expect(summary.totalAnswered).toBe(4);
    expect(summary.correctCount).toBe(2);
    expect(summary.incorrectCount).toBe(2);
    expect(summary.accuracyPct).toBe(50);
    // Latest 2 are 100%, earlier 2 were 0% -> +100% trend
    expect(summary.recentTrendDelta).toBe(100);
    // mathQ was later answered correctly, so it moves into masteredConcepts
    expect(summary.masteredConcepts.map((c) => c.conceptTitle)).toContain(mathQ.conceptTitle);
    expect(summary.masteredConcepts.map((c) => c.conceptTitle)).toContain(mentalQ.conceptTitle);
    // scienceQ remains in needsReviewConcepts
    expect(summary.needsReviewConcepts.map((c) => c.conceptTitle)).toEqual([
      scienceQ.conceptTitle,
    ]);

    const socialStat = summary.domainBreakdown.find((d) => d.domain === socialQ.domain);
    expect(socialStat?.total).toBe(0);
    expect(socialStat?.accuracyPct).toBeNull();
  });

  it('classifies concepts into Beginner, Proficient, and Expert Mastery Tags accurately', () => {
    expect(
      classifyConceptMastery({ attempts: 1, correctCount: 0, latestIsCorrect: false }).level
    ).toBe('Beginner');

    expect(
      classifyConceptMastery({ attempts: 1, correctCount: 1, latestIsCorrect: true }).level
    ).toBe('Proficient');

    expect(
      classifyConceptMastery({ attempts: 2, correctCount: 2, latestIsCorrect: true }).level
    ).toBe('Expert');

    // Single verified checkpoint combined with strong practice history earns Expert
    expect(
      classifyConceptMastery({
        attempts: 1,
        correctCount: 1,
        latestIsCorrect: true,
        topicAccuracy: 90,
        topicAttempts: 4,
      }).level
    ).toBe('Expert');
  });

  it('tracks Mastery Tag counts and filters checkpoint history by mastery level', () => {
    const mathQ = getCheckpointBankForDomain('math')[0];
    const scienceQ = getCheckpointBankForDomain('science')[0];
    const socialQ = getCheckpointBankForDomain('social')[0];

    const records = [
      // Expert: 2/2 correct on mathQ
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 1000,
      }),
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 8,
        answeredAt: 2000,
      }),
      // Proficient: 1/1 correct on scienceQ
      createCheckpointRecord({
        question: scienceQ,
        selectedIndex: scienceQ.correctIndex,
        milestoneCount: 4,
        answeredAt: 3000,
      }),
      // Beginner: 0/1 on socialQ
      createCheckpointRecord({
        question: socialQ,
        selectedIndex: (socialQ.correctIndex + 1) % 4,
        milestoneCount: 4,
        answeredAt: 4000,
      }),
    ];

    const progress: StudentProgress = {
      totalSolved: 0,
      totalCorrect: 0,
      bestSprintScore: 0,
      streakDays: 0,
      lastActiveDate: '',
      topicStats: {},
      sessions: [],
    };

    const masteryMap = buildConceptMasteryMap(records, progress);
    expect(masteryMap.get(getCheckpointConceptKey(mathQ.domain, mathQ.conceptTitle))?.level).toBe(
      'Expert'
    );
    expect(
      masteryMap.get(getCheckpointConceptKey(scienceQ.domain, scienceQ.conceptTitle))?.level
    ).toBe('Proficient');
    expect(
      masteryMap.get(getCheckpointConceptKey(socialQ.domain, socialQ.conceptTitle))?.level
    ).toBe('Beginner');

    const summary = summarizeCheckpointHistory(records, progress);
    expect(summary.masteryCounts).toEqual({
      Expert: 1,
      Proficient: 1,
      Beginner: 1,
    });

    expect(filterCheckpointHistory(records, { mastery: 'Expert', masteryMap })).toHaveLength(2);
    expect(filterCheckpointHistory(records, { mastery: 'Proficient', masteryMap })).toHaveLength(1);
    expect(filterCheckpointHistory(records, { mastery: 'Beginner', masteryMap })).toHaveLength(1);
  });

  it('filters checkpoint history by search query and date range', () => {
    const mathQ = getCheckpointBankForDomain('math')[0];
    const scienceQ = getCheckpointBankForDomain('science')[0];
    const socialQ = getCheckpointBankForDomain('social')[0];
    const mentalQ = getCheckpointBankForDomain('mental')[0];

    const now = new Date('2026-11-30T14:00:00Z').getTime();
    const dayMs = 24 * 60 * 60 * 1000;

    const records = [
      createCheckpointRecord({
        question: mathQ,
        selectedIndex: mathQ.correctIndex,
        milestoneCount: 4,
        answeredAt: now - 30 * 60 * 1000, // Today (30m ago)
      }),
      createCheckpointRecord({
        question: scienceQ,
        selectedIndex: scienceQ.correctIndex,
        milestoneCount: 4,
        answeredAt: now - 3 * dayMs, // 3 days ago (within 7d)
      }),
      createCheckpointRecord({
        question: socialQ,
        selectedIndex: (socialQ.correctIndex + 1) % 4,
        milestoneCount: 4,
        answeredAt: now - 20 * dayMs, // 20 days ago (within 30d)
      }),
      createCheckpointRecord({
        question: mentalQ,
        selectedIndex: mentalQ.correctIndex,
        milestoneCount: 4,
        answeredAt: now - 120 * dayMs, // 120 days ago (outside 90d)
      }),
    ];

    expect(filterCheckpointHistory(records, { dateRange: 'today', now })).toHaveLength(1);
    expect(filterCheckpointHistory(records, { dateRange: '7d', now })).toHaveLength(2);
    expect(filterCheckpointHistory(records, { dateRange: '30d', now })).toHaveLength(3);
    expect(filterCheckpointHistory(records, { dateRange: '90d', now })).toHaveLength(3);
    expect(filterCheckpointHistory(records, { dateRange: 'all', now })).toHaveLength(4);

    // Search by concept title keyword (case-insensitive)
    const mathFirstWord = mathQ.conceptTitle.split(/\s+/)[0];
    const searchTitleResult = filterCheckpointHistory(records, {
      searchQuery: mathFirstWord.toLowerCase(),
      now,
    });
    expect(searchTitleResult.some((r) => r.checkpointId === mathQ.id)).toBe(true);

    // Search by domain display label
    expect(filterCheckpointHistory(records, { searchQuery: 'social studies', now })).toHaveLength(1);

    // Combined domain + dateRange + searchQuery
    expect(
      filterCheckpointHistory(records, {
        domain: 'science',
        dateRange: '7d',
        searchQuery: scienceQ.conceptTitle.slice(0, 6),
        now,
      })
    ).toHaveLength(1);

    expect(
      filterCheckpointHistory(records, {
        domain: 'science',
        dateRange: 'today',
        searchQuery: scienceQ.conceptTitle.slice(0, 6),
        now,
      })
    ).toHaveLength(0);
  });
});
