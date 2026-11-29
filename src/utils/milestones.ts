import { getAllTopicCatalog } from '../data/questionEngine';
import { CLASS_TRACKS, GRADE_LEVELS } from '../data/syllabusCatalog';
import { ClassTrackId, GradeLevel, StudentProgress } from '../types/aptitude';

export const CLASS_8_PROFICIENCY_GOAL = 250;
export const TOTAL_SYLLABUS_TOPICS = 22;

export function getClassProficiencyGoal(
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): number {
  switch (classTrack) {
    case 'class6':
      return 180;
    case 'class7':
      return 200;
    case 'class8':
      return CLASS_8_PROFICIENCY_GOAL;
    case 'class9':
      return 300;
    case 'class10':
      return 350;
    case 'combined':
      return Math.max(250, Math.min(5, combinedGrades.length || GRADE_LEVELS.length) * 100);
  }
}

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
  goalTitle: string;
  percentComplete: number;
  exactPercent: number;
  remaining: number;
  exceededBy: number;
  goalReached: boolean;
  topicsTouched: number;
  topicsTotal: number;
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

function buildTiersForGoal(
  safeGoal: number,
  goalTitle: string
): MilestoneTierDef[] {
  if (safeGoal === CLASS_8_PROFICIENCY_GOAL && goalTitle === 'Class 8 Proficiency Goal') {
    return PROFICIENCY_MILESTONE_TIERS;
  }
  return [
    {
      ...PROFICIENCY_MILESTONE_TIERS[0],
      threshold: Math.max(10, Math.round(safeGoal * 0.1)),
    },
    {
      ...PROFICIENCY_MILESTONE_TIERS[1],
      threshold: Math.max(25, Math.round(safeGoal * 0.3)),
    },
    {
      ...PROFICIENCY_MILESTONE_TIERS[2],
      threshold: Math.max(50, Math.round(safeGoal * 0.6)),
    },
    {
      ...PROFICIENCY_MILESTONE_TIERS[3],
      threshold: safeGoal,
      title: goalTitle.replace(/ Goal$/, ''),
    },
  ];
}

export function computeInspirationalMilestones(
  progress: StudentProgress,
  goal?: number,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): InspirationalMilestonesSummary {
  const defaultGoal = getClassProficiencyGoal(classTrack, combinedGrades);
  const safeGoal = Math.max(1, Math.round(goal ?? defaultGoal));
  const classLabel =
    classTrack === 'combined' ? 'Classes 6–10 Combined' : CLASS_TRACKS[classTrack].shortLabel;
  const goalTitle = `${classLabel} Proficiency Goal`;

  const totalSolved = Math.max(0, Math.round(progress.totalSolved || 0));
  const totalCorrect = Math.max(0, Math.round(progress.totalCorrect || 0));

  const rawRatio = Math.min(1, totalSolved / safeGoal);
  const percentComplete = Math.min(100, Math.round(rawRatio * 100));
  const exactPercent = Math.min(100, Number((rawRatio * 100).toFixed(1)));
  const remaining = Math.max(0, safeGoal - totalSolved);
  const exceededBy = Math.max(0, totalSolved - safeGoal);
  const goalReached = totalSolved >= safeGoal;

  const catalog = getAllTopicCatalog(classTrack).filter(
    (entry) => classTrack !== 'combined' || combinedGrades.includes(entry.grade)
  );
  const topicsTotal =
    classTrack === 'class8' ? TOTAL_SYLLABUS_TOPICS : Math.max(1, catalog.length);

  const touchedEntries = Object.values(progress.topicStats || {}).filter((t) => t && t.attempts > 0);
  const classMatchedTouched =
    classTrack === 'class8'
      ? touchedEntries.length
      : catalog.filter((entry) => {
          const stat = progress.topicStats?.[`${entry.domain}::${entry.topic}`];
          return Boolean(stat && stat.attempts > 0);
        }).length;
  const topicsTouched = Math.min(topicsTotal, classMatchedTouched);

  const accuracyPct =
    totalSolved > 0 ? Math.min(100, Math.round((totalCorrect / totalSolved) * 100)) : null;

  const tierDefs = buildTiersForGoal(safeGoal, goalTitle);
  let foundNext = false;
  const tiers: MilestoneTierStatus[] = tierDefs.map((tier) => {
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

  let headlineTitle = `Begin Your ${goalTitle} Climb`;
  let headlineMessage = `Answer ${safeGoal} questions across all four pillars to reach the ${goalTitle} — start with ${tierDefs[0].threshold} questions for your First Spark.`;

  if (goalReached) {
    headlineTitle = `${goalTitle} Achieved`;
    headlineMessage =
      exceededBy > 0
        ? `You have answered ${totalSolved} questions (+${exceededBy} beyond the ${safeGoal}-question goal) — keep refining speed and Olympiad depth.`
        : `You have answered all ${safeGoal} questions in the ${goalTitle}! Every new session pushes your mastery even further.`;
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
    goalTitle,
    percentComplete,
    exactPercent,
    remaining,
    exceededBy,
    goalReached,
    topicsTouched,
    topicsTotal,
    accuracyPct,
    currentTier,
    nextTier,
    tiers,
    headlineTitle,
    headlineMessage,
  };
}
