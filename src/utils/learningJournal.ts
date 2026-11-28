import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { addDays, formatDateKey, parseDateKey } from './streakHeatmap';

export const LEARNING_JOURNAL_STORAGE_PREFIX = 'compass8_learning_journal_v1';
export const MAX_REFLECTION_CHARS = 320;
export const MAX_JOURNAL_ENTRIES = 120;

export type JournalPromptType = 'challenging' | 'interesting';
export type JournalDomainScope = DomainId | 'general';

export interface LearningJournalEntry {
  id: string;
  dateKey: string;
  promptType: JournalPromptType;
  domain: JournalDomainScope;
  reflection: string;
  createdAt: number;
  updatedAt: number;
}

export interface DayStudyContext {
  dateKey: string;
  sessionCount: number;
  questionsSolved: number;
  correctCount: number;
  accuracy: number | null;
  domainsPracticed: DomainId[];
  summaryText: string;
}

export interface JournalSummary {
  totalEntries: number;
  challengingCount: number;
  interestingCount: number;
  uniqueDays: number;
  reflectedToday: boolean;
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getJournalStorageKey(userId?: string | null): string {
  return `${LEARNING_JOURNAL_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function normalizeReflectionText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_REFLECTION_CHARS);
}

export function countSentences(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const parts = cleaned
    .split(/[.!?]+(?:\s+|$)/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return Math.max(1, parts.length);
}

export function sortJournalEntries(entries: LearningJournalEntry[]): LearningJournalEntry[] {
  return [...entries].sort((a, b) => {
    if (a.dateKey !== b.dateKey) {
      return b.dateKey.localeCompare(a.dateKey);
    }
    return b.updatedAt - a.updatedAt;
  });
}

function isValidPromptType(value: unknown): value is JournalPromptType {
  return value === 'challenging' || value === 'interesting';
}

function isValidDomainScope(value: unknown): value is JournalDomainScope {
  return (
    value === 'general' ||
    value === 'math' ||
    value === 'mental' ||
    value === 'science' ||
    value === 'social'
  );
}

export function loadJournalEntries(userId?: string | null): LearningJournalEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(getJournalStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: LearningJournalEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Partial<LearningJournalEntry>;
      if (
        typeof rec.id !== 'string' ||
        typeof rec.dateKey !== 'string' ||
        !parseDateKey(rec.dateKey) ||
        typeof rec.reflection !== 'string'
      ) {
        continue;
      }
      const reflection = normalizeReflectionText(rec.reflection);
      if (!reflection) continue;

      valid.push({
        id: rec.id,
        dateKey: rec.dateKey,
        promptType: isValidPromptType(rec.promptType) ? rec.promptType : 'interesting',
        domain: isValidDomainScope(rec.domain) ? rec.domain : 'general',
        reflection,
        createdAt: typeof rec.createdAt === 'number' ? rec.createdAt : Date.now(),
        updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now(),
      });
    }

    return sortJournalEntries(valid);
  } catch {
    return [];
  }
}

function persistJournalEntries(
  entries: LearningJournalEntry[],
  userId?: string | null
): LearningJournalEntry[] {
  const sorted = sortJournalEntries(entries).slice(0, MAX_JOURNAL_ENTRIES);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getJournalStorageKey(userId), JSON.stringify(sorted));
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return sorted;
}

export interface UpsertJournalInput {
  dateKey: string;
  promptType: JournalPromptType;
  domain: JournalDomainScope;
  reflection: string;
  now?: number;
}

export function upsertJournalEntry(
  entries: LearningJournalEntry[],
  input: UpsertJournalInput,
  userId?: string | null
): { entries: LearningJournalEntry[]; savedEntry: LearningJournalEntry | null } {
  const parsedDate = parseDateKey(input.dateKey);
  const reflection = normalizeReflectionText(input.reflection);
  if (!parsedDate || !reflection) {
    return { entries, savedEntry: null };
  }

  const now = input.now ?? Date.now();
  const existingIdx = entries.findIndex((e) => e.dateKey === input.dateKey);

  let savedEntry: LearningJournalEntry;
  let nextList: LearningJournalEntry[];

  if (existingIdx >= 0) {
    const existing = entries[existingIdx];
    savedEntry = {
      ...existing,
      promptType: input.promptType,
      domain: input.domain,
      reflection,
      updatedAt: now,
    };
    nextList = entries.map((item, idx) => (idx === existingIdx ? savedEntry : item));
  } else {
    savedEntry = {
      id: `journal-${input.dateKey}-${now.toString(36)}`,
      dateKey: input.dateKey,
      promptType: input.promptType,
      domain: input.domain,
      reflection,
      createdAt: now,
      updatedAt: now,
    };
    nextList = [savedEntry, ...entries];
  }

  const persisted = persistJournalEntries(nextList, userId);
  return { entries: persisted, savedEntry };
}

export function deleteJournalEntry(
  entries: LearningJournalEntry[],
  entryId: string,
  userId?: string | null
): LearningJournalEntry[] {
  const filtered = entries.filter((e) => e.id !== entryId);
  return persistJournalEntries(filtered, userId);
}

export function formatJournalDateLabel(
  dateKey: string,
  referenceDate: Date = new Date()
): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return dateKey;

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = formatDateKey(today);
  const yesterdayKey = formatDateKey(addDays(today, -1));

  const month = SHORT_MONTHS[parsed.getMonth()];
  const day = parsed.getDate();
  const weekday = SHORT_WEEKDAYS[parsed.getDay()];

  if (dateKey === todayKey) return `Today · ${month} ${day}`;
  if (dateKey === yesterdayKey) return `Yesterday · ${month} ${day}`;
  return `${weekday}, ${month} ${day}`;
}

export function getSessionContextForDate(
  progress: StudentProgress,
  dateKey: string
): DayStudyContext {
  let sessionCount = 0;
  let questionsSolved = 0;
  let correctCount = 0;
  const domainSet = new Set<DomainId>();

  for (const sess of progress.sessions) {
    const sessKey = formatDateKey(new Date(sess.timestamp));
    if (sessKey !== dateKey) continue;

    sessionCount += 1;
    questionsSolved += sess.totalQuestions;
    correctCount += sess.correctCount;
    if (sess.focusDomain) {
      domainSet.add(sess.focusDomain);
    }
    for (const domKey of Object.keys(sess.domainBreakdown) as DomainId[]) {
      if ((sess.domainBreakdown[domKey]?.total ?? 0) > 0) {
        domainSet.add(domKey);
      }
    }
  }

  const accuracy =
    questionsSolved > 0 ? Math.round((correctCount / questionsSolved) * 100) : null;
  const domainsPracticed = Array.from(domainSet);

  const summaryText =
    sessionCount > 0
      ? `${sessionCount} ${sessionCount === 1 ? 'session' : 'sessions'} · ${questionsSolved} questions · ${accuracy}% accuracy`
      : 'No timed assessment logged on this date';

  return {
    dateKey,
    sessionCount,
    questionsSolved,
    correctCount,
    accuracy,
    domainsPracticed,
    summaryText,
  };
}

export function getRecentStudyDateKeys(
  progress: StudentProgress,
  referenceDate: Date = new Date(),
  limit = 5
): string[] {
  const todayKey = formatDateKey(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
  );
  const keys = new Set<string>([todayKey]);

  for (const sess of progress.sessions) {
    const sessKey = formatDateKey(new Date(sess.timestamp));
    if (sessKey <= todayKey) {
      keys.add(sessKey);
    }
    if (keys.size >= limit) break;
  }

  return Array.from(keys).sort((a, b) => b.localeCompare(a));
}

export function getReflectionPlaceholder(
  promptType: JournalPromptType,
  domain: JournalDomainScope
): string {
  if (promptType === 'challenging') {
    switch (domain) {
      case 'math':
        return 'e.g., Applying a 20% discount after a 50% markup tripped me up until I wrote out the Marked Price first.';
      case 'mental':
        return 'e.g., Alternating differences in number series took two tries to spot under timed pressure.';
      case 'science':
        return 'e.g., Converting area from cm² to m² before dividing Force made Pressure calculations click.';
      case 'social':
        return 'e.g., Remembering whether to add or subtract hours when crossing East vs West longitudes needed extra focus.';
      default:
        return 'Write 1–2 sentences on which problem, rule, or step felt trickiest today and why.';
    }
  }

  switch (domain) {
    case 'math':
      return 'e.g., Checking compound percentages with ₹100 test values makes mental estimation twice as fast.';
    case 'mental':
      return 'e.g., Sketching quick N-E-S-W arrows turned multi-turn direction puzzles into a 10-second check.';
    case 'science':
      return 'e.g., Seeing why two parallel mirrors form infinite reflections explained kaleidoscope symmetry.';
    case 'social':
      return 'e.g., Using 15° = 1 hour (and 1° = 4 minutes) connects geography directly to world clock math.';
    default:
      return 'Write 1–2 sentences on an interesting insight, shortcut, or "aha" moment from today’s practice.';
  }
}

export function getDomainScopeLabel(domain: JournalDomainScope): string {
  return domain === 'general' ? 'General Study' : DOMAIN_META[domain].shortName;
}

export function summarizeJournal(
  entries: LearningJournalEntry[],
  referenceDate: Date = new Date()
): JournalSummary {
  const todayKey = formatDateKey(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
  );
  let challengingCount = 0;
  let interestingCount = 0;
  const daySet = new Set<string>();

  for (const entry of entries) {
    daySet.add(entry.dateKey);
    if (entry.promptType === 'challenging') challengingCount += 1;
    else interestingCount += 1;
  }

  return {
    totalEntries: entries.length,
    challengingCount,
    interestingCount,
    uniqueDays: daySet.size,
    reflectedToday: daySet.has(todayKey),
  };
}
