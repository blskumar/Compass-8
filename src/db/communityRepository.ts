import { and, asc, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { getOrCreateUser } from './repository.ts';
import {
  communityChallengeMembers,
  communityChallenges,
  questionAttempts,
  users,
} from './schema.ts';
import type { DomainId } from '../types/aptitude.ts';
import {
  buildCuratedMonthlyChallengeTemplates,
  ChallengeKind,
  CommunityBoardResponse,
  CommunityChallenge,
  CommunityLeaderboardEntry,
  CreateChallengeInput,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthDateBounds,
} from '../utils/communityChallenges.ts';

export interface CommunityRepository {
  getBoard(monthKey: string, viewerUid?: string | null): Promise<CommunityBoardResponse>;
  joinChallenge(
    uid: string,
    email: string,
    challengeId: number,
    fallbackName?: string
  ): Promise<CommunityBoardResponse>;
  leaveChallenge(
    uid: string,
    email: string,
    challengeId: number
  ): Promise<CommunityBoardResponse>;
  createChallenge(
    uid: string,
    email: string,
    input: CreateChallengeInput,
    fallbackName?: string
  ): Promise<CommunityChallenge>;
}

function formatSafeDisplayName(displayName: string, userId: number): string {
  const cleaned = displayName.trim();
  if (cleaned.length > 0) return cleaned.slice(0, 40);
  return `Class 8 Scholar #${userId}`;
}

async function ensureMonthlyCuratedChallenges(monthKey: string): Promise<void> {
  const templates = buildCuratedMonthlyChallengeTemplates(monthKey);
  await db
    .insert(communityChallenges)
    .values(
      templates.map((tpl) => ({
        slug: tpl.slug,
        monthKey,
        title: tpl.title,
        description: tpl.description,
        kind: tpl.kind,
        domain: tpl.domain,
        targetQuestions: tpl.targetQuestions,
        createdByUserId: null,
      }))
    )
    .onConflictDoNothing({
      target: [communityChallenges.slug, communityChallenges.monthKey],
    });
}

async function buildBoardFromDb(
  monthKey: string,
  viewerUid?: string | null
): Promise<CommunityBoardResponse> {
  await ensureMonthlyCuratedChallenges(monthKey);

  let viewerDbUserId: number | null = null;
  if (viewerUid) {
    const viewerRow = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, viewerUid))
      .limit(1);
    viewerDbUserId = viewerRow[0]?.id ?? null;
  }

  const challengeRows = await db
    .select()
    .from(communityChallenges)
    .where(eq(communityChallenges.monthKey, monthKey))
    .orderBy(asc(communityChallenges.id));

  if (challengeRows.length === 0) {
    return {
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      challenges: [],
    };
  }

  const challengeIds = challengeRows.map((c) => c.id);
  const memberRows = await db
    .select({
      challengeId: communityChallengeMembers.challengeId,
      userId: communityChallengeMembers.userId,
      joinedAt: communityChallengeMembers.joinedAt,
      displayName: users.displayName,
    })
    .from(communityChallengeMembers)
    .innerJoin(users, eq(communityChallengeMembers.userId, users.id))
    .where(inArray(communityChallengeMembers.challengeId, challengeIds));

  const memberUserIds = Array.from(new Set(memberRows.map((m) => m.userId)));
  const { start, end } = getMonthDateBounds(monthKey);

  // Aggregate real monthly question attempts per (userId, domain)
  const scoreMap = new Map<string, { solved: number; correct: number }>();
  if (memberUserIds.length > 0) {
    const attemptStats = await db
      .select({
        userId: questionAttempts.userId,
        domain: questionAttempts.domain,
        solved: sql<number>`count(*)::int`,
        correct: sql<number>`coalesce(sum(case when ${questionAttempts.isCorrect} then 1 else 0 end), 0)::int`,
      })
      .from(questionAttempts)
      .where(
        and(
          inArray(questionAttempts.userId, memberUserIds),
          gte(questionAttempts.createdAt, start),
          lt(questionAttempts.createdAt, end)
        )
      )
      .groupBy(questionAttempts.userId, questionAttempts.domain);

    for (const row of attemptStats) {
      scoreMap.set(`${row.userId}:${row.domain}`, {
        solved: Number(row.solved) || 0,
        correct: Number(row.correct) || 0,
      });
    }
  }

  const membersByChallenge = new Map<number, typeof memberRows>();
  for (const row of memberRows) {
    const list = membersByChallenge.get(row.challengeId) ?? [];
    list.push(row);
    membersByChallenge.set(row.challengeId, list);
  }

  const challenges: CommunityChallenge[] = challengeRows.map((row) => {
    const domain = row.domain as DomainId;
    const kind = row.kind as ChallengeKind;
    const members = membersByChallenge.get(row.id) ?? [];

    const rankedEntries: CommunityLeaderboardEntry[] = members
      .map((member) => {
        const stats = scoreMap.get(`${member.userId}:${domain}`) ?? { solved: 0, correct: 0 };
        const accuracy =
          stats.solved > 0 ? Math.round((stats.correct / stats.solved) * 100) : null;
        return {
          rank: 0,
          memberKey: `member-${member.userId}`,
          displayName: formatSafeDisplayName(member.displayName, member.userId),
          questionsSolved: stats.solved,
          correctCount: stats.correct,
          accuracy,
          isCurrentUser: viewerDbUserId !== null && member.userId === viewerDbUserId,
          joinedAt: member.joinedAt.getTime(),
        };
      })
      .sort((a, b) => {
        if (b.questionsSolved !== a.questionsSolved) return b.questionsSolved - a.questionsSolved;
        if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
        return a.joinedAt - b.joinedAt;
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    const communitySolved = rankedEntries.reduce((sum, item) => sum + item.questionsSolved, 0);
    const myEntry = rankedEntries.find((item) => item.isCurrentUser) ?? null;

    return {
      id: row.id,
      slug: row.slug,
      monthKey: row.monthKey,
      title: row.title,
      description: row.description,
      kind,
      domain,
      targetQuestions: row.targetQuestions,
      memberCount: rankedEntries.length,
      communitySolved,
      mySolved: myEntry?.questionsSolved ?? 0,
      joinedByMe: myEntry !== null,
      isCustom: row.createdByUserId !== null,
      leaderboard: rankedEntries.slice(0, 12),
    };
  });

  return {
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    challenges,
  };
}

export const postgresCommunityRepository: CommunityRepository = {
  async getBoard(monthKey = getCurrentMonthKey(), viewerUid) {
    return buildBoardFromDb(monthKey, viewerUid);
  },

  async joinChallenge(uid, email, challengeId, fallbackName) {
    const user = await getOrCreateUser(uid, email, fallbackName);
    const existing = await db
      .select({ id: communityChallenges.id, monthKey: communityChallenges.monthKey })
      .from(communityChallenges)
      .where(eq(communityChallenges.id, challengeId))
      .limit(1);

    if (!existing[0]) {
      throw new Error('CHALLENGE_NOT_FOUND');
    }

    await db
      .insert(communityChallengeMembers)
      .values({
        challengeId,
        userId: user.id,
      })
      .onConflictDoNothing({
        target: [communityChallengeMembers.challengeId, communityChallengeMembers.userId],
      });

    return buildBoardFromDb(existing[0].monthKey, uid);
  },

  async leaveChallenge(uid, email, challengeId) {
    const user = await getOrCreateUser(uid, email);
    const existing = await db
      .select({ id: communityChallenges.id, monthKey: communityChallenges.monthKey })
      .from(communityChallenges)
      .where(eq(communityChallenges.id, challengeId))
      .limit(1);

    if (!existing[0]) {
      throw new Error('CHALLENGE_NOT_FOUND');
    }

    await db
      .delete(communityChallengeMembers)
      .where(
        and(
          eq(communityChallengeMembers.challengeId, challengeId),
          eq(communityChallengeMembers.userId, user.id)
        )
      );

    return buildBoardFromDb(existing[0].monthKey, uid);
  },

  async createChallenge(uid, email, input, fallbackName) {
    const user = await getOrCreateUser(uid, email, fallbackName);
    const monthKey = getCurrentMonthKey();
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 36);
    const slug = `custom-${slugBase || 'goal'}-${Date.now().toString(36)}`;

    const [created] = await db
      .insert(communityChallenges)
      .values({
        slug,
        monthKey,
        title: input.title,
        description: input.description,
        kind: input.kind,
        domain: input.domain,
        targetQuestions: input.targetQuestions,
        createdByUserId: user.id,
      })
      .returning();

    // Creator automatically joins their newly created challenge
    await db
      .insert(communityChallengeMembers)
      .values({
        challengeId: created.id,
        userId: user.id,
      })
      .onConflictDoNothing();

    const board = await buildBoardFromDb(monthKey, uid);
    const createdChallenge = board.challenges.find((c) => c.id === created.id);
    if (!createdChallenge) {
      throw new Error('Failed to load created challenge.');
    }
    return createdChallenge;
  },
};
