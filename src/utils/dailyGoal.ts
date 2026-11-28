import { StudentProgress } from '../types/aptitude';
import { formatDateKey } from './streakHeatmap';

export const DAILY_GOAL_STORAGE_PREFIX = 'compass8_daily_goal_v1';
export const DEFAULT_DAILY_GOAL = 12;
export const MIN_DAILY_GOAL = 5;
export const MAX_DAILY_GOAL = 60;
export const DAILY_GOAL_PRESETS = [8, 12, 20, 30] as const;

export interface DailyGoalSummary {
  todayKey: string;
  targetQuestions: number;
  solvedToday: number;
  correctToday: number;
  sessionsToday: number;
  accuracyToday: number | null;
  remainingQuestions: number;
  progressPct: number;
  goalMet: boolean;
  statusMessage: string;
}

export function clampDailyGoal(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DAILY_GOAL;
  return Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.round(value)));
}

function getGoalStorageKey(userId?: string | null): string {
  return `${DAILY_GOAL_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadDailyGoal(userId?: string | null): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_DAILY_GOAL;
    }
    const raw = window.localStorage.getItem(getGoalStorageKey(userId));
    if (!raw) return DEFAULT_DAILY_GOAL;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clampDailyGoal(parsed) : DEFAULT_DAILY_GOAL;
  } catch {
    return DEFAULT_DAILY_GOAL;
  }
}

export function saveDailyGoal(target: number, userId?: string | null): number {
  const clamped = clampDailyGoal(target);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getGoalStorageKey(userId), String(clamped));
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
  return clamped;
}

export function computeDailyGoalSummary(
  progress: StudentProgress,
  targetQuestions: number,
  referenceDate: Date = new Date()
): DailyGoalSummary {
  const clampedTarget = clampDailyGoal(targetQuestions);
  const todayKey = formatDateKey(
    new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
  );

  let solvedToday = 0;
  let correctToday = 0;
  let sessionsToday = 0;

  for (const sess of progress.sessions) {
    const sessKey = formatDateKey(new Date(sess.timestamp));
    if (sessKey === todayKey) {
      solvedToday += sess.totalQuestions;
      correctToday += sess.correctCount;
      sessionsToday += 1;
    }
  }

  const accuracyToday =
    solvedToday > 0 ? Math.round((correctToday / solvedToday) * 100) : null;
  const remainingQuestions = Math.max(0, clampedTarget - solvedToday);
  const progressPct = Math.min(100, Math.round((solvedToday / clampedTarget) * 100));
  const goalMet = solvedToday >= clampedTarget;

  let statusMessage: string;
  if (goalMet) {
    const bonus = solvedToday - clampedTarget;
    statusMessage =
      bonus > 0
        ? `Daily goal complete — +${bonus} extra ${bonus === 1 ? 'question' : 'questions'} solved today.`
        : 'Daily goal complete — target reached for today.';
  } else if (solvedToday > 0) {
    statusMessage = `${remainingQuestions} more ${remainingQuestions === 1 ? 'question' : 'questions'} to reach today’s ${clampedTarget}-question target.`;
  } else {
    statusMessage = `Finish a diagnostic, domain drill, or sprint to start today’s ${clampedTarget}-question goal.`;
  }

  return {
    todayKey,
    targetQuestions: clampedTarget,
    solvedToday,
    correctToday,
    sessionsToday,
    accuracyToday,
    remainingQuestions,
    progressPct,
    goalMet,
    statusMessage,
  };
}
