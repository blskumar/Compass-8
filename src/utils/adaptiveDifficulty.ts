import {
  AnswerAttempt,
  DIFFICULTY_LABELS,
  DifficultyLevel,
  DomainId,
  StudentProgress,
} from '../types/aptitude';

export const MIN_COMPLEXITY = 1.0;
export const MAX_COMPLEXITY = 3.5;
export const DEFAULT_COMPLEXITY = 1.85; // Clean Class 8 Core baseline

export type AdaptationTrend = 'escalating' | 'steady' | 'easing';

export interface AdaptiveDomainState {
  domain: DomainId;
  complexity: number; // Continuous rating in [1.0, 3.5]
  difficulty: DifficultyLevel; // Mapped tier 1 | 2 | 3
  initialComplexity: number;
  consecutiveCorrect: number;
  consecutiveWrong: number;
  recentAccuracy: number | null; // Rolling window in-session accuracy (0-100)
  trend: AdaptationTrend;
  lastDelta: number;
  rationale: string;
  historySampleSize: number;
  recentOutcomes: boolean[]; // Last 5 attempts in-session
}

export type AdaptiveProfile = Record<DomainId, AdaptiveDomainState>;

export function clampComplexity(value: number): number {
  return Number(Math.max(MIN_COMPLEXITY, Math.min(MAX_COMPLEXITY, value)).toFixed(2));
}

export function complexityToDifficulty(complexity: number): DifficultyLevel {
  if (complexity < 1.65) return 1;
  if (complexity < 2.55) return 2;
  return 3;
}

export function difficultyToSeedComplexity(level: DifficultyLevel): number {
  if (level === 1) return 1.25;
  if (level === 2) return 2.0;
  return 2.9;
}

export function getComplexityBandLabel(complexity: number): string {
  const tier = complexityToDifficulty(complexity);
  if (complexity >= 3.1) return `${DIFFICULTY_LABELS[3]} +`;
  return DIFFICULTY_LABELS[tier];
}

/**
 * Derives an optimal starting complexity rating in [1.0, 3.5] for a domain
 * by combining recency-weighted session history and cumulative topic pace/accuracy.
 */
export function deriveAdaptiveBaseline(
  progress: StudentProgress,
  domain: DomainId
): AdaptiveDomainState {
  // 1. Recency-weighted accuracy & speed from recent sessions (newest first)
  const relevantSessions = progress.sessions
    .map((session) => session.domainBreakdown[domain])
    .filter((b): b is { correct: number; total: number; avgSeconds: number } =>
      Boolean(b && b.total > 0)
    )
    .slice(0, 6);

  let weightedCorrect = 0;
  let weightedTotal = 0;
  let weightedAvgSec = 0;
  let sessionWeightSum = 0;

  relevantSessions.forEach((breakdown, idx) => {
    // Exponential recency decay: newest session weighs 1.0, then 0.72, 0.52, ...
    const weight = Math.pow(0.72, idx);
    weightedCorrect += breakdown.correct * weight;
    weightedTotal += breakdown.total * weight;
    weightedAvgSec += breakdown.avgSeconds * weight;
    sessionWeightSum += weight;
  });

  // 2. Cumulative topic stats for pace vs target calibration
  const domainTopics = Object.values(progress.topicStats).filter((t) => t.domain === domain);
  const topicAttempts = domainTopics.reduce((sum, t) => sum + t.attempts, 0);
  const topicCorrect = domainTopics.reduce((sum, t) => sum + t.correct, 0);
  const topicSeconds = domainTopics.reduce((sum, t) => sum + t.totalSeconds, 0);
  const topicTargetSeconds = domainTopics.reduce((sum, t) => sum + t.targetSecondsTotal, 0);

  const sampleSize = Math.max(
    topicAttempts,
    relevantSessions.reduce((sum, s) => sum + s.total, 0)
  );

  // No prior history for this domain -> start at clean Class 8 Core baseline
  if (sampleSize === 0) {
    return {
      domain,
      complexity: DEFAULT_COMPLEXITY,
      difficulty: complexityToDifficulty(DEFAULT_COMPLEXITY),
      initialComplexity: DEFAULT_COMPLEXITY,
      consecutiveCorrect: 0,
      consecutiveWrong: 0,
      recentAccuracy: null,
      trend: 'steady',
      lastDelta: 0,
      rationale: 'Standard Class 8 entry — adjusts live as you solve',
      historySampleSize: 0,
      recentOutcomes: [],
    };
  }

  // Blend recent sessions (70% weight when available) with cumulative topic accuracy (30%)
  const recentSessionAcc = weightedTotal > 0 ? weightedCorrect / weightedTotal : null;
  const cumulativeAcc = topicAttempts > 0 ? topicCorrect / topicAttempts : null;

  let blendedAcc: number;
  if (recentSessionAcc !== null && cumulativeAcc !== null) {
    blendedAcc = recentSessionAcc * 0.7 + cumulativeAcc * 0.3;
  } else {
    blendedAcc = recentSessionAcc ?? cumulativeAcc ?? 0.65;
  }

  // Pace ratio: < 1.0 means faster than target, > 1.0 means slower than target
  let paceRatio = 1.0;
  if (topicTargetSeconds > 0 && topicSeconds > 0) {
    paceRatio = topicSeconds / topicTargetSeconds;
  } else if (sessionWeightSum > 0) {
    const avgSec = weightedAvgSec / sessionWeightSum;
    paceRatio = avgSec / 25;
  }

  // Target Zone of Proximal Development (~75% accuracy)
  // Map blendedAcc [0..1] around 0.65 anchor onto [1.15 .. 3.10], modulated by pace
  const accuracyCentered = (blendedAcc - 0.62) * 2.55; // -1.58 .. +0.97
  let paceBonus = 0;
  if (blendedAcc >= 0.72 && paceRatio <= 0.82) {
    paceBonus = 0.28; // Fast and accurate -> push complexity higher
  } else if (blendedAcc >= 0.65 && paceRatio <= 1.0) {
    paceBonus = 0.1;
  } else if (paceRatio >= 1.35) {
    paceBonus = -0.2; // Struggling with pace -> moderate complexity
  }

  // Confidence damping for tiny sample sizes (< 4 questions) so 1 lucky/unlucky answer doesn't swing wildly
  const confidence = Math.min(1, sampleSize / 4);
  const rawComplexity = DEFAULT_COMPLEXITY + (accuracyCentered + paceBonus) * confidence;
  const complexity = clampComplexity(rawComplexity);
  const difficulty = complexityToDifficulty(complexity);
  const pct = Math.round(blendedAcc * 100);

  const paceNote =
    paceRatio <= 0.85 ? 'fast pace' : paceRatio >= 1.25 ? 'deliberate pace' : 'steady pace';
  const rationale = `Calibrated from ${sampleSize} recent ${sampleSize === 1 ? 'attempt' : 'attempts'} (${pct}% accuracy, ${paceNote})`;

  return {
    domain,
    complexity,
    difficulty,
    initialComplexity: complexity,
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    recentAccuracy: pct,
    trend: 'steady',
    lastDelta: 0,
    rationale,
    historySampleSize: sampleSize,
    recentOutcomes: [],
  };
}

export function buildInitialAdaptiveProfile(
  progress: StudentProgress,
  manualDifficulty: DifficultyLevel | 'auto' = 'auto'
): AdaptiveProfile {
  const domains: DomainId[] = ['math', 'mental', 'science', 'social'];
  const profile = {} as AdaptiveProfile;

  for (const domain of domains) {
    const base = deriveAdaptiveBaseline(progress, domain);
    if (manualDifficulty === 'auto') {
      profile[domain] = base;
    } else {
      const seed = difficultyToSeedComplexity(manualDifficulty);
      profile[domain] = {
        ...base,
        complexity: seed,
        initialComplexity: seed,
        difficulty: manualDifficulty,
        rationale: `Manual start (${DIFFICULTY_LABELS[manualDifficulty]}) — scales dynamically from here`,
      };
    }
  }

  return profile;
}

/**
 * Updates a domain's dynamic difficulty state immediately after an answer attempt,
 * factoring in correctness, solve speed vs targetSeconds, hint usage, and streaks.
 */
export function computeNextAdaptiveState(
  prev: AdaptiveDomainState,
  attempt: Pick<AnswerAttempt, 'isCorrect' | 'timeSeconds' | 'targetSeconds' | 'usedHint'>
): AdaptiveDomainState {
  const paceRatio = attempt.timeSeconds / Math.max(8, attempt.targetSeconds);
  const recentOutcomes = [...prev.recentOutcomes, attempt.isCorrect].slice(-5);
  const recentAccuracy = Math.round(
    (recentOutcomes.filter(Boolean).length / recentOutcomes.length) * 100
  );

  let delta = 0;
  let consecutiveCorrect = prev.consecutiveCorrect;
  let consecutiveWrong = prev.consecutiveWrong;

  if (attempt.isCorrect) {
    consecutiveCorrect += 1;
    consecutiveWrong = 0;

    if (attempt.usedHint) {
      // Correct with hint -> modest positive reinforcement
      delta = 0.08;
    } else if (paceRatio <= 0.75) {
      // Fast, confident, hint-free solve -> escalate noticeably
      delta = 0.34;
    } else if (paceRatio <= 1.15) {
      // On-target solve -> steady step up
      delta = 0.22;
    } else {
      // Accurate but slow -> gentle increase so speed can catch up
      delta = 0.12;
    }

    // Momentum bonus for hot streaks (2+ consecutive hint-free correct answers)
    if (!attempt.usedHint && consecutiveCorrect >= 2) {
      delta += 0.12;
    }
  } else {
    consecutiveCorrect = 0;
    consecutiveWrong += 1;

    // Ease difficulty quickly on consecutive misses to keep student in optimal flow
    if (consecutiveWrong >= 2) {
      delta = -0.44;
    } else if (paceRatio <= 0.45) {
      // Rushed guess miss -> moderate step down
      delta = -0.22;
    } else {
      // Conceptual miss -> clear step down
      delta = -0.3;
    }
  }

  const nextComplexity = clampComplexity(prev.complexity + delta);
  const actualDelta = Number((nextComplexity - prev.complexity).toFixed(2));
  const nextDifficulty = complexityToDifficulty(nextComplexity);

  let trend: AdaptationTrend = 'steady';
  if (actualDelta >= 0.15) {
    trend = 'escalating';
  } else if (actualDelta <= -0.15) {
    trend = 'easing';
  }

  return {
    ...prev,
    complexity: nextComplexity,
    difficulty: nextDifficulty,
    consecutiveCorrect,
    consecutiveWrong,
    recentAccuracy,
    trend,
    lastDelta: actualDelta,
    recentOutcomes,
  };
}
