import { CONCEPT_LIBRARY } from '../data/conceptLibrary';

export type CommunityTipDomain = 'math' | 'science';
export type CommunityTipSort = 'helpful' | 'newest';

export interface CommunityTipConcept {
  id: string;
  domain: CommunityTipDomain;
  topic: string;
}

export interface CommunityTipItem {
  id: number;
  domain: CommunityTipDomain;
  conceptId: string;
  conceptTopic: string;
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
}));

export function getCommunityTipConcepts(
  domain?: 'all' | CommunityTipDomain
): CommunityTipConcept[] {
  if (!domain || domain === 'all') return COMMUNITY_TIP_CONCEPTS;
  return COMMUNITY_TIP_CONCEPTS.filter((c) => c.domain === domain);
}

export function findCommunityTipConcept(conceptId: string): CommunityTipConcept | null {
  return COMMUNITY_TIP_CONCEPTS.find((c) => c.id === conceptId) ?? null;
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
    tipText:
      'Remember "CAT-ions Coat the CAThode": positive metal ions swim to the negative cathode, so clip the object you want plated there.',
    authorName: 'Ananya R.',
    baseVotes: 12,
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
