import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearScratchpadNote,
  countScratchpadLines,
  insertMathToken,
  loadScratchpadNote,
  saveScratchpadNote,
} from '../../src/utils/scratchpad';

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

describe('scratchpad utilities', () => {
  beforeEach(() => {
    const sessionStorage = createMemoryStorage();
    vi.stubGlobal('window', { sessionStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves, loads, and clears notes isolated per question contextKey', () => {
    saveScratchpadNote('ratio-core-3-5', '3x + 5x = 8x\n8x = 40 -> x = 5');
    saveScratchpadNote('profit-core-400-50-20', 'MP = 600\nSP = 480');

    expect(loadScratchpadNote('ratio-core-3-5')).toBe('3x + 5x = 8x\n8x = 40 -> x = 5');
    expect(loadScratchpadNote('profit-core-400-50-20')).toBe('MP = 600\nSP = 480');
    expect(loadScratchpadNote('unseen-question')).toBe('');

    clearScratchpadNote('ratio-core-3-5');
    expect(loadScratchpadNote('ratio-core-3-5')).toBe('');
    expect(loadScratchpadNote('profit-core-400-50-20')).toBe('MP = 600\nSP = 480');
  });

  it('removes empty note entries on save and caps stored notes cleanly', () => {
    saveScratchpadNote('temp-key', '12 × 4');
    expect(loadScratchpadNote('temp-key')).toBe('12 × 4');

    saveScratchpadNote('temp-key', '');
    expect(loadScratchpadNote('temp-key')).toBe('');

    for (let i = 0; i < 45; i++) {
      saveScratchpadNote(`q-${i}`, `step ${i}`);
    }
    expect(loadScratchpadNote('q-0')).toBe('');
    expect(loadScratchpadNote('q-44')).toBe('step 44');
  });

  it('degrades safely when window or sessionStorage is unavailable', () => {
    vi.unstubAllGlobals();
    expect(loadScratchpadNote('ratio-core-3-5')).toBe('');
    expect(() => saveScratchpadNote('ratio-core-3-5', '42')).not.toThrow();
    expect(() => clearScratchpadNote('ratio-core-3-5')).not.toThrow();
  });

  it('counts non-empty scratchpad lines accurately', () => {
    expect(countScratchpadLines('')).toBe(0);
    expect(countScratchpadLines('   \n  ')).toBe(0);
    expect(countScratchpadLines('400 × 1.5 = 600\n\n600 − 120 = 480\n')).toBe(2);
  });

  it('inserts math symbols at cursor or replaces selected range cleanly', () => {
    expect(insertMathToken('12  4', '×', 3, 3)).toEqual({
      nextValue: '12 × 4',
      nextCursor: 4,
    });

    expect(insertMathToken('600 + 120', '−', 4, 5)).toEqual({
      nextValue: '600 − 120',
      nextCursor: 5,
    });

    expect(insertMathToken('90', '°')).toEqual({
      nextValue: '90°',
      nextCursor: 3,
    });
  });
});
