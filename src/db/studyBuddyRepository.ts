import { and, desc, eq, gte, inArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { getOrCreateUser } from './repository.ts';
import {
  questionAttempts,
  studyBuddyCheckins,
  studyBuddyPairings,
  studyBuddyProfiles,
  users,
} from './schema.ts';
import { DOMAIN_META, DomainId } from '../types/aptitude.ts';
import {
  rankBuddyCandidates,
  StudyBuddyBoardData,
  StudyBuddyGoalProfile,
  StudyBuddySessionNote,
  StudyBuddySessionPair,
  StudyGoalFocus,
  StudyWindow,
} from '../utils/studyBuddies.ts';

export interface StudyBuddyRepository {
  getBuddyBoard(viewerUid?: string | null): Promise<StudyBuddyBoardData>;
  upsertGoalProfile(
    uid: string,
    email: string,
    input: StudyBuddyGoalProfile,
    fallbackName?: string
  ): Promise<StudyBuddyBoardData>;
  pairWithBuddy(
    uid: string,
    email: string,
    targetProfileId: number,
    sharedTargetQuestions?: number,
    fallbackName?: string
  ): Promise<StudyBuddyBoardData>;
  endPairing(uid: string, email: string, pairId: number): Promise<StudyBuddyBoardData>;
  postCheckin(
    uid: string,
    email: string,
    pairId: number,
    message: string,
    fallbackName?: string
  ): Promise<StudyBuddyBoardData>;
}

function formatSafeDisplayName(displayName: string, userId: number): string {
  const cleaned = displayName.trim();
  if (cleaned.length > 0) return cleaned.slice(0, 40);
  return `Class 8 Scholar #${userId}`;
}

async function buildBuddyBoardFromDb(viewerUid?: string | null): Promise<StudyBuddyBoardData> {
  let viewerDbUserId: number | null = null;
  if (viewerUid) {
    const viewerRow = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, viewerUid))
      .limit(1);
    viewerDbUserId = viewerRow[0]?.id ?? null;
  }

  const profileRows = await db
    .select({
      profileId: studyBuddyProfiles.id,
      userId: studyBuddyProfiles.userId,
      displayName: users.displayName,
      focusDomain: studyBuddyProfiles.focusDomain,
      goalFocus: studyBuddyProfiles.goalFocus,
      studyWindow: studyBuddyProfiles.studyWindow,
      weeklyTarget: studyBuddyProfiles.weeklyTarget,
      studyNote: studyBuddyProfiles.studyNote,
      isLooking: studyBuddyProfiles.isLooking,
    })
    .from(studyBuddyProfiles)
    .innerJoin(users, eq(studyBuddyProfiles.userId, users.id));

  const myRow =
    viewerDbUserId !== null
      ? profileRows.find((r) => r.userId === viewerDbUserId) ?? null
      : null;

  const myProfile: StudyBuddyGoalProfile | null = myRow
    ? {
        focusDomain: myRow.focusDomain as DomainId,
        goalFocus: myRow.goalFocus as StudyGoalFocus,
        studyWindow: myRow.studyWindow as StudyWindow,
        weeklyTarget: myRow.weeklyTarget,
        studyNote: myRow.studyNote,
        isLooking: myRow.isLooking,
      }
    : null;

  const peerRows = profileRows.filter((r) => r.userId !== viewerDbUserId);
  const peerUserIds = peerRows.map((r) => r.userId);

  // Aggregate last 7 days attempts per peer in their focus domain
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const weeklyStatsMap = new Map<string, number>();
  if (peerUserIds.length > 0) {
    const attemptStats = await db
      .select({
        userId: questionAttempts.userId,
        domain: questionAttempts.domain,
        solved: sql<number>`count(*)::int`,
      })
      .from(questionAttempts)
      .where(
        and(
          inArray(questionAttempts.userId, peerUserIds),
          gte(questionAttempts.createdAt, weekAgo)
        )
      )
      .groupBy(questionAttempts.userId, questionAttempts.domain);

    for (const stat of attemptStats) {
      weeklyStatsMap.set(`${stat.userId}:${stat.domain}`, Number(stat.solved) || 0);
    }
  }

  // Load viewer's active pairings
  const activePairs: StudyBuddySessionPair[] = [];
  const pairedPartnerUserIds = new Set<number>();

  if (viewerDbUserId !== null) {
    const pairingRows = await db
      .select()
      .from(studyBuddyPairings)
      .where(
        and(
          eq(studyBuddyPairings.status, 'paired'),
          or(
            eq(studyBuddyPairings.requesterUserId, viewerDbUserId),
            eq(studyBuddyPairings.partnerUserId, viewerDbUserId)
          )
        )
      )
      .orderBy(desc(studyBuddyPairings.createdAt));

    if (pairingRows.length > 0) {
      const pairingIds = pairingRows.map((p) => p.id);
      const allPartnerIds = Array.from(
        new Set(
          pairingRows.map((p) =>
            p.requesterUserId === viewerDbUserId ? p.partnerUserId : p.requesterUserId
          )
        )
      );
      allPartnerIds.forEach((id) => pairedPartnerUserIds.add(id));

      const partnerUserRows = await db
        .select({ id: users.id, displayName: users.displayName })
        .from(users)
        .where(inArray(users.id, allPartnerIds));
      const nameById = new Map<number, string>(
        partnerUserRows.map((u) => [u.id, formatSafeDisplayName(u.displayName, u.id)])
      );

      const checkinRows = await db
        .select({
          id: studyBuddyCheckins.id,
          pairingId: studyBuddyCheckins.pairingId,
          userId: studyBuddyCheckins.userId,
          message: studyBuddyCheckins.message,
          createdAt: studyBuddyCheckins.createdAt,
          displayName: users.displayName,
        })
        .from(studyBuddyCheckins)
        .innerJoin(users, eq(studyBuddyCheckins.userId, users.id))
        .where(inArray(studyBuddyCheckins.pairingId, pairingIds))
        .orderBy(desc(studyBuddyCheckins.createdAt));

      const notesByPairing = new Map<number, StudyBuddySessionNote[]>();
      for (const note of checkinRows) {
        const list = notesByPairing.get(note.pairingId) ?? [];
        if (list.length < 10) {
          list.push({
            id: note.id,
            authorName: formatSafeDisplayName(note.displayName, note.userId),
            isMine: note.userId === viewerDbUserId,
            message: note.message,
            createdAt: note.createdAt.getTime(),
          });
          notesByPairing.set(note.pairingId, list);
        }
      }

      for (const pair of pairingRows) {
        const partnerId =
          pair.requesterUserId === viewerDbUserId ? pair.partnerUserId : pair.requesterUserId;
        const domain = pair.focusDomain as DomainId;

        const sessionCounts = await db
          .select({
            userId: questionAttempts.userId,
            solved: sql<number>`count(*)::int`,
          })
          .from(questionAttempts)
          .where(
            and(
              inArray(questionAttempts.userId, [viewerDbUserId, partnerId]),
              eq(questionAttempts.domain, domain),
              gte(questionAttempts.createdAt, pair.createdAt)
            )
          )
          .groupBy(questionAttempts.userId);

        const countMap = new Map<number, number>(
          sessionCounts.map((c) => [c.userId, Number(c.solved) || 0])
        );

        activePairs.push({
          pairId: pair.id,
          partnerName: nameById.get(partnerId) ?? `Class 8 Scholar #${partnerId}`,
          focusDomain: domain,
          goalFocus: pair.goalFocus as StudyGoalFocus,
          studyWindow: pair.studyWindow as StudyWindow,
          sessionTitle: pair.sessionTitle,
          sharedTargetQuestions: pair.sharedTargetQuestions,
          mySessionSolved: countMap.get(viewerDbUserId) ?? 0,
          partnerSessionSolved: countMap.get(partnerId) ?? 0,
          startedAt: pair.createdAt.getTime(),
          notes: notesByPairing.get(pair.id) ?? [],
        });
      }
    }
  }

  const candidates = rankBuddyCandidates(
    myProfile,
    peerRows.map((peer) => ({
      profileId: peer.profileId,
      displayName: formatSafeDisplayName(peer.displayName, peer.userId),
      focusDomain: peer.focusDomain as DomainId,
      goalFocus: peer.goalFocus as StudyGoalFocus,
      studyWindow: peer.studyWindow as StudyWindow,
      weeklyTarget: peer.weeklyTarget,
      studyNote: peer.studyNote,
      weeklySolved: weeklyStatsMap.get(`${peer.userId}:${peer.focusDomain}`) ?? 0,
      isLooking: peer.isLooking,
      pairStatus: pairedPartnerUserIds.has(peer.userId) ? 'paired' : 'none',
    }))
  );

  return {
    myProfile,
    activePairs,
    candidates,
    totalOptedInCount: profileRows.filter((r) => r.isLooking).length,
  };
}

export const postgresStudyBuddyRepository: StudyBuddyRepository = {
  async getBuddyBoard(viewerUid) {
    return buildBuddyBoardFromDb(viewerUid);
  },

  async upsertGoalProfile(uid, email, input, fallbackName) {
    const user = await getOrCreateUser(uid, email, fallbackName);
    await db
      .insert(studyBuddyProfiles)
      .values({
        userId: user.id,
        focusDomain: input.focusDomain,
        goalFocus: input.goalFocus,
        studyWindow: input.studyWindow,
        weeklyTarget: input.weeklyTarget,
        studyNote: input.studyNote,
        isLooking: input.isLooking,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: studyBuddyProfiles.userId,
        set: {
          focusDomain: input.focusDomain,
          goalFocus: input.goalFocus,
          studyWindow: input.studyWindow,
          weeklyTarget: input.weeklyTarget,
          studyNote: input.studyNote,
          isLooking: input.isLooking,
          updatedAt: new Date(),
        },
      });

    return buildBuddyBoardFromDb(uid);
  },

  async pairWithBuddy(uid, email, targetProfileId, sharedTargetQuestions, fallbackName) {
    const user = await getOrCreateUser(uid, email, fallbackName);
    const [target] = await db
      .select()
      .from(studyBuddyProfiles)
      .where(eq(studyBuddyProfiles.id, targetProfileId))
      .limit(1);

    if (!target) {
      throw new Error('BUDDY_NOT_FOUND');
    }
    if (target.userId === user.id) {
      throw new Error('CANNOT_PAIR_SELF');
    }

    const existing = await db
      .select({ id: studyBuddyPairings.id })
      .from(studyBuddyPairings)
      .where(
        and(
          eq(studyBuddyPairings.status, 'paired'),
          or(
            and(
              eq(studyBuddyPairings.requesterUserId, user.id),
              eq(studyBuddyPairings.partnerUserId, target.userId)
            ),
            and(
              eq(studyBuddyPairings.requesterUserId, target.userId),
              eq(studyBuddyPairings.partnerUserId, user.id)
            )
          )
        )
      )
      .limit(1);

    if (!existing[0]) {
      const domain = target.focusDomain as DomainId;
      const clampedTarget = Math.min(
        300,
        Math.max(10, Math.round(sharedTargetQuestions ?? Math.min(60, target.weeklyTarget)))
      );
      await db.insert(studyBuddyPairings).values({
        requesterUserId: user.id,
        partnerUserId: target.userId,
        focusDomain: domain,
        goalFocus: target.goalFocus,
        studyWindow: target.studyWindow,
        sessionTitle: `${DOMAIN_META[domain].shortName} Study Pair`,
        sharedTargetQuestions: clampedTarget,
        status: 'paired',
      });
    }

    return buildBuddyBoardFromDb(uid);
  },

  async endPairing(uid, email, pairId) {
    const user = await getOrCreateUser(uid, email);
    const [existing] = await db
      .select()
      .from(studyBuddyPairings)
      .where(eq(studyBuddyPairings.id, pairId))
      .limit(1);

    if (!existing) {
      throw new Error('PAIRING_NOT_FOUND');
    }
    if (existing.requesterUserId !== user.id && existing.partnerUserId !== user.id) {
      throw new Error('PAIRING_FORBIDDEN');
    }

    await db
      .update(studyBuddyPairings)
      .set({ status: 'ended' })
      .where(eq(studyBuddyPairings.id, pairId));

    return buildBuddyBoardFromDb(uid);
  },

  async postCheckin(uid, email, pairId, message, fallbackName) {
    const user = await getOrCreateUser(uid, email, fallbackName);
    const [existing] = await db
      .select()
      .from(studyBuddyPairings)
      .where(eq(studyBuddyPairings.id, pairId))
      .limit(1);

    if (!existing || existing.status !== 'paired') {
      throw new Error('PAIRING_NOT_FOUND');
    }
    if (existing.requesterUserId !== user.id && existing.partnerUserId !== user.id) {
      throw new Error('PAIRING_FORBIDDEN');
    }

    await db.insert(studyBuddyCheckins).values({
      pairingId: pairId,
      userId: user.id,
      message,
    });

    return buildBuddyBoardFromDb(uid);
  },
};
