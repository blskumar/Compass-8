import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKILL_LAB_LEARNINGS } from '../../src/data/skillLabLearnings';
import {
  getSimulatorQuickTip,
  getStreamQuickTip,
  loadQuickTipsEnabled,
  QUICK_TIPS_STORAGE_KEY,
  saveQuickTipsEnabled,
} from '../../src/utils/quickTips';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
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
}

describe('Quick Tips utility', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('persists and loads the Quick Tips toggle safely in localStorage', () => {
    expect(loadQuickTipsEnabled()).toBe(false);

    saveQuickTipsEnabled(true);
    expect(window.localStorage.getItem(QUICK_TIPS_STORAGE_KEY)).toBe('true');
    expect(loadQuickTipsEnabled()).toBe(true);

    saveQuickTipsEnabled(false);
    expect(loadQuickTipsEnabled()).toBe(false);
  });

  it('degrades safely when window or localStorage is unavailable', () => {
    vi.unstubAllGlobals();
    expect(loadQuickTipsEnabled()).toBe(false);
    expect(() => saveQuickTipsEnabled(true)).not.toThrow();
  });

  it('provides concise 1-sentence strategic shortcuts for all 12 Skill Lab simulators', () => {
    const sampleKeys = [
      'ratio-core-3-5',
      'profit-challenge-400-50-20',
      'train-core-72-140-260',
      'seq-core-arithmetic-3-4',
      'seq-challenge-second-diff-2-3',
      'seq-challenge-square-offset-2-1',
      'vec-core-8-2-10-2',
      'clock-core-3-20',
      'science-core-120-40',
      'mirror-core-35-90',
      'sound-core-440-4',
      'social-core-60',
      'map-core-500000-4',
      'pop-core-250-50',
    ];

    for (const key of sampleKeys) {
      const tier = key.includes('challenge') ? 'challenge' : 'core';
      const entry = getSimulatorQuickTip(key, tier);
      expect(entry.category.length).toBeGreaterThan(3);
      expect(entry.tip.length).toBeGreaterThan(20);
      expect(entry.tip.endsWith('.')).toBe(true);
      // Verify single-sentence brevity (no second sentence)
      expect(entry.tip.split('. ').length).toBe(1);
    }
  });

  it('provides relevant 1-sentence shortcuts for every topic in SKILL_LAB_LEARNINGS', () => {
    const uniqueTopics = new Map<string, typeof SKILL_LAB_LEARNINGS[number]['domain']>();
    for (const item of SKILL_LAB_LEARNINGS) {
      uniqueTopics.set(item.topic, item.domain);
    }

    for (const [topic, domain] of uniqueTopics.entries()) {
      const entry = getStreamQuickTip(topic, domain);
      expect(entry.category.length).toBeGreaterThan(3);
      expect(entry.tip.length).toBeGreaterThan(20);
      expect(entry.tip.endsWith('.')).toBe(true);
      expect(entry.tip.split('. ').length).toBe(1);
    }
  });
});
