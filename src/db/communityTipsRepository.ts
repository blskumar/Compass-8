import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import { getOrCreateUser } from './repository.ts';
import { communityTips, communityTipVotes, users } from './schema.ts';
import {
  CommunityTipDomain,
  CommunityTipItem,
  CommunityTipsResponse,
  CreateCommunityTipInput,
  CURATED_COMMUNITY_TIPS,
  findCommunityTipConcept,
  validateOneSentenceTip,
} from '../utils/communityTips.ts';

export interface CommunityTipsRepository {
  listTips(viewerUid?: string | null): Promise<CommunityTipsResponse>;
  createTip(
    uid: string,
    email: string,
    input: CreateCommunityTipInput,
    fallbackName?: string
  ): Promise<CommunityTipsResponse>;
  toggleVote(
    uid: string,
    email: string,
    tipId: number,
    fallbackName?: string
  ): Promise<CommunityTipsResponse>;
  deleteTip(uid: string, email: string, tipId: number): Promise<CommunityTipsResponse>;
}

function formatSafeAuthorName(displayName: string, userId: number): string {
  const cleaned = displayName.trim();
  if (cleaned.length > 0) return cleaned.slice(0, 40);
  return `Class 8 Scholar #${userId}`;
}

async function ensureCuratedCommunityTips(): Promise<void> {
  await db
    .insert(communityTips)
    .values(
      CURATED_COMMUNITY_TIPS.map((seed) => ({
        slug: seed.slug,
        domain: seed.domain,
        conceptId: seed.conceptId,
        conceptTopic: seed.conceptTopic,
        tipText: seed.tipText,
        authorUserId: null,
        authorName: seed.authorName,
        baseVotes: seed.baseVotes,
      }))
    )
    .onConflictDoNothing({ target: communityTips.slug });
}

async function buildTipsBoardFromDb(viewerUid?: string | null): Promise<CommunityTipsResponse> {
  await ensureCuratedCommunityTips();

  let viewerDbUserId: number | null = null;
  if (viewerUid) {
    const viewerRow = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, viewerUid))
      .limit(1);
    viewerDbUserId = viewerRow[0]?.id ?? null;
  }

  const tipRows = await db
    .select()
    .from(communityTips)
    .orderBy(desc(communityTips.createdAt), desc(communityTips.id));

  if (tipRows.length === 0) {
    return { tips: [], totalTips: 0, totalVotes: 0 };
  }

  const tipIds = tipRows.map((t) => t.id);
  const voteRows = await db
    .select({
      tipId: communityTipVotes.tipId,
      userId: communityTipVotes.userId,
    })
    .from(communityTipVotes)
    .where(inArray(communityTipVotes.tipId, tipIds));

  const voteCountByTip = new Map<number, number>();
  const viewerVotedSet = new Set<number>();

  for (const vote of voteRows) {
    voteCountByTip.set(vote.tipId, (voteCountByTip.get(vote.tipId) ?? 0) + 1);
    if (viewerDbUserId !== null && vote.userId === viewerDbUserId) {
      viewerVotedSet.add(vote.tipId);
    }
  }

  const items: CommunityTipItem[] = tipRows.map((row) => {
    const extraVotes = voteCountByTip.get(row.id) ?? 0;
    const helpfulCount = row.baseVotes + extraVotes;
    return {
      id: row.id,
      domain: (row.domain === 'science' ? 'science' : 'math') as CommunityTipDomain,
      conceptId: row.conceptId,
      conceptTopic: row.conceptTopic,
      tipText: row.tipText,
      authorName: row.authorName,
      isOwnTip: viewerDbUserId !== null && row.authorUserId === viewerDbUserId,
      helpfulCount,
      votedByMe: viewerVotedSet.has(row.id),
      createdAt: row.createdAt.toISOString(),
      isCurated: Boolean(row.slug),
    };
  });

  // Sort default board by most helpful first, newest tie-breaker
  items.sort((a, b) => {
    if (b.helpfulCount !== a.helpfulCount) return b.helpfulCount - a.helpfulCount;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return {
    tips: items,
    totalTips: items.length,
    totalVotes: items.reduce((sum, item) => sum + item.helpfulCount, 0),
  };
}

export const postgresCommunityTipsRepository: CommunityTipsRepository = {
  async listTips(viewerUid?: string | null): Promise<CommunityTipsResponse> {
    return buildTipsBoardFromDb(viewerUid);
  },

  async createTip(
    uid: string,
    email: string,
    input: CreateCommunityTipInput,
    fallbackName?: string
  ): Promise<CommunityTipsResponse> {
    const concept = findCommunityTipConcept(input.conceptId);
    if (!concept) {
      throw new Error('INVALID_CONCEPT');
    }
    const validation = validateOneSentenceTip(input.tipText);
    if (!validation.ok) {
      throw new Error('INVALID_TIP_TEXT');
    }

    const userRow = await getOrCreateUser(uid, email, fallbackName);
    const authorName = formatSafeAuthorName(userRow.displayName || fallbackName || '', userRow.id);

    await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(communityTips)
        .values({
          slug: null,
          domain: concept.domain,
          conceptId: concept.id,
          conceptTopic: concept.topic,
          tipText: validation.normalized,
          authorUserId: userRow.id,
          authorName,
          baseVotes: 0,
        })
        .returning({ id: communityTips.id });

      if (inserted) {
        await tx
          .insert(communityTipVotes)
          .values({
            tipId: inserted.id,
            userId: userRow.id,
          })
          .onConflictDoNothing({
            target: [communityTipVotes.tipId, communityTipVotes.userId],
          });
      }
    });

    return buildTipsBoardFromDb(uid);
  },

  async toggleVote(
    uid: string,
    email: string,
    tipId: number,
    fallbackName?: string
  ): Promise<CommunityTipsResponse> {
    const userRow = await getOrCreateUser(uid, email, fallbackName);

    const existingTip = await db
      .select({ id: communityTips.id })
      .from(communityTips)
      .where(eq(communityTips.id, tipId))
      .limit(1);

    if (existingTip.length === 0) {
      throw new Error('TIP_NOT_FOUND');
    }

    const existingVote = await db
      .select({ id: communityTipVotes.id })
      .from(communityTipVotes)
      .where(and(eq(communityTipVotes.tipId, tipId), eq(communityTipVotes.userId, userRow.id)))
      .limit(1);

    if (existingVote.length > 0) {
      await db
        .delete(communityTipVotes)
        .where(and(eq(communityTipVotes.tipId, tipId), eq(communityTipVotes.userId, userRow.id)));
    } else {
      await db
        .insert(communityTipVotes)
        .values({
          tipId,
          userId: userRow.id,
        })
        .onConflictDoNothing({
          target: [communityTipVotes.tipId, communityTipVotes.userId],
        });
    }

    return buildTipsBoardFromDb(uid);
  },

  async deleteTip(uid: string, email: string, tipId: number): Promise<CommunityTipsResponse> {
    const userRow = await getOrCreateUser(uid, email);

    const existingTip = await db
      .select({ id: communityTips.id, authorUserId: communityTips.authorUserId })
      .from(communityTips)
      .where(eq(communityTips.id, tipId))
      .limit(1);

    if (existingTip.length === 0) {
      throw new Error('TIP_NOT_FOUND');
    }

    if (existingTip[0].authorUserId !== userRow.id) {
      throw new Error('TIP_FORBIDDEN');
    }

    await db.delete(communityTips).where(eq(communityTips.id, tipId));
    return buildTipsBoardFromDb(uid);
  },
};
