import { describe, expect, it } from 'vitest';
import {
  CHECKPOINT_QUESTION_INTERVAL,
  detectCheckpointTrigger,
  getCheckpointBankForDomain,
  pickCheckpointQuestion,
} from '../../src/data/knowledgeCheckpoints.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import type { DomainId, StudentProgress } from '../../src/types/aptitude.ts';

function withDomainAttempts(base: StudentProgress, domain: DomainId, attempts: number): StudentProgress {
  return {
    ...base,
    totalSolved: attempts,
    topicStats: {
      ...base.topicStats,
      [`${domain}::Core Topic`]: {
        topic: 'Core Topic',
        domain,
        axis:
          domain === 'math'
            ? 'quantitative'
            : domain === 'mental'
              ? 'logicalPatterns'
              : domain === 'science'
                ? 'scientificInquiry'
                : 'socialData',
        attempts,
        correct: attempts,
        totalSeconds: attempts * 20,
        targetSecondsTotal: attempts * 25,
        lastPracticed: Date.now(),
      },
    },
  };
}

describe('Unit Tests: Knowledge Checkpoints System', () => {
  it('provides valid 4-option conceptual questions with reinforcement notes across all 4 domains', () => {
    const domains: DomainId[] = ['math', 'mental', 'science', 'social'];
    for (const domain of domains) {
      const bank = getCheckpointBankForDomain(domain);
      expect(bank.length).toBeGreaterThanOrEqual(4);
      for (const q of bank) {
        expect(q.domain).toBe(domain);
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.prompt.trim().length).toBeGreaterThan(15);
        expect(q.reinforcementNote.trim().length).toBeGreaterThan(15);
      }
    }
  });

  it('triggers only when a domain crosses a multiple of CHECKPOINT_QUESTION_INTERVAL', () => {
    const start = withDomainAttempts(getInitialProgress(), 'math', 2);
    const belowThreshold = withDomainAttempts(getInitialProgress(), 'math', 3);
    expect(detectCheckpointTrigger(start, belowThreshold, 'math')).toBeNull();

    const crossed = withDomainAttempts(getInitialProgress(), 'math', CHECKPOINT_QUESTION_INTERVAL);
    const trigger = detectCheckpointTrigger(belowThreshold, crossed, 'math');
    expect(trigger).toEqual({
      domain: 'math',
      milestoneCount: CHECKPOINT_QUESTION_INTERVAL,
    });
  });

  it('respects alreadyTriggeredKeys and preferredDomain when multiple domains cross thresholds', () => {
    let prev = getInitialProgress();
    prev = withDomainAttempts(prev, 'math', 3);
    prev = withDomainAttempts(prev, 'science', 3);

    let next = getInitialProgress();
    next = withDomainAttempts(next, 'math', 4);
    next = withDomainAttempts(next, 'science', 5);

    const preferredTrigger = detectCheckpointTrigger(prev, next, 'math');
    expect(preferredTrigger).toEqual({ domain: 'math', milestoneCount: 4 });

    const seenMilestones = new Set<string>(['math:4']);
    const fallbackTrigger = detectCheckpointTrigger(prev, next, 'math', seenMilestones);
    expect(fallbackTrigger).toEqual({ domain: 'science', milestoneCount: 4 });
  });

  it('cycles through unseen checkpoint questions before repeating', () => {
    const seen = new Set<string>();
    const bankSize = getCheckpointBankForDomain('science').length;
    const pickedIds: string[] = [];

    for (let i = 0; i < bankSize; i++) {
      const q = pickCheckpointQuestion('science', seen);
      seen.add(q.id);
      pickedIds.push(q.id);
    }

    expect(new Set(pickedIds).size).toBe(bankSize);
    const wrapped = pickCheckpointQuestion('science', seen);
    expect(pickedIds).toContain(wrapped.id);
  });
});
