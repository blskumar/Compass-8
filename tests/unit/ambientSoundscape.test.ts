import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AMBIENT_PREFS_STORAGE_KEY,
  AMBIENT_SCENES,
  AmbientSoundscapeEngine,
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

function createMockAudioContext() {
  const createdOscTypes: string[] = [];
  const createdDelayCount = { value: 0 };
  const createdBufferSources: { loop: boolean; stopped: boolean }[] = [];

  const createParam = () => ({
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });

  const createNode = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
  });

  class MockAudioContext {
    sampleRate = 8000;
    currentTime = 1.0;
    state: AudioContextState = 'running';
    destination = createNode();

    resume = vi.fn().mockResolvedValue(undefined);

    createGain() {
      return { ...createNode(), gain: createParam() };
    }

    createBiquadFilter() {
      return {
        ...createNode(),
        type: 'lowpass',
        frequency: createParam(),
        Q: createParam(),
      };
    }

    createDynamicsCompressor() {
      return {
        ...createNode(),
        threshold: createParam(),
        knee: createParam(),
        ratio: createParam(),
        attack: createParam(),
        release: createParam(),
      };
    }

    createConvolver() {
      return {
        ...createNode(),
        buffer: null as AudioBuffer | null,
      };
    }

    createStereoPanner() {
      return {
        ...createNode(),
        pan: createParam(),
      };
    }

    createDelay() {
      createdDelayCount.value += 1;
      return {
        ...createNode(),
        delayTime: createParam(),
      };
    }

    createBuffer(channels: number, length: number, sampleRate: number) {
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        sampleRate,
        length,
        numberOfChannels: channels,
        getChannelData: (ch: number) => channelArrays[ch],
      };
    }

    createBufferSource() {
      const tracker = { loop: false, stopped: false };
      createdBufferSources.push(tracker);
      return {
        ...createNode(),
        buffer: null as AudioBuffer | null,
        get loop() {
          return tracker.loop;
        },
        set loop(val: boolean) {
          tracker.loop = val;
        },
        start: vi.fn(),
        stop: vi.fn(() => {
          tracker.stopped = true;
        }),
      };
    }

    createOscillator() {
      let oscType = 'sine';
      return {
        ...createNode(),
        get type() {
          return oscType;
        },
        set type(val: string) {
          oscType = val;
          createdOscTypes.push(val);
        },
        frequency: createParam(),
        detune: createParam(),
        start: vi.fn(),
        stop: vi.fn(),
      };
    }
  }

  return { MockAudioContext, createdOscTypes, createdDelayCount, createdBufferSources };
}

describe('ambient lo-fi soundscape utilities', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', {
      localStorage,
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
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

  it('provides distinct musical keys, tempos, and chord progressions for all 3 scenes', () => {
    expect(AMBIENT_SCENES).toHaveLength(3);
    const keys = new Set<string>();
    const intervals = new Set<number>();
    const firstChords = new Set<string>();

    for (const scene of AMBIENT_SCENES) {
      const meta = getAmbientSceneMeta(scene.id);
      expect(meta.id).toBe(scene.id);
      expect(meta.cutoffHz).toBeGreaterThan(0);
      expect(meta.chordIntervalMs).toBeGreaterThan(1000);
      keys.add(meta.musicalKey);
      intervals.add(meta.chordIntervalMs);

      const chord0 = getChordFrequenciesForStep(scene.id, 0);
      const chord4 = getChordFrequenciesForStep(scene.id, 4);
      expect(chord0).toHaveLength(4);
      expect(chord4).toEqual(chord0);
      firstChords.add(chord0.join(','));
    }

    expect(keys.size).toBe(3);
    expect(intervals.size).toBe(3);
    expect(firstChords.size).toBe(3);
  });

  it('builds distinct audio rigs when switching between Warm Keys, Rainy Desk, and Night Library', () => {
    vi.useFakeTimers();
    const { MockAudioContext, createdOscTypes, createdDelayCount, createdBufferSources } =
      createMockAudioContext();
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', {
      localStorage,
      AudioContext: MockAudioContext,
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });

    const engine = new AmbientSoundscapeEngine();

    // 1. Warm Keys: vinyl buffer loop + sine Rhodes oscillators (no stereo delay, no sawtooth drone)
    expect(engine.start('warm-rhodes', 0.5)).toBe(true);
    expect(engine.isActive()).toBe(true);
    expect(engine.getCurrentScene()).toBe('warm-rhodes');
    expect(createdBufferSources.length).toBe(1);
    expect(createdDelayCount.value).toBe(0);
    expect(createdOscTypes.includes('sawtooth')).toBe(false);

    // 2. Switch to Rainy Desk: adds 2 rain/roof buffer loops and tears down Warm Keys vinyl loop
    engine.setScene('rain-study');
    expect(engine.getCurrentScene()).toBe('rain-study');
    expect(createdBufferSources.length).toBe(3); // 1 vinyl + 2 rain layers
    vi.advanceTimersByTime(300);
    expect(createdBufferSources[0].stopped).toBe(true);

    // 3. Switch to Night Library: builds stereo delay + bowed sawtooth cello fifths + room air
    engine.setScene('night-library');
    expect(engine.getCurrentScene()).toBe('night-library');
    expect(createdDelayCount.value).toBe(2);
    expect(createdOscTypes.includes('sawtooth')).toBe(true);
    vi.advanceTimersByTime(300);
    expect(createdBufferSources[1].stopped).toBe(true);
    expect(createdBufferSources[2].stopped).toBe(true);

    // 4. Stop cleans up remaining rig
    engine.stop();
    expect(engine.isActive()).toBe(false);
    vi.advanceTimersByTime(300);
    expect(createdBufferSources[3].stopped).toBe(true);

    vi.useRealTimers();
  });
});

