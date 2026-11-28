import { afterEach, describe, expect, it } from 'vitest';
import {
  advanceLabForLogin,
  getRecentActiveLabs,
  LabRotationState,
  loadLabRotationState,
  markLabVisited,
  pickNextUnseenLab,
  pushRecentLabId,
  selectLabForDomain,
  SKILL_MODULE_CATALOG,
} from '../../src/utils/labRotation.ts';

function installMockWindowStorage() {
  const localMap = new Map<string, string>();
  const sessionMap = new Map<string, string>();
  const mockWin = {
    localStorage: {
      getItem: (k: string) => localMap.get(k) ?? null,
      setItem: (k: string, v: string) => {
        localMap.set(k, v);
      },
      removeItem: (k: string) => {
        localMap.delete(k);
      },
    },
    sessionStorage: {
      getItem: (k: string) => sessionMap.get(k) ?? null,
      setItem: (k: string, v: string) => {
        sessionMap.set(k, v);
      },
      removeItem: (k: string) => {
        sessionMap.delete(k);
      },
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: mockWin,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  if ('window' in globalThis) {
    delete (globalThis as { window?: unknown }).window;
  }
});

describe('Unit Tests: Non-Repeating Per-Login Skill Lab Rotation', () => {
  it('catalogs 12 distinct interactive labs across 4 domains (3 per domain)', () => {
    expect(SKILL_MODULE_CATALOG).toHaveLength(12);
    expect(new Set(SKILL_MODULE_CATALOG.map((m) => m.id)).size).toBe(12);
    for (const dom of ['math', 'mental', 'science', 'social'] as const) {
      expect(SKILL_MODULE_CATALOG.filter((m) => m.domain === dom)).toHaveLength(3);
    }
  });

  it('cycles through all 12 labs without any repetition and alternates domains between logins', () => {
    let state: LabRotationState = {
      seenIds: [],
      lastLabId: null,
      lastLoginToken: null,
    };

    const pickedIds: string[] = [];
    const pickedDomains: string[] = [];

    for (let login = 0; login < 12; login++) {
      const res = pickNextUnseenLab(state);
      pickedIds.push(res.picked.id);
      pickedDomains.push(res.picked.domain);
      state = res.nextState;
    }

    // All 12 labs visited with zero repeats
    expect(new Set(pickedIds).size).toBe(12);
    // Consecutive logins show different domains as well
    for (let i = 1; i < pickedDomains.length; i++) {
      expect(pickedDomains[i]).not.toBe(pickedDomains[i - 1]);
    }

    // 13th login resets cleanly without repeating the 12th lab
    const wrap = pickNextUnseenLab(state);
    expect(wrap.picked.id).not.toBe(pickedIds[11]);
    expect(wrap.nextState.seenIds).toEqual([wrap.picked.id]);
  });

  it('does not repeat domain-specific labs across repeated domain launches', () => {
    installMockWindowStorage();
    const first = selectLabForDomain('student-1', 'science');
    const second = selectLabForDomain('student-1', 'science');
    const third = selectLabForDomain('student-1', 'science');

    expect(new Set([first.module.id, second.module.id, third.module.id]).size).toBe(3);
    expect([first.module.domain, second.module.domain, third.module.domain]).toEqual([
      'science',
      'science',
      'science',
    ]);

    const fourth = selectLabForDomain('student-1', 'science');
    expect(fourth.module.id).not.toBe(third.module.id);
  });

  it('advances to a separate lab on each distinct login for a user while staying stable on refresh', () => {
    installMockWindowStorage();

    const login1 = advanceLabForLogin('uid-alice', '2026-11-27T10:00:00Z');
    // Same login timestamp (page reload) keeps the exact same session lab
    const refresh1 = advanceLabForLogin('uid-alice', '2026-11-27T10:00:00Z');
    expect(refresh1.module.id).toBe(login1.module.id);

    // Second login with a new timestamp advances to a different lab
    const login2 = advanceLabForLogin('uid-alice', '2026-11-28T09:00:00Z');
    expect(login2.module.id).not.toBe(login1.module.id);
    expect(login2.module.domain).not.toBe(login1.module.domain);

    // Manually visiting another lab marks it seen so login 3 skips it too
    markLabVisited('uid-alice', 'science-pressure');
    const login3 = advanceLabForLogin('uid-alice', '2026-11-29T09:00:00Z');
    expect(login3.module.id).not.toBe(login1.module.id);
    expect(login3.module.id).not.toBe(login2.module.id);
    expect(login3.module.id).not.toBe('science-pressure');

    const stored = loadLabRotationState('uid-alice');
    expect(stored.seenIds).toContain(login1.module.id);
    expect(stored.seenIds).toContain(login2.module.id);
    expect(stored.seenIds).toContain('science-pressure');
    expect(stored.seenIds).toContain(login3.module.id);
  });

  it('tracks the last 3 active Skill Lab modules in most-recent-first order without duplicates', () => {
    expect(pushRecentLabId(['math-ratio', 'science-optics'], 'math-ratio')).toEqual([
      'math-ratio',
      'science-optics',
    ]);

    installMockWindowStorage();
    markLabVisited('uid-bob', 'math-ratio');
    markLabVisited('uid-bob', 'mental-seq');
    markLabVisited('uid-bob', 'science-optics');
    markLabVisited('uid-bob', 'social-longitude');
    markLabVisited('uid-bob', 'mental-seq'); // revisit moves to front

    const recent = getRecentActiveLabs('uid-bob');
    expect(recent.map((m) => m.id)).toEqual([
      'mental-seq',
      'social-longitude',
      'science-optics',
    ]);
  });
});
