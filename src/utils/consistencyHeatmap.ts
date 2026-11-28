import { StudentProgress } from '../types/aptitude';
import { addDays, formatDateKey, parseDateKey } from './streakHeatmap';

export type MonthlyIntensityLevel = 0 | 1 | 2 | 3 | 4;

export interface MonthlyDayDatum {
  dateKey: string;
  dayOfMonth: number;
  weekdayIndex: number; // 0 (Sun) .. 6 (Sat)
  weekRowIndex: number; // 0 .. 5
  fullDateLabel: string;
  questionsSolved: number;
  correctCount: number;
  sessionCount: number;
  estimatedMinutes: number;
  accuracyPct: number | null;
  intensity: MonthlyIntensityLevel;
  isToday: boolean;
  isFuture: boolean;
  isActive: boolean;
}

export interface MonthlyConsistencySummary {
  monthLabel: string;
  shortMonthLabel: string;
  year: number;
  monthIndex: number;
  daysInMonth: number;
  weekRowsCount: number;
  days: MonthlyDayDatum[];
  activeDaysCount: number;
  elapsedDaysCount: number;
  consistencyPct: number;
  totalQuestions: number;
  totalCorrect: number;
  totalSessions: number;
  averagePerActiveDay: number;
  peakDay: MonthlyDayDatum | null;
  todayKey: string;
  practicedToday: boolean;
}

const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MONTHLY_INTENSITY_THRESHOLDS = [1, 5, 10, 18] as const;

export function classifyMonthlyIntensity(
  questionsSolved: number,
  hasActivity: boolean
): MonthlyIntensityLevel {
  if (!hasActivity || questionsSolved <= 0) return 0;
  if (questionsSolved < MONTHLY_INTENSITY_THRESHOLDS[1]) return 1;
  if (questionsSolved < MONTHLY_INTENSITY_THRESHOLDS[2]) return 2;
  if (questionsSolved < MONTHLY_INTENSITY_THRESHOLDS[3]) return 3;
  return 4;
}

export function buildMonthlyConsistencyHeatmap(
  progress: StudentProgress,
  referenceDate = new Date()
): MonthlyConsistencySummary {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const year = today.getFullYear();
  const monthIndex = today.getMonth();
  const todayKey = formatDateKey(today);

  const firstOfMonth = new Date(year, monthIndex, 1);
  const firstWeekdayOffset = firstOfMonth.getDay(); // 0..6
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const weekRowsCount = Math.ceil((firstWeekdayOffset + daysInMonth) / 7);

  // Aggregate sessions by local calendar day
  const dayBuckets = new Map<
    string,
    { questionsSolved: number; correctCount: number; sessionCount: number; totalSeconds: number }
  >();

  for (const sess of progress.sessions) {
    const dt = new Date(sess.timestamp);
    if (Number.isNaN(dt.getTime())) continue;
    const key = formatDateKey(dt);
    const prev = dayBuckets.get(key) ?? {
      questionsSolved: 0,
      correctCount: 0,
      sessionCount: 0,
      totalSeconds: 0,
    };
    const estSeconds = Math.max(0, Math.round((sess.avgSeconds || 0) * (sess.totalQuestions || 0)));
    dayBuckets.set(key, {
      questionsSolved: prev.questionsSolved + sess.totalQuestions,
      correctCount: prev.correctCount + sess.correctCount,
      sessionCount: prev.sessionCount + 1,
      totalSeconds: prev.totalSeconds + estSeconds,
    });
  }

  // Fallback for streak days that may have rolled off the capped sessions array
  const lastActiveParsed = parseDateKey(progress.lastActiveDate);
  if (progress.streakDays > 0 && lastActiveParsed) {
    for (let offset = 0; offset < progress.streakDays; offset++) {
      const streakDate = addDays(lastActiveParsed, -offset);
      if (streakDate.getTime() > today.getTime()) continue;
      const key = formatDateKey(streakDate);
      if (!dayBuckets.has(key)) {
        dayBuckets.set(key, {
          questionsSolved: 1,
          correctCount: 1,
          sessionCount: 1,
          totalSeconds: 30,
        });
      }
    }
  }

  const days: MonthlyDayDatum[] = [];
  let activeDaysCount = 0;
  let elapsedDaysCount = 0;
  let totalQuestions = 0;
  let totalCorrect = 0;
  let totalSessions = 0;
  let peakDay: MonthlyDayDatum | null = null;

  const shortMonthLabel = SHORT_MONTHS[monthIndex];
  const monthLabel = `${FULL_MONTHS[monthIndex]} ${year}`;

  for (let dayOfMonth = 1; dayOfMonth <= daysInMonth; dayOfMonth++) {
    const cellDate = new Date(year, monthIndex, dayOfMonth);
    const dateKey = formatDateKey(cellDate);
    const weekdayIndex = cellDate.getDay();
    const weekRowIndex = Math.floor((firstWeekdayOffset + dayOfMonth - 1) / 7);
    const isFuture = cellDate.getTime() > today.getTime();
    const isToday = dateKey === todayKey;

    if (!isFuture) {
      elapsedDaysCount += 1;
    }

    const bucket = !isFuture ? dayBuckets.get(dateKey) : undefined;
    const questionsSolved = bucket?.questionsSolved ?? 0;
    const correctCount = bucket?.correctCount ?? 0;
    const sessionCount = bucket?.sessionCount ?? 0;
    const hasActivity = !isFuture && (sessionCount > 0 || questionsSolved > 0);
    const intensity = classifyMonthlyIntensity(questionsSolved, hasActivity);
    const estimatedMinutes =
      bucket && bucket.totalSeconds > 0 ? Math.max(1, Math.round(bucket.totalSeconds / 60)) : 0;
    const accuracyPct =
      questionsSolved > 0 ? Math.round((correctCount / questionsSolved) * 100) : null;

    const datum: MonthlyDayDatum = {
      dateKey,
      dayOfMonth,
      weekdayIndex,
      weekRowIndex,
      fullDateLabel: `${SHORT_WEEKDAYS[weekdayIndex]}, ${shortMonthLabel} ${dayOfMonth}`,
      questionsSolved,
      correctCount,
      sessionCount,
      estimatedMinutes,
      accuracyPct,
      intensity,
      isToday,
      isFuture,
      isActive: hasActivity,
    };

    if (hasActivity) {
      activeDaysCount += 1;
      totalQuestions += questionsSolved;
      totalCorrect += correctCount;
      totalSessions += sessionCount;
      if (
        !peakDay ||
        datum.questionsSolved > peakDay.questionsSolved ||
        (datum.questionsSolved === peakDay.questionsSolved && datum.dayOfMonth > peakDay.dayOfMonth)
      ) {
        peakDay = datum;
      }
    }

    days.push(datum);
  }

  const consistencyPct =
    elapsedDaysCount > 0 ? Math.round((activeDaysCount / elapsedDaysCount) * 100) : 0;
  const averagePerActiveDay =
    activeDaysCount > 0 ? Math.round((totalQuestions / activeDaysCount) * 10) / 10 : 0;

  const todayCell = days.find((d) => d.isToday);
  const practicedToday = Boolean(todayCell?.isActive) || progress.lastActiveDate === todayKey;

  return {
    monthLabel,
    shortMonthLabel,
    year,
    monthIndex,
    daysInMonth,
    weekRowsCount,
    days,
    activeDaysCount,
    elapsedDaysCount,
    consistencyPct,
    totalQuestions,
    totalCorrect,
    totalSessions,
    averagePerActiveDay,
    peakDay,
    todayKey,
    practicedToday,
  };
}
