import { StudentProgress } from '../types/aptitude';
import { BadgeActionTarget, BadgeStatus, evaluateBadges } from './badges';

export const AVATAR_STORAGE_PREFIX = 'compass8_avatar_config_v1';

export type AvatarArchetype = 'scholar' | 'navigator' | 'inventor' | 'archivist';
export type AvatarPaletteId = 'pine' | 'ochre' | 'indigo' | 'slate';
export type HeadAccessoryId = 'none' | 'compass-pin' | 'laurel-band' | 'astrolabe-crown';
export type PropAccessoryId =
  | 'none'
  | 'drafting-compass'
  | 'logic-polyhedron'
  | 'optical-prism'
  | 'meridian-globe';
export type AuraAccessoryId = 'none' | 'streak-lantern' | 'sprint-arcs' | 'celestial-rings';

export interface AvatarConfig {
  archetype: AvatarArchetype;
  paletteId: AvatarPaletteId;
  glasses: boolean;
  headAccessory: HeadAccessoryId;
  propAccessory: PropAccessoryId;
  auraAccessory: AuraAccessoryId;
}

export interface EvolutionStage {
  level: 1 | 2 | 3 | 4;
  name: string;
  minBadges: number;
  maxBadges: number;
  summary: string;
  nextStageName: string | null;
  badgesNeededForNext: number;
}

export interface AvatarAccessoryOption<T extends string> {
  id: T;
  slot: 'head' | 'prop' | 'aura';
  label: string;
  description: string;
  requiredBadgeIds: string[];
  unlockHint: string;
}

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  archetype: 'scholar',
  paletteId: 'pine',
  glasses: false,
  headAccessory: 'none',
  propAccessory: 'none',
  auraAccessory: 'none',
};

export const AVATAR_ARCHETYPES: { id: AvatarArchetype; label: string; trait: string }[] = [
  { id: 'scholar', label: 'Classic Scholar', trait: 'Balanced notebook collar' },
  { id: 'navigator', label: 'Field Navigator', trait: 'Compass lapel & windswept hair' },
  { id: 'inventor', label: 'Lab Inventor', trait: 'Studio coat & sharp fringe' },
  { id: 'archivist', label: 'Data Archivist', trait: 'Structured vest & side part' },
];

export const AVATAR_PALETTES: {
  id: AvatarPaletteId;
  label: string;
  tunicHex: string;
  accentHex: string;
  backdropLight: string;
  backdropDark: string;
}[] = [
  {
    id: 'pine',
    label: 'Deep Pine',
    tunicHex: '#134E4A',
    accentHex: '#2DD4BF',
    backdropLight: '#F0FDFA',
    backdropDark: '#0F2623',
  },
  {
    id: 'ochre',
    label: 'Archival Ochre',
    tunicHex: '#92400E',
    accentHex: '#F59E0B',
    backdropLight: '#FFFBEB',
    backdropDark: '#261B0D',
  },
  {
    id: 'indigo',
    label: 'Cobalt Ink',
    tunicHex: '#312E81',
    accentHex: '#818CF8',
    backdropLight: '#EEF2FF',
    backdropDark: '#171832',
  },
  {
    id: 'slate',
    label: 'Graphite Slate',
    tunicHex: '#334155',
    accentHex: '#94A3B8',
    backdropLight: '#F1F5F9',
    backdropDark: '#1A2029',
  },
];

export const HEAD_ACCESSORIES: AvatarAccessoryOption<HeadAccessoryId>[] = [
  {
    id: 'none',
    slot: 'head',
    label: 'Clean Profile',
    description: 'Minimal portrait with no headpiece.',
    requiredBadgeIds: [],
    unlockHint: 'Available from the start',
  },
  {
    id: 'compass-pin',
    slot: 'head',
    label: 'Brass Compass Crest',
    description: 'Precision drafting emblem pinned at the brow.',
    requiredBadgeIds: ['first-diagnostic'],
    unlockHint: 'Earn Baseline Explorer (1st diagnostic)',
  },
  {
    id: 'laurel-band',
    slot: 'head',
    label: 'Scholar Laurel Band',
    description: 'Archival silver-leaf band worn by steady solvers.',
    requiredBadgeIds: ['total-25-solved'],
    unlockHint: 'Earn Quarter-Century Scholar (25 solved)',
  },
  {
    id: 'astrolabe-crown',
    slot: 'head',
    label: 'Olympiad Astrolabe',
    description: 'Gold meridian crown marking mastery across 6+ topics.',
    requiredBadgeIds: ['all-rounder'],
    unlockHint: 'Earn Class 8 All-Rounder (6 mastered topics)',
  },
];

export const PROP_ACCESSORIES: AvatarAccessoryOption<PropAccessoryId>[] = [
  {
    id: 'none',
    slot: 'prop',
    label: 'No Prop',
    description: 'Portrait framing without an instrument.',
    requiredBadgeIds: [],
    unlockHint: 'Available from the start',
  },
  {
    id: 'drafting-compass',
    slot: 'prop',
    label: 'Drafting Compass',
    description: 'Brass geometry dividers for math fluency.',
    requiredBadgeIds: ['math-10-solved', 'perfect-math'],
    unlockHint: 'Earn 10 Math Solved or Math Perfectionist',
  },
  {
    id: 'logic-polyhedron',
    slot: 'prop',
    label: 'Logic Polyhedron',
    description: 'Faceted cobalt icosahedron for pattern mastery.',
    requiredBadgeIds: ['mental-10-solved', 'perfect-mental'],
    unlockHint: 'Earn 10 Logic Puzzles Solved or Logic Ace',
  },
  {
    id: 'optical-prism',
    slot: 'prop',
    label: 'Optical Glass Prism',
    description: 'Refracting prism for 100% Science accuracy.',
    requiredBadgeIds: ['perfect-science'],
    unlockHint: 'Earn Science Investigator (100% Science session)',
  },
  {
    id: 'meridian-globe',
    slot: 'prop',
    label: 'Meridian Globe',
    description: 'Time-zone globe for Social & Data mastery.',
    requiredBadgeIds: ['perfect-social'],
    unlockHint: 'Earn Social Scholar (100% Social session)',
  },
];

export const AURA_ACCESSORIES: AvatarAccessoryOption<AuraAccessoryId>[] = [
  {
    id: 'none',
    slot: 'aura',
    label: 'Studio Grid',
    description: 'Quiet drafting-paper backdrop.',
    requiredBadgeIds: [],
    unlockHint: 'Available from the start',
  },
  {
    id: 'streak-lantern',
    slot: 'aura',
    label: 'Streak Lantern',
    description: 'Warm amber halo celebrating daily consistency.',
    requiredBadgeIds: ['five-day-streak', 'weekly-consistency-streak'],
    unlockHint: 'Earn 5-Day or Weekly Consistency Streak',
  },
  {
    id: 'sprint-arcs',
    slot: 'aura',
    label: 'Velocity Arcs',
    description: 'Geometric speed lines from the 90s Sprint.',
    requiredBadgeIds: ['sprint-ace'],
    unlockHint: 'Earn Mental Speed Sprinter (8+ in 90s)',
  },
  {
    id: 'celestial-rings',
    slot: 'aura',
    label: 'Meridian Rings',
    description: 'Dual orbital rings for weekly dedication or all-rounder mastery.',
    requiredBadgeIds: ['weekly-consistency-streak', 'all-rounder'],
    unlockHint: 'Earn Weekly Streak (7d) or All-Rounder',
  },
];

export function getEvolutionStage(unlockedBadgeCount: number): EvolutionStage {
  if (unlockedBadgeCount >= 9) {
    return {
      level: 4,
      name: 'Olympiad Fellow',
      minBadges: 9,
      maxBadges: 12,
      summary: 'Highest scholar rank with celestial meridian ring & gold collar trim.',
      nextStageName: null,
      badgesNeededForNext: 0,
    };
  }
  if (unlockedBadgeCount >= 5) {
    return {
      level: 3,
      name: 'Investigator',
      minBadges: 5,
      maxBadges: 8,
      summary: 'Double compass frame unlocked through sustained problem-solving.',
      nextStageName: 'Olympiad Fellow',
      badgesNeededForNext: 9 - unlockedBadgeCount,
    };
  }
  if (unlockedBadgeCount >= 2) {
    return {
      level: 2,
      name: 'Pathfinder',
      minBadges: 2,
      maxBadges: 4,
      summary: 'Earns drafting ring detail and scholar lapel pin.',
      nextStageName: 'Investigator',
      badgesNeededForNext: 5 - unlockedBadgeCount,
    };
  }
  return {
    level: 1,
    name: 'Apprentice',
    minBadges: 0,
    maxBadges: 1,
    summary: 'Starting scholar portrait. Earn 2 badges to evolve into Pathfinder.',
    nextStageName: 'Pathfinder',
    badgesNeededForNext: 2 - unlockedBadgeCount,
  };
}

export function isAccessoryUnlocked(
  requiredBadgeIds: string[],
  unlockedBadgeIds: Set<string>
): boolean {
  if (requiredBadgeIds.length === 0) return true;
  return requiredBadgeIds.some((id) => unlockedBadgeIds.has(id));
}

export function getUnlockTargetForAccessory(
  requiredBadgeIds: string[],
  badges: BadgeStatus[]
): { label: string; target: BadgeActionTarget } | null {
  for (const id of requiredBadgeIds) {
    const badge = badges.find((b) => b.id === id);
    if (badge) {
      return { label: badge.actionLabel, target: badge.actionTarget };
    }
  }
  return null;
}

export function sanitizeAvatarConfig(
  config: Partial<AvatarConfig> | null | undefined,
  unlockedBadgeIds: Set<string>
): AvatarConfig {
  const validArchetypes = new Set<AvatarArchetype>(AVATAR_ARCHETYPES.map((a) => a.id));
  const validPalettes = new Set<AvatarPaletteId>(AVATAR_PALETTES.map((p) => p.id));

  const archetype =
    config?.archetype && validArchetypes.has(config.archetype)
      ? config.archetype
      : DEFAULT_AVATAR_CONFIG.archetype;
  const paletteId =
    config?.paletteId && validPalettes.has(config.paletteId)
      ? config.paletteId
      : DEFAULT_AVATAR_CONFIG.paletteId;
  const glasses = typeof config?.glasses === 'boolean' ? config.glasses : false;

  const headOpt = HEAD_ACCESSORIES.find((o) => o.id === config?.headAccessory);
  const headAccessory: HeadAccessoryId =
    headOpt && isAccessoryUnlocked(headOpt.requiredBadgeIds, unlockedBadgeIds)
      ? headOpt.id
      : 'none';

  const propOpt = PROP_ACCESSORIES.find((o) => o.id === config?.propAccessory);
  const propAccessory: PropAccessoryId =
    propOpt && isAccessoryUnlocked(propOpt.requiredBadgeIds, unlockedBadgeIds)
      ? propOpt.id
      : 'none';

  const auraOpt = AURA_ACCESSORIES.find((o) => o.id === config?.auraAccessory);
  const auraAccessory: AuraAccessoryId =
    auraOpt && isAccessoryUnlocked(auraOpt.requiredBadgeIds, unlockedBadgeIds)
      ? auraOpt.id
      : 'none';

  return {
    archetype,
    paletteId,
    glasses,
    headAccessory,
    propAccessory,
    auraAccessory,
  };
}

function getAvatarStorageKey(userId?: string | null): string {
  return `${AVATAR_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadAvatarConfig(userId?: string | null): AvatarConfig {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_AVATAR_CONFIG;
    }
    const raw = window.localStorage.getItem(getAvatarStorageKey(userId));
    if (!raw) return DEFAULT_AVATAR_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>;
    return {
      ...DEFAULT_AVATAR_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_AVATAR_CONFIG;
  }
}

export function saveAvatarConfig(config: AvatarConfig, userId?: string | null): AvatarConfig {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getAvatarStorageKey(userId), JSON.stringify(config));
    }
  } catch {
    // Ignore storage quota errors
  }
  return config;
}

export function getAvatarUnlocksSummary(progress: StudentProgress): {
  badges: BadgeStatus[];
  unlockedBadgeIds: Set<string>;
  unlockedBadgeCount: number;
  stage: EvolutionStage;
  unlockedAccessoryCount: number;
  totalUnlockableAccessories: number;
} {
  const badges = evaluateBadges(progress);
  const unlockedBadgeIds = new Set(badges.filter((b) => b.unlocked).map((b) => b.id));
  const stage = getEvolutionStage(unlockedBadgeIds.size);

  const unlockableOptions = [
    ...HEAD_ACCESSORIES.filter((a) => a.requiredBadgeIds.length > 0),
    ...PROP_ACCESSORIES.filter((a) => a.requiredBadgeIds.length > 0),
    ...AURA_ACCESSORIES.filter((a) => a.requiredBadgeIds.length > 0),
  ];

  const unlockedAccessoryCount = unlockableOptions.filter((opt) =>
    isAccessoryUnlocked(opt.requiredBadgeIds, unlockedBadgeIds)
  ).length;

  return {
    badges,
    unlockedBadgeIds,
    unlockedBadgeCount: unlockedBadgeIds.size,
    stage,
    unlockedAccessoryCount,
    totalUnlockableAccessories: unlockableOptions.length,
  };
}
