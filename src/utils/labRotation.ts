import { DomainId } from '../types/aptitude';

export type SkillSubModuleId =
  | 'math-ratio'
  | 'math-profit'
  | 'math-train'
  | 'mental-seq'
  | 'mental-vector'
  | 'mental-clock'
  | 'science-pressure'
  | 'science-optics'
  | 'science-sound'
  | 'social-longitude'
  | 'social-scale'
  | 'social-density';

export interface SkillModuleMeta {
  id: SkillSubModuleId;
  domain: DomainId;
  label: string;
}

// Interleaved across domains so consecutive logins rotate across different skills & domains
export const SKILL_MODULE_CATALOG: SkillModuleMeta[] = [
  { id: 'math-ratio', domain: 'math', label: 'Ratio & Alloy' },
  { id: 'mental-seq', domain: 'mental', label: 'Sequence Decoder' },
  { id: 'science-pressure', domain: 'science', label: 'Force & Pressure' },
  { id: 'social-longitude', domain: 'social', label: 'Longitude & Time' },
  { id: 'math-profit', domain: 'math', label: 'Markup & Discount' },
  { id: 'mental-vector', domain: 'mental', label: 'Compass Vectors' },
  { id: 'science-optics', domain: 'science', label: 'Mirror Optics' },
  { id: 'social-scale', domain: 'social', label: 'Map Scale' },
  { id: 'math-train', domain: 'math', label: 'Train & Speed' },
  { id: 'mental-clock', domain: 'mental', label: 'Clock Angles' },
  { id: 'science-sound', domain: 'science', label: 'Sound Waves' },
  { id: 'social-density', domain: 'social', label: 'Population Density' },
];

export const LAB_ROTATION_STORAGE_PREFIX = 'compass8_lab_rotation_v1';
const SESSION_LAB_KEY = 'compass8_session_featured_lab_v1';

export interface LabRotationState {
  seenIds: SkillSubModuleId[];
  lastLabId: SkillSubModuleId | null;
  lastLoginToken: string | null;
}

const VALID_IDS = new Set<SkillSubModuleId>(SKILL_MODULE_CATALOG.map((m) => m.id));

function getRotationStorageKey(userId?: string | null): string {
  return `${LAB_ROTATION_STORAGE_PREFIX}:${userId || 'guest'}`;
}

function getDefaultState(): LabRotationState {
  return {
    seenIds: [],
    lastLabId: null,
    lastLoginToken: null,
  };
}

export function loadLabRotationState(userId?: string | null): LabRotationState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return getDefaultState();
    const raw = window.localStorage.getItem(getRotationStorageKey(userId));
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<LabRotationState>;
    const seenIds = Array.isArray(parsed.seenIds)
      ? parsed.seenIds.filter((id): id is SkillSubModuleId => VALID_IDS.has(id as SkillSubModuleId))
      : [];
    const lastLabId =
      parsed.lastLabId && VALID_IDS.has(parsed.lastLabId) ? parsed.lastLabId : null;
    const lastLoginToken =
      typeof parsed.lastLoginToken === 'string' ? parsed.lastLoginToken : null;
    return { seenIds, lastLabId, lastLoginToken };
  } catch {
    return getDefaultState();
  }
}

export function saveLabRotationState(state: LabRotationState, userId?: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getRotationStorageKey(userId), JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getModuleMeta(id: SkillSubModuleId): SkillModuleMeta {
  return SKILL_MODULE_CATALOG.find((m) => m.id === id) ?? SKILL_MODULE_CATALOG[0];
}

export function pickNextUnseenLab(
  state: LabRotationState,
  options?: { domain?: DomainId }
): { picked: SkillModuleMeta; nextState: LabRotationState } {
  const pool = options?.domain
    ? SKILL_MODULE_CATALOG.filter((m) => m.domain === options.domain)
    : SKILL_MODULE_CATALOG;

  const seenSet = new Set<SkillSubModuleId>(state.seenIds);
  const unseenInPool = pool.filter((m) => !seenSet.has(m.id));

  let picked: SkillModuleMeta;
  let updatedSeen: SkillSubModuleId[];

  if (unseenInPool.length > 0) {
    picked = unseenInPool[0];
    updatedSeen = [...state.seenIds, picked.id];
  } else {
    // All labs in the pool have been visited: start a fresh cycle, avoiding immediate repeat
    const withoutImmediateRepeat = pool.filter((m) => m.id !== state.lastLabId);
    picked = withoutImmediateRepeat[0] ?? pool[0];
    if (options?.domain) {
      const poolIds = new Set(pool.map((m) => m.id));
      updatedSeen = [...state.seenIds.filter((id) => !poolIds.has(id)), picked.id];
    } else {
      updatedSeen = [picked.id];
    }
  }

  return {
    picked,
    nextState: {
      seenIds: updatedSeen,
      lastLabId: picked.id,
      lastLoginToken: state.lastLoginToken,
    },
  };
}

function readSessionLabId(): SkillSubModuleId | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(SESSION_LAB_KEY);
    return raw && VALID_IDS.has(raw as SkillSubModuleId) ? (raw as SkillSubModuleId) : null;
  } catch {
    return null;
  }
}

function writeSessionLabId(id: SkillSubModuleId): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(SESSION_LAB_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function getOrCreateSessionLab(userId?: string | null): {
  module: SkillModuleMeta;
  seenCount: number;
} {
  const existingSessionId = readSessionLabId();
  const state = loadLabRotationState(userId);
  if (existingSessionId) {
    return {
      module: getModuleMeta(existingSessionId),
      seenCount: state.seenIds.length,
    };
  }

  const { picked, nextState } = pickNextUnseenLab(state);
  saveLabRotationState(nextState, userId);
  writeSessionLabId(picked.id);
  return {
    module: picked,
    seenCount: nextState.seenIds.length,
  };
}

export function advanceLabForLogin(
  userId: string,
  loginToken?: string | null
): { module: SkillModuleMeta; seenCount: number } {
  const state = loadLabRotationState(userId);
  const effectiveToken = loginToken || `login-${Date.now()}`;

  // Avoid re-advancing multiple times on page refresh for the exact same login timestamp
  if (state.lastLoginToken && loginToken && state.lastLoginToken === loginToken && state.lastLabId) {
    writeSessionLabId(state.lastLabId);
    return {
      module: getModuleMeta(state.lastLabId),
      seenCount: state.seenIds.length,
    };
  }

  const { picked, nextState } = pickNextUnseenLab(state);
  const persisted: LabRotationState = {
    ...nextState,
    lastLoginToken: effectiveToken,
  };
  saveLabRotationState(persisted, userId);
  writeSessionLabId(picked.id);
  return {
    module: picked,
    seenCount: persisted.seenIds.length,
  };
}

export function selectLabForDomain(
  userId: string | null | undefined,
  domain: DomainId
): { module: SkillModuleMeta; seenCount: number } {
  const state = loadLabRotationState(userId);
  const { picked, nextState } = pickNextUnseenLab(state, { domain });
  saveLabRotationState(nextState, userId);
  writeSessionLabId(picked.id);
  return {
    module: picked,
    seenCount: nextState.seenIds.length,
  };
}

export function markLabVisited(
  userId: string | null | undefined,
  labId: SkillSubModuleId
): number {
  const state = loadLabRotationState(userId);
  const alreadySeen = state.seenIds.includes(labId);
  const nextSeen = alreadySeen ? state.seenIds : [...state.seenIds, labId];
  saveLabRotationState(
    {
      ...state,
      seenIds: nextSeen,
      lastLabId: labId,
    },
    userId
  );
  writeSessionLabId(labId);
  return nextSeen.length;
}
