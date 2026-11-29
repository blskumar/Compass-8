import { describe, expect, it } from 'vitest';
import {
  CONCEPT_LIBRARY,
  estimateConceptReadingTime,
} from '../../src/data/conceptLibrary.ts';
import { getAllTopicCatalog } from '../../src/data/questionEngine.ts';
import {
  getQuickConceptSuggestions,
  getRelatedLabForConcept,
  searchConceptLibrary,
} from '../../src/utils/conceptSearch.ts';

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

  it('computes accurate reading time estimates for every cheat sheet', () => {
    for (const sheet of CONCEPT_LIBRARY) {
      const estimate = estimateConceptReadingTime(sheet);
      expect(estimate.wordCount).toBeGreaterThan(40);
      expect(estimate.minutes).toBeGreaterThanOrEqual(1);
      expect(estimate.minutes).toBeLessThanOrEqual(5);
      expect(estimate.label).toBe(`${estimate.minutes} min read`);
    }
  });

  it('searches and ranks cheat sheets accurately by topic, formula, takeaway keyword, and Skill Lab label', () => {
    expect(searchConceptLibrary('')).toEqual([]);
    expect(searchConceptLibrary('   ')).toEqual([]);

    const ratioMatches = searchConceptLibrary('ratio');
    expect(ratioMatches.length).toBeGreaterThan(0);
    expect(ratioMatches[0].sheet.id).toBe('math-ratio-proportion');
    expect(ratioMatches[0].matchedIn).toBe('Topic');
    expect(ratioMatches[0].relatedLab?.id).toBe('math-ratio');

    // Formula keyword match ("EJOTY")
    const ejotyMatches = searchConceptLibrary('EJOTY');
    expect(ejotyMatches[0].sheet.id).toBe('mental-coding-decoding');
    expect(ejotyMatches[0].matchedIn).toBe('Formula');

    // Takeaway/notes multi-token match ("Pythagorean")
    const pythMatches = searchConceptLibrary('Pythagorean');
    expect(pythMatches[0].sheet.id).toBe('math-mensuration');

    // Lab module keyword match ("Mirror Optics")
    const opticsMatches = searchConceptLibrary('Mirror Optics');
    expect(opticsMatches[0].sheet.id).toBe('science-light-reflection');

    // Unmatched query
    expect(searchConceptLibrary('quantum entanglement warp')).toEqual([]);
  });

  it('provides 4 curated quick starter suggestions across all four domains', () => {
    const suggestions = getQuickConceptSuggestions();
    expect(suggestions).toHaveLength(4);
    expect(new Set(suggestions.map((s) => s.sheet.domain)).size).toBe(4);
    expect(getRelatedLabForConcept('science-force-pressure')?.id).toBe('science-pressure');
    expect(getRelatedLabForConcept('math-linear-equations')).toBeNull();
  });

  it('scopes quick concept starter suggestions to the selected class without Class 8 leakage', () => {
    const c7 = getQuickConceptSuggestions('class7');
    expect(c7).toHaveLength(4);
    expect(c7.every((s) => s.sheet.grade === 7)).toBe(true);
    expect(new Set(c7.map((s) => s.sheet.domain)).size).toBe(4);

    const c9 = getQuickConceptSuggestions('class9');
    expect(c9).toHaveLength(4);
    expect(c9.every((s) => s.sheet.grade === 9)).toBe(true);

    const c10 = getQuickConceptSuggestions('class10');
    expect(c10).toHaveLength(4);
    expect(c10.every((s) => s.sheet.grade === 10)).toBe(true);

    const combined = getQuickConceptSuggestions('combined');
    expect(combined).toHaveLength(4);
    expect(new Set(combined.map((s) => s.sheet.grade)).size).toBe(4);
  });
});
