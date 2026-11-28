import { StudentProgress } from '../types/aptitude';
import { addDays, formatDateKey } from './streakHeatmap';

export const WEEKLY_GOAL_STORAGE_PREFIX = 'scholarquest_weekly_session_goal_v1';
export const DEFAULT_WEEKLY_SESSIONS_GOAL = 5;
export const MIN_WEEKLY_SESSIONS_GOAL = 1;
export const MAX_WEEKLY_SESSIONS_GOAL = 21;
export const WEEKLY_GOAL_PRESETS = [3, 5, 7, 10] as const;

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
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
] as const;

export interface WeeklyDaySlot {
  label: string;
  dateKey: string;
  sessionCount: number;
  isToday: boolean;
  isFuture: boolean;
}

export interface WeeklyGoalsSummary {
  weekStartKey: string;
  weekEndKey: string;
  weekRangeLabel: string;
  targetSessions: number;
  completedSessions: number;
  remainingSessions: number;
  progressPct: number;
  goalMet: boolean;
  questionsThisWeek: number;
  avgAccuracyThisWeek: number | null;
  activeDaysCount: number;
  daysLeftInWeek: number;
  daySlots: WeeklyDaySlot[];
  statusMessage: string;
}

export function clampWeeklySessionGoal(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_WEEKLY_SESSIONS_GOAL;
  return Math.min(MAX_WEEKLY_SESSIONS_GOAL, Math.max(MIN_WEEKLY_SESSIONS_GOAL, Math.round(value)));
}

function getWeeklyGoalStorageKey(userId?: string | null): string {
  return `${WEEKLY_GOAL_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadWeeklySessionGoal(userId?: string | null): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_WEEKLY_SESSIONS_GOAL;
    }
    const raw = window.localStorage.getItem(getWeeklyGoalStorageKey(userId));
    if (!raw) return DEFAULT_WEEKLY_SESSIONS_GOAL;
    const parsed = Number(raw);
    return Number.isFinite(parsed)
      ? clampWeeklySessionGoal(parsed)
      : DEFAULT_WEEKLY_SESSIONS_GOAL;
  } catch {
    return DEFAULT_WEEKLY_SESSIONS_GOAL;
  }
}

export function saveWeeklySessionGoal(target: number, userId?: string | null): number {
  const clamped = clampWeeklySessionGoal(target);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getWeeklyGoalStorageKey(userId), String(clamped));
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return clamped;
}

function formatShortDate(date: Date): string {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function computeWeeklyGoalsSummary(
  progress: StudentProgress,
  targetSessions: number = DEFAULT_WEEKLY_SESSIONS_GOAL,
  referenceDate: Date = new Date()
): WeeklyGoalsSummary {
  const clampedTarget = clampWeeklySessionGoal(targetSessions);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = formatDateKey(today);

  // Monday = 0, Tuesday = 1, ..., Sunday = 6
  const daysSinceMonday = (today.getDay() + 6) % 7;
  const weekStart = addDays(today, -daysSinceMonday);
  const weekEnd = addDays(weekStart, 6);
  const weekStartKey = formatDateKey(weekStart);
  const weekEndKey = formatDateKey(weekEnd);
  const weekRangeLabel = `${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}`;
  const daysLeftInWeek = 6 - daysSinceMonday;

  const slotDates = Array.from({ length: 7 }, (_, idx) => addDays(weekStart, idx));
  const sessionsPerDayKey = new Map<string, number>();
  for (const d of slotDates) {
    sessionsPerDayKey.set(formatDateKey(d), 0);
  }

  let completedSessions = 0;
  let questionsThisWeek = 0;
  let correctThisWeek = 0;

  for (const sess of progress.sessions) {
    const sessKey = formatDateKey(new Date(sess.timestamp));
    if (sessionsPerDayKey.has(sessKey)) {
      completedSessions += 1;
      questionsThisWeek += sess.totalQuestions;
      correctThisWeek += sess.correctCount;
      sessionsPerDayKey.set(sessKey, (sessionsPerDayKey.get(sessKey) ?? 0) + 1);
    }
  }

  const daySlots: WeeklyDaySlot[] = slotDates.map((dt, idx) => {
    const dateKey = formatDateKey(dt);
    return {
      label: WEEKDAY_LABELS[idx],
      dateKey,
      sessionCount: sessionsPerDayKey.get(dateKey) ?? 0,
      isToday: dateKey === todayKey,
      isFuture: idx > daysSinceMonday,
    };
  });

  const activeDaysCount = daySlots.filter((d) => d.sessionCount > 0).length;
  const remainingSessions = Math.max(0, clampedTarget - completedSessions);
  const progressPct = Math.min(100, Math.round((completedSessions / clampedTarget) * 100));
  const goalMet = completedSessions >= clampedTarget;
  const avgAccuracyThisWeek =
    questionsThisWeek > 0 ? Math.round((correctThisWeek / questionsThisWeek) * 100) : null;

  let statusMessage: string;
  if (goalMet) {
    const extra = completedSessions - clampedTarget;
    statusMessage =
      extra > 0
        ? `Weekly target achieved — +${extra} bonus ${extra === 1 ? 'session' : 'sessions'} logged this week.`
        : `Weekly target achieved — all ${clampedTarget} sessions completed for this week.`;
  } else if (completedSessions > 0) {
    statusMessage = `${remainingSessions} more ${remainingSessions === 1 ? 'session' : 'sessions'} to hit your ${clampedTarget}-session weekly target.`;
  } else {
    statusMessage = `Complete ${clampedTarget} practice ${clampedTarget === 1 ? 'session' : 'sessions'} between ${weekRangeLabel} to hit your weekly target.`;
  }

  return {
    weekStartKey,
    weekEndKey,
    weekRangeLabel,
    targetSessions: clampedTarget,
    completedSessions,
    remainingSessions,
    progressPct,
    goalMet,
    questionsThisWeek,
    avgAccuracyThisWeek,
    activeDaysCount,
    daysLeftInWeek,
    daySlots,
    statusMessage,
  };
}
