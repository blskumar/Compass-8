import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AMBIENT_PREFS_STORAGE_KEY,
  AMBIENT_SCENES,
  clampVolume,
  DEFAULT_AMBIENT_VOLUME,
  formatVolumePercent,
  getAmbientSceneMeta,
  getChordFrequenciesForStep,
  loadAmbientPrefs,
  saveAmbientPrefs,
} from '../../src/utils/ambientSoundscape';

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

describe('ambient lo-fi soundscape utilities', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('clamps and formats volume levels cleanly', () => {
    expect(clampVolume(-0.4)).toBe(0);
    expect(clampVolume(1.8)).toBe(1);
    expect(clampVolume(0.456)).toBe(0.46);
    expect(clampVolume(Number.NaN)).toBe(DEFAULT_AMBIENT_VOLUME);

    expect(formatVolumePercent(0)).toBe('0%');
    expect(formatVolumePercent(0.45)).toBe('45%');
    expect(formatVolumePercent(1.2)).toBe('100%');
  });

  it('persists and loads lo-fi preferences safely in localStorage', () => {
    expect(loadAmbientPrefs()).toEqual({
      enabled: false,
      volume: DEFAULT_AMBIENT_VOLUME,
      sceneId: 'warm-rhodes',
    });

    saveAmbientPrefs({
      enabled: true,
      volume: 0.7,
      sceneId: 'rain-study',
    });

    const raw = window.localStorage.getItem(AMBIENT_PREFS_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(loadAmbientPrefs()).toEqual({
      enabled: true,
      volume: 0.7,
      sceneId: 'rain-study',
    });
  });

  it('degrades gracefully when window or localStorage is unavailable', () => {
    vi.unstubAllGlobals();
    expect(loadAmbientPrefs()).toEqual({
      enabled: false,
      volume: DEFAULT_AMBIENT_VOLUME,
      sceneId: 'warm-rhodes',
    });
    expect(() =>
      saveAmbientPrefs({ enabled: true, volume: 0.5, sceneId: 'night-library' })
    ).not.toThrow();
  });

  it('provides valid chord progressions and metadata for all 3 lo-fi scenes', () => {
    expect(AMBIENT_SCENES).toHaveLength(3);
    for (const scene of AMBIENT_SCENES) {
      const meta = getAmbientSceneMeta(scene.id);
      expect(meta.id).toBe(scene.id);
      expect(meta.cutoffHz).toBeGreaterThan(0);
      expect(meta.chordIntervalMs).toBeGreaterThan(1000);

      const chord0 = getChordFrequenciesForStep(scene.id, 0);
      const chord4 = getChordFrequenciesForStep(scene.id, 4);
      expect(chord0).toHaveLength(4);
      expect(chord4).toEqual(chord0);
    }
  });
});
