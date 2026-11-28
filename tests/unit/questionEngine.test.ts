import { describe, expect, it } from 'vitest';
import {
  generateFreshQuestion,
  generateSprintQuestion,
  getAllTopicCatalog,
} from '../../src/data/questionEngine.ts';
import { DifficultyLevel, DOMAIN_META, DomainId } from '../../src/types/aptitude.ts';

const DOMAINS: DomainId[] = ['math', 'mental', 'science', 'social'];
const DIFFICULTIES: DifficultyLevel[] = [1, 2, 3];

describe('Unit Tests: Class 8 Question Engine', () => {
  it('exposes all 4 domains and 22 syllabus topics matching PRODUCT_SPEC', () => {
    const catalog = getAllTopicCatalog();
    expect(Object.keys(DOMAIN_META)).toHaveLength(4);
    expect(catalog).toHaveLength(22);

    for (const domain of DOMAINS) {
      const domainTopics = catalog.filter((t) => t.domain === domain);
      expect(domainTopics.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('generates valid 4-option questions across every domain and difficulty tier', () => {
    for (const domain of DOMAINS) {
      for (const difficulty of DIFFICULTIES) {
        const exclude = new Set<string>();
        for (let i = 0; i < 6; i++) {
          const q = generateFreshQuestion(domain, difficulty, exclude);
          exclude.add(q.id);

          expect(q.domain).toBe(domain);
          expect(q.prompt.trim().length).toBeGreaterThan(15);
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options).size).toBe(4);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThanOrEqual(3);
          expect(q.hint.trim().length).toBeGreaterThan(5);
          expect(q.shortcutTrick.trim().length).toBeGreaterThan(5);
          expect(q.explanationSteps.length).toBeGreaterThanOrEqual(2);
          expect(q.targetSeconds).toBeGreaterThanOrEqual(15);
        }
      }
    }
  });

  it('produces valid rapid-fire sprint questions for quantitative & mental domains', () => {
    for (const difficulty of DIFFICULTIES) {
      for (let i = 0; i < 10; i++) {
        const q = generateSprintQuestion(difficulty);
        expect(['math', 'mental']).toContain(q.domain);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);
      }
    }
  });
});
