import { StudentProgress } from '../types/aptitude';

export type ActivityIntensity = 0 | 1 | 2 | 3 | 4;

export interface DayActivityCell {
  dateKey: string;
  dateLabel: string;
  fullDateLabel: string;
  weekdayIndex: number;
  questionsSolved: number;
  correctCount: number;
  sessionCount: number;
  intensity: ActivityIntensity;
  isToday: boolean;
  isFuture: boolean;
  isInCurrentStreak: boolean;
}

export interface MonthMarker {
  weekIndex: number;
  label: string;
}

export interface StreakHeatmapSummary {
  weeks: DayActivityCell[][];
  monthLabels: MonthMarker[];
  currentStreak: number;
  longestRecentRun: number;
  activeDaysInWindow: number;
  totalQuestionsInWindow: number;
  practicedToday: boolean;
  todayKey: string;
  streakStatusMessage: string;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }
  return parsed;
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function classifyActivityIntensity(
  questionsSolved: number,
  hasActivity: boolean
): ActivityIntensity {
  if (!hasActivity || questionsSolved <= 0) return 0;
  if (questionsSolved < 5) return 1;
  if (questionsSolved < 10) return 2;
  if (questionsSolved < 18) return 3;
  return 4;
}

export function buildStreakHeatmap(
  progress: StudentProgress,
  weeksCount = 12,
  referenceDate = new Date()
): StreakHeatmapSummary {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = formatDateKey(today);

  // Align grid so the final column is the current week (Sun..Sat) containing `today`
  const endOfCurrentWeek = addDays(today, 6 - today.getDay());
  const gridStart = addDays(endOfCurrentWeek, -(weeksCount * 7 - 1));

  // Aggregate recorded sessions by local calendar day
  const dayBuckets = new Map<
    string,
    { questionsSolved: number; correctCount: number; sessionCount: number }
  >();

  for (const sess of progress.sessions) {
    const dt = new Date(sess.timestamp);
    const key = formatDateKey(dt);
    const prev = dayBuckets.get(key) ?? {
      questionsSolved: 0,
      correctCount: 0,
      sessionCount: 0,
    };
    dayBuckets.set(key, {
      questionsSolved: prev.questionsSolved + sess.totalQuestions,
      correctCount: prev.correctCount + sess.correctCount,
      sessionCount: prev.sessionCount + 1,
    });
  }

  // Mark consecutive days belonging to the current streak ending at lastActiveDate
  const streakDayKeys = new Set<string>();
  const lastActiveParsed = parseDateKey(progress.lastActiveDate);
  if (progress.streakDays > 0 && lastActiveParsed) {
    for (let offset = 0; offset < progress.streakDays; offset++) {
      const streakDate = addDays(lastActiveParsed, -offset);
      const key = formatDateKey(streakDate);
      streakDayKeys.add(key);

      // Ensure streak days appear active on the heatmap even if older sessions rolled off the 20-session cap
      if (!dayBuckets.has(key)) {
        dayBuckets.set(key, {
          questionsSolved: 1,
          correctCount: 1,
          sessionCount: 1,
        });
      }
    }
  }

  const weeks: DayActivityCell[][] = [];
  const monthLabels: MonthMarker[] = [];
  let lastMarkedMonth = -1;

  let activeDaysInWindow = 0;
  let totalQuestionsInWindow = 0;
  let longestRecentRun = 0;
  let rollingRun = 0;

  for (let w = 0; w < weeksCount; w++) {
    const weekColumn: DayActivityCell[] = [];

    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(gridStart, w * 7 + d);
      const dateKey = formatDateKey(cellDate);
      const isFuture = cellDate.getTime() > today.getTime();
      const isToday = dateKey === todayKey;
      const bucket = !isFuture ? dayBuckets.get(dateKey) : undefined;
      const questionsSolved = bucket?.questionsSolved ?? 0;
      const correctCount = bucket?.correctCount ?? 0;
      const sessionCount = bucket?.sessionCount ?? 0;
      const hasActivity = !isFuture && (sessionCount > 0 || questionsSolved > 0);
      const intensity = classifyActivityIntensity(questionsSolved, hasActivity);

      if (!isFuture) {
        if (hasActivity) {
          activeDaysInWindow += 1;
          totalQuestionsInWindow += questionsSolved;
          rollingRun += 1;
          if (rollingRun > longestRecentRun) longestRecentRun = rollingRun;
        } else {
          rollingRun = 0;
        }
      }

      if (d === 0 && !isFuture) {
        const m = cellDate.getMonth();
        if (m !== lastMarkedMonth) {
          monthLabels.push({ weekIndex: w, label: SHORT_MONTHS[m] });
          lastMarkedMonth = m;
        }
      }

      const monthName = SHORT_MONTHS[cellDate.getMonth()];
      const weekdayName = SHORT_WEEKDAYS[cellDate.getDay()];

      weekColumn.push({
        dateKey,
        dateLabel: `${monthName} ${cellDate.getDate()}`,
        fullDateLabel: `${weekdayName}, ${monthName} ${cellDate.getDate()}`,
        weekdayIndex: d,
        questionsSolved,
        correctCount,
        sessionCount,
        intensity,
        isToday,
        isFuture,
        isInCurrentStreak: !isFuture && streakDayKeys.has(dateKey),
      });
    }

    weeks.push(weekColumn);
  }

  const todayBucket = dayBuckets.get(todayKey);
  const practicedToday =
    progress.lastActiveDate === todayKey || (todayBucket?.sessionCount ?? 0) > 0;

  let streakStatusMessage: string;
  if (progress.streakDays <= 0) {
    streakStatusMessage =
      'Complete a diagnostic, domain drill, or 90s sprint today to start day 1.';
  } else if (practicedToday) {
    streakStatusMessage =
      progress.streakDays === 1
        ? 'Practiced today — day 1 logged. Come back tomorrow to build momentum.'
        : `Practiced today — your ${progress.streakDays}-day consecutive streak is secured.`;
  } else if (lastActiveParsed) {
    const diffDays = Math.round(
      (today.getTime() - lastActiveParsed.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streakStatusMessage = `Last active yesterday — complete 1 session today to reach ${progress.streakDays + 1} days.`;
    } else {
      streakStatusMessage = `Last practiced ${diffDays} days ago — start a session today to begin a fresh streak.`;
    }
  } else {
    streakStatusMessage = 'Complete a session today to keep your daily habit active.';
  }

  return {
    weeks,
    monthLabels,
    currentStreak: progress.streakDays,
    longestRecentRun: Math.max(longestRecentRun, progress.streakDays),
    activeDaysInWindow,
    totalQuestionsInWindow,
    practicedToday,
    todayKey,
    streakStatusMessage,
  };
}
