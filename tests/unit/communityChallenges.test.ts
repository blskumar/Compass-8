import { afterEach, describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import {
  applyGuestProgressToBoard,
  buildCuratedMonthlyChallengeTemplates,
  buildDefaultGuestBoard,
  formatMonthLabel,
  getChallengeProgressPercent,
  getCurrentMonthKey,
  getMonthlyDomainSolvedFromProgress,
  loadGuestJoinedSlugs,
  saveGuestJoinedSlugs,
} from '../../src/utils/communityChallenges.ts';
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

describe('Unit Tests: Community Challenge Board', () => {
  it('generates 4 subject-balanced monthly templates across collaborative and leaderboard modes', () => {
    const monthKey = '2026-11';
    expect(formatMonthLabel(monthKey)).toBe('November 2026');
    expect(getCurrentMonthKey(new Date(2026, 10, 27))).toBe('2026-11');

    const templates = buildCuratedMonthlyChallengeTemplates(monthKey);
    expect(templates).toHaveLength(4);
    expect(templates.map((t) => t.domain)).toEqual(['math', 'mental', 'science', 'social']);
    expect(templates.filter((t) => t.kind === 'collaborative')).toHaveLength(2);
    expect(templates.filter((t) => t.kind === 'leaderboard')).toHaveLength(2);
  });

  it('merges guest local monthly domain progress into joined challenges and ranks leaderboard entries', () => {
    installMockLocalStorage();
    const monthKey = '2026-11';
    const joined = saveGuestJoinedSlugs(
      ['monthly-math-collaborative-200', 'monthly-mental-leaderboard-40'],
      monthKey
    );
    expect(loadGuestJoinedSlugs(monthKey)).toEqual(joined);

    const inMonth = new Date(2026, 10, 15, 14, 0, 0).getTime();
    const prevMonth = new Date(2026, 9, 20, 14, 0, 0).getTime();

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 30,
      totalCorrect: 24,
      sessions: [
        {
          id: 's1',
          timestamp: inMonth,
          mode: 'diagnostic',
          totalQuestions: 12,
          correctCount: 10,
          accuracy: 83,
          avgSeconds: 20,
          domainBreakdown: {
            math: { correct: 6, total: 6, avgSeconds: 18 },
            mental: { correct: 4, total: 6, avgSeconds: 22 },
          },
        },
        {
          id: 's-old',
          timestamp: prevMonth,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 18,
          correctCount: 14,
          accuracy: 78,
          avgSeconds: 21,
          domainBreakdown: {
            math: { correct: 14, total: 18, avgSeconds: 21 },
          },
        },
      ],
    };

    expect(getMonthlyDomainSolvedFromProgress(progress, 'math', monthKey)).toEqual({
      solved: 6,
      correct: 6,
      accuracy: 100,
    });

    const guestBoard = buildDefaultGuestBoard(monthKey);
    guestBoard.challenges[1].leaderboard = [
      {
        rank: 1,
        memberKey: 'peer-1',
        displayName: 'Ananya',
        questionsSolved: 15,
        correctCount: 14,
        accuracy: 93,
        isCurrentUser: false,
        joinedAt: 1000,
      },
    ];
    guestBoard.challenges[1].memberCount = 1;
    guestBoard.challenges[1].communitySolved = 15;

    const merged = applyGuestProgressToBoard(guestBoard, progress, joined);
    const mathChallenge = merged.challenges[0];
    expect(mathChallenge.joinedByMe).toBe(true);
    expect(mathChallenge.communitySolved).toBe(6);
    expect(getChallengeProgressPercent(mathChallenge)).toBe(3);

    const mentalChallenge = merged.challenges[1];
    expect(mentalChallenge.joinedByMe).toBe(true);
    expect(mentalChallenge.memberCount).toBe(2);
    expect(mentalChallenge.mySolved).toBe(6);
    expect(mentalChallenge.leaderboard.map((e) => e.displayName)).toEqual([
      'Ananya',
      'You (Local)',
    ]);
    expect(mentalChallenge.leaderboard.map((e) => e.rank)).toEqual([1, 2]);
  });
});
