import { getAllTopicCatalog } from '../data/questionEngine';
import { DOMAIN_META, DomainId, StudentProgress, TopicStat } from '../types/aptitude';
import { classifyQuadrant, getDomainMetrics } from './storage';

export type BadgeIconId =
  | 'compass'
  | 'flame'
  | 'calendar'
  | 'calculator'
  | 'brain'
  | 'flask'
  | 'globe'
  | 'zap'
  | 'award'
  | 'target'
  | 'trophy';

export type BadgeCategory =
  | 'Consistency'
  | 'Domain Mastery'
  | 'Domain Expert'
  | 'Speed'
  | 'Milestone';
export type BadgeTier = 'Bronze' | 'Silver' | 'Gold';

export type BadgeActionTarget =
  | { type: 'diagnostic' }
  | { type: 'sprint' }
  | { type: 'domain'; domain: DomainId };

export interface BadgeStatus {
  id: string;
  title: string;
  description: string;
  category: BadgeCategory;
  tier: BadgeTier;
  icon: BadgeIconId;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
  progressLabel: string;
  actionLabel: string;
  actionTarget: BadgeActionTarget;
  domain?: DomainId;
  subTopic?: string;
}

export const CORE_BADGE_COUNT = 12;
export const DOMAIN_EXPERT_MIN_ATTEMPTS = 2;

const DOMAIN_ICON_MAP: Record<DomainId, BadgeIconId> = {
  math: 'calculator',
  mental: 'brain',
  science: 'flask',
  social: 'globe',
};

export function getDomainExpertBadgeId(domain: DomainId, topic: string): string {
  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `domain-expert-${domain}-${slug}`;
}

export function isSubTopicDomainExpert(stat: TopicStat | undefined): boolean {
  if (!stat) return false;
  return stat.attempts >= DOMAIN_EXPERT_MIN_ATTEMPTS && stat.correct === stat.attempts;
}

function hasPerfectDomainScore(progress: StudentProgress, domain: DomainId): boolean {
  // Check any recorded session where this domain had >= 3 questions and 100% accuracy
  const sessionPerfect = progress.sessions.some((sess) => {
    const breakdown = sess.domainBreakdown?.[domain];
    if (breakdown && breakdown.total >= 3 && breakdown.correct === breakdown.total) {
      return true;
    }
    if (
      sess.mode === 'domain' &&
      sess.focusDomain === domain &&
      sess.totalQuestions >= 3 &&
      sess.correctCount === sess.totalQuestions
    ) {
      return true;
    }
    return false;
  });
  if (sessionPerfect) return true;

  // Also check cumulative domain mastery with 100% accuracy across >= 3 attempts
  const metrics = getDomainMetrics(progress, domain);
  return metrics.attempts >= 3 && metrics.accuracy === 100;
}

function buildDomainPerfectBadge(
  progress: StudentProgress,
  domain: DomainId,
  id: string,
  title: string,
  icon: BadgeIconId
): BadgeStatus {
  const unlocked = hasPerfectDomainScore(progress, domain);
  const metrics = getDomainMetrics(progress, domain);
  const currentPct = unlocked ? 100 : (metrics.accuracy ?? 0);

  return {
    id,
    title,
    description: `Achieve 100% accuracy in ${DOMAIN_META[domain].shortName} (at least 3 questions in a session).`,
    category: 'Domain Mastery',
    tier: 'Gold',
    icon,
    unlocked,
    progressCurrent: currentPct,
    progressTarget: 100,
    progressLabel: unlocked
      ? '100% achieved'
      : metrics.attempts > 0
        ? `${currentPct}% overall accuracy`
        : 'Not tested yet',
    actionLabel: `Practice ${DOMAIN_META[domain].shortName}`,
    actionTarget: { type: 'domain', domain },
    domain,
  };
}

export function evaluateCoreBadges(progress: StudentProgress): BadgeStatus[] {
  const hasDiagnostic = progress.sessions.some((s) => s.mode === 'diagnostic');
  const mathMetrics = getDomainMetrics(progress, 'math');
  const mentalMetrics = getDomainMetrics(progress, 'mental');

  const mathSolvedClamped = Math.min(10, mathMetrics.attempts);
  const mentalSolvedClamped = Math.min(10, mentalMetrics.attempts);
  const totalSolvedClamped = Math.min(25, progress.totalSolved);

  const fiveDayStreakCurrent = Math.min(5, progress.streakDays);
  const weeklyStreakCurrent = Math.min(7, progress.streakDays);
  const sprintCurrent = Math.min(8, progress.bestSprintScore);

  const masteredTopicCount = Object.values(progress.topicStats).filter((stat) => {
    if (stat.attempts === 0) return false;
    const acc = Math.round((stat.correct / stat.attempts) * 100);
    const avg = Math.round(stat.totalSeconds / stat.attempts);
    const target = Math.round(stat.targetSecondsTotal / stat.attempts);
    return classifyQuadrant(acc, avg, target) === 'Mastered';
  }).length;

  const masteredClamped = Math.min(6, masteredTopicCount);

  return [
    {
      id: 'first-diagnostic',
      title: 'Baseline Explorer',
      description: 'Complete your first 12-question 4-Subject Adaptive Diagnostic.',
      category: 'Milestone',
      tier: 'Bronze',
      icon: 'compass',
      unlocked: hasDiagnostic,
      progressCurrent: hasDiagnostic ? 1 : 0,
      progressTarget: 1,
      progressLabel: hasDiagnostic ? '1 / 1 completed' : '0 / 1 completed',
      actionLabel: 'Start Diagnostic',
      actionTarget: { type: 'diagnostic' },
    },
    {
      id: 'math-10-solved',
      title: '10 Math Problems Solved',
      description: 'Solve 10 Quantitative Mathematics problems across diagnostics, drills, or sprints.',
      category: 'Milestone',
      tier: 'Bronze',
      icon: 'target',
      unlocked: mathMetrics.attempts >= 10,
      progressCurrent: mathSolvedClamped,
      progressTarget: 10,
      progressLabel: `${mathSolvedClamped} / 10 solved`,
      actionLabel: 'Practice Mathematics',
      actionTarget: { type: 'domain', domain: 'math' },
    },
    {
      id: 'mental-10-solved',
      title: '10 Logic Puzzles Solved',
      description: 'Solve 10 Mental Ability & Logic challenges across any practice mode.',
      category: 'Milestone',
      tier: 'Bronze',
      icon: 'brain',
      unlocked: mentalMetrics.attempts >= 10,
      progressCurrent: mentalSolvedClamped,
      progressTarget: 10,
      progressLabel: `${mentalSolvedClamped} / 10 solved`,
      actionLabel: 'Practice Mental Ability',
      actionTarget: { type: 'domain', domain: 'mental' },
    },
    {
      id: 'total-25-solved',
      title: 'Quarter-Century Scholar',
      description: 'Reach 25 total problems solved across all four Class 8 aptitude pillars.',
      category: 'Milestone',
      tier: 'Silver',
      icon: 'trophy',
      unlocked: progress.totalSolved >= 25,
      progressCurrent: totalSolvedClamped,
      progressTarget: 25,
      progressLabel: `${totalSolvedClamped} / 25 solved`,
      actionLabel: 'Take Adaptive Diagnostic',
      actionTarget: { type: 'diagnostic' },
    },
    {
      id: 'five-day-streak',
      title: '5-Day Study Streak',
      description: 'Practice consistently for 5 consecutive days across any mode.',
      category: 'Consistency',
      tier: 'Silver',
      icon: 'flame',
      unlocked: progress.streakDays >= 5,
      progressCurrent: fiveDayStreakCurrent,
      progressTarget: 5,
      progressLabel: `${fiveDayStreakCurrent} / 5 days`,
      actionLabel: 'Keep Streak Active',
      actionTarget: { type: 'diagnostic' },
    },
    {
      id: 'weekly-consistency-streak',
      title: 'Weekly Consistency Streak',
      description: 'Complete at least one practice or diagnostic session on 7 consecutive days.',
      category: 'Consistency',
      tier: 'Gold',
      icon: 'calendar',
      unlocked: progress.streakDays >= 7,
      progressCurrent: weeklyStreakCurrent,
      progressTarget: 7,
      progressLabel: `${weeklyStreakCurrent} / 7 days`,
      actionLabel: 'Log Today’s Session',
      actionTarget: { type: 'diagnostic' },
    },
    buildDomainPerfectBadge(progress, 'math', 'perfect-math', 'Math Perfectionist', 'calculator'),
    buildDomainPerfectBadge(progress, 'mental', 'perfect-mental', 'Logic Ace', 'brain'),
    buildDomainPerfectBadge(progress, 'science', 'perfect-science', 'Science Investigator', 'flask'),
    buildDomainPerfectBadge(progress, 'social', 'perfect-social', 'Social Scholar', 'globe'),
    {
      id: 'sprint-ace',
      title: 'Mental Speed Sprinter',
      description: 'Solve 8 or more questions correctly in a single 90-second Mental Sprint.',
      category: 'Speed',
      tier: 'Silver',
      icon: 'zap',
      unlocked: progress.bestSprintScore >= 8,
      progressCurrent: sprintCurrent,
      progressTarget: 8,
      progressLabel: `${sprintCurrent} / 8 in 90s`,
      actionLabel: 'Try 90s Sprint',
      actionTarget: { type: 'sprint' },
    },
    {
      id: 'all-rounder',
      title: 'Class 8 All-Rounder',
      description: 'Reach Mastered status (high accuracy at target pace) in 6 syllabus topics.',
      category: 'Milestone',
      tier: 'Gold',
      icon: 'award',
      unlocked: masteredTopicCount >= 6,
      progressCurrent: masteredClamped,
      progressTarget: 6,
      progressLabel: `${masteredClamped} / 6 topics mastered`,
      actionLabel: 'Start Diagnostic',
      actionTarget: { type: 'diagnostic' },
    },
  ];
}

export function evaluateDomainExpertBadges(progress: StudentProgress): BadgeStatus[] {
  const catalog = getAllTopicCatalog();
  const seenKeys = new Set<string>();
  const entries: { domain: DomainId; topic: string }[] = [];

  for (const item of catalog) {
    const key = `${item.domain}::${item.topic}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      entries.push(item);
    }
  }

  for (const stat of Object.values(progress.topicStats)) {
    const key = `${stat.domain}::${stat.topic}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      entries.push({ domain: stat.domain, topic: stat.topic });
    }
  }

  return entries.map(({ domain, topic }) => {
    const stat = progress.topicStats[`${domain}::${topic}`];
    const attempts = stat?.attempts ?? 0;
    const correct = stat?.correct ?? 0;
    const unlocked = isSubTopicDomainExpert(stat);
    const domainShort = DOMAIN_META[domain].shortName;

    let progressCurrent = 0;
    let progressTarget = DOMAIN_EXPERT_MIN_ATTEMPTS;
    let progressLabel = `0 / ${DOMAIN_EXPERT_MIN_ATTEMPTS} solved`;

    if (unlocked) {
      progressCurrent = 100;
      progressTarget = 100;
      progressLabel = `100% mastery (${correct}/${attempts})`;
    } else if (attempts > 0 && correct === attempts) {
      progressCurrent = attempts;
      progressTarget = DOMAIN_EXPERT_MIN_ATTEMPTS;
      progressLabel = `${attempts} / ${DOMAIN_EXPERT_MIN_ATTEMPTS} at 100%`;
    } else if (attempts > 0) {
      const accuracy = Math.round((correct / attempts) * 100);
      progressCurrent = accuracy;
      progressTarget = 100;
      progressLabel = `${accuracy}% (${correct}/${attempts}) · needs 100%`;
    }

    return {
      id: getDomainExpertBadgeId(domain, topic),
      title: `Domain Expert: ${topic}`,
      description: `Achieve 100% mastery in ${topic} (${domainShort}) across at least ${DOMAIN_EXPERT_MIN_ATTEMPTS} questions.`,
      category: 'Domain Expert',
      tier: 'Gold',
      icon: DOMAIN_ICON_MAP[domain],
      unlocked,
      progressCurrent,
      progressTarget,
      progressLabel,
      actionLabel: `Practice ${domainShort}`,
      actionTarget: { type: 'domain', domain },
      domain,
      subTopic: topic,
    };
  });
}

export function evaluateBadges(progress: StudentProgress): BadgeStatus[] {
  return [...evaluateCoreBadges(progress), ...evaluateDomainExpertBadges(progress)];
}

export function detectNewlyUnlockedBadges(
  prevProgress: StudentProgress,
  nextProgress: StudentProgress
): BadgeStatus[] {
  const prevUnlocked = new Set(
    evaluateBadges(prevProgress)
      .filter((b) => b.unlocked)
      .map((b) => b.id)
  );
  return evaluateBadges(nextProgress).filter((b) => b.unlocked && !prevUnlocked.has(b.id));
}

export function getNextClosestBadge(badges: BadgeStatus[]): BadgeStatus | null {
  const locked = badges.filter((b) => !b.unlocked);
  if (locked.length === 0) return null;

  return locked.reduce((best, curr) => {
    const bestRatio = best.progressCurrent / Math.max(1, best.progressTarget);
    const currRatio = curr.progressCurrent / Math.max(1, curr.progressTarget);
    return currRatio > bestRatio ? curr : best;
  }, locked[0]);
}
