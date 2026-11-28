import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApiApp } from '../../src/server/createApp.ts';
import type {
  PersistSessionInput,
  ProgressRepository,
  ProgressSnapshot,
} from '../../src/db/repository.ts';
import type { CommunityRepository } from '../../src/db/communityRepository.ts';
import type { StudyBuddyRepository } from '../../src/db/studyBuddyRepository.ts';
import type { CommunityTipsRepository } from '../../src/db/communityTipsRepository.ts';
import {
  CommunityTipItem,
  CommunityTipsResponse,
  CURATED_COMMUNITY_TIPS,
  findCommunityTipConcept,
  validateOneSentenceTip,
} from '../../src/utils/communityTips.ts';
import {
  buildCuratedMonthlyChallengeTemplates,
  CommunityBoardResponse,
  CommunityChallenge,
  formatMonthLabel,
  getCurrentMonthKey,
} from '../../src/utils/communityChallenges.ts';
import {
  rankBuddyCandidates,
  StudyBuddyBoardData,
  StudyBuddyGoalProfile,
  StudyBuddySessionPair,
} from '../../src/utils/studyBuddies.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import { StudyPartnerHttpError } from '../../src/server/studyPartnerAi.ts';
import type { StudyPartnerRequestPayload } from '../../src/utils/studyPartner.ts';

function createInMemoryRepo(): ProgressRepository {
  const store = new Map<string, ProgressSnapshot>();

  const ensureUser = (uid: string, fallbackName = ''): ProgressSnapshot => {
    const existing = store.get(uid);
    if (existing) return existing;
    const created: ProgressSnapshot = {
      studentName: fallbackName,
      progress: getInitialProgress(),
    };
    store.set(uid, created);
    return created;
  };

  return {
    async getUserProgress(uid, _email, fallbackName) {
      return structuredClone(ensureUser(uid, fallbackName));
    },
    async saveSession(uid, _email, input: PersistSessionInput, fallbackName) {
      const snap = ensureUser(uid, fallbackName);
      const correctCount = input.attempts.filter((a) => a.isCorrect).length;
      const totalSeconds = input.attempts.reduce((sum, a) => sum + a.timeSeconds, 0);

      for (const att of input.attempts) {
        const key = `${att.domain}::${att.topic}`;
        const prev = snap.progress.topicStats[key];
        snap.progress.topicStats[key] = {
          topic: att.topic,
          domain: att.domain,
          axis: att.axis,
          attempts: (prev?.attempts ?? 0) + 1,
          correct: (prev?.correct ?? 0) + (att.isCorrect ? 1 : 0),
          totalSeconds: (prev?.totalSeconds ?? 0) + att.timeSeconds,
          targetSecondsTotal: (prev?.targetSecondsTotal ?? 0) + att.targetSeconds,
          lastPracticed: Date.now(),
        };
      }

      snap.progress.totalSolved += input.attempts.length;
      snap.progress.totalCorrect += correctCount;
      if (input.mode === 'sprint') {
        snap.progress.bestSprintScore = Math.max(snap.progress.bestSprintScore, correctCount);
      }
      snap.progress.sessions.unshift({
        id: input.clientSessionId || `sess-${Date.now()}`,
        timestamp: Date.now(),
        mode: input.mode,
        focusDomain: input.focusDomain,
        totalQuestions: input.attempts.length,
        correctCount,
        accuracy: Math.round((correctCount / input.attempts.length) * 100),
        avgSeconds: Math.round(totalSeconds / input.attempts.length),
        domainBreakdown: {},
      });
      return structuredClone(snap);
    },
    async updateDisplayName(uid, _email, displayName) {
      const snap = ensureUser(uid);
      snap.studentName = displayName.trim().slice(0, 60);
      return { studentName: snap.studentName };
    },
    async resetProgress(uid) {
      const snap = ensureUser(uid);
      snap.progress = getInitialProgress();
      return structuredClone(snap);
    },
  };
}

function createInMemoryCommunityRepo(): CommunityRepository {
  const monthKey = getCurrentMonthKey();
  let nextId = 1;
  const challenges: Array<CommunityChallenge & { memberUids: Set<string> }> =
    buildCuratedMonthlyChallengeTemplates(monthKey).map((tpl) => ({
      id: nextId++,
      slug: tpl.slug,
      monthKey,
      title: tpl.title,
      description: tpl.description,
      kind: tpl.kind,
      domain: tpl.domain,
      targetQuestions: tpl.targetQuestions,
      memberCount: 0,
      communitySolved: 0,
      mySolved: 0,
      joinedByMe: false,
      isCustom: false,
      leaderboard: [],
      memberUids: new Set<string>(),
    }));

  const buildBoard = (mKey: string, viewerUid?: string | null): CommunityBoardResponse => ({
    monthKey: mKey,
    monthLabel: formatMonthLabel(mKey),
    challenges: challenges.map((ch) => {
      const joined = viewerUid ? ch.memberUids.has(viewerUid) : false;
      const leaderboard = Array.from(ch.memberUids).map((uid, idx) => ({
        rank: idx + 1,
        memberKey: uid,
        displayName: uid === 'uid-aarav-8' ? 'Aarav' : 'Class 8 Scholar',
        questionsSolved: 0,
        correctCount: 0,
        accuracy: null,
        isCurrentUser: viewerUid === uid,
        joinedAt: idx + 1,
      }));
      return {
        id: ch.id,
        slug: ch.slug,
        monthKey: mKey,
        title: ch.title,
        description: ch.description,
        kind: ch.kind,
        domain: ch.domain,
        targetQuestions: ch.targetQuestions,
        memberCount: ch.memberUids.size,
        communitySolved: 0,
        mySolved: 0,
        joinedByMe: joined,
        isCustom: ch.isCustom,
        leaderboard,
      };
    }),
  });

  return {
    async getBoard(mKey, viewerUid) {
      return buildBoard(mKey, viewerUid);
    },
    async joinChallenge(uid, _email, challengeId) {
      const target = challenges.find((c) => c.id === challengeId);
      if (!target) throw new Error('CHALLENGE_NOT_FOUND');
      target.memberUids.add(uid);
      return buildBoard(monthKey, uid);
    },
    async leaveChallenge(uid, _email, challengeId) {
      const target = challenges.find((c) => c.id === challengeId);
      if (!target) throw new Error('CHALLENGE_NOT_FOUND');
      target.memberUids.delete(uid);
      return buildBoard(monthKey, uid);
    },
    async createChallenge(uid, _email, input) {
      const created: CommunityChallenge & { memberUids: Set<string> } = {
        id: nextId++,
        slug: `custom-${nextId}`,
        monthKey,
        title: input.title,
        description: input.description,
        kind: input.kind,
        domain: input.domain,
        targetQuestions: input.targetQuestions,
        memberCount: 1,
        communitySolved: 0,
        mySolved: 0,
        joinedByMe: true,
        isCustom: true,
        leaderboard: [],
        memberUids: new Set([uid]),
      };
      challenges.push(created);
      return buildBoard(monthKey, uid).challenges.find((c) => c.id === created.id)!;
    },
  };
}

function createInMemoryStudyBuddyRepo(): StudyBuddyRepository {
  let nextProfileId = 2;
  let nextPairId = 1;
  let nextNoteId = 1;

  const profiles = new Map<
    string,
    StudyBuddyGoalProfile & { profileId: number; uid: string; displayName: string; weeklySolved: number }
  >([
    [
      'uid-diya-8',
      {
        profileId: 1,
        uid: 'uid-diya-8',
        displayName: 'Diya',
        focusDomain: 'math',
        goalFocus: 'accuracy',
        studyWindow: 'evening',
        weeklyTarget: 45,
        studyNote: 'Working through ratio & markup problems.',
        isLooking: true,
        weeklySolved: 22,
      },
    ],
  ]);

  const pairs: Array<StudyBuddySessionPair & { uidA: string; uidB: string; status: 'paired' | 'ended' }> = [];

  const buildBoard = (viewerUid?: string | null): StudyBuddyBoardData => {
    const mine = viewerUid ? profiles.get(viewerUid) ?? null : null;
    const activePairs = viewerUid
      ? pairs.filter((p) => p.status === 'paired' && (p.uidA === viewerUid || p.uidB === viewerUid))
      : [];
    const pairedUids = new Set<string>(
      activePairs.map((p) => (p.uidA === viewerUid ? p.uidB : p.uidA))
    );

    const peerRows = Array.from(profiles.values()).filter((p) => p.uid !== viewerUid);
    return {
      myProfile: mine
        ? {
            focusDomain: mine.focusDomain,
            goalFocus: mine.goalFocus,
            studyWindow: mine.studyWindow,
            weeklyTarget: mine.weeklyTarget,
            studyNote: mine.studyNote,
            isLooking: mine.isLooking,
          }
        : null,
      activePairs: activePairs.map(({ uidA: _a, uidB: _b, status: _s, ...rest }) => rest),
      candidates: rankBuddyCandidates(
        mine,
        peerRows.map((peer) => ({
          ...peer,
          pairStatus: pairedUids.has(peer.uid) ? 'paired' : 'none',
        }))
      ),
      totalOptedInCount: Array.from(profiles.values()).filter((p) => p.isLooking).length,
    };
  };

  return {
    async getBuddyBoard(viewerUid) {
      return buildBoard(viewerUid);
    },
    async upsertGoalProfile(uid, _email, input, fallbackName) {
      const existing = profiles.get(uid);
      profiles.set(uid, {
        profileId: existing?.profileId ?? nextProfileId++,
        uid,
        displayName: existing?.displayName ?? fallbackName ?? 'Scholar',
        weeklySolved: existing?.weeklySolved ?? 0,
        ...input,
      });
      return buildBoard(uid);
    },
    async pairWithBuddy(uid, _email, targetProfileId, sharedTargetQuestions) {
      const target = Array.from(profiles.values()).find((p) => p.profileId === targetProfileId);
      if (!target) throw new Error('BUDDY_NOT_FOUND');
      if (target.uid === uid) throw new Error('CANNOT_PAIR_SELF');
      pairs.push({
        pairId: nextPairId++,
        uidA: uid,
        uidB: target.uid,
        partnerName: target.displayName,
        focusDomain: target.focusDomain,
        goalFocus: target.goalFocus,
        studyWindow: target.studyWindow,
        sessionTitle: 'Math Study Pair',
        sharedTargetQuestions: sharedTargetQuestions ?? 30,
        mySessionSolved: 0,
        partnerSessionSolved: 0,
        startedAt: Date.now(),
        notes: [],
        status: 'paired',
      });
      return buildBoard(uid);
    },
    async endPairing(uid, _email, pairId) {
      const pair = pairs.find((p) => p.pairId === pairId);
      if (!pair) throw new Error('PAIRING_NOT_FOUND');
      if (pair.uidA !== uid && pair.uidB !== uid) throw new Error('PAIRING_FORBIDDEN');
      pair.status = 'ended';
      return buildBoard(uid);
    },
    async postCheckin(uid, _email, pairId, message, fallbackName) {
      const pair = pairs.find((p) => p.pairId === pairId && p.status === 'paired');
      if (!pair) throw new Error('PAIRING_NOT_FOUND');
      if (pair.uidA !== uid && pair.uidB !== uid) throw new Error('PAIRING_FORBIDDEN');
      pair.notes.unshift({
        id: nextNoteId++,
        authorName: fallbackName ?? 'Aarav',
        isMine: true,
        message,
        createdAt: Date.now(),
      });
      return buildBoard(uid);
    },
  };
}

function createInMemoryCommunityTipsRepo(): CommunityTipsRepository {
  let nextId = CURATED_COMMUNITY_TIPS.length + 1;
  const tips: Array<{
    id: number;
    domain: 'math' | 'science';
    conceptId: string;
    conceptTopic: string;
    tipText: string;
    authorUid: string | null;
    authorName: string;
    baseVotes: number;
    voters: Set<string>;
    createdAt: string;
  }> = CURATED_COMMUNITY_TIPS.map((seed, idx) => ({
    id: idx + 1,
    domain: seed.domain,
    conceptId: seed.conceptId,
    conceptTopic: seed.conceptTopic,
    tipText: seed.tipText,
    authorUid: null,
    authorName: seed.authorName,
    baseVotes: seed.baseVotes,
    voters: new Set<string>(),
    createdAt: new Date(Date.now() - idx * 10000).toISOString(),
  }));

  const buildBoard = (viewerUid?: string | null): CommunityTipsResponse => {
    const items: CommunityTipItem[] = tips
      .map((t) => ({
        id: t.id,
        domain: t.domain,
        conceptId: t.conceptId,
        conceptTopic: t.conceptTopic,
        tipText: t.tipText,
        authorName: t.authorName,
        isOwnTip: Boolean(viewerUid && t.authorUid === viewerUid),
        helpfulCount: t.baseVotes + t.voters.size,
        votedByMe: Boolean(viewerUid && t.voters.has(viewerUid)),
        createdAt: t.createdAt,
        isCurated: t.authorUid === null,
      }))
      .sort((a, b) => b.helpfulCount - a.helpfulCount);

    return {
      tips: items,
      totalTips: items.length,
      totalVotes: items.reduce((sum, item) => sum + item.helpfulCount, 0),
    };
  };

  return {
    async listTips(viewerUid) {
      return buildBoard(viewerUid);
    },
    async createTip(uid, _email, input, fallbackName) {
      const concept = findCommunityTipConcept(input.conceptId);
      if (!concept) throw new Error('INVALID_CONCEPT');
      const check = validateOneSentenceTip(input.tipText);
      if (!check.ok) throw new Error('INVALID_TIP_TEXT');
      tips.unshift({
        id: nextId++,
        domain: concept.domain,
        conceptId: concept.id,
        conceptTopic: concept.topic,
        tipText: check.normalized,
        authorUid: uid,
        authorName: fallbackName ?? 'Aarav',
        baseVotes: 0,
        voters: new Set([uid]),
        createdAt: new Date().toISOString(),
      });
      return buildBoard(uid);
    },
    async toggleVote(uid, _email, tipId) {
      const row = tips.find((t) => t.id === tipId);
      if (!row) throw new Error('TIP_NOT_FOUND');
      if (row.voters.has(uid)) {
        row.voters.delete(uid);
      } else {
        row.voters.add(uid);
      }
      return buildBoard(uid);
    },
    async deleteTip(uid, _email, tipId) {
      const idx = tips.findIndex((t) => t.id === tipId);
      if (idx === -1) throw new Error('TIP_NOT_FOUND');
      if (tips[idx].authorUid !== uid) throw new Error('TIP_FORBIDDEN');
      tips.splice(idx, 1);
      return buildBoard(uid);
    },
  };
}

describe('Integration & System Tests: Express REST API & Auth Boundaries', () => {
  const validToken = 'valid-student-token';
  const app = createApiApp({
    verifyToken: async (token) => {
      if (token !== validToken) {
        throw new Error('Invalid token');
      }
      return { uid: 'uid-aarav-8', email: 'aarav@school.edu', name: 'Aarav' };
    },
    repo: createInMemoryRepo(),
    communityRepo: createInMemoryCommunityRepo(),
    studyBuddyRepo: createInMemoryStudyBuddyRepo(),
    communityTipsRepo: createInMemoryCommunityTipsRepo(),
    studyPartnerResponder: async (payload: StudyPartnerRequestPayload) => {
      if (payload.message === '__TRIGGER_MISSING_KEY__') {
        throw new StudyPartnerHttpError(503, 'Missing API key');
      }
      const modeTag = payload.mentorMode ? 'mentor-on' : 'mentor-off';
      const topic = payload.questionContext?.title ?? 'general';
      return {
        reply: `[${modeTag}:${topic}] Try an alternative example with 100 instead.`,
        model: 'gemini-4-hydrogen',
      };
    },
  });

  it('serves GET /api/health and GET /api/catalog publicly', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: 'ok', service: 'compass-8' });

    const catalog = await request(app).get('/api/catalog');
    expect(catalog.status).toBe(200);
    expect(catalog.body.domains).toHaveLength(4);
    expect(catalog.body.topics).toHaveLength(22);
  });

  it('validates query params on GET /api/questions/sample', async () => {
    const okRes = await request(app).get('/api/questions/sample?domain=science&difficulty=2');
    expect(okRes.status).toBe(200);
    expect(okRes.body.question.domain).toBe('science');
    expect(okRes.body.question.options).toHaveLength(4);

    const badDomain = await request(app).get('/api/questions/sample?domain=invalid');
    expect(badDomain.status).toBe(400);

    const badDiff = await request(app).get('/api/questions/sample?domain=math&difficulty=9');
    expect(badDiff.status).toBe(400);
  });

  it('blocks unauthenticated and invalid-token requests on protected routes with 401', async () => {
    expect((await request(app).get('/api/progress')).status).toBe(401);
    expect(
      (await request(app).get('/api/progress').set('Authorization', 'Bearer bad-token')).status
    ).toBe(401);
    expect((await request(app).post('/api/sessions').send({})).status).toBe(401);
    expect((await request(app).patch('/api/profile').send({ displayName: 'Test' })).status).toBe(401);
    expect((await request(app).delete('/api/progress')).status).toBe(401);
    expect((await request(app).post('/api/community/challenges').send({})).status).toBe(401);
    expect((await request(app).post('/api/community/challenges/1/join')).status).toBe(401);
    expect((await request(app).delete('/api/community/challenges/1/join')).status).toBe(401);
    expect((await request(app).put('/api/community/buddies/goal').send({})).status).toBe(401);
    expect((await request(app).post('/api/community/buddies/pair').send({})).status).toBe(401);
    expect((await request(app).delete('/api/community/buddies/pair/1')).status).toBe(401);
    expect((await request(app).post('/api/community/buddies/pair/1/checkins').send({})).status).toBe(401);
  });

  it('rejects malformed payloads on POST /api/sessions and PATCH /api/profile with 400', async () => {
    const emptyAttempts = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ mode: 'diagnostic', attempts: [] });
    expect(emptyAttempts.status).toBe(400);

    const badMode = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ mode: 'unknown', attempts: [] });
    expect(badMode.status).toBe(400);

    const longName = await request(app)
      .patch('/api/profile')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ displayName: 'A'.repeat(65) });
    expect(longName.status).toBe(400);
  });

  it('completes a full authenticated CRUD round-trip across sessions, profile, and reset', async () => {
    const initial = await request(app)
      .get('/api/progress')
      .set('Authorization', `Bearer ${validToken}`);
    expect(initial.status).toBe(200);
    expect(initial.body.progress.totalSolved).toBe(0);

    const patchRes = await request(app)
      .patch('/api/profile')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ displayName: 'Aarav Sharma' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.studentName).toBe('Aarav Sharma');

    const postRes = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        mode: 'diagnostic',
        attempts: [
          {
            questionId: 'q-1',
            domain: 'math',
            topic: 'Ratio & Proportion',
            axis: 'quantitative',
            difficulty: 2,
            selectedIndex: 1,
            correctIndex: 1,
            isCorrect: true,
            timeSeconds: 18,
            targetSeconds: 25,
            usedHint: false,
          },
          {
            questionId: 'q-2',
            domain: 'science',
            topic: 'Force & Pressure',
            axis: 'scientificInquiry',
            difficulty: 2,
            selectedIndex: 0,
            correctIndex: 1,
            isCorrect: false,
            timeSeconds: 32,
            targetSeconds: 25,
            usedHint: true,
          },
        ],
      });
    expect(postRes.status).toBe(201);
    expect(postRes.body.progress.totalSolved).toBe(2);
    expect(postRes.body.progress.totalCorrect).toBe(1);
    expect(postRes.body.progress.sessions).toHaveLength(1);

    const resetRes = await request(app)
      .delete('/api/progress')
      .set('Authorization', `Bearer ${validToken}`);
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.progress.totalSolved).toBe(0);
    expect(resetRes.body.progress.sessions).toHaveLength(0);
  });

  it('supports public reading, validation, creation, joining, and leaving on /api/community/challenges', async () => {
    const publicBoard = await request(app).get('/api/community/challenges');
    expect(publicBoard.status).toBe(200);
    expect(publicBoard.body.challenges).toHaveLength(4);
    expect(publicBoard.body.challenges[0].joinedByMe).toBe(false);

    const badMonth = await request(app).get('/api/community/challenges?month=bad');
    expect(badMonth.status).toBe(400);

    const badCreate = await request(app)
      .post('/api/community/challenges')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        title: 'Hi',
        description: 'Short',
        kind: 'collaborative',
        domain: 'math',
        targetQuestions: 5,
      });
    expect(badCreate.status).toBe(400);

    const joinRes = await request(app)
      .post('/api/community/challenges/1/join')
      .set('Authorization', `Bearer ${validToken}`);
    expect(joinRes.status).toBe(200);
    expect(joinRes.body.challenges[0].joinedByMe).toBe(true);
    expect(joinRes.body.challenges[0].memberCount).toBe(1);

    const createRes = await request(app)
      .post('/api/community/challenges')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        title: 'Ratio Masters 100',
        description: 'Collaborative sprint to solve 100 ratio questions together.',
        kind: 'collaborative',
        domain: 'math',
        targetQuestions: 100,
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.challenge.isCustom).toBe(true);
    expect(createRes.body.challenge.joinedByMe).toBe(true);

    const leaveRes = await request(app)
      .delete('/api/community/challenges/1/join')
      .set('Authorization', `Bearer ${validToken}`);
    expect(leaveRes.status).toBe(200);
    expect(leaveRes.body.challenges[0].joinedByMe).toBe(false);
    expect(leaveRes.body.challenges[0].memberCount).toBe(0);

    const notFoundJoin = await request(app)
      .post('/api/community/challenges/9999/join')
      .set('Authorization', `Bearer ${validToken}`);
    expect(notFoundJoin.status).toBe(404);
  });

  it('validates payloads, forwards Mentor context, and propagates errors on POST /api/study-partner', async () => {
    const emptyMsg = await request(app).post('/api/study-partner').send({
      message: '   ',
      mentorMode: true,
    });
    expect(emptyMsg.status).toBe(400);

    const badHistory = await request(app)
      .post('/api/study-partner')
      .send({
        message: 'Help me with ratios',
        mentorMode: true,
        history: [{ role: 'system', text: 'bad' }],
      });
    expect(badHistory.status).toBe(400);

    const okRes = await request(app)
      .post('/api/study-partner')
      .send({
        message: 'Can you show me a different example?',
        mentorMode: true,
        history: [{ role: 'user', text: 'Stuck on step 1' }],
        questionContext: {
          domain: 'math',
          moduleId: 'math-ratio',
          moduleLabel: 'Ratio & % Mixer',
          contextKey: 'ratio-core-3-5',
          title: 'Quick Quantitative Check',
          prompt: 'Keeping ratio 3 : 5, how many grams of Copper?',
          unitLabel: 'g',
          tier: 'core',
          attemptStatus: 'wrong',
          studentGuess: '90',
          hint: 'Divide by 8 parts first.',
          reasoningSteps: ['Sum 3 + 5 = 8 parts.'],
        },
      });
    expect(okRes.status).toBe(200);
    expect(okRes.body.model).toBe('gemini-4-hydrogen');
    expect(okRes.body.reply).toContain('mentor-on:Quick Quantitative Check');

    const errRes = await request(app).post('/api/study-partner').send({
      message: '__TRIGGER_MISSING_KEY__',
      mentorMode: false,
    });
    expect(errRes.status).toBe(503);
    expect(errRes.body.error).toBe('Missing API key');
  });

  it('supports goal saving, compatible matching, pairing, check-ins, and ending on /api/community/buddies', async () => {
    const goalRes = await request(app)
      .put('/api/community/buddies/goal')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        focusDomain: 'math',
        goalFocus: 'accuracy',
        studyWindow: 'evening',
        weeklyTarget: 45,
        studyNote: 'Ratio & Discount focus',
        isLooking: true,
      });
    expect(goalRes.status).toBe(200);
    expect(goalRes.body.myProfile.focusDomain).toBe('math');
    expect(goalRes.body.candidates[0].displayName).toBe('Diya');
    expect(goalRes.body.candidates[0].matchScore).toBe(100);

    const selfPair = await request(app)
      .post('/api/community/buddies/pair')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ targetProfileId: 2 });
    expect(selfPair.status).toBe(400);

    const pairRes = await request(app)
      .post('/api/community/buddies/pair')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ targetProfileId: 1, sharedTargetQuestions: 30 });
    expect(pairRes.status).toBe(201);
    expect(pairRes.body.activePairs).toHaveLength(1);
    expect(pairRes.body.activePairs[0].partnerName).toBe('Diya');
    const pairId = pairRes.body.activePairs[0].pairId;

    const checkinRes = await request(app)
      .post(`/api/community/buddies/pair/${pairId}/checkins`)
      .set('Authorization', `Bearer ${validToken}`)
      .send({ message: 'Just finished 10 Ratio problems at 90% accuracy!' });
    expect(checkinRes.status).toBe(201);
    expect(checkinRes.body.activePairs[0].notes).toHaveLength(1);

    const endRes = await request(app)
      .delete(`/api/community/buddies/pair/${pairId}`)
      .set('Authorization', `Bearer ${validToken}`);
    expect(endRes.status).toBe(200);
    expect(endRes.body.activePairs).toHaveLength(0);
  });

  it('supports Community Tips listing, 1-sentence validation, voting, and author-only deletion', async () => {
    const publicList = await request(app).get('/api/community/tips');
    expect(publicList.status).toBe(200);
    expect(publicList.body.tips.length).toBeGreaterThanOrEqual(6);

    const unauthSubmit = await request(app)
      .post('/api/community/tips')
      .send({
        conceptId: 'math-percentages',
        tipText: 'Multiply by 1.25 to add 25% quickly.',
      });
    expect(unauthSubmit.status).toBe(401);

    const badMultiSentence = await request(app)
      .post('/api/community/tips')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        conceptId: 'math-percentages',
        tipText: 'Convert percent to decimal. Then multiply the base price.',
      });
    expect(badMultiSentence.status).toBe(400);

    const badConcept = await request(app)
      .post('/api/community/tips')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        conceptId: 'mental-number-series',
        tipText: 'Subtract adjacent terms first to check constant differences.',
      });
    expect(badConcept.status).toBe(400);

    const createdRes = await request(app)
      .post('/api/community/tips')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        conceptId: 'science-force-pressure',
        tipText: 'Halving contact area doubles Pascal pressure for the exact same force',
      });
    expect(createdRes.status).toBe(201);
    const createdTip = createdRes.body.tips.find(
      (t: CommunityTipItem) => t.isOwnTip && t.conceptId === 'science-force-pressure'
    );
    expect(createdTip).toBeDefined();
    expect(createdTip.helpfulCount).toBe(1);
    expect(createdTip.votedByMe).toBe(true);

    // Toggle upvote on curated tip #1
    const voteRes = await request(app)
      .post('/api/community/tips/1/vote')
      .set('Authorization', `Bearer ${validToken}`);
    expect(voteRes.status).toBe(200);
    const votedCurated = voteRes.body.tips.find((t: CommunityTipItem) => t.id === 1);
    expect(votedCurated.votedByMe).toBe(true);

    // Non-author cannot delete curated tip #1
    const forbiddenDel = await request(app)
      .delete('/api/community/tips/1')
      .set('Authorization', `Bearer ${validToken}`);
    expect(forbiddenDel.status).toBe(403);

    // Author can delete their own tip
    const delOwn = await request(app)
      .delete(`/api/community/tips/${createdTip.id}`)
      .set('Authorization', `Bearer ${validToken}`);
    expect(delOwn.status).toBe(200);
    expect(delOwn.body.tips.some((t: CommunityTipItem) => t.id === createdTip.id)).toBe(false);
  });
});

