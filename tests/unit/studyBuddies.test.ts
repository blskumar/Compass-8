import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getInitialProgress } from '../../src/utils/storage';
import {
  computeBuddyCompatibility,
  loadGuestBuddyGoal,
  rankBuddyCandidates,
  saveGuestBuddyGoal,
  StudyBuddyGoalProfile,
  suggestDefaultBuddyGoal,
} from '../../src/utils/studyBuddies';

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

describe('studyBuddies', () => {
  beforeEach(() => {
    installMockLocalStorage();
  });

  afterEach(() => {
    if ('window' in globalThis) {
      delete (globalThis as { window?: unknown }).window;
    }
  });

  it('suggests default study goal anchored on the student weakest domain', () => {
    const progress = getInitialProgress();
    progress.totalSolved = 20;
    progress.totalCorrect = 14;
    progress.topicStats = {
      'math::Ratio': {
        topic: 'Ratio',
        domain: 'math',
        axis: 'quantitative',
        attempts: 10,
        correct: 9,
        totalSeconds: 180,
        targetSecondsTotal: 250,
        lastPracticed: Date.now(),
      },
      'science::Optics': {
        topic: 'Optics',
        domain: 'science',
        axis: 'scientificInquiry',
        attempts: 10,
        correct: 5,
        totalSeconds: 220,
        targetSecondsTotal: 250,
        lastPracticed: Date.now(),
      },
    };

    const suggested = suggestDefaultBuddyGoal(progress);
    expect(suggested.focusDomain).toBe('science');
    expect(suggested.goalFocus).toBe('accuracy');
    expect(suggested.isLooking).toBe(true);
  });

  it('computes compatibility score and ranks matching study buddies highest', () => {
    const mine: StudyBuddyGoalProfile = {
      focusDomain: 'math',
      goalFocus: 'accuracy',
      studyWindow: 'evening',
      weeklyTarget: 50,
      studyNote: 'Working on ratios',
      isLooking: true,
    };

    const exactMatch = computeBuddyCompatibility(mine, {
      focusDomain: 'math',
      goalFocus: 'accuracy',
      studyWindow: 'evening',
      weeklyTarget: 50,
      studyNote: '',
      isLooking: true,
    });
    expect(exactMatch.score).toBe(100);
    expect(exactMatch.reasons).toContain('Shared subject: Mathematics');
    expect(exactMatch.reasons).toContain('Same goal: Build 85%+ Accuracy');

    const ranked = rankBuddyCandidates(mine, [
      {
        profileId: 1,
        displayName: 'Riya',
        focusDomain: 'social',
        goalFocus: 'speed',
        studyWindow: 'morning',
        weeklyTarget: 120,
        studyNote: '',
        weeklySolved: 24,
        isLooking: true,
        pairStatus: 'none',
      },
      {
        profileId: 2,
        displayName: 'Kabir',
        focusDomain: 'math',
        goalFocus: 'accuracy',
        studyWindow: 'evening',
        weeklyTarget: 45,
        studyNote: 'Ratio & % drills',
        weeklySolved: 18,
        isLooking: true,
        pairStatus: 'none',
      },
      {
        profileId: 3,
        displayName: 'Hidden Scholar',
        focusDomain: 'math',
        goalFocus: 'accuracy',
        studyWindow: 'evening',
        weeklyTarget: 50,
        studyNote: '',
        weeklySolved: 40,
        isLooking: false,
        pairStatus: 'none',
      },
    ]);

    expect(ranked.map((r) => r.displayName)).toEqual(['Kabir', 'Riya']);
    expect(ranked[0].matchScore).toBeGreaterThan(ranked[1].matchScore);
  });

  it('persists and clamps guest Study Buddy goal drafts in localStorage', () => {
    const fallback: StudyBuddyGoalProfile = {
      focusDomain: 'math',
      goalFocus: 'accuracy',
      studyWindow: 'evening',
      weeklyTarget: 40,
      studyNote: '',
      isLooking: true,
    };

    expect(loadGuestBuddyGoal(fallback)).toEqual(fallback);

    saveGuestBuddyGoal({
      focusDomain: 'mental',
      goalFocus: 'olympiad',
      studyWindow: 'weekend',
      weeklyTarget: 75,
      studyNote: 'Sequence & clock practice',
      isLooking: true,
    });

    const loaded = loadGuestBuddyGoal(fallback);
    expect(loaded.focusDomain).toBe('mental');
    expect(loaded.goalFocus).toBe('olympiad');
    expect(loaded.weeklyTarget).toBe(75);
  });
});
