import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addGuestCommunityTip,
  applyGuestStateToTipsResponse,
  buildDefaultGuestTipsResponse,
  COMMUNITY_TIP_CONCEPTS,
  findCommunityTipConcept,
  getCommunityTipConcepts,
  removeGuestCommunityTip,
  sortCommunityTips,
  toggleGuestTipVote,
  validateOneSentenceTip,
} from '../../src/utils/communityTips';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('communityTips utilities', () => {
  beforeEach(() => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('exposes only Math and Science concepts from Concept Library', () => {
    expect(COMMUNITY_TIP_CONCEPTS.length).toBe(12);
    expect(getCommunityTipConcepts('math')).toHaveLength(6);
    expect(getCommunityTipConcepts('science')).toHaveLength(6);
    expect(findCommunityTipConcept('math-percentages')?.topic).toBe('Percentages & Profit-Loss');
    expect(findCommunityTipConcept('mental-number-series')).toBeNull();
  });

  it('validates 1-sentence tips while permitting decimal multipliers', () => {
    const okDecimal = validateOneSentenceTip(
      'Multiply by 1.15 to apply a 15% markup in a single mental step'
    );
    expect(okDecimal.ok).toBe(true);
    expect(okDecimal.normalized).toBe(
      'Multiply by 1.15 to apply a 15% markup in a single mental step.'
    );

    const tooShort = validateOneSentenceTip('Divide');
    expect(tooShort.ok).toBe(false);

    const multiSentence = validateOneSentenceTip(
      'First multiply by 1.2 to mark up. Next multiply by 0.8 to discount.'
    );
    expect(multiSentence.ok).toBe(false);
    expect(multiSentence.error).toContain('single crisp sentence');
  });

  it('sorts tips by helpfulness or newest timestamp', () => {
    const base = buildDefaultGuestTipsResponse().tips;
    const byHelpful = sortCommunityTips(base, 'helpful');
    expect(byHelpful[0].helpfulCount).toBeGreaterThanOrEqual(byHelpful[1].helpfulCount);

    const byNewest = sortCommunityTips(base, 'newest');
    expect(new Date(byNewest[0].createdAt).getTime()).toBeGreaterThanOrEqual(
      new Date(byNewest[1].createdAt).getTime()
    );
  });

  it('persists guest tip submissions, votes, and deletions cleanly', () => {
    const base = buildDefaultGuestTipsResponse();
    const created = addGuestCommunityTip(
      'science-force-pressure',
      'Divide cm² by 10000 to convert into m² before computing pressure'
    );
    expect(created).not.toBeNull();

    const firstId = base.tips[0].id;
    toggleGuestTipVote(firstId);

    const withGuest = applyGuestStateToTipsResponse(base);
    expect(withGuest.totalTips).toBe(base.totalTips + 1);
    const votedCurated = withGuest.tips.find((t) => t.id === firstId);
    expect(votedCurated?.votedByMe).toBe(true);
    expect(votedCurated?.helpfulCount).toBe(base.tips[0].helpfulCount + 1);

    // Toggle off vote and remove custom tip
    toggleGuestTipVote(firstId);
    removeGuestCommunityTip(created!.id);

    const restored = applyGuestStateToTipsResponse(base);
    expect(restored.totalTips).toBe(base.totalTips);
    expect(restored.tips.find((t) => t.id === firstId)?.votedByMe).toBe(false);
  });
});
