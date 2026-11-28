import { describe, expect, it } from 'vitest';
import { CONCEPT_LIBRARY } from '../../src/data/conceptLibrary.ts';
import { getAllTopicCatalog } from '../../src/data/questionEngine.ts';

describe('Unit Tests: Class 8 Concept Library', () => {
  it('provides a complete cheat sheet for every topic in the 22-topic Class 8 syllabus catalog', () => {
    const catalog = getAllTopicCatalog();
    expect(CONCEPT_LIBRARY).toHaveLength(catalog.length);

    const libraryKeys = new Set(CONCEPT_LIBRARY.map((c) => `${c.domain}::${c.topic}`));
    for (const entry of catalog) {
      expect(libraryKeys.has(`${entry.domain}::${entry.topic}`)).toBe(true);
    }
  });

  it('ensures every concept sheet includes summary, key rule, 3 takeaways, and worked example', () => {
    const seenIds = new Set<string>();
    for (const sheet of CONCEPT_LIBRARY) {
      expect(seenIds.has(sheet.id)).toBe(false);
      seenIds.add(sheet.id);
      expect(sheet.summary.trim().length).toBeGreaterThan(20);
      expect(sheet.keyRule.trim().length).toBeGreaterThan(5);
      expect(sheet.takeaways).toHaveLength(3);
      expect(sheet.takeaways.every((t) => t.trim().length > 10)).toBe(true);
      expect(sheet.workedExample.prompt.trim().length).toBeGreaterThan(8);
      expect(sheet.workedExample.solution.trim().length).toBeGreaterThan(8);
    }
  });
});
