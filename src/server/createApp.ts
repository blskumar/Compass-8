import express from 'express';
import { DOMAIN_META, DomainId, DifficultyLevel, SkillAxis, TestMode } from '../types/aptitude.ts';
import { generateFreshQuestion, getAllTopicCatalog } from '../data/questionEngine.ts';
import {
  AuthRequest,
  createRequireAuth,
  defaultTokenVerifier,
  TokenVerifier,
} from '../middleware/auth.ts';
import {
  PersistAttemptInput,
  PersistSessionInput,
  postgresProgressRepository,
  ProgressRepository,
} from '../db/repository.ts';
import {
  CommunityRepository,
  postgresCommunityRepository,
} from '../db/communityRepository.ts';
import {
  postgresStudyBuddyRepository,
  StudyBuddyRepository,
} from '../db/studyBuddyRepository.ts';
import {
  CommunityTipsRepository,
  postgresCommunityTipsRepository,
} from '../db/communityTipsRepository.ts';
import {
  CreateCommunityTipInput,
  findCommunityTipConcept,
  validateOneSentenceTip,
} from '../utils/communityTips.ts';
import {
  ChallengeKind,
  CreateChallengeInput,
  getCurrentMonthKey,
} from '../utils/communityChallenges.ts';
import type {
  StudyBuddyGoalProfile,
  StudyGoalFocus,
  StudyWindow,
} from '../utils/studyBuddies.ts';
import type {
  ActiveLabQuestionContext,
  StudyPartnerChatTurn,
  StudyPartnerRequestPayload,
} from '../utils/studyPartner.ts';
import {
  generateStudyPartnerReply,
  StudyPartnerHttpError,
  StudyPartnerResponder,
} from './studyPartnerAi.ts';

const VALID_DOMAINS = new Set<DomainId>(['math', 'mental', 'science', 'social']);
const VALID_CHALLENGE_KINDS = new Set<ChallengeKind>(['collaborative', 'leaderboard']);
const VALID_MODES = new Set<TestMode>(['diagnostic', 'domain', 'sprint']);
const VALID_AXES = new Set<SkillAxis>([
  'quantitative',
  'geometryAlgebra',
  'logicalPatterns',
  'mentalSpeed',
  'scientificInquiry',
  'socialData',
]);
const VALID_GOAL_FOCUSES = new Set<StudyGoalFocus>(['accuracy', 'speed', 'consistency', 'olympiad']);
const VALID_STUDY_WINDOWS = new Set<StudyWindow>(['morning', 'afternoon', 'evening', 'weekend']);

function validateSessionBody(body: unknown): { data?: PersistSessionInput; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }
  const raw = body as Record<string, unknown>;
  if (typeof raw.mode !== 'string' || !VALID_MODES.has(raw.mode as TestMode)) {
    return { error: 'Invalid assessment mode. Expected diagnostic, domain, or sprint.' };
  }
  const mode = raw.mode as TestMode;

  let focusDomain: DomainId | undefined;
  if (raw.focusDomain !== undefined && raw.focusDomain !== null && raw.focusDomain !== '') {
    if (typeof raw.focusDomain !== 'string' || !VALID_DOMAINS.has(raw.focusDomain as DomainId)) {
      return { error: 'Invalid focusDomain value.' };
    }
    focusDomain = raw.focusDomain as DomainId;
  }

  if (!Array.isArray(raw.attempts) || raw.attempts.length === 0 || raw.attempts.length > 200) {
    return { error: 'Attempts must be a non-empty array with at most 200 entries.' };
  }

  const attempts: PersistAttemptInput[] = [];
  for (let i = 0; i < raw.attempts.length; i++) {
    const item = raw.attempts[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') {
      return { error: `Attempt at index ${i} must be an object.` };
    }
    if (typeof item.questionId !== 'string' || !item.questionId.trim()) {
      return { error: `Attempt ${i} is missing questionId.` };
    }
    if (typeof item.domain !== 'string' || !VALID_DOMAINS.has(item.domain as DomainId)) {
      return { error: `Attempt ${i} has an invalid domain.` };
    }
    if (typeof item.topic !== 'string' || !item.topic.trim()) {
      return { error: `Attempt ${i} is missing topic.` };
    }
    if (typeof item.axis !== 'string' || !VALID_AXES.has(item.axis as SkillAxis)) {
      return { error: `Attempt ${i} has an invalid skill axis.` };
    }
    if (item.difficulty !== 1 && item.difficulty !== 2 && item.difficulty !== 3) {
      return { error: `Attempt ${i} difficulty must be 1, 2, or 3.` };
    }
    if (
      typeof item.selectedIndex !== 'number' ||
      !Number.isInteger(item.selectedIndex) ||
      item.selectedIndex < 0 ||
      item.selectedIndex > 3
    ) {
      return { error: `Attempt ${i} selectedIndex must be an integer between 0 and 3.` };
    }
    if (
      typeof item.correctIndex !== 'number' ||
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex > 3
    ) {
      return { error: `Attempt ${i} correctIndex must be an integer between 0 and 3.` };
    }
    if (typeof item.isCorrect !== 'boolean') {
      return { error: `Attempt ${i} isCorrect must be a boolean.` };
    }
    if (
      typeof item.timeSeconds !== 'number' ||
      !Number.isFinite(item.timeSeconds) ||
      item.timeSeconds < 0 ||
      item.timeSeconds > 3600
    ) {
      return { error: `Attempt ${i} timeSeconds must be between 0 and 3600.` };
    }
    if (
      typeof item.targetSeconds !== 'number' ||
      !Number.isFinite(item.targetSeconds) ||
      item.targetSeconds < 5 ||
      item.targetSeconds > 600
    ) {
      return { error: `Attempt ${i} targetSeconds must be between 5 and 600.` };
    }

    attempts.push({
      questionId: item.questionId.trim(),
      domain: item.domain as DomainId,
      topic: item.topic.trim(),
      axis: item.axis as SkillAxis,
      difficulty: item.difficulty as DifficultyLevel,
      selectedIndex: item.selectedIndex,
      correctIndex: item.correctIndex,
      isCorrect: item.isCorrect,
      timeSeconds: Math.max(1, Math.round(item.timeSeconds)),
      targetSeconds: Math.round(item.targetSeconds),
      usedHint: Boolean(item.usedHint),
    });
  }

  return {
    data: {
      clientSessionId: typeof raw.clientSessionId === 'string' ? raw.clientSessionId : undefined,
      mode,
      focusDomain,
      attempts,
    },
  };
}

function validateCreateChallengeBody(body: unknown): {
  data?: CreateChallengeInput;
  error?: string;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }
  const raw = body as Record<string, unknown>;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (title.length < 3 || title.length > 60) {
    return { error: 'Challenge title must be between 3 and 60 characters.' };
  }
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  if (description.length < 8 || description.length > 180) {
    return { error: 'Challenge description must be between 8 and 180 characters.' };
  }
  if (typeof raw.kind !== 'string' || !VALID_CHALLENGE_KINDS.has(raw.kind as ChallengeKind)) {
    return { error: 'Challenge kind must be collaborative or leaderboard.' };
  }
  if (typeof raw.domain !== 'string' || !VALID_DOMAINS.has(raw.domain as DomainId)) {
    return { error: 'Invalid subject domain.' };
  }
  if (
    typeof raw.targetQuestions !== 'number' ||
    !Number.isInteger(raw.targetQuestions) ||
    raw.targetQuestions < 10 ||
    raw.targetQuestions > 5000
  ) {
    return { error: 'targetQuestions must be a whole number between 10 and 5000.' };
  }

  return {
    data: {
      title,
      description,
      kind: raw.kind as ChallengeKind,
      domain: raw.domain as DomainId,
      targetQuestions: raw.targetQuestions,
    },
  };
}

function validateStudyPartnerBody(body: unknown): {
  data?: StudyPartnerRequestPayload;
  error?: string;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }
  const raw = body as Record<string, unknown>;
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';
  if (!message || message.length > 600) {
    return { error: 'Question message must be between 1 and 600 characters.' };
  }

  const mentorMode = Boolean(raw.mentorMode);

  const history: StudyPartnerChatTurn[] = [];
  if (raw.history !== undefined) {
    if (!Array.isArray(raw.history) || raw.history.length > 16) {
      return { error: 'Conversation history must be an array of at most 16 messages.' };
    }
    for (const item of raw.history) {
      if (!item || typeof item !== 'object') {
        return { error: 'Invalid history entry.' };
      }
      const turn = item as Record<string, unknown>;
      if (turn.role !== 'user' && turn.role !== 'assistant') {
        return { error: 'History role must be user or assistant.' };
      }
      if (typeof turn.text !== 'string' || !turn.text.trim()) {
        return { error: 'History entry text must be a non-empty string.' };
      }
      history.push({
        role: turn.role,
        text: turn.text.trim().slice(0, 1200),
      });
    }
  }

  let questionContext: ActiveLabQuestionContext | null = null;
  if (raw.questionContext && typeof raw.questionContext === 'object') {
    const qc = raw.questionContext as Record<string, unknown>;
    const domain =
      typeof qc.domain === 'string' && VALID_DOMAINS.has(qc.domain as DomainId)
        ? (qc.domain as DomainId)
        : 'math';
    const tier = qc.tier === 'challenge' ? 'challenge' : 'core';
    const attemptStatus =
      qc.attemptStatus === 'correct' || qc.attemptStatus === 'wrong'
        ? qc.attemptStatus
        : 'idle';

    questionContext = {
      domain,
      moduleId: typeof qc.moduleId === 'string' ? qc.moduleId.slice(0, 60) : 'skill-lab',
      moduleLabel: typeof qc.moduleLabel === 'string' ? qc.moduleLabel.slice(0, 80) : 'Skill Lab',
      contextKey: typeof qc.contextKey === 'string' ? qc.contextKey.slice(0, 100) : '',
      title: typeof qc.title === 'string' ? qc.title.slice(0, 120) : 'Skill Lab Check',
      prompt: typeof qc.prompt === 'string' ? qc.prompt.slice(0, 500) : '',
      unitLabel: typeof qc.unitLabel === 'string' ? qc.unitLabel.slice(0, 24) : '',
      tier,
      attemptStatus,
      studentGuess: typeof qc.studentGuess === 'string' ? qc.studentGuess.slice(0, 40) : '',
      hint: typeof qc.hint === 'string' ? qc.hint.slice(0, 300) : '',
      reasoningSteps: Array.isArray(qc.reasoningSteps)
        ? qc.reasoningSteps
            .filter((s): s is string => typeof s === 'string')
            .slice(0, 5)
            .map((s) => s.slice(0, 300))
        : [],
    };
  }

  return {
    data: {
      message,
      history,
      mentorMode,
      questionContext,
    },
  };
}

function validateBuddyGoalBody(body: unknown): {
  data?: StudyBuddyGoalProfile;
  error?: string;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }
  const raw = body as Record<string, unknown>;
  if (typeof raw.focusDomain !== 'string' || !VALID_DOMAINS.has(raw.focusDomain as DomainId)) {
    return { error: 'Invalid focusDomain value.' };
  }
  if (typeof raw.goalFocus !== 'string' || !VALID_GOAL_FOCUSES.has(raw.goalFocus as StudyGoalFocus)) {
    return { error: 'Invalid goalFocus value.' };
  }
  if (typeof raw.studyWindow !== 'string' || !VALID_STUDY_WINDOWS.has(raw.studyWindow as StudyWindow)) {
    return { error: 'Invalid studyWindow value.' };
  }
  if (
    typeof raw.weeklyTarget !== 'number' ||
    !Number.isInteger(raw.weeklyTarget) ||
    raw.weeklyTarget < 10 ||
    raw.weeklyTarget > 300
  ) {
    return { error: 'weeklyTarget must be a whole number between 10 and 300.' };
  }
  const studyNote = typeof raw.studyNote === 'string' ? raw.studyNote.trim().slice(0, 160) : '';
  const isLooking = typeof raw.isLooking === 'boolean' ? raw.isLooking : true;

  return {
    data: {
      focusDomain: raw.focusDomain as DomainId,
      goalFocus: raw.goalFocus as StudyGoalFocus,
      studyWindow: raw.studyWindow as StudyWindow,
      weeklyTarget: raw.weeklyTarget,
      studyNote,
      isLooking,
    },
  };
}

export interface ApiAppDependencies {
  verifyToken?: TokenVerifier;
  repo?: ProgressRepository;
  communityRepo?: CommunityRepository;
  studyBuddyRepo?: StudyBuddyRepository;
  communityTipsRepo?: CommunityTipsRepository;
  studyPartnerResponder?: StudyPartnerResponder;
}

function validateCreateCommunityTipBody(body: unknown): {
  data?: CreateCommunityTipInput;
  error?: string;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }
  const raw = body as Record<string, unknown>;
  const conceptId = typeof raw.conceptId === 'string' ? raw.conceptId.trim() : '';
  if (!conceptId || !findCommunityTipConcept(conceptId)) {
    return { error: 'Please select a valid Math or Science concept.' };
  }
  const tipText = typeof raw.tipText === 'string' ? raw.tipText : '';
  const check = validateOneSentenceTip(tipText);
  if (!check.ok) {
    return { error: check.error ?? 'Invalid community tip text.' };
  }
  return {
    data: {
      conceptId,
      tipText: check.normalized,
    },
  };
}

export function createApiRouter(deps: ApiAppDependencies = {}) {
  const router = express.Router();
  const verifyToken = deps.verifyToken ?? defaultTokenVerifier;
  const requireAuth = createRequireAuth(verifyToken);
  const repo = deps.repo ?? postgresProgressRepository;
  const communityRepo = deps.communityRepo ?? postgresCommunityRepository;
  const studyBuddyRepo = deps.studyBuddyRepo ?? postgresStudyBuddyRepository;
  const communityTipsRepo = deps.communityTipsRepo ?? postgresCommunityTipsRepository;
  const studyPartnerResponder = deps.studyPartnerResponder ?? generateStudyPartnerReply;

  // Public health endpoint (no DB probe on startup/healthcheck)
  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'compass-8' });
  });

  // Public Class 8 syllabus catalog endpoint
  router.get('/catalog', (_req, res) => {
    res.json({
      domains: Object.values(DOMAIN_META),
      topics: getAllTopicCatalog(),
    });
  });

  // Public sample question endpoint for REST consumers & integration tests
  router.get('/questions/sample', (req, res) => {
    const rawDomain = typeof req.query.domain === 'string' ? req.query.domain : 'math';
    if (!VALID_DOMAINS.has(rawDomain as DomainId)) {
      return res.status(400).json({ error: 'Invalid domain parameter.' });
    }
    const rawDiff = req.query.difficulty ? Number(req.query.difficulty) : 2;
    if (rawDiff !== 1 && rawDiff !== 2 && rawDiff !== 3) {
      return res.status(400).json({ error: 'Difficulty must be 1, 2, or 3.' });
    }

    const question = generateFreshQuestion(
      rawDomain as DomainId,
      rawDiff as DifficultyLevel,
      new Set()
    );
    return res.json({ question });
  });

  // Authenticated student progress retrieval
  router.get('/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const snapshot = await repo.getUserProgress(user.uid, user.email, user.name);
      return res.json(snapshot);
    } catch (error) {
      console.error('Failed to load progress:', error);
      return res.status(500).json({ error: 'Failed to load student progress.' });
    }
  });

  // Authenticated session persistence
  router.post('/sessions', requireAuth, async (req: AuthRequest, res) => {
    const validation = validateSessionBody(req.body);
    if (validation.error || !validation.data) {
      return res.status(400).json({ error: validation.error ?? 'Invalid request payload.' });
    }

    try {
      const user = req.user!;
      const snapshot = await repo.saveSession(user.uid, user.email, validation.data, user.name);
      return res.status(201).json(snapshot);
    } catch (error) {
      console.error('Failed to persist session:', error);
      return res.status(500).json({ error: 'Failed to save assessment session.' });
    }
  });

  // Authenticated student display name update
  router.patch('/profile', requireAuth, async (req: AuthRequest, res) => {
    const rawName = req.body?.displayName;
    if (typeof rawName !== 'string') {
      return res.status(400).json({ error: 'displayName must be a string.' });
    }
    const trimmed = rawName.trim();
    if (trimmed.length > 60) {
      return res.status(400).json({ error: 'displayName must be 60 characters or fewer.' });
    }

    try {
      const user = req.user!;
      const result = await repo.updateDisplayName(user.uid, user.email, trimmed);
      return res.json(result);
    } catch (error) {
      console.error('Failed to update profile:', error);
      return res.status(500).json({ error: 'Failed to update student profile.' });
    }
  });

  // Authenticated progress reset
  router.delete('/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const snapshot = await repo.resetProgress(user.uid, user.email);
      return res.json(snapshot);
    } catch (error) {
      console.error('Failed to reset progress:', error);
      return res.status(500).json({ error: 'Failed to reset student progress.' });
    }
  });

  // Publicly readable monthly Community Challenge board (enriches viewer status if Bearer token present)
  router.get('/community/challenges', async (req, res) => {
    const rawMonth = typeof req.query.month === 'string' ? req.query.month.trim() : '';
    const monthKey = rawMonth || getCurrentMonthKey();
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) {
      return res.status(400).json({ error: 'Invalid month format. Expected YYYY-MM.' });
    }

    let viewerUid: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        try {
          const verified = await verifyToken(token);
          viewerUid = verified.uid;
        } catch {
          // Proceed as public viewer if optional token is invalid/expired
        }
      }
    }

    try {
      const board = await communityRepo.getBoard(monthKey, viewerUid);
      return res.json(board);
    } catch (error) {
      console.error('Failed to load community challenges:', error);
      return res.status(500).json({ error: 'Failed to load community challenges.' });
    }
  });

  // Authenticated creation of a monthly collaborative goal or leaderboard challenge
  router.post('/community/challenges', requireAuth, async (req: AuthRequest, res) => {
    const validation = validateCreateChallengeBody(req.body);
    if (validation.error || !validation.data) {
      return res.status(400).json({ error: validation.error ?? 'Invalid challenge payload.' });
    }

    try {
      const user = req.user!;
      const challenge = await communityRepo.createChallenge(
        user.uid,
        user.email,
        validation.data,
        user.name
      );
      return res.status(201).json({ challenge });
    } catch (error) {
      console.error('Failed to create community challenge:', error);
      return res.status(500).json({ error: 'Failed to create community challenge.' });
    }
  });

  // Authenticated join challenge
  router.post('/community/challenges/:id/join', requireAuth, async (req: AuthRequest, res) => {
    const challengeId = Number(req.params.id);
    if (!Number.isInteger(challengeId) || challengeId <= 0) {
      return res.status(400).json({ error: 'Invalid challenge ID.' });
    }

    try {
      const user = req.user!;
      const board = await communityRepo.joinChallenge(
        user.uid,
        user.email,
        challengeId,
        user.name
      );
      return res.json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'CHALLENGE_NOT_FOUND') {
        return res.status(404).json({ error: 'Community challenge not found.' });
      }
      console.error('Failed to join community challenge:', error);
      return res.status(500).json({ error: 'Failed to join community challenge.' });
    }
  });

  // Authenticated leave challenge
  router.delete('/community/challenges/:id/join', requireAuth, async (req: AuthRequest, res) => {
    const challengeId = Number(req.params.id);
    if (!Number.isInteger(challengeId) || challengeId <= 0) {
      return res.status(400).json({ error: 'Invalid challenge ID.' });
    }

    try {
      const user = req.user!;
      const board = await communityRepo.leaveChallenge(user.uid, user.email, challengeId);
      return res.json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'CHALLENGE_NOT_FOUND') {
        return res.status(404).json({ error: 'Community challenge not found.' });
      }
      console.error('Failed to leave community challenge:', error);
      return res.status(500).json({ error: 'Failed to leave community challenge.' });
    }
  });

  // Study Buddy board (public opted-in match preview or personalized matches when signed in)
  router.get('/community/buddies', async (req, res) => {
    let viewerUid: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        try {
          const verified = await verifyToken(token);
          viewerUid = verified.uid;
        } catch {
          // Proceed as public viewer if token is invalid/expired
        }
      }
    }

    try {
      const board = await studyBuddyRepo.getBuddyBoard(viewerUid);
      return res.json(board);
    } catch (error) {
      console.error('Failed to load study buddy board:', error);
      return res.status(500).json({ error: 'Failed to load study buddy matches.' });
    }
  });

  // Save or update student's Study Buddy learning goal profile
  router.put('/community/buddies/goal', requireAuth, async (req: AuthRequest, res) => {
    const validation = validateBuddyGoalBody(req.body);
    if (validation.error || !validation.data) {
      return res.status(400).json({ error: validation.error ?? 'Invalid study goal payload.' });
    }

    try {
      const user = req.user!;
      const board = await studyBuddyRepo.upsertGoalProfile(
        user.uid,
        user.email,
        validation.data,
        user.name
      );
      return res.json(board);
    } catch (error) {
      console.error('Failed to update study buddy goal:', error);
      return res.status(500).json({ error: 'Failed to save your study goal.' });
    }
  });

  // Pair with a matched Study Buddy for a collaborative study session
  router.post('/community/buddies/pair', requireAuth, async (req: AuthRequest, res) => {
    const rawTarget = req.body?.targetProfileId;
    if (typeof rawTarget !== 'number' || !Number.isInteger(rawTarget) || rawTarget <= 0) {
      return res.status(400).json({ error: 'targetProfileId must be a valid positive integer.' });
    }
    const rawSharedTarget = req.body?.sharedTargetQuestions;
    const sharedTarget =
      typeof rawSharedTarget === 'number' &&
      Number.isInteger(rawSharedTarget) &&
      rawSharedTarget >= 10 &&
      rawSharedTarget <= 300
        ? rawSharedTarget
        : undefined;

    try {
      const user = req.user!;
      const board = await studyBuddyRepo.pairWithBuddy(
        user.uid,
        user.email,
        rawTarget,
        sharedTarget,
        user.name
      );
      return res.status(201).json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'BUDDY_NOT_FOUND') {
        return res.status(404).json({ error: 'Study buddy profile not found.' });
      }
      if (error instanceof Error && error.message === 'CANNOT_PAIR_SELF') {
        return res.status(400).json({ error: 'You cannot pair with your own profile.' });
      }
      console.error('Failed to pair study buddies:', error);
      return res.status(500).json({ error: 'Failed to create study buddy pair.' });
    }
  });

  // End an active Study Buddy session pairing
  router.delete('/community/buddies/pair/:id', requireAuth, async (req: AuthRequest, res) => {
    const pairId = Number(req.params.id);
    if (!Number.isInteger(pairId) || pairId <= 0) {
      return res.status(400).json({ error: 'Invalid pairing ID.' });
    }

    try {
      const user = req.user!;
      const board = await studyBuddyRepo.endPairing(user.uid, user.email, pairId);
      return res.json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'PAIRING_NOT_FOUND') {
        return res.status(404).json({ error: 'Study buddy pairing not found.' });
      }
      if (error instanceof Error && error.message === 'PAIRING_FORBIDDEN') {
        return res.status(403).json({ error: 'You do not have permission to end this pairing.' });
      }
      console.error('Failed to end study buddy pairing:', error);
      return res.status(500).json({ error: 'Failed to end study buddy pairing.' });
    }
  });

  // Post a collaborative check-in note inside an active Study Buddy pairing
  router.post(
    '/community/buddies/pair/:id/checkins',
    requireAuth,
    async (req: AuthRequest, res) => {
      const pairId = Number(req.params.id);
      if (!Number.isInteger(pairId) || pairId <= 0) {
        return res.status(400).json({ error: 'Invalid pairing ID.' });
      }
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!message || message.length > 200) {
        return res
          .status(400)
          .json({ error: 'Check-in note must be between 1 and 200 characters.' });
      }

      try {
        const user = req.user!;
        const board = await studyBuddyRepo.postCheckin(
          user.uid,
          user.email,
          pairId,
          message,
          user.name
        );
        return res.status(201).json(board);
      } catch (error) {
        if (error instanceof Error && error.message === 'PAIRING_NOT_FOUND') {
          return res.status(404).json({ error: 'Active study buddy pairing not found.' });
        }
        if (error instanceof Error && error.message === 'PAIRING_FORBIDDEN') {
          return res
            .status(403)
            .json({ error: 'You do not have permission to post to this pairing.' });
        }
        console.error('Failed to post buddy check-in:', error);
        return res.status(500).json({ error: 'Failed to post study check-in.' });
      }
    }
  );

  // Community Tips & Memory Hacks board (publicly readable, enriched when signed in)
  router.get('/community/tips', async (req, res) => {
    let viewerUid: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        try {
          const verified = await verifyToken(token);
          viewerUid = verified.uid;
        } catch {
          // Proceed as public viewer if optional token is invalid/expired
        }
      }
    }

    try {
      const board = await communityTipsRepo.listTips(viewerUid);
      return res.json(board);
    } catch (error) {
      console.error('Failed to load community tips:', error);
      return res.status(500).json({ error: 'Failed to load community tips.' });
    }
  });

  // Submit a 1-sentence quick trick or memory hack for a Math or Science concept
  router.post('/community/tips', requireAuth, async (req: AuthRequest, res) => {
    const validation = validateCreateCommunityTipBody(req.body);
    if (validation.error || !validation.data) {
      return res.status(400).json({ error: validation.error ?? 'Invalid tip payload.' });
    }

    try {
      const user = req.user!;
      const board = await communityTipsRepo.createTip(
        user.uid,
        user.email,
        validation.data,
        user.name
      );
      return res.status(201).json(board);
    } catch (error) {
      if (error instanceof Error && (error.message === 'INVALID_CONCEPT' || error.message === 'INVALID_TIP_TEXT')) {
        return res.status(400).json({ error: 'Invalid concept or 1-sentence tip format.' });
      }
      console.error('Failed to submit community tip:', error);
      return res.status(500).json({ error: 'Failed to submit community tip.' });
    }
  });

  // Toggle helpful vote on a community tip
  router.post('/community/tips/:id/vote', requireAuth, async (req: AuthRequest, res) => {
    const tipId = Number(req.params.id);
    if (!Number.isInteger(tipId) || tipId <= 0) {
      return res.status(400).json({ error: 'Invalid tip ID.' });
    }

    try {
      const user = req.user!;
      const board = await communityTipsRepo.toggleVote(user.uid, user.email, tipId, user.name);
      return res.json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'TIP_NOT_FOUND') {
        return res.status(404).json({ error: 'Community tip not found.' });
      }
      console.error('Failed to toggle community tip vote:', error);
      return res.status(500).json({ error: 'Failed to record vote.' });
    }
  });

  // Delete an authored community tip
  router.delete('/community/tips/:id', requireAuth, async (req: AuthRequest, res) => {
    const tipId = Number(req.params.id);
    if (!Number.isInteger(tipId) || tipId <= 0) {
      return res.status(400).json({ error: 'Invalid tip ID.' });
    }

    try {
      const user = req.user!;
      const board = await communityTipsRepo.deleteTip(user.uid, user.email, tipId);
      return res.json(board);
    } catch (error) {
      if (error instanceof Error && error.message === 'TIP_NOT_FOUND') {
        return res.status(404).json({ error: 'Community tip not found.' });
      }
      if (error instanceof Error && error.message === 'TIP_FORBIDDEN') {
        return res.status(403).json({ error: 'You can only remove tips that you authored.' });
      }
      console.error('Failed to delete community tip:', error);
      return res.status(500).json({ error: 'Failed to delete community tip.' });
    }
  });

  // Skill Lab Study Partner AI assistant (server-side Gemini proxy)
  router.post('/study-partner', async (req, res) => {
    const validation = validateStudyPartnerBody(req.body);
    if (validation.error || !validation.data) {
      return res.status(400).json({ error: validation.error ?? 'Invalid Study Partner payload.' });
    }

    try {
      const result = await studyPartnerResponder(validation.data);
      return res.json(result);
    } catch (error) {
      if (error instanceof StudyPartnerHttpError) {
        return res.status(error.status).json({ error: error.message });
      }
      console.error('Study Partner AI error:', error);
      return res
        .status(500)
        .json({ error: 'Study Partner encountered an unexpected error. Please try again.' });
    }
  });

  return router;
}

export function createApiApp(deps: ApiAppDependencies = {}) {
  const app = express();
  app.use(express.json({ limit: '512kb' }));
  app.use('/api', createApiRouter(deps));
  return app;
}
