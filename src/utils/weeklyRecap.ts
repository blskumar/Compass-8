import { DOMAIN_META, DomainId, SessionRecord, StudentProgress } from '../types/aptitude';
import { evaluateBadges, getNextClosestBadge, isSubTopicDomainExpert } from './badges';
import { classifyQuadrant } from './storage';
import { formatSessionDuration, getSessionTimeSpentSeconds } from './studyHistory';

export interface WeeklyRecapDaySlot {
  dateKey: string;
  dayLabel: string;
  shortDateLabel: string;
  isToday: boolean;
  sessionCount: number;
  questionsSolved: number;
  studySeconds: number;
  studyMinutes: number;
}

export interface WeeklyRecapDomainStat {
  domain: DomainId;
  name: string;
  shortName: string;
  questionsSolved: number;
  questionsCorrect: number;
  accuracy: number;
  studySeconds: number;
  studyLabel: string;
}

export interface WeeklyRecapMilestone {
  id: string;
  title: string;
  detail: string;
  category: 'Mastery' | 'Consistency' | 'Accuracy' | 'Speed' | 'Challenge';
}

export interface WeeklyActivityRecapData {
  dateRangeLabel: string;
  totalStudySeconds: number;
  studyHoursDecimal: string;
  studyDurationLabel: string;
  dailyAverageLabel: string;
  completedChallenges: number;
  diagnosticsCompleted: number;
  drillsCompleted: number;
  sprintsCompleted: number;
  questionsSolved: number;
  questionsCorrect: number;
  weeklyAccuracy: number | null;
  activeDaysCount: number;
  maxDayMinutes: number;
  dailySlots: WeeklyRecapDaySlot[];
  domainBreakdown: WeeklyRecapDomainStat[];
  achievedMilestones: WeeklyRecapMilestone[];
  totalBadgesEarned: number;
  totalBadgesAvailable: number;
  nextMilestoneTitle: string | null;
  nextMilestoneProgress: string | null;
  strongestDomain: DomainId | null;
  recommendedDomain: DomainId;
  summaryHeadline: string;
  coachingNote: string;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];
const DAY_SHORT_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_MS = 24 * 60 * 60 * 1000;

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortMonthDay(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatStudyHoursDecimal(totalSeconds: number): string {
  const safeSec = Math.max(0, totalSeconds);
  const hours = safeSec / 3600;
  if (hours === 0) return '0.0 hrs';
  if (hours < 0.1) return '<0.1 hrs';
  return `${hours.toFixed(1)} hrs`;
}

export function buildWeeklyActivityRecap(
  progress: StudentProgress,
  now: Date = new Date()
): WeeklyActivityRecapData {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const windowStart = new Date(todayStart.getTime() - 6 * DAY_MS);
  const windowStartMs = windowStart.getTime();
  const windowEndMs = todayStart.getTime() + DAY_MS - 1;

  const dateRangeLabel = `${formatShortMonthDay(windowStart)} – ${formatShortMonthDay(todayStart)}`;

  // Initialize 7-day rolling slots (6 days ago -> Today)
  const slotMap = new Map<string, WeeklyRecapDaySlot>();
  const dailySlots: WeeklyRecapDaySlot[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const slotDate = new Date(todayStart.getTime() - offset * DAY_MS);
    const dateKey = toLocalDateKey(slotDate);
    const slot: WeeklyRecapDaySlot = {
      dateKey,
      dayLabel: offset === 0 ? 'Today' : DAY_SHORT_LABELS[slotDate.getDay()],
      shortDateLabel: formatShortMonthDay(slotDate),
      isToday: offset === 0,
      sessionCount: 0,
      questionsSolved: 0,
      studySeconds: 0,
      studyMinutes: 0,
    };
    slotMap.set(dateKey, slot);
    dailySlots.push(slot);
  }

  // Filter sessions inside the rolling 7-day window
  const recentSessions: SessionRecord[] = progress.sessions.filter(
    (s) => s.timestamp >= windowStartMs && s.timestamp <= windowEndMs
  );

  let totalStudySeconds = 0;
  let diagnosticsCompleted = 0;
  let drillsCompleted = 0;
  let sprintsCompleted = 0;
  let questionsSolved = 0;
  let questionsCorrect = 0;
  let bestWeeklySprintScore = 0;

  const domainTotals: Record<
    DomainId,
    { solved: number; correct: number; seconds: number }
  > = {
    math: { solved: 0, correct: 0, seconds: 0 },
    mental: { solved: 0, correct: 0, seconds: 0 },
    science: { solved: 0, correct: 0, seconds: 0 },
    social: { solved: 0, correct: 0, seconds: 0 },
  };

  const perfectDomainsThisWeek = new Set<DomainId>();

  for (const sess of recentSessions) {
    const sessSeconds = getSessionTimeSpentSeconds(sess);
    totalStudySeconds += sessSeconds;
    questionsSolved += sess.totalQuestions;
    questionsCorrect += sess.correctCount;

    if (sess.mode === 'diagnostic') diagnosticsCompleted += 1;
    else if (sess.mode === 'domain') drillsCompleted += 1;
    else if (sess.mode === 'sprint') {
      sprintsCompleted += 1;
      if (sess.correctCount > bestWeeklySprintScore) {
        bestWeeklySprintScore = sess.correctCount;
      }
    }

    const slot = slotMap.get(toLocalDateKey(new Date(sess.timestamp)));
    if (slot) {
      slot.sessionCount += 1;
      slot.questionsSolved += sess.totalQuestions;
      slot.studySeconds += sessSeconds;
    }

    let accountedInBreakdown = false;
    for (const dom of DOMAIN_ORDER) {
      const entry = sess.domainBreakdown?.[dom];
      if (!entry || entry.total === 0) continue;
      accountedInBreakdown = true;
      domainTotals[dom].solved += entry.total;
      domainTotals[dom].correct += entry.correct;
      domainTotals[dom].seconds += Math.round(entry.total * entry.avgSeconds);
      if (entry.total >= 3 && entry.correct === entry.total) {
        perfectDomainsThisWeek.add(dom);
      }
    }

    if (!accountedInBreakdown && sess.focusDomain) {
      domainTotals[sess.focusDomain].solved += sess.totalQuestions;
      domainTotals[sess.focusDomain].correct += sess.correctCount;
      domainTotals[sess.focusDomain].seconds += sessSeconds;
      if (sess.totalQuestions >= 3 && sess.correctCount === sess.totalQuestions) {
        perfectDomainsThisWeek.add(sess.focusDomain);
      }
    }
  }

  for (const slot of dailySlots) {
    slot.studyMinutes = slot.studySeconds > 0 ? Math.max(1, Math.round(slot.studySeconds / 60)) : 0;
  }

  const activeDaysCount = dailySlots.filter((s) => s.sessionCount > 0).length;
  const maxDayMinutes = Math.max(1, ...dailySlots.map((s) => s.studyMinutes));
  const completedChallenges = recentSessions.length;
  const weeklyAccuracy =
    questionsSolved > 0 ? Math.round((questionsCorrect / questionsSolved) * 100) : null;

  const domainBreakdown: WeeklyRecapDomainStat[] = DOMAIN_ORDER.map((dom) => {
    const d = domainTotals[dom];
    if (d.solved === 0) return null;
    return {
      domain: dom,
      name: DOMAIN_META[dom].name,
      shortName: DOMAIN_META[dom].shortName,
      questionsSolved: d.solved,
      questionsCorrect: d.correct,
      accuracy: Math.round((d.correct / d.solved) * 100),
      studySeconds: d.seconds,
      studyLabel: formatSessionDuration(d.seconds),
    };
  })
    .filter((item): item is WeeklyRecapDomainStat => item !== null)
    .sort((a, b) => b.questionsSolved - a.questionsSolved || b.accuracy - a.accuracy);

  const sortedByAccuracy = [...domainBreakdown].sort((a, b) => b.accuracy - a.accuracy);
  const strongestDomain = sortedByAccuracy[0]?.domain ?? null;
  const weakestPracticed =
    sortedByAccuracy.length > 0 ? sortedByAccuracy[sortedByAccuracy.length - 1].domain : null;
  const unpracticedDomain = DOMAIN_ORDER.find((d) => domainTotals[d].solved === 0) ?? null;
  const recommendedDomain: DomainId =
    weakestPracticed && sortedByAccuracy[sortedByAccuracy.length - 1].accuracy < 75
      ? weakestPracticed
      : unpracticedDomain ?? weakestPracticed ?? 'math';

  // Build achieved milestones over the last 7 days
  const achievedMilestones: WeeklyRecapMilestone[] = [];

  if (progress.streakDays >= 7 && activeDaysCount > 0) {
    achievedMilestones.push({
      id: 'weekly-streak-7',
      title: 'Full 7-Day Study Streak',
      detail: `${progress.streakDays} consecutive days active across practice sessions`,
      category: 'Consistency',
    });
  } else if (progress.streakDays >= 3 && activeDaysCount > 0) {
    achievedMilestones.push({
      id: 'weekly-streak-active',
      title: `${progress.streakDays}-Day Consistency Streak`,
      detail: `Studied on ${activeDaysCount} of the last 7 days`,
      category: 'Consistency',
    });
  } else if (activeDaysCount >= 3) {
    achievedMilestones.push({
      id: 'weekly-active-days',
      title: 'Multi-Day Weekly Rhythm',
      detail: `Completed challenges across ${activeDaysCount} separate days this week`,
      category: 'Consistency',
    });
  }

  for (const dom of perfectDomainsThisWeek) {
    achievedMilestones.push({
      id: `weekly-perfect-${dom}`,
      title: `100% Accuracy in ${DOMAIN_META[dom].shortName}`,
      detail: 'Completed a flawless subject set with zero errors in the last 7 days',
      category: 'Accuracy',
    });
  }

  // Topics practiced in the last 7 days that reached Mastered or Domain Expert status
  const recentMasteredTopics = Object.values(progress.topicStats)
    .filter((stat) => stat.lastPracticed >= windowStartMs && stat.lastPracticed <= windowEndMs)
    .filter((stat) => {
      if (stat.attempts === 0) return false;
      if (isSubTopicDomainExpert(stat)) return true;
      const acc = Math.round((stat.correct / stat.attempts) * 100);
      const avg = Math.round(stat.totalSeconds / stat.attempts);
      const target = Math.round(stat.targetSecondsTotal / stat.attempts);
      return classifyQuadrant(acc, avg, target) === 'Mastered';
    })
    .sort((a, b) => b.lastPracticed - a.lastPracticed);

  for (const topic of recentMasteredTopics.slice(0, 3)) {
    const acc = Math.round((topic.correct / topic.attempts) * 100);
    achievedMilestones.push({
      id: `weekly-topic-${topic.domain}-${topic.topic}`,
      title: `Mastered: ${topic.topic}`,
      detail: `${DOMAIN_META[topic.domain].shortName} · ${acc}% accuracy across ${topic.attempts} questions`,
      category: 'Mastery',
    });
  }

  if (weeklyAccuracy !== null && weeklyAccuracy >= 80 && questionsSolved >= 8) {
    achievedMilestones.push({
      id: 'weekly-high-precision',
      title: 'High-Precision Week',
      detail: `${weeklyAccuracy}% accuracy across ${questionsSolved} questions solved`,
      category: 'Accuracy',
    });
  }

  if (domainBreakdown.length >= 3) {
    achievedMilestones.push({
      id: 'weekly-multi-subject',
      title: 'Balanced Subject Coverage',
      detail: `Practiced ${domainBreakdown.length} of 4 aptitude subjects over the last 7 days`,
      category: 'Challenge',
    });
  }

  if (sprintsCompleted > 0) {
    achievedMilestones.push({
      id: 'weekly-sprint-run',
      title:
        bestWeeklySprintScore >= 8
          ? `Speed Sprint Ace (${bestWeeklySprintScore} correct)`
          : '90-Second Mental Sprint Completed',
      detail: `${sprintsCompleted} speed ${sprintsCompleted === 1 ? 'sprint' : 'sprints'} logged this week`,
      category: 'Speed',
    });
  }

  if (diagnosticsCompleted > 0 && achievedMilestones.length < 4) {
    achievedMilestones.push({
      id: 'weekly-diagnostic-done',
      title: 'Adaptive Diagnostic Completed',
      detail: `${diagnosticsCompleted} full 4-subject ${diagnosticsCompleted === 1 ? 'assessment' : 'assessments'} finished`,
      category: 'Challenge',
    });
  }

  const allBadges = evaluateBadges(progress);
  const totalBadgesEarned = allBadges.filter((b) => b.unlocked).length;
  const closestBadge = getNextClosestBadge(allBadges);

  const avgDailySec = Math.round(totalStudySeconds / 7);
  const dailyAverageLabel =
    totalStudySeconds === 0 ? '0m/day avg' : `${formatSessionDuration(avgDailySec)}/day avg`;

  let summaryHeadline: string;
  let coachingNote: string;

  if (completedChallenges === 0) {
    summaryHeadline = 'Ready to kick off your 7-day learning streak';
    coachingNote =
      'Complete a 12-question adaptive diagnostic or a quick 90-second sprint to start logging study hours, completed challenges, and weekly milestones.';
  } else if (weeklyAccuracy !== null && weeklyAccuracy >= 80 && activeDaysCount >= 3) {
    summaryHeadline = 'Strong momentum and high precision this week';
    coachingNote = `You maintained ${weeklyAccuracy}% accuracy across ${activeDaysCount} active days. Carry this rhythm into ${DOMAIN_META[recommendedDomain].shortName} next.`;
  } else if (activeDaysCount >= 3) {
    summaryHeadline = 'Consistent weekly practice across multiple days';
    coachingNote = `You showed up on ${activeDaysCount} of the last 7 days. A focused review in ${DOMAIN_META[recommendedDomain].shortName} will lift your overall accuracy next week.`;
  } else {
    summaryHeadline = 'Solid start to your 7-day study cycle';
    coachingNote = `You logged ${completedChallenges} ${completedChallenges === 1 ? 'challenge' : 'challenges'} (${questionsSolved} questions). Aim for one short session in ${DOMAIN_META[recommendedDomain].shortName} to extend your weekly rhythm.`;
  }

  return {
    dateRangeLabel,
    totalStudySeconds,
    studyHoursDecimal: formatStudyHoursDecimal(totalStudySeconds),
    studyDurationLabel:
      totalStudySeconds > 0 ? formatSessionDuration(totalStudySeconds) : '0m',
    dailyAverageLabel,
    completedChallenges,
    diagnosticsCompleted,
    drillsCompleted,
    sprintsCompleted,
    questionsSolved,
    questionsCorrect,
    weeklyAccuracy,
    activeDaysCount,
    maxDayMinutes,
    dailySlots,
    domainBreakdown,
    achievedMilestones,
    totalBadgesEarned,
    totalBadgesAvailable: allBadges.length,
    nextMilestoneTitle: closestBadge?.title ?? null,
    nextMilestoneProgress: closestBadge?.progressLabel ?? null,
    strongestDomain,
    recommendedDomain,
    summaryHeadline,
    coachingNote,
  };
}
