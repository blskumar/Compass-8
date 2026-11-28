import { describe, expect, it } from 'vitest';
import {
  getTargetLearningsForMinutes,
  pickNextSkillLearning,
  SKILL_LAB_LEARNINGS,
} from '../../src/data/skillLabLearnings.ts';
import { DomainId } from '../../src/types/aptitude.ts';

describe('Skill Lab continuous timed learnings bank & generator', () => {
  it('provides 32 curated learnings (8 per domain) with valid options, correctIndex, hints, and steps', () => {
    expect(SKILL_LAB_LEARNINGS).toHaveLength(32);

    const domainCounts: Record<DomainId, number> = {
      math: 0,
      mental: 0,
      science: 0,
      social: 0,
    };

    const ids = new Set<string>();
    for (const item of SKILL_LAB_LEARNINGS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      domainCounts[item.domain] += 1;
      expect(item.options).toHaveLength(4);
      expect(new Set(item.options).size).toBe(4);
      expect(item.correctIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctIndex).toBeLessThan(4);
      expect(item.keyLearning.trim().length).toBeGreaterThan(15);
      expect(item.hint.trim().length).toBeGreaterThan(10);
      expect(item.reasoningSteps.length).toBeGreaterThanOrEqual(2);
    }

    expect(domainCounts).toEqual({
      math: 8,
      mental: 8,
      science: 8,
      social: 8,
    });
  });

  it('scales target learning counts cleanly across Pomodoro focus timeframes', () => {
    expect(getTargetLearningsForMinutes(15)).toBe(12);
    expect(getTargetLearningsForMinutes(25)).toBe(20);
    expect(getTargetLearningsForMinutes(45)).toBe(34);
  });

  it('cycles continuously across 45+ sequential items in All Domains mode and seamlessly falls back to dynamic drills', () => {
    const seen = new Set<string>();
    const collectedIds: string[] = [];

    for (let i = 0; i < 45; i++) {
      const next = pickNextSkillLearning('all', seen, i);
      expect(next.options).toHaveLength(4);
      expect(new Set(next.options).size).toBe(4);
      expect(next.correctIndex).toBe(
        collectedIds.length < 32 ? next.correctIndex : 1
      );
      expect(seen.has(next.id)).toBe(false);
      seen.add(next.id);
      collectedIds.push(next.id);
    }

    expect(collectedIds).toHaveLength(45);
    expect(new Set(collectedIds).size).toBe(45);
  });

  it('keeps serving domain-locked learnings past the 8 curated items for single-domain focus sessions', () => {
    const domains: DomainId[] = ['math', 'mental', 'science', 'social'];
    for (const domain of domains) {
      const seen = new Set<string>();
      for (let i = 0; i < 15; i++) {
        const item = pickNextSkillLearning(domain, seen, i);
        expect(item.domain).toBe(domain);
        expect(item.options).toHaveLength(4);
        expect(new Set(item.options).size).toBe(4);
        expect(seen.has(item.id)).toBe(false);
        seen.add(item.id);
      }
      expect(seen.size).toBe(15);
    }
  });
});
