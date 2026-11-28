import { StudentProgress } from '../types/aptitude';
import { addDays, formatDateKey, parseDateKey } from './streakHeatmap';

export type FocusStreakState = 'secured' | 'at-risk' | 'inactive';

export interface FocusStreakDay {
  dateKey: string;
  weekdayShort: string;
  dateLabel: string;
  dayNumber: number;
  sessionCount: number;
  questionsSolved: number;
  isToday: boolean;
  isActive: boolean;
  isInCurrentStreak: boolean;
}

export interface StreakMilestoneTarget {
  days: number;
  title: string;
  reached: boolean;
}

export interface FocusStreaksSummary {
  currentStreak: number;
  bestStreak: number;
  previousStreak: number;
  streakState: FocusStreakState;
  practicedToday: boolean;
  sessionsToday: number;
  questionsToday: number;
  nextMilestoneDays: number;
  nextMilestoneTitle: string;
  daysToNextMilestone: number;
  milestoneProgressPct: number;
  milestones: StreakMilestoneTarget[];
  recentDays: FocusStreakDay[];
  activeDaysLast14: number;
  statusHeadline: string;
  statusDescription: string;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const STREAK_MILESTONES: { days: number; title: string }[] = [
  { days: 3, title: '3-Day Spark' },
  { days: 7, title: '7-Day Habit' },
  { days: 14, title: '14-Day Momentum' },
  { days: 30, title: '30-Day Mastery' },
  { days: 60, title: '60-Day Scholar' },
];

export function computeFocusStreaksSummary(
  progress: StudentProgress,
  referenceDate = new Date()
): FocusStreaksSummary {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = formatDateKey(today);
  const yesterday = addDays(today, -1);
  const yesterdayKey = formatDateKey(yesterday);

  // Aggregate sessions by local calendar day (ignoring future timestamps if any)
  const dayBuckets = new Map<string, { sessionCount: number; questionsSolved: number }>();
  for (const sess of progress.sessions) {
    const dt = new Date(sess.timestamp);
    const localDay = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    if (localDay.getTime() > today.getTime()) continue;

    const key = formatDateKey(localDay);
    const prev = dayBuckets.get(key) ?? { sessionCount: 0, questionsSolved: 0 };
    dayBuckets.set(key, {
      sessionCount: prev.sessionCount + 1,
      questionsSolved: prev.questionsSolved + sess.totalQuestions,
    });
  }

  const todayBucket = dayBuckets.get(todayKey);
  const sessionsToday = todayBucket?.sessionCount ?? 0;
  const questionsToday = todayBucket?.questionsSolved ?? 0;

  const lastActiveParsed = parseDateKey(progress.lastActiveDate);
  const daysSinceLastActive = lastActiveParsed
    ? Math.round((today.getTime() - lastActiveParsed.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const practicedToday = sessionsToday > 0 || progress.lastActiveDate === todayKey;
  const practicedYesterday =
    (dayBuckets.get(yesterdayKey)?.sessionCount ?? 0) > 0 ||
    progress.lastActiveDate === yesterdayKey;

  // Count consecutive days from session records backwards from an anchor date
  const countConsecutiveFrom = (anchor: Date): number => {
    let count = 0;
    let cursor = anchor;
    while (true) {
      const key = formatDateKey(cursor);
      const hasSession = (dayBuckets.get(key)?.sessionCount ?? 0) > 0;
      if (!hasSession) break;
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  };

  let currentStreak = 0;
  let previousStreak = 0;
  let streakState: FocusStreakState = 'inactive';

  if (practicedToday) {
    const fromSessions = countConsecutiveFrom(today);
    const storedStreak =
      progress.lastActiveDate === todayKey ? Math.max(0, progress.streakDays) : 0;
    currentStreak = Math.max(fromSessions, storedStreak, 1);
    streakState = 'secured';
  } else if (practicedYesterday) {
    const fromSessions = countConsecutiveFrom(yesterday);
    const storedStreak =
      progress.lastActiveDate === yesterdayKey ? Math.max(0, progress.streakDays) : 0;
    currentStreak = Math.max(fromSessions, storedStreak, 1);
    streakState = 'at-risk';
  } else {
    currentStreak = 0;
    previousStreak = daysSinceLastActive !== null && daysSinceLastActive > 1 ? Math.max(0, progress.streakDays) : 0;
    streakState = 'inactive';
  }

  // Compute longest consecutive run across available session keys
  const sortedActiveDates = Array.from(dayBuckets.keys()).sort();
  let longestSessionRun = 0;
  let running = 0;
  let prevKeyDate: Date | null = null;

  for (const key of sortedActiveDates) {
    const parsed = parseDateKey(key);
    if (!parsed) continue;
    if (prevKeyDate) {
      const diff = Math.round((parsed.getTime() - prevKeyDate.getTime()) / (1000 * 60 * 60 * 24));
      running = diff === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestSessionRun) longestSessionRun = running;
    prevKeyDate = parsed;
  }

  const bestStreak = Math.max(currentStreak, previousStreak, progress.streakDays, longestSessionRun);

  // Backfill streak day keys for the visual strip (handles streaks exceeding the 20-session cap)
  const currentStreakKeys = new Set<string>();
  if (currentStreak > 0) {
    const streakAnchor = practicedToday ? today : yesterday;
    for (let i = 0; i < currentStreak; i++) {
      currentStreakKeys.add(formatDateKey(addDays(streakAnchor, -i)));
    }
  }

  // Build 14-day rolling window ending today
  const recentDays: FocusStreakDay[] = [];
  let activeDaysLast14 = 0;

  for (let offset = -13; offset <= 0; offset++) {
    const dayDate = addDays(today, offset);
    const dateKey = formatDateKey(dayDate);
    const bucket = dayBuckets.get(dateKey);
    const inStreak = currentStreakKeys.has(dateKey);
    const sessionCount = bucket?.sessionCount ?? (inStreak ? 1 : 0);
    const questionsSolved = bucket?.questionsSolved ?? 0;
    const isActive = sessionCount > 0 || inStreak;

    if (isActive) activeDaysLast14 += 1;

    recentDays.push({
      dateKey,
      weekdayShort: SHORT_WEEKDAYS[dayDate.getDay()],
      dateLabel: `${SHORT_MONTHS[dayDate.getMonth()]} ${dayDate.getDate()}`,
      dayNumber: dayDate.getDate(),
      sessionCount,
      questionsSolved,
      isToday: dateKey === todayKey,
      isActive,
      isInCurrentStreak: inStreak,
    });
  }

  // Milestone calculation
  const milestones: StreakMilestoneTarget[] = STREAK_MILESTONES.map((m) => ({
    ...m,
    reached: currentStreak >= m.days,
  }));

  const nextMilestone =
    STREAK_MILESTONES.find((m) => currentStreak < m.days) ??
    STREAK_MILESTONES[STREAK_MILESTONES.length - 1];
  const prevThreshold =
    [...STREAK_MILESTONES].reverse().find((m) => currentStreak >= m.days)?.days ?? 0;
  const span = Math.max(1, nextMilestone.days - prevThreshold);
  const milestoneProgressPct =
    currentStreak >= nextMilestone.days
      ? 100
      : Math.min(100, Math.max(0, Math.round(((currentStreak - prevThreshold) / span) * 100)));
  const daysToNextMilestone = Math.max(0, nextMilestone.days - currentStreak);

  let statusHeadline: string;
  let statusDescription: string;

  if (streakState === 'secured') {
    statusHeadline =
      currentStreak === 1
        ? 'Day 1 completed today'
        : `${currentStreak}-day focus streak active`;
    statusDescription =
      daysToNextMilestone === 0
        ? `You reached ${nextMilestone.title}. Keep completing at least one session daily.`
        : `Today's session is logged. Come back tomorrow to keep building toward your ${nextMilestone.title} (${daysToNextMilestone} ${daysToNextMilestone === 1 ? 'day' : 'days'} away).`;
  } else if (streakState === 'at-risk') {
    statusHeadline = `Extend your ${currentStreak}-day streak today`;
    statusDescription = `You practiced yesterday — finish just one diagnostic, subject drill, or 90s sprint today to reach ${currentStreak + 1} consecutive days.`;
  } else if (previousStreak > 0) {
    statusHeadline = 'Start a fresh focus streak today';
    statusDescription = `Your previous best was ${bestStreak} consecutive ${bestStreak === 1 ? 'day' : 'days'}. Complete one quick session today to begin Day 1 again.`;
  } else {
    statusHeadline = 'Build your daily focus habit';
    statusDescription =
      'Complete at least one session each day — a full diagnostic, subject drill, or 90-second sprint — to grow your consecutive streak.';
  }

  return {
    currentStreak,
    bestStreak,
    previousStreak,
    streakState,
    practicedToday,
    sessionsToday,
    questionsToday,
    nextMilestoneDays: nextMilestone.days,
    nextMilestoneTitle: nextMilestone.title,
    daysToNextMilestone,
    milestoneProgressPct,
    milestones,
    recentDays,
    activeDaysLast14,
    statusHeadline,
    statusDescription,
  };
}
