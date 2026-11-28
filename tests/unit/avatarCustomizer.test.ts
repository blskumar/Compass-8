import { afterEach, describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import {
  DEFAULT_AVATAR_CONFIG,
  getAvatarUnlocksSummary,
  getEvolutionStage,
  isAccessoryUnlocked,
  loadAvatarConfig,
  sanitizeAvatarConfig,
  saveAvatarConfig,
} from '../../src/utils/avatarCustomizer.ts';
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

describe('Unit Tests: Scholar Avatar Customizer', () => {
  it('evolves across all 4 stages as unlocked badge count increases', () => {
    expect(getEvolutionStage(0).level).toBe(1);
    expect(getEvolutionStage(0).name).toBe('Apprentice');
    expect(getEvolutionStage(0).badgesNeededForNext).toBe(2);

    expect(getEvolutionStage(2).level).toBe(2);
    expect(getEvolutionStage(2).name).toBe('Pathfinder');
    expect(getEvolutionStage(4).badgesNeededForNext).toBe(1);

    expect(getEvolutionStage(5).level).toBe(3);
    expect(getEvolutionStage(5).name).toBe('Investigator');

    expect(getEvolutionStage(9).level).toBe(4);
    expect(getEvolutionStage(9).name).toBe('Olympiad Fellow');
    expect(getEvolutionStage(12).nextStageName).toBeNull();
  });

  it('persists avatar configuration per user and blocks locked accessories until earned', () => {
    expect(loadAvatarConfig()).toEqual(DEFAULT_AVATAR_CONFIG);
    installMockLocalStorage();

    saveAvatarConfig(
      {
        archetype: 'navigator',
        paletteId: 'ochre',
        glasses: true,
        headAccessory: 'astrolabe-crown',
        propAccessory: 'drafting-compass',
        auraAccessory: 'sprint-arcs',
      },
      'student-1'
    );

    expect(loadAvatarConfig('student-1').archetype).toBe('navigator');
    expect(loadAvatarConfig('student-2')).toEqual(DEFAULT_AVATAR_CONFIG);

    // Only Baseline Explorer and 10 Math Solved are unlocked
    const partialUnlocked = new Set<string>(['first-diagnostic', 'math-10-solved']);
    const sanitized = sanitizeAvatarConfig(loadAvatarConfig('student-1'), partialUnlocked);
    expect(sanitized.archetype).toBe('navigator');
    expect(sanitized.paletteId).toBe('ochre');
    expect(sanitized.glasses).toBe(true);
    expect(sanitized.propAccessory).toBe('drafting-compass');
    expect(sanitized.headAccessory).toBe('none'); // requires all-rounder
    expect(sanitized.auraAccessory).toBe('none'); // requires sprint-ace
    expect(isAccessoryUnlocked(['first-diagnostic'], partialUnlocked)).toBe(true);
    expect(isAccessoryUnlocked(['all-rounder'], partialUnlocked)).toBe(false);
  });

  it('computes live unlock counts and stage progression directly from StudentProgress', () => {
    const emptySummary = getAvatarUnlocksSummary(getInitialProgress());
    expect(emptySummary.stage.level).toBe(1);
    expect(emptySummary.unlockedBadgeCount).toBe(0);
    expect(emptySummary.unlockedAccessoryCount).toBe(0);

    const activeProgress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 28,
      totalCorrect: 24,
      bestSprintScore: 9,
      streakDays: 5,
      sessions: [
        {
          id: 's1',
          timestamp: Date.now(),
          mode: 'diagnostic',
          totalQuestions: 12,
          correctCount: 10,
          accuracy: 83,
          avgSeconds: 20,
          domainBreakdown: {
            math: { correct: 3, total: 3, avgSeconds: 18 },
          },
        },
      ],
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 10,
          correct: 10,
          totalSeconds: 180,
          targetSecondsTotal: 250,
          lastPracticed: Date.now(),
        },
      },
    };

    const summary = getAvatarUnlocksSummary(activeProgress);
    expect(summary.unlockedBadgeCount).toBeGreaterThanOrEqual(5);
    expect(summary.stage.level).toBeGreaterThanOrEqual(3);
    expect(summary.unlockedAccessoryCount).toBeGreaterThan(0);
  });
});
