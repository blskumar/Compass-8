import { describe, expect, it } from 'vitest';
import {
  buildInitialAdaptiveProfile,
  complexityToDifficulty,
  computeNextAdaptiveState,
  DEFAULT_COMPLEXITY,
  deriveAdaptiveBaseline,
  MAX_COMPLEXITY,
  MIN_COMPLEXITY,
} from '../../src/utils/adaptiveDifficulty.ts';
import {
  generateFreshQuestion,
  generateSprintQuestion,
} from '../../src/data/questionEngine.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import { StudentProgress } from '../../src/types/aptitude.ts';

function buildHistoryProgress(
  sessions: { domain: 'math' | 'mental'; correct: number; total: number; avgSeconds: number }[]
): StudentProgress {
  const base = getInitialProgress();
  let totalSolved = 0;
  let totalCorrect = 0;

  base.sessions = sessions.map((s, idx) => {
    totalSolved += s.total;
    totalCorrect += s.correct;
    return {
      id: `sess-${idx}`,
      timestamp: Date.now() - idx * 86400000,
      mode: 'domain',
      focusDomain: s.domain,
      totalQuestions: s.total,
      correctCount: s.correct,
      accuracy: Math.round((s.correct / s.total) * 100),
      avgSeconds: s.avgSeconds,
      domainBreakdown: {
        [s.domain]: {
          correct: s.correct,
          total: s.total,
          avgSeconds: s.avgSeconds,
        },
      },
    };
  });

  base.totalSolved = totalSolved;
  base.totalCorrect = totalCorrect;
  return base;
}

describe('Unit Tests: Dynamic Difficulty Adjustment (DDA) Engine', () => {
  it('starts at clean Class 8 Core baseline when a student has no prior history', () => {
    const empty = getInitialProgress();
    const mathState = deriveAdaptiveBaseline(empty, 'math');
    const logicState = deriveAdaptiveBaseline(empty, 'mental');

    expect(mathState.complexity).toBe(DEFAULT_COMPLEXITY);
    expect(mathState.difficulty).toBe(2);
    expect(logicState.complexity).toBe(DEFAULT_COMPLEXITY);
    expect(logicState.difficulty).toBe(2);
  });

  it('scales starting complexity down to Foundation for struggling history and up to Olympiad for fast mastery', () => {
    const struggling = buildHistoryProgress([
      { domain: 'math', correct: 2, total: 8, avgSeconds: 42 },
      { domain: 'math', correct: 3, total: 8, avgSeconds: 38 },
    ]);
    const advanced = buildHistoryProgress([
      { domain: 'mental', correct: 8, total: 8, avgSeconds: 14 },
      { domain: 'mental', correct: 7, total: 8, avgSeconds: 16 },
    ]);

    const weakMath = deriveAdaptiveBaseline(struggling, 'math');
    const strongLogic = deriveAdaptiveBaseline(advanced, 'mental');

    expect(weakMath.difficulty).toBe(1);
    expect(weakMath.complexity).toBeLessThan(1.65);

    expect(strongLogic.difficulty).toBe(3);
    expect(strongLogic.complexity).toBeGreaterThanOrEqual(2.55);
  });

  it('weights recent improved performance more heavily than older weaker sessions', () => {
    // Newest session (index 0) is strong; older sessions (index 1, 2) were weak
    const improving = buildHistoryProgress([
      { domain: 'math', correct: 8, total: 8, avgSeconds: 16 },
      { domain: 'math', correct: 3, total: 8, avgSeconds: 34 },
      { domain: 'math', correct: 2, total: 8, avgSeconds: 36 },
    ]);
    // Reversed: newest session is weak; older sessions were strong
    const declining = buildHistoryProgress([
      { domain: 'math', correct: 2, total: 8, avgSeconds: 36 },
      { domain: 'math', correct: 3, total: 8, avgSeconds: 34 },
      { domain: 'math', correct: 8, total: 8, avgSeconds: 16 },
    ]);

    const improvingState = deriveAdaptiveBaseline(improving, 'math');
    const decliningState = deriveAdaptiveBaseline(declining, 'math');

    expect(improvingState.complexity).toBeGreaterThan(decliningState.complexity);
  });

  it('escalates faster on hint-free fast streaks, dampens when hints are used, and eases smoothly on misses', () => {
    const start = buildInitialAdaptiveProfile(getInitialProgress(), 'auto').math;

    // Fast, hint-free correct answers build momentum
    const afterFast1 = computeNextAdaptiveState(start, {
      isCorrect: true,
      timeSeconds: 12,
      targetSeconds: 25,
      usedHint: false,
    });
    const afterFast2 = computeNextAdaptiveState(afterFast1, {
      isCorrect: true,
      timeSeconds: 11,
      targetSeconds: 25,
      usedHint: false,
    });

    expect(afterFast1.complexity).toBeGreaterThan(start.complexity);
    expect(afterFast1.trend).toBe('escalating');
    expect(afterFast2.complexity - afterFast1.complexity).toBeGreaterThan(
      afterFast1.complexity - start.complexity
    );

    // Hint-assisted answer scales much more gently than hint-free fast solve
    const afterHintCorrect = computeNextAdaptiveState(start, {
      isCorrect: true,
      timeSeconds: 15,
      targetSeconds: 25,
      usedHint: true,
    });
    expect(afterHintCorrect.complexity - start.complexity).toBeLessThan(
      afterFast1.complexity - start.complexity
    );

    // Consecutive misses ease complexity decisively while respecting bounds
    const miss1 = computeNextAdaptiveState(afterFast2, {
      isCorrect: false,
      timeSeconds: 28,
      targetSeconds: 25,
      usedHint: false,
    });
    const miss2 = computeNextAdaptiveState(miss1, {
      isCorrect: false,
      timeSeconds: 30,
      targetSeconds: 25,
      usedHint: false,
    });

    expect(miss1.trend).toBe('easing');
    expect(miss2.complexity).toBeLessThan(miss1.complexity);
    expect(miss2.complexity).toBeGreaterThanOrEqual(MIN_COMPLEXITY);
    expect(afterFast2.complexity).toBeLessThanOrEqual(MAX_COMPLEXITY);
  });

  it('generates valid, structurally scaled math and logic questions across continuous complexity tiers (1.1 to 3.4)', () => {
    const complexityPoints = [1.1, 1.9, 2.7, 3.35];

    for (const c of complexityPoints) {
      const tier = complexityToDifficulty(c);
      for (const domain of ['math', 'mental'] as const) {
        const exclude = new Set<string>();
        for (let i = 0; i < 12; i++) {
          const q = generateFreshQuestion(domain, tier, exclude, c);
          exclude.add(q.id);
          expect(q.domain).toBe(domain);
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options).size).toBe(4);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThanOrEqual(3);
          expect(q.explanationSteps.length).toBeGreaterThanOrEqual(2);
        }

        // Also test sprint generator with domain & complexity routing
        for (let j = 0; j < 6; j++) {
          const sq = generateSprintQuestion(tier, c, domain);
          expect(sq.domain).toBe(domain);
          expect(sq.options).toHaveLength(4);
          expect(new Set(sq.options).size).toBe(4);
        }
      }
    }
  });
});
