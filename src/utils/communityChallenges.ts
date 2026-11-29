import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude.ts';

export type ChallengeKind = 'collaborative' | 'leaderboard';

export interface CommunityLeaderboardEntry {
  rank: number;
  memberKey: string;
  displayName: string;
  questionsSolved: number;
  correctCount: number;
  accuracy: number | null;
  isCurrentUser: boolean;
  joinedAt: number;
}

export interface CommunityChallenge {
  id: number;
  slug: string;
  monthKey: string;
  title: string;
  description: string;
  kind: ChallengeKind;
  domain: DomainId;
  targetQuestions: number;
  memberCount: number;
  communitySolved: number;
  mySolved: number;
  joinedByMe: boolean;
  isCustom: boolean;
  leaderboard: CommunityLeaderboardEntry[];
}

export interface CommunityBoardResponse {
  monthKey: string;
  monthLabel: string;
  challenges: CommunityChallenge[];
}

export interface CreateChallengeInput {
  title: string;
  description: string;
  kind: ChallengeKind;
  domain: DomainId;
  targetQuestions: number;
}

export interface CuratedChallengeTemplate {
  slug: string;
  title: string;
  description: string;
  kind: ChallengeKind;
  domain: DomainId;
  targetQuestions: number;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const GUEST_JOINS_STORAGE_KEY = 'compass8_community_guest_joins_v1';

export function getCurrentMonthKey(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const monthName = MONTH_NAMES[monthIndex] ?? match[2];
  return `${monthName} ${year}`;
}

export function getMonthDateBounds(monthKey: string): { start: Date; end: Date } {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start, end };
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  return {
    start: new Date(year, monthIndex, 1),
    end: new Date(year, monthIndex + 1, 1),
  };
}

export function buildCuratedMonthlyChallengeTemplates(
  monthKey: string
): CuratedChallengeTemplate[] {
  const monthOnly = formatMonthLabel(monthKey).split(' ')[0];
  return [
    {
      slug: 'monthly-math-collaborative-200',
      title: `${monthOnly} Quantitative Commons`,
      description:
        'Work together as a ScholarQuest cohort to solve 200 Mathematics questions across ratios, percentages, and algebra.',
      kind: 'collaborative',
      domain: 'math',
      targetQuestions: 200,
    },
    {
      slug: 'monthly-mental-leaderboard-40',
      title: `${monthOnly} Logic & Speed Ladder`,
      description:
        'Join the monthly Mental Ability leaderboard and aim for at least 40 solved reasoning & sprint problems.',
      kind: 'leaderboard',
      domain: 'mental',
      targetQuestions: 40,
    },
    {
      slug: 'monthly-science-collaborative-150',
      title: `${monthOnly} Science Inquiry Drive`,
      description:
        'Collaborate to log 150 Science questions covering force, pressure, light reflection, and wave mechanics.',
      kind: 'collaborative',
      domain: 'science',
      targetQuestions: 150,
    },
    {
      slug: 'monthly-social-leaderboard-30',
      title: `${monthOnly} Atlas & Civics Challenge`,
      description:
        'Climb the monthly Social & Data Analysis leaderboard by completing 30 map-scale, longitude, and civics problems.',
      kind: 'leaderboard',
      domain: 'social',
      targetQuestions: 30,
    },
  ];
}

export function buildDefaultGuestBoard(monthKey: string = getCurrentMonthKey()): CommunityBoardResponse {
  const templates = buildCuratedMonthlyChallengeTemplates(monthKey);
  return {
    monthKey,
    monthLabel: formatMonthLabel(monthKey),
    challenges: templates.map((tpl, idx) => ({
      id: -(idx + 1),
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
    })),
  };
}

export function getMonthlyDomainSolvedFromProgress(
  progress: StudentProgress,
  domain: DomainId,
  monthKey: string = getCurrentMonthKey()
): { solved: number; correct: number; accuracy: number | null } {
  const { start, end } = getMonthDateBounds(monthKey);
  const startMs = start.getTime();
  const endMs = end.getTime();

  let solved = 0;
  let correct = 0;

  for (const sess of progress.sessions) {
    if (sess.timestamp < startMs || sess.timestamp >= endMs) continue;
    const domStat = sess.domainBreakdown[domain];
    if (domStat && domStat.total > 0) {
      solved += domStat.total;
      correct += domStat.correct;
    } else if (sess.focusDomain === domain) {
      solved += sess.totalQuestions;
      correct += sess.correctCount;
    }
  }

  return {
    solved,
    correct,
    accuracy: solved > 0 ? Math.round((correct / solved) * 100) : null,
  };
}

export function loadGuestJoinedSlugs(monthKey: string = getCurrentMonthKey()): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(`${GUEST_JOINS_STORAGE_KEY}:${monthKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function saveGuestJoinedSlugs(
  slugs: string[],
  monthKey: string = getCurrentMonthKey()
): string[] {
  const unique = Array.from(new Set(slugs));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(`${GUEST_JOINS_STORAGE_KEY}:${monthKey}`, JSON.stringify(unique));
    }
  } catch {
    // Ignore storage quota errors
  }
  return unique;
}

export function applyGuestProgressToBoard(
  board: CommunityBoardResponse,
  progress: StudentProgress,
  guestJoinedSlugs: string[],
  guestLabel = 'You (Local)'
): CommunityBoardResponse {
  const joinedSet = new Set(guestJoinedSlugs);

  return {
    ...board,
    challenges: board.challenges.map((challenge) => {
      if (!joinedSet.has(challenge.slug)) return challenge;

      const localStats = getMonthlyDomainSolvedFromProgress(
        progress,
        challenge.domain,
        board.monthKey
      );
      const guestEntry: CommunityLeaderboardEntry = {
        rank: 1,
        memberKey: 'guest-local',
        displayName: guestLabel,
        questionsSolved: localStats.solved,
        correctCount: localStats.correct,
        accuracy: localStats.accuracy,
        isCurrentUser: true,
        joinedAt: Date.now(),
      };

      const mergedLeaderboard = [...challenge.leaderboard, guestEntry]
        .sort((a, b) => {
          if (b.questionsSolved !== a.questionsSolved) return b.questionsSolved - a.questionsSolved;
          return b.correctCount - a.correctCount;
        })
        .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

      return {
        ...challenge,
        memberCount: challenge.memberCount + 1,
        communitySolved: challenge.communitySolved + localStats.solved,
        mySolved: localStats.solved,
        joinedByMe: true,
        leaderboard: mergedLeaderboard,
      };
    }),
  };
}

export function getChallengeProgressPercent(challenge: CommunityChallenge): number {
  const current =
    challenge.kind === 'collaborative' ? challenge.communitySolved : challenge.mySolved;
  return Math.min(100, Math.round((current / Math.max(1, challenge.targetQuestions)) * 100));
}

export function getDomainDisplayName(domain: DomainId): string {
  return DOMAIN_META[domain].shortName;
}
