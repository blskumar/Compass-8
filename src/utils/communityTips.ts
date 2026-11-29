import { CONCEPT_LIBRARY } from '../data/conceptLibrary';
import { ALL_CONCEPT_SHEETS } from '../data/multiClassConcepts';
import { GRADE_LEVELS } from '../data/syllabusCatalog';
import { ClassTrackId, GradeLevel } from '../types/aptitude';

export type CommunityTipDomain = 'math' | 'science';
export type CommunityTipSort = 'helpful' | 'newest';

export interface CommunityTipConcept {
  id: string;
  domain: CommunityTipDomain;
  topic: string;
  grade?: GradeLevel;
}

export interface CommunityTipItem {
  id: number;
  domain: CommunityTipDomain;
  conceptId: string;
  conceptTopic: string;
  grade?: GradeLevel;
  tipText: string;
  authorName: string;
  isOwnTip: boolean;
  helpfulCount: number;
  votedByMe: boolean;
  createdAt: string;
  isCurated?: boolean;
}

export interface CommunityTipsResponse {
  tips: CommunityTipItem[];
  totalTips: number;
  totalVotes: number;
}

export interface CreateCommunityTipInput {
  conceptId: string;
  tipText: string;
}

export const COMMUNITY_TIP_CONCEPTS: CommunityTipConcept[] = CONCEPT_LIBRARY.filter(
  (c): c is typeof c & { domain: CommunityTipDomain } =>
    c.domain === 'math' || c.domain === 'science'
).map((c) => ({
  id: c.id,
  domain: c.domain,
  topic: c.topic,
  grade: 8,
}));

export const ALL_COMMUNITY_TIP_CONCEPTS: CommunityTipConcept[] = ALL_CONCEPT_SHEETS.filter(
  (c): c is typeof c & { domain: CommunityTipDomain } =>
    c.domain === 'math' || c.domain === 'science'
).map((c) => ({
  id: c.id,
  domain: c.domain,
  topic: c.topic,
  grade: c.grade ?? 8,
}));

export function getCommunityTipConcepts(
  domain?: 'all' | CommunityTipDomain,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): CommunityTipConcept[] {
  const baseList =
    classTrack === 'class8'
      ? COMMUNITY_TIP_CONCEPTS
      : ALL_COMMUNITY_TIP_CONCEPTS.filter((c) => {
          const g = c.grade ?? 8;
          if (classTrack === 'combined') {
            return combinedGrades.length > 0 ? combinedGrades.includes(g) : true;
          }
          const target =
            classTrack === 'class6'
              ? 6
              : classTrack === 'class7'
                ? 7
                : classTrack === 'class9'
                  ? 9
                  : 10;
          return g === target;
        });

  if (!domain || domain === 'all') return baseList;
  return baseList.filter((c) => c.domain === domain);
}

export function findCommunityTipConcept(conceptId: string): CommunityTipConcept | null {
  return ALL_COMMUNITY_TIP_CONCEPTS.find((c) => c.id === conceptId) ?? null;
}

export interface TipValidationResult {
  ok: boolean;
  normalized: string;
  error?: string;
}

export function validateOneSentenceTip(rawText: string): TipValidationResult {
  const collapsed = rawText.replace(/\s+/g, ' ').trim();
  if (collapsed.length < 12) {
    return {
      ok: false,
      normalized: collapsed,
      error: 'Write at least 12 characters describing your quick trick or memory hack.',
    };
  }
  if (collapsed.length > 180) {
    return {
      ok: false,
      normalized: collapsed,
      error: 'Keep your tip concise at 180 characters or fewer.',
    };
  }

  // Strip trailing sentence-ending punctuation before checking for multi-sentence boundaries
  const withoutTrailing = collapsed.replace(/[.!?]+$/, '');
  // Allow decimal numbers (e.g. 1.15, 3.14) and abbreviations like e.g. / i.e. / vs.
  const withoutSafeDots = withoutTrailing
    .replace(/\b(?:e\.g|i\.e|vs|approx|fig)\./gi, (m) => m.replace(/\./g, ''))
    .replace(/(\d)\.(\d)/g, '$1$2');

  if (/[!?]\s+\S/.test(withoutSafeDots) || /\.\s+\S/.test(withoutSafeDots)) {
    return {
      ok: false,
      normalized: collapsed,
      error: 'Please keep your tip to a single crisp sentence.',
    };
  }

  const normalized = /[.!?]$/.test(collapsed) ? collapsed : `${collapsed}.`;
  return {
    ok: true,
    normalized,
  };
}

export interface CuratedTipSeed {
  slug: string;
  conceptId: string;
  domain: CommunityTipDomain;
  conceptTopic: string;
  grade?: GradeLevel;
  tipText: string;
  authorName: string;
  baseVotes: number;
}

export const CURATED_COMMUNITY_TIPS: CuratedTipSeed[] = [
  {
    slug: 'curated-math-percent-net',
    conceptId: 'math-percentages',
    domain: 'math',
    conceptTopic: 'Percentages & Profit-Loss',
    grade: 8,
    tipText:
      'For a markup of +a% followed by a −b% discount, find the true net percent instantly with a − b − (a × b) ÷ 100.',
    authorName: 'Aarav M.',
    baseVotes: 24,
  },
  {
    slug: 'curated-science-pressure-area',
    conceptId: 'science-force-pressure',
    domain: 'science',
    conceptTopic: 'Force & Pressure',
    grade: 8,
    tipText:
      'Convert cm² straight to m² by sliding the decimal four places left (÷ 10,000) before dividing Force by Area for Pascals.',
    authorName: 'Diya K.',
    baseVotes: 19,
  },
  {
    slug: 'curated-math-train-518',
    conceptId: 'math-speed-time',
    domain: 'math',
    conceptTopic: 'Speed, Distance & Time',
    grade: 8,
    tipText:
      'Think "5 letters in m/s? No—smaller unit needs 5/18" to multiply km/h by 5/18 into m/s, and flip to 18/5 when going back.',
    authorName: 'Rohan S.',
    baseVotes: 17,
  },
  {
    slug: 'curated-science-light-normal',
    conceptId: 'science-light-reflection',
    domain: 'science',
    conceptTopic: 'Light & Reflection',
    grade: 8,
    tipText:
      'Always subtract a mirror surface grazing angle from 90° first so you never confuse it with the Normal-measured angle of incidence.',
    authorName: 'Meera N.',
    baseVotes: 15,
  },
  {
    slug: 'curated-math-ratio-anchor',
    conceptId: 'math-ratio-proportion',
    domain: 'math',
    conceptTopic: 'Ratio & Proportion',
    grade: 8,
    tipText:
      'In mixture problems where only one ingredient is added, lock 1 ratio part using the ingredient that stays completely unchanged.',
    authorName: 'Kabir V.',
    baseVotes: 14,
  },
  {
    slug: 'curated-science-electroplate-cathode',
    conceptId: 'science-chemical-effects',
    domain: 'science',
    conceptTopic: 'Chemical Effects of Current',
    grade: 8,
    tipText:
      'Remember "CAT-ions Coat the CAThode": positive metal ions swim to the negative cathode, so clip the object you want plated there.',
    authorName: 'Ananya R.',
    baseVotes: 12,
  },
  {
    slug: 'curated-c6-math-hcflcm',
    conceptId: 'c6-math-whole-numbers',
    domain: 'math',
    conceptTopic: 'Whole Numbers, Primes & HCF-LCM',
    grade: 6,
    tipText:
      'Remember "HCF = Highest Common Factor (smallest power shared)" and always check HCF × LCM = Product of the two numbers!',
    authorName: 'Aarav K.',
    baseVotes: 15,
  },
  {
    slug: 'curated-c6-science-magnets',
    conceptId: 'c6-sci-circuits-magnets',
    domain: 'science',
    conceptTopic: 'Exploring Magnets & Measurement',
    grade: 6,
    tipText:
      'Repulsion—never attraction—is the sure test of a magnet, because an ordinary iron nail is attracted to both poles.',
    authorName: 'Meera V.',
    baseVotes: 14,
  },
  {
    slug: 'curated-c7-math-integers',
    conceptId: 'c7-math-integers',
    domain: 'math',
    conceptTopic: 'Integers & Sign Rules',
    grade: 7,
    tipText:
      'Count the minus signs when multiplying integers: an EVEN count stays positive while an ODD count always turns negative.',
    authorName: 'Ishaan T.',
    baseVotes: 16,
  },
  {
    slug: 'curated-c7-science-heat',
    conceptId: 'c7-science-heat',
    domain: 'science',
    conceptTopic: 'Heat & Temperature Scales',
    grade: 7,
    tipText:
      'Double °C, subtract one-tenth of that, and add 32 to turn any Celsius reading into Fahrenheit mentally without fractions.',
    authorName: 'Sanya P.',
    baseVotes: 14,
  },
  {
    slug: 'curated-c9-math-heron',
    conceptId: 'c9-math-heron',
    domain: 'math',
    conceptTopic: "Heron's Formula",
    grade: 9,
    tipText:
      'Always check if a² + b² = c² before computing Heron’s square root so scaled 3-4-5 triangles solve in one ½ × base × height line.',
    authorName: 'Vivaan G.',
    baseVotes: 18,
  },
  {
    slug: 'curated-c9-science-mole',
    conceptId: 'c9-science-atoms-mole',
    domain: 'science',
    conceptTopic: 'Atoms, Molecules & Mole Concept',
    grade: 9,
    tipText:
      'Use the triangle "Mass = Moles × Molar Mass" so grams divided by formula weight instantly reveals the mole count in every reaction.',
    authorName: 'Niharika B.',
    baseVotes: 15,
  },
  {
    slug: 'curated-c10-math-quadratic',
    conceptId: 'c10-math-quadratics',
    domain: 'math',
    conceptTopic: 'Quadratic Equations & Discriminant',
    grade: 10,
    tipText:
      'Compute D = b² − 4ac first: D > 0 means 2 distinct real roots, D = 0 means equal roots, and D < 0 means zero real roots.',
    authorName: 'Arjun D.',
    baseVotes: 21,
  },
  {
    slug: 'curated-c10-science-electricity',
    conceptId: 'c10-science-electricity',
    domain: 'science',
    conceptTopic: "Ohm's Law & Circuits",
    grade: 10,
    tipText:
      'Remember "Product over Sum" (R₁R₂ ÷ (R₁ + R₂)) to merge any two parallel resistors without writing reciprocal fractions.',
    authorName: 'Tanvi S.',
    baseVotes: 18,
  },
];

export function sortCommunityTips(
  tips: CommunityTipItem[],
  sortBy: CommunityTipSort
): CommunityTipItem[] {
  return [...tips].sort((a, b) => {
    if (sortBy === 'helpful') {
      if (b.helpfulCount !== a.helpfulCount) return b.helpfulCount - a.helpfulCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function buildDefaultGuestTipsResponse(): CommunityTipsResponse {
  const now = Date.now();
  const tips: CommunityTipItem[] = CURATED_COMMUNITY_TIPS.map((seed, idx) => ({
    id: -(idx + 1),
    domain: seed.domain,
    conceptId: seed.conceptId,
    conceptTopic: seed.conceptTopic,
    grade: seed.grade ?? 8,
    tipText: seed.tipText,
    authorName: seed.authorName,
    isOwnTip: false,
    helpfulCount: seed.baseVotes,
    votedByMe: false,
    createdAt: new Date(now - (idx + 1) * 3_600_000).toISOString(),
    isCurated: true,
  }));

  return {
    tips,
    totalTips: tips.length,
    totalVotes: tips.reduce((sum, t) => sum + t.helpfulCount, 0),
  };
}

const GUEST_TIPS_STORAGE_KEY = 'compass8_guest_community_tips_v1';

interface GuestTipsStorageState {
  votedTipIds: number[];
  customTips: CommunityTipItem[];
}

function readGuestTipsState(): GuestTipsStorageState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { votedTipIds: [], customTips: [] };
    }
    const raw = window.localStorage.getItem(GUEST_TIPS_STORAGE_KEY);
    if (!raw) return { votedTipIds: [], customTips: [] };
    const parsed = JSON.parse(raw) as Partial<GuestTipsStorageState>;
    const votedTipIds = Array.isArray(parsed.votedTipIds)
      ? parsed.votedTipIds.filter((n): n is number => typeof n === 'number' && Number.isInteger(n))
      : [];
    const customTips = Array.isArray(parsed.customTips)
      ? parsed.customTips.filter(
          (t): t is CommunityTipItem =>
            Boolean(t) &&
            typeof t === 'object' &&
            typeof t.id === 'number' &&
            typeof t.conceptId === 'string' &&
            typeof t.tipText === 'string'
        )
      : [];
    return { votedTipIds, customTips };
  } catch {
    return { votedTipIds: [], customTips: [] };
  }
}

function writeGuestTipsState(state: GuestTipsStorageState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(GUEST_TIPS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function applyGuestStateToTipsResponse(
  base: CommunityTipsResponse
): CommunityTipsResponse {
  const guest = readGuestTipsState();
  const votedSet = new Set(guest.votedTipIds);
  const merged = [...guest.customTips, ...base.tips].map((tip) => {
    const alreadyVoted = tip.votedByMe;
    const guestVoted = votedSet.has(tip.id);
    if (alreadyVoted === guestVoted) return tip;
    return {
      ...tip,
      votedByMe: guestVoted,
      helpfulCount: Math.max(0, tip.helpfulCount + (guestVoted ? 1 : -1)),
    };
  });

  return {
    tips: merged,
    totalTips: merged.length,
    totalVotes: merged.reduce((sum, t) => sum + t.helpfulCount, 0),
  };
}

export function toggleGuestTipVote(tipId: number): void {
  const state = readGuestTipsState();
  const exists = state.votedTipIds.includes(tipId);
  const nextVotes = exists
    ? state.votedTipIds.filter((id) => id !== tipId)
    : [...state.votedTipIds, tipId];
  writeGuestTipsState({ ...state, votedTipIds: nextVotes });
}

export function addGuestCommunityTip(
  conceptId: string,
  tipText: string,
  authorName = 'You (Guest)'
): CommunityTipItem | null {
  const concept = findCommunityTipConcept(conceptId);
  const check = validateOneSentenceTip(tipText);
  if (!concept || !check.ok) return null;

  const state = readGuestTipsState();
  const newId = -(1000 + state.customTips.length + Math.floor(Math.random() * 900));
  const created: CommunityTipItem = {
    id: newId,
    domain: concept.domain,
    conceptId: concept.id,
    conceptTopic: concept.topic,
    grade: concept.grade ?? 8,
    tipText: check.normalized,
    authorName: authorName.trim() || 'You (Guest)',
    isOwnTip: true,
    helpfulCount: 1,
    votedByMe: true,
    createdAt: new Date().toISOString(),
    isCurated: false,
  };

  writeGuestTipsState({
    votedTipIds: [...state.votedTipIds, newId],
    customTips: [created, ...state.customTips.slice(0, 19)],
  });
  return created;
}

export function removeGuestCommunityTip(tipId: number): void {
  const state = readGuestTipsState();
  writeGuestTipsState({
    votedTipIds: state.votedTipIds.filter((id) => id !== tipId),
    customTips: state.customTips.filter((t) => t.id !== tipId),
  });
}
