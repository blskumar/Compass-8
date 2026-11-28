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

const VALID_DOMAINS = new Set<DomainId>(['math', 'mental', 'science', 'social']);
const VALID_MODES = new Set<TestMode>(['diagnostic', 'domain', 'sprint']);
const VALID_AXES = new Set<SkillAxis>([
  'quantitative',
  'geometryAlgebra',
  'logicalPatterns',
  'mentalSpeed',
  'scientificInquiry',
  'socialData',
]);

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

export interface ApiAppDependencies {
  verifyToken?: TokenVerifier;
  repo?: ProgressRepository;
}

export function createApiRouter(deps: ApiAppDependencies = {}) {
  const router = express.Router();
  const requireAuth = createRequireAuth(deps.verifyToken ?? defaultTokenVerifier);
  const repo = deps.repo ?? postgresProgressRepository;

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

  return router;
}

export function createApiApp(deps: ApiAppDependencies = {}) {
  const app = express();
  app.use(express.json({ limit: '512kb' }));
  app.use('/api', createApiRouter(deps));
  return app;
}
