import { CONCEPT_LIBRARY, ConceptCheatSheet } from '../data/conceptLibrary';
import { ALL_CONCEPT_SHEETS } from '../data/multiClassConcepts';
import { ClassTrackId, DOMAIN_META, GradeLevel } from '../types/aptitude';
import { SKILL_MODULE_CATALOG, SkillModuleMeta, SkillSubModuleId } from './labRotation';

export type ConceptMatchSource = 'Topic' | 'Formula' | 'Lab Module' | 'Notes' | 'Example' | 'Subject';

export interface ConceptSearchResult {
  sheet: ConceptCheatSheet;
  domainShortName: string;
  matchedIn: ConceptMatchSource;
  snippet: string;
  score: number;
  relatedLab: SkillModuleMeta | null;
}

const CONCEPT_TO_LAB_MAP: Record<string, SkillSubModuleId> = {
  'math-ratio-proportion': 'math-ratio',
  'math-percentages': 'math-profit',
  'math-speed-time': 'math-train',
  'mental-number-series': 'mental-seq',
  'mental-direction-sense': 'mental-vector',
  'mental-clocks-spatial': 'mental-clock',
  'science-force-pressure': 'science-pressure',
  'science-light-reflection': 'science-optics',
  'science-sound': 'science-sound',
  'social-longitude-time': 'social-longitude',
  'social-map-scale': 'social-scale',
  'social-resource-data': 'social-density',
  'c6-math-whole-numbers': 'math-ratio',
  'c6-mental-patterns': 'mental-seq',
  'c6-sci-circuits-magnets': 'science-pressure',
  'c6-soc-earth-globe': 'social-longitude',
  'c7-mental-coding': 'mental-seq',
  'c7-sci-circuits': 'science-pressure',
  'c9-math-polynomials': 'mental-seq',
  'c9-sci-motion': 'science-pressure',
  'c10-math-trigonometry': 'science-optics',
  'c10-sci-electricity': 'science-pressure',
};

const QUICK_SUGGESTION_IDS_BY_CLASS: Record<ClassTrackId, string[]> = {
  class6: [
    'c6-math-whole-numbers',
    'c6-mental-patterns',
    'c6-sci-circuits-magnets',
    'c6-soc-earth-globe',
  ],
  class7: [
    'c7-math-comparing',
    'c7-mental-series',
    'c7-sci-heat',
    'c7-soc-atmosphere',
  ],
  class8: [
    'math-ratio-proportion',
    'mental-number-series',
    'science-force-pressure',
    'social-longitude-time',
  ],
  class9: [
    'c9-math-polynomials',
    'c9-mental-series',
    'c9-sci-motion',
    'c9-soc-geo',
  ],
  class10: [
    'c10-math-quadratics',
    'c10-mental-cond',
    'c10-sci-electricity',
    'c10-soc-fed',
  ],
  combined: [
    'c6-math-whole-numbers',
    'c7-math-simple-equations',
    'science-force-pressure',
    'c10-sci-electricity',
  ],
};

export function getRelatedLabForConcept(conceptId: string): SkillModuleMeta | null {
  const labId = CONCEPT_TO_LAB_MAP[conceptId];
  if (!labId) return null;
  return SKILL_MODULE_CATALOG.find((m) => m.id === labId) ?? null;
}

export function searchConceptLibrary(
  query: string,
  limit = 8,
  classTrack?: ClassTrackId
): ConceptSearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const targetGrade: GradeLevel | null =
    classTrack === 'class6'
      ? 6
      : classTrack === 'class7'
        ? 7
        : classTrack === 'class8'
          ? 8
          : classTrack === 'class9'
            ? 9
            : classTrack === 'class10'
              ? 10
              : null;

  const results: ConceptSearchResult[] = [];

  for (const sheet of ALL_CONCEPT_SHEETS) {
    const relatedLab = getRelatedLabForConcept(sheet.id);
    const gradeNum = sheet.grade ?? 8;
    const gradeTags = `class ${gradeNum} grade ${gradeNum}`;
    const domainFull = `${DOMAIN_META[sheet.domain].name} ${DOMAIN_META[sheet.domain].shortName}`.toLowerCase();
    const topicLower = sheet.topic.toLowerCase();
    const ruleLower = sheet.keyRule.toLowerCase();
    const labLower = relatedLab ? relatedLab.label.toLowerCase() : '';
    const summaryLower = sheet.summary.toLowerCase();
    const takeawaysLower = sheet.takeaways.join(' ').toLowerCase();
    const exampleLower = `${sheet.workedExample.prompt} ${sheet.workedExample.solution}`.toLowerCase();

    const combined = `${topicLower} ${ruleLower} ${labLower} ${domainFull} ${gradeTags} ${summaryLower} ${takeawaysLower} ${exampleLower}`;
    if (!tokens.every((t) => combined.includes(t))) {
      continue;
    }

    let score = targetGrade && gradeNum === targetGrade ? 60 : 0;
    let matchedIn: ConceptMatchSource = 'Notes';
    let snippet = sheet.keyRule;

    const matchesTopic = tokens.some((t) => topicLower.includes(t));
    const matchesRule = tokens.some((t) => ruleLower.includes(t));
    const matchesLab = labLower.length > 0 && tokens.some((t) => labLower.includes(t));
    const matchesExample = tokens.some((t) => exampleLower.includes(t));
    const matchesTakeaway = sheet.takeaways.find((tip) =>
      tokens.some((t) => tip.toLowerCase().includes(t))
    );
    const matchesDomain = tokens.some((t) => domainFull.includes(t));

    if (topicLower.startsWith(normalized)) {
      score += 120;
    } else if (matchesTopic) {
      score += 85;
    }

    if (matchesRule) {
      score += 55;
      if (!matchesTopic) matchedIn = 'Formula';
    }

    if (matchesLab) {
      score += 45;
      if (!matchesTopic && !matchesRule) matchedIn = 'Lab Module';
    }

    if (matchesTopic) {
      matchedIn = 'Topic';
      snippet = sheet.keyRule;
    } else if (matchesRule) {
      matchedIn = 'Formula';
      snippet = sheet.keyRule;
    } else if (matchesTakeaway) {
      matchedIn = 'Notes';
      snippet = matchesTakeaway;
      score += 30;
    } else if (matchesExample) {
      matchedIn = 'Example';
      snippet = `${sheet.workedExample.prompt} — ${sheet.workedExample.solution}`;
      score += 25;
    } else if (summaryLower.includes(tokens[0])) {
      matchedIn = 'Notes';
      snippet = sheet.summary;
      score += 20;
    } else if (matchesDomain) {
      matchedIn = 'Subject';
      snippet = sheet.keyRule;
      score += 15;
    }

    // Bonus for exact phrase match anywhere
    if (combined.includes(normalized)) {
      score += 20;
    }

    results.push({
      sheet,
      domainShortName: DOMAIN_META[sheet.domain].shortName,
      matchedIn,
      snippet,
      score,
      relatedLab,
    });
  }

  return results
    .sort((a, b) => b.score - a.score || a.sheet.topic.localeCompare(b.sheet.topic))
    .slice(0, limit);
}

export function getQuickConceptSuggestions(
  classTrack: ClassTrackId = 'class8'
): ConceptSearchResult[] {
  const suggestionIds =
    QUICK_SUGGESTION_IDS_BY_CLASS[classTrack] ?? QUICK_SUGGESTION_IDS_BY_CLASS.class8;
  return suggestionIds
    .map((id) => ALL_CONCEPT_SHEETS.find((c) => c.id === id) ?? CONCEPT_LIBRARY.find((c) => c.id === id))
    .filter((sheet): sheet is ConceptCheatSheet => Boolean(sheet))
    .map((sheet) => ({
      sheet,
      domainShortName: DOMAIN_META[sheet.domain].shortName,
      matchedIn: 'Topic',
      snippet: sheet.keyRule,
      score: 100,
      relatedLab: getRelatedLabForConcept(sheet.id),
    }));
}
