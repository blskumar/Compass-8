import { AnswerAttempt, DomainId, StudentProgress, TestMode } from '../types/aptitude';
import type {
  CommunityBoardResponse,
  CommunityChallenge,
  CreateChallengeInput,
} from '../utils/communityChallenges';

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
