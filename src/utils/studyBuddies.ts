import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude.ts';
import { getWeakestDomain } from './storage.ts';

export type StudyGoalFocus = 'accuracy' | 'speed' | 'consistency' | 'olympiad';
export type StudyWindow = 'morning' | 'afternoon' | 'evening' | 'weekend';

export interface StudyBuddyGoalProfile {
  focusDomain: DomainId;
  goalFocus: StudyGoalFocus;
  studyWindow: StudyWindow;
  weeklyTarget: number;
  studyNote: string;
  isLooking: boolean;
}

export interface StudyBuddyCandidate {
  profileId: number;
  displayName: string;
  focusDomain: DomainId;
  goalFocus: StudyGoalFocus;
  studyWindow: StudyWindow;
  weeklyTarget: number;
  studyNote: string;
  weeklySolved: number;
  matchScore: number;
  matchReasons: string[];
  pairStatus: 'none' | 'paired';
}

export interface StudyBuddySessionNote {
  id: number;
  authorName: string;
  isMine: boolean;
  message: string;
  createdAt: number;
}

export interface StudyBuddySessionPair {
  pairId: number;
  partnerName: string;
  focusDomain: DomainId;
  goalFocus: StudyGoalFocus;
  studyWindow: StudyWindow;
  sessionTitle: string;
  sharedTargetQuestions: number;
  mySessionSolved: number;
  partnerSessionSolved: number;
  startedAt: number;
  notes: StudyBuddySessionNote[];
}

export interface StudyBuddyBoardData {
  myProfile: StudyBuddyGoalProfile | null;
  activePairs: StudyBuddySessionPair[];
  candidates: StudyBuddyCandidate[];
  totalOptedInCount: number;
}

export const GOAL_FOCUS_LABELS: Record<StudyGoalFocus, string> = {
  accuracy: 'Build 85%+ Accuracy',
  speed: 'Faster Mental Speed',
  consistency: 'Daily Study Habit',
  olympiad: 'Olympiad Depth',
};

export const STUDY_WINDOW_LABELS: Record<StudyWindow, string> = {
  morning: 'Morning (6–10 AM)',
  afternoon: 'Afternoon (2–6 PM)',
  evening: 'Evening (6–9 PM)',
  weekend: 'Weekend Deep Work',
};

const GUEST_BUDDY_GOAL_KEY = 'compass8_study_buddy_goal_v1';

export function suggestDefaultBuddyGoal(progress: StudentProgress): StudyBuddyGoalProfile {
  const weakest = getWeakestDomain(progress) ?? 'math';
  const goalFocus: StudyGoalFocus =
    progress.totalSolved > 0 && progress.totalCorrect / Math.max(1, progress.totalSolved) >= 0.85
      ? 'olympiad'
      : 'accuracy';

  return {
    focusDomain: weakest,
    goalFocus,
    studyWindow: 'evening',
    weeklyTarget: 40,
    studyNote: `Focusing on ${DOMAIN_META[weakest].shortName} practice checks this week.`,
    isLooking: true,
  };
}

export function computeBuddyCompatibility(
  mine: StudyBuddyGoalProfile,
  peer: StudyBuddyGoalProfile
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (mine.focusDomain === peer.focusDomain) {
    score += 40;
    reasons.push(`Shared subject: ${DOMAIN_META[peer.focusDomain].shortName}`);
  }

  if (mine.goalFocus === peer.goalFocus) {
    score += 25;
    reasons.push(`Same goal: ${GOAL_FOCUS_LABELS[peer.goalFocus]}`);
  }

  if (mine.studyWindow === peer.studyWindow) {
    score += 20;
    reasons.push(`Matches ${STUDY_WINDOW_LABELS[peer.studyWindow]}`);
  }

  const targetDiff = Math.abs(mine.weeklyTarget - peer.weeklyTarget);
  const targetScore = Math.max(
    0,
    Math.round(15 * (1 - Math.min(1, targetDiff / 60)))
  );
  score += targetScore;
  if (targetDiff <= 15) {
    reasons.push(`Similar pace (${peer.weeklyTarget} Qs/wk)`);
  }

  if (reasons.length === 0) {
    reasons.push(`Active in ${DOMAIN_META[peer.focusDomain].shortName}`);
  }

  return {
    score: Math.min(100, Math.max(5, score)),
    reasons,
  };
}

export function rankBuddyCandidates(
  mine: StudyBuddyGoalProfile | null,
  peers: Array<
    StudyBuddyGoalProfile & {
      profileId: number;
      displayName: string;
      weeklySolved: number;
      pairStatus: 'none' | 'paired';
    }
  >
): StudyBuddyCandidate[] {
  const reference: StudyBuddyGoalProfile = mine ?? {
    focusDomain: 'math',
    goalFocus: 'accuracy',
    studyWindow: 'evening',
    weeklyTarget: 40,
    studyNote: '',
    isLooking: true,
  };

  return peers
    .filter((p) => p.isLooking || p.pairStatus === 'paired')
    .map((peer) => {
      const { score, reasons } = computeBuddyCompatibility(reference, peer);
      return {
        profileId: peer.profileId,
        displayName: peer.displayName,
        focusDomain: peer.focusDomain,
        goalFocus: peer.goalFocus,
        studyWindow: peer.studyWindow,
        weeklyTarget: peer.weeklyTarget,
        studyNote: peer.studyNote,
        weeklySolved: peer.weeklySolved,
        matchScore: score,
        matchReasons: reasons,
        pairStatus: peer.pairStatus,
      };
    })
    .sort((a, b) => {
      if (a.pairStatus !== b.pairStatus) {
        return a.pairStatus === 'paired' ? -1 : 1;
      }
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return b.weeklySolved - a.weeklySolved;
    });
}

export function loadGuestBuddyGoal(fallback: StudyBuddyGoalProfile): StudyBuddyGoalProfile {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(GUEST_BUDDY_GOAL_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StudyBuddyGoalProfile>;
    return {
      focusDomain:
        parsed.focusDomain && ['math', 'mental', 'science', 'social'].includes(parsed.focusDomain)
          ? parsed.focusDomain
          : fallback.focusDomain,
      goalFocus:
        parsed.goalFocus &&
        ['accuracy', 'speed', 'consistency', 'olympiad'].includes(parsed.goalFocus)
          ? parsed.goalFocus
          : fallback.goalFocus,
      studyWindow:
        parsed.studyWindow &&
        ['morning', 'afternoon', 'evening', 'weekend'].includes(parsed.studyWindow)
          ? parsed.studyWindow
          : fallback.studyWindow,
      weeklyTarget:
        typeof parsed.weeklyTarget === 'number' && Number.isFinite(parsed.weeklyTarget)
          ? Math.min(300, Math.max(10, Math.round(parsed.weeklyTarget)))
          : fallback.weeklyTarget,
      studyNote: typeof parsed.studyNote === 'string' ? parsed.studyNote.slice(0, 160) : fallback.studyNote,
      isLooking: typeof parsed.isLooking === 'boolean' ? parsed.isLooking : true,
    };
  } catch {
    return fallback;
  }
}

export function saveGuestBuddyGoal(goal: StudyBuddyGoalProfile): StudyBuddyGoalProfile {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(GUEST_BUDDY_GOAL_KEY, JSON.stringify(goal));
    }
  } catch {
    // Ignore storage quota errors
  }
  return goal;
}
