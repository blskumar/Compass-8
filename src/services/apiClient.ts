import { AnswerAttempt, DomainId, StudentProgress, TestMode } from '../types/aptitude';
import type {
  CommunityBoardResponse,
  CommunityChallenge,
  CreateChallengeInput,
} from '../utils/communityChallenges';
import type {
  StudyBuddyBoardData,
  StudyBuddyGoalProfile,
} from '../utils/studyBuddies';
import type {
  StudyPartnerRequestPayload,
  StudyPartnerResponsePayload,
} from '../utils/studyPartner';
import type {
  CommunityTipsResponse,
  CreateCommunityTipInput,
} from '../utils/communityTips';

export interface CloudProgressResponse {
  studentName: string;
  progress: StudentProgress;
}

async function authorizedFetch<T>(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = 'Request failed';
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function fetchCloudProgress(token: string): Promise<CloudProgressResponse> {
  return authorizedFetch<CloudProgressResponse>('/api/progress', token, { method: 'GET' });
}

export async function postCompletedSession(
  token: string,
  mode: TestMode,
  attempts: AnswerAttempt[],
  focusDomain?: DomainId
): Promise<CloudProgressResponse> {
  const payload = {
    clientSessionId: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    focusDomain,
    attempts: attempts.map((att) => ({
      questionId: att.questionId,
      domain: att.domain,
      topic: att.topic,
      axis: att.axis,
      difficulty: att.difficulty,
      selectedIndex: att.selectedIndex,
      correctIndex: att.correctIndex,
      isCorrect: att.isCorrect,
      timeSeconds: att.timeSeconds,
      targetSeconds: att.targetSeconds,
      usedHint: att.usedHint,
    })),
  };

  return authorizedFetch<CloudProgressResponse>('/api/sessions', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCloudProfileName(
  token: string,
  displayName: string
): Promise<{ studentName: string }> {
  return authorizedFetch<{ studentName: string }>('/api/profile', token, {
    method: 'PATCH',
    body: JSON.stringify({ displayName }),
  });
}

export async function clearCloudProgress(token: string): Promise<CloudProgressResponse> {
  return authorizedFetch<CloudProgressResponse>('/api/progress', token, { method: 'DELETE' });
}

export async function fetchCommunityChallenges(
  token?: string | null,
  monthKey?: string
): Promise<CommunityBoardResponse> {
  const query = monthKey ? `?month=${encodeURIComponent(monthKey)}` : '';
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api/community/challenges${query}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error('Could not load community challenges');
  }
  return (await response.json()) as CommunityBoardResponse;
}

export async function joinCommunityChallenge(
  token: string,
  challengeId: number
): Promise<CommunityBoardResponse> {
  return authorizedFetch<CommunityBoardResponse>(
    `/api/community/challenges/${challengeId}/join`,
    token,
    { method: 'POST' }
  );
}

export async function leaveCommunityChallenge(
  token: string,
  challengeId: number
): Promise<CommunityBoardResponse> {
  return authorizedFetch<CommunityBoardResponse>(
    `/api/community/challenges/${challengeId}/join`,
    token,
    { method: 'DELETE' }
  );
}

export async function createCommunityChallenge(
  token: string,
  input: CreateChallengeInput
): Promise<{ challenge: CommunityChallenge }> {
  return authorizedFetch<{ challenge: CommunityChallenge }>('/api/community/challenges', token, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function askStudyPartner(
  payload: StudyPartnerRequestPayload
): Promise<StudyPartnerResponsePayload> {
  const response = await fetch('/api/study-partner', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'Study Partner could not answer right now.';
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  return (await response.json()) as StudyPartnerResponsePayload;
}

export async function fetchStudyBuddyBoard(
  token?: string | null
): Promise<StudyBuddyBoardData> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch('/api/community/buddies', {
    method: 'GET',
    headers,
  });
  if (!response.ok) {
    throw new Error('Could not load Study Buddy matches');
  }
  return (await response.json()) as StudyBuddyBoardData;
}

export async function saveStudyBuddyGoal(
  token: string,
  goal: StudyBuddyGoalProfile
): Promise<StudyBuddyBoardData> {
  return authorizedFetch<StudyBuddyBoardData>('/api/community/buddies/goal', token, {
    method: 'PUT',
    body: JSON.stringify(goal),
  });
}

export async function pairStudyBuddy(
  token: string,
  targetProfileId: number,
  sharedTargetQuestions?: number
): Promise<StudyBuddyBoardData> {
  return authorizedFetch<StudyBuddyBoardData>('/api/community/buddies/pair', token, {
    method: 'POST',
    body: JSON.stringify({ targetProfileId, sharedTargetQuestions }),
  });
}

export async function endStudyBuddyPair(
  token: string,
  pairId: number
): Promise<StudyBuddyBoardData> {
  return authorizedFetch<StudyBuddyBoardData>(`/api/community/buddies/pair/${pairId}`, token, {
    method: 'DELETE',
  });
}

export async function postStudyBuddyCheckin(
  token: string,
  pairId: number,
  message: string
): Promise<StudyBuddyBoardData> {
  return authorizedFetch<StudyBuddyBoardData>(
    `/api/community/buddies/pair/${pairId}/checkins`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({ message }),
    }
  );
}

export async function fetchCommunityTips(token?: string | null): Promise<CommunityTipsResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch('/api/community/tips', {
    method: 'GET',
    headers,
  });
  if (!response.ok) {
    throw new Error('Could not load Community Tips');
  }
  return (await response.json()) as CommunityTipsResponse;
}

export async function submitCommunityTip(
  token: string,
  input: CreateCommunityTipInput
): Promise<CommunityTipsResponse> {
  return authorizedFetch<CommunityTipsResponse>('/api/community/tips', token, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function toggleCommunityTipVote(
  token: string,
  tipId: number
): Promise<CommunityTipsResponse> {
  return authorizedFetch<CommunityTipsResponse>(`/api/community/tips/${tipId}/vote`, token, {
    method: 'POST',
  });
}

export async function deleteCommunityTip(
  token: string,
  tipId: number
): Promise<CommunityTipsResponse> {
  return authorizedFetch<CommunityTipsResponse>(`/api/community/tips/${tipId}`, token, {
    method: 'DELETE',
  });
}

