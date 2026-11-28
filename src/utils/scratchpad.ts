const SCRATCHPAD_STORAGE_KEY = 'compass8_lab_scratchpad_v1';
const MAX_STORED_NOTES = 40;

export const SCRATCHPAD_MATH_SYMBOLS = ['×', '÷', '−', '=', '²', '√', 'π', '°'] as const;

type ScratchpadStore = Record<string, string>;

function readStore(): ScratchpadStore {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return {};
    }
    const raw = window.sessionStorage.getItem(SCRATCHPAD_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const entries = Object.entries(parsed).filter(
      (entry): entry is [string, string] =>
        typeof entry[0] === 'string' && typeof entry[1] === 'string'
    );
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

function writeStore(store: ScratchpadStore): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return;
    }
    const entries = Object.entries(store);
    const trimmed =
      entries.length > MAX_STORED_NOTES
        ? Object.fromEntries(entries.slice(entries.length - MAX_STORED_NOTES))
        : store;
    window.sessionStorage.setItem(SCRATCHPAD_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadScratchpadNote(contextKey: string): string {
  if (!contextKey) return '';
  const store = readStore();
  return store[contextKey] ?? '';
}

export function saveScratchpadNote(contextKey: string, text: string): void {
  if (!contextKey) return;
  const store = readStore();
  if (text.length === 0) {
    if (contextKey in store) {
      delete store[contextKey];
      writeStore(store);
    }
    return;
  }
  // Re-insert so the most recently edited note stays at the end for LRU trimming
  if (contextKey in store) {
    delete store[contextKey];
  }
  store[contextKey] = text;
  writeStore(store);
}

export function clearScratchpadNote(contextKey: string): void {
  if (!contextKey) return;
  const store = readStore();
  if (contextKey in store) {
    delete store[contextKey];
    writeStore(store);
  }
}

export function countScratchpadLines(text: string): number {
  if (!text.trim()) return 0;
  return text.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
}

export function insertMathToken(
  currentValue: string,
  token: string,
  selectionStart?: number | null,
  selectionEnd?: number | null
): { nextValue: string; nextCursor: number } {
  const start =
    typeof selectionStart === 'number' && selectionStart >= 0
      ? Math.min(selectionStart, currentValue.length)
      : currentValue.length;
  const end =
    typeof selectionEnd === 'number' && selectionEnd >= start
      ? Math.min(selectionEnd, currentValue.length)
      : start;

  const before = currentValue.slice(0, start);
  const after = currentValue.slice(end);
  const nextValue = `${before}${token}${after}`;
  return {
    nextValue,
    nextCursor: start + token.length,
  };
}
