import { StudentProgress } from '../types/aptitude';

export const CLASS_8_PROFICIENCY_GOAL = 250;
export const TOTAL_SYLLABUS_TOPICS = 22;

export interface MilestoneTierDef {
  id: string;
  threshold: number;
  title: string;
  quote: string;
}

export interface MilestoneTierStatus extends MilestoneTierDef {
  reached: boolean;
  isNext: boolean;
  remainingToTier: number;
}

export interface InspirationalMilestonesSummary {
  totalSolved: number;
  totalCorrect: number;
  goal: number;
  percentComplete: number;
  exactPercent: number;
  remaining: number;
  exceededBy: number;
  goalReached: boolean;
  topicsTouched: number;
  accuracyPct: number | null;
  currentTier: MilestoneTierStatus | null;
  nextTier: MilestoneTierStatus | null;
  tiers: MilestoneTierStatus[];
  headlineTitle: string;
  headlineMessage: string;
}

export const PROFICIENCY_MILESTONE_TIERS: MilestoneTierDef[] = [
  {
    id: 'first-spark',
    threshold: 25,
    title: 'First Spark',
    quote: 'Momentum begins when curiosity turns into daily practice.',
  },
  {
    id: 'pattern-seeker',
    threshold: 75,
    title: 'Pattern Seeker',
    quote: 'Every solved problem trains your eye to spot hidden structure faster.',
  },
  {
    id: 'analytical-stride',
    threshold: 150,
    title: 'Analytical Stride',
    quote: 'Consistent reps turn tricky formulas into second-nature reasoning.',
  },
  {
    id: 'proficiency-goal',
    threshold: CLASS_8_PROFICIENCY_GOAL,
    title: 'Class 8 Proficiency',
    quote: 'Full quantitative and scientific readiness earned one question at a time.',
  },
];

export function computeInspirationalMilestones(
  progress: StudentProgress,
  goal: number = CLASS_8_PROFICIENCY_GOAL
): InspirationalMilestonesSummary {
  const safeGoal = Math.max(1, Math.round(goal));
  const totalSolved = Math.max(0, Math.round(progress.totalSolved || 0));
  const totalCorrect = Math.max(0, Math.round(progress.totalCorrect || 0));

  const rawRatio = Math.min(1, totalSolved / safeGoal);
  const percentComplete = Math.min(100, Math.round(rawRatio * 100));
  const exactPercent = Math.min(100, Number((rawRatio * 100).toFixed(1)));
  const remaining = Math.max(0, safeGoal - totalSolved);
  const exceededBy = Math.max(0, totalSolved - safeGoal);
  const goalReached = totalSolved >= safeGoal;

  const topicsTouched = Math.min(
    TOTAL_SYLLABUS_TOPICS,
    Object.values(progress.topicStats || {}).filter((t) => t && t.attempts > 0).length
  );
  const accuracyPct =
    totalSolved > 0 ? Math.min(100, Math.round((totalCorrect / totalSolved) * 100)) : null;

  let foundNext = false;
  const tiers: MilestoneTierStatus[] = PROFICIENCY_MILESTONE_TIERS.map((tier) => {
    const reached = totalSolved >= tier.threshold;
    const isNext = !reached && !foundNext;
    if (isNext) {
      foundNext = true;
    }
    return {
      ...tier,
      reached,
      isNext,
      remainingToTier: Math.max(0, tier.threshold - totalSolved),
    };
  });

  const reachedTiers = tiers.filter((t) => t.reached);
  const currentTier = reachedTiers.length > 0 ? reachedTiers[reachedTiers.length - 1] : null;
  const nextTier = tiers.find((t) => t.isNext) ?? null;

  let headlineTitle = 'Begin Your Class 8 Proficiency Climb';
  let headlineMessage = `Answer ${safeGoal} questions across all four pillars to reach the Class 8 Proficiency Goal — start with ${tiers[0].threshold} questions for your First Spark.`;

  if (goalReached) {
    headlineTitle = 'Class 8 Proficiency Goal Achieved';
    headlineMessage =
      exceededBy > 0
        ? `You have answered ${totalSolved} questions (+${exceededBy} beyond the ${safeGoal}-question goal) — keep refining speed and Olympiad depth.`
        : `You have answered all ${safeGoal} questions in the Class 8 Proficiency Goal! Every new session pushes your mastery even further.`;
  } else if (currentTier && nextTier) {
    headlineTitle = `${currentTier.title} · Milestone Unlocked`;
    headlineMessage = `${currentTier.quote} Only ${nextTier.remainingToTier} more ${
      nextTier.remainingToTier === 1 ? 'question' : 'questions'
    } to unlock ${nextTier.title}.`;
  } else if (nextTier && totalSolved > 0) {
    headlineTitle = 'Momentum Underway';
    headlineMessage = `${totalSolved} answered so far — ${nextTier.remainingToTier} more ${
      nextTier.remainingToTier === 1 ? 'question' : 'questions'
    } to unlock ${nextTier.title}.`;
  }

  return {
    totalSolved,
    totalCorrect,
    goal: safeGoal,
    percentComplete,
    exactPercent,
    remaining,
    exceededBy,
    goalReached,
    topicsTouched,
    accuracyPct,
    currentTier,
    nextTier,
    tiers,
    headlineTitle,
    headlineMessage,
  };
}
