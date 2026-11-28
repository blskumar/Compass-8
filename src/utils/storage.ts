import { AnswerAttempt, DomainId, SessionRecord, SkillAxis, StudentProgress, TestMode } from '../types/aptitude';

const STORAGE_KEY = 'compass8_student_progress_v1';

export function getInitialProgress(): StudentProgress {
  return {
    totalSolved: 0,
    totalCorrect: 0,
    bestSprintScore: 0,
    streakDays: 0,
    lastActiveDate: '',
    topicStats: {},
    sessions: [],
  };
}

export function loadProgress(): StudentProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      ...getInitialProgress(),
      ...parsed,
      topicStats: parsed.topicStats ?? {},
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return getInitialProgress();
  }
}

export function saveProgress(progress: StudentProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetProgressStorage(): StudentProgress {
  const fresh = getInitialProgress();
  saveProgress(fresh);
  return fresh;
}

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function computeUpdatedProgress(
  current: StudentProgress,
  mode: TestMode,
  attempts: AnswerAttempt[],
  focusDomain?: DomainId,
  classTrack?: import('../types/aptitude').ClassTrackId
): StudentProgress {
  if (attempts.length === 0) return current;

  const today = getTodayKey();
  const nextTopicStats = { ...current.topicStats };
  const domainBreakdown: SessionRecord['domainBreakdown'] = {};

  let correctCount = 0;
  let totalTime = 0;

  for (const att of attempts) {
    if (att.isCorrect) correctCount += 1;
    totalTime += att.timeSeconds;

    const existingDomain = domainBreakdown[att.domain] ?? { correct: 0, total: 0, avgSeconds: 0 };
    const newTotal = existingDomain.total + 1;
    const newCorrect = existingDomain.correct + (att.isCorrect ? 1 : 0);
    const prevSum = existingDomain.avgSeconds * existingDomain.total;
    domainBreakdown[att.domain] = {
      correct: newCorrect,
      total: newTotal,
      avgSeconds: Math.round((prevSum + att.timeSeconds) / newTotal),
    };

    const key = `${att.domain}::${att.topic}`;
    const prevStat = nextTopicStats[key];
    nextTopicStats[key] = {
      topic: att.topic,
      domain: att.domain,
      axis: att.axis,
      grade: att.grade ?? prevStat?.grade,
      attempts: (prevStat?.attempts ?? 0) + 1,
      correct: (prevStat?.correct ?? 0) + (att.isCorrect ? 1 : 0),
      totalSeconds: (prevStat?.totalSeconds ?? 0) + att.timeSeconds,
      targetSecondsTotal: (prevStat?.targetSecondsTotal ?? 0) + att.targetSeconds,
      lastPracticed: Date.now(),
    };
  }

  let nextStreak = current.streakDays;
  if (current.lastActiveDate !== today) {
    if (!current.lastActiveDate) {
      nextStreak = 1;
    } else {
      const prevDate = new Date(`${current.lastActiveDate}T00:00:00`);
      const currDate = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      nextStreak = diffDays === 1 ? current.streakDays + 1 : 1;
    }
  }

  const sessionRecord: SessionRecord = {
    id: `sess-${Date.now()}`,
    timestamp: Date.now(),
    mode,
    classTrack,
    focusDomain,
    totalQuestions: attempts.length,
    correctCount,
    accuracy: Math.round((correctCount / attempts.length) * 100),
    avgSeconds: Math.round(totalTime / attempts.length),
    domainBreakdown,
  };

  return {
    totalSolved: current.totalSolved + attempts.length,
    totalCorrect: current.totalCorrect + correctCount,
    bestSprintScore:
      mode === 'sprint' ? Math.max(current.bestSprintScore, correctCount) : current.bestSprintScore,
    streakDays: nextStreak,
    lastActiveDate: today,
    topicStats: nextTopicStats,
    sessions: [sessionRecord, ...current.sessions].slice(0, 20),
  };
}

export function recordCompletedSession(
  current: StudentProgress,
  mode: TestMode,
  attempts: AnswerAttempt[],
  focusDomain?: DomainId,
  classTrack?: import('../types/aptitude').ClassTrackId
): StudentProgress {
  if (attempts.length === 0) return current;
  const nextProgress = computeUpdatedProgress(current, mode, attempts, focusDomain, classTrack);
  saveProgress(nextProgress);
  return nextProgress;
}

export function getDomainMetrics(progress: StudentProgress, domain: DomainId) {
  const stats = Object.values(progress.topicStats).filter((s) => s.domain === domain);
  const attempts = stats.reduce((acc, s) => acc + s.attempts, 0);
  const correct = stats.reduce((acc, s) => acc + s.correct, 0);
  const totalSec = stats.reduce((acc, s) => acc + s.totalSeconds, 0);
  return {
    attempts,
    correct,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    avgSeconds: attempts > 0 ? Math.round(totalSec / attempts) : null,
    topicsCovered: stats.length,
  };
}

export function getAxisScores(progress: StudentProgress): Record<SkillAxis, { score: number; attempts: number }> {
  const axes: SkillAxis[] = [
    'quantitative',
    'geometryAlgebra',
    'logicalPatterns',
    'mentalSpeed',
    'scientificInquiry',
    'socialData',
  ];

  const result = {} as Record<SkillAxis, { score: number; attempts: number }>;

  for (const axis of axes) {
    if (axis === 'mentalSpeed') {
      // Speed score combines accuracy and pace relative to targetSeconds across all attempts
      const all = Object.values(progress.topicStats);
      const totalAttempts = all.reduce((sum, s) => sum + s.attempts, 0);
      if (totalAttempts === 0) {
        result[axis] = { score: 0, attempts: 0 };
      } else {
        const totalSec = all.reduce((sum, s) => sum + s.totalSeconds, 0);
        const targetSec = all.reduce((sum, s) => sum + s.targetSecondsTotal, 0);
        const totalCorrect = all.reduce((sum, s) => sum + s.correct, 0);
        const accuracyRatio = totalCorrect / totalAttempts;
        const paceRatio = Math.min(1.15, targetSec / Math.max(totalSec, 1));
        result[axis] = {
          score: Math.min(100, Math.round(accuracyRatio * paceRatio * 95)),
          attempts: totalAttempts,
        };
      }
      continue;
    }

    const matching = Object.values(progress.topicStats).filter((s) => s.axis === axis);
    const attempts = matching.reduce((sum, s) => sum + s.attempts, 0);
    const correct = matching.reduce((sum, s) => sum + s.correct, 0);
    result[axis] = {
      score: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
      attempts,
    };
  }

  return result;
}

export type SpeedAccuracyQuadrant = 'Mastered' | 'Accurate · Build Speed' | 'Rushed · Check Steps' | 'Needs Concept Review';

export function classifyQuadrant(accuracyPct: number, avgSeconds: number, targetSeconds: number): SpeedAccuracyQuadrant {
  const isAccurate = accuracyPct >= 75;
  const isFast = avgSeconds <= targetSeconds * 1.15;
  if (isAccurate && isFast) return 'Mastered';
  if (isAccurate && !isFast) return 'Accurate · Build Speed';
  if (!isAccurate && isFast) return 'Rushed · Check Steps';
  return 'Needs Concept Review';
}

export function getWeakestDomain(progress: StudentProgress): DomainId | null {
  const domains: DomainId[] = ['math', 'mental', 'science', 'social'];
  let weakest: { id: DomainId; acc: number } | null = null;
  for (const id of domains) {
    const m = getDomainMetrics(progress, id);
    if (m.accuracy !== null) {
      if (!weakest || m.accuracy < weakest.acc) {
        weakest = { id, acc: m.accuracy };
      }
    }
  }
  return weakest ? weakest.id : null;
}
