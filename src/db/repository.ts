import { desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  assessmentSessions,
  DomainBreakdownJson,
  questionAttempts,
  topicMastery,
  users,
} from './schema.ts';
import type {
  DomainId,
  SessionRecord,
  SkillAxis,
  StudentProgress,
  TestMode,
  TopicStat,
} from '../types/aptitude.ts';

export interface PersistAttemptInput {
  questionId: string;
  domain: DomainId;
  topic: string;
  axis: SkillAxis;
  difficulty: 1 | 2 | 3;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  timeSeconds: number;
  targetSeconds: number;
  usedHint: boolean;
}

export interface PersistSessionInput {
  clientSessionId?: string;
  mode: TestMode;
  focusDomain?: DomainId;
  attempts: PersistAttemptInput[];
}

export interface ProgressSnapshot {
  studentName: string;
  progress: StudentProgress;
}

export interface ProgressRepository {
  getUserProgress(uid: string, email: string, fallbackName?: string): Promise<ProgressSnapshot>;
  saveSession(
    uid: string,
    email: string,
    input: PersistSessionInput,
    fallbackName?: string
  ): Promise<ProgressSnapshot>;
  updateDisplayName(uid: string, email: string, displayName: string): Promise<{ studentName: string }>;
  resetProgress(uid: string, email: string): Promise<ProgressSnapshot>;
}

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export async function getOrCreateUser(uid: string, email: string, fallbackName?: string) {
  try {
    const cleanEmail = email || `${uid}@users.local`;
    const initialName = (fallbackName ?? '').trim().slice(0, 60);
    const result = await db
      .insert(users)
      .values({
        uid,
        email: cleanEmail,
        displayName: initialName,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: cleanEmail,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Unable to load user profile. Please try again later.', { cause: error });
  }
}

export async function getUserProgressFromDb(
  uid: string,
  email: string,
  fallbackName?: string
): Promise<ProgressSnapshot> {
  try {
    const user = await getOrCreateUser(uid, email, fallbackName);

    const [masteryRows, sessionRows] = await Promise.all([
      db.select().from(topicMastery).where(eq(topicMastery.userId, user.id)),
      db
        .select()
        .from(assessmentSessions)
        .where(eq(assessmentSessions.userId, user.id))
        .orderBy(desc(assessmentSessions.completedAt))
        .limit(20),
    ]);

    const topicStats: Record<string, TopicStat> = {};
    let totalSolved = 0;
    let totalCorrect = 0;

    for (const row of masteryRows) {
      const domain = row.domain as DomainId;
      const axis = row.axis as SkillAxis;
      const key = `${domain}::${row.topic}`;
      topicStats[key] = {
        topic: row.topic,
        domain,
        axis,
        attempts: row.attempts,
        correct: row.correct,
        totalSeconds: row.totalSeconds,
        targetSecondsTotal: row.targetSecondsTotal,
        lastPracticed: row.lastPracticedAt.getTime(),
      };
      totalSolved += row.attempts;
      totalCorrect += row.correct;
    }

    const sessions: SessionRecord[] = sessionRows.map((row) => ({
      id: row.clientSessionId,
      timestamp: row.completedAt.getTime(),
      mode: row.mode as TestMode,
      focusDomain: (row.focusDomain ?? undefined) as DomainId | undefined,
      totalQuestions: row.totalQuestions,
      correctCount: row.correctCount,
      accuracy: row.accuracy,
      avgSeconds: row.avgSeconds,
      domainBreakdown: row.domainBreakdown ?? {},
    }));

    return {
      studentName: user.displayName,
      progress: {
        totalSolved,
        totalCorrect,
        bestSprintScore: user.bestSprintScore,
        streakDays: user.streakDays,
        lastActiveDate: user.lastActiveDate,
        topicStats,
        sessions,
      },
    };
  } catch (error) {
    console.error('Database query failed in getUserProgressFromDb:', error);
    throw new Error('Unable to fetch student progress. Please try again later.', { cause: error });
  }
}

export async function saveSessionToDb(
  uid: string,
  email: string,
  input: PersistSessionInput,
  fallbackName?: string
): Promise<ProgressSnapshot> {
  try {
    const user = await getOrCreateUser(uid, email, fallbackName);
    const { mode, focusDomain, attempts } = input;
    const totalQuestions = attempts.length;

    let correctCount = 0;
    let totalSecondsSum = 0;
    const domainBreakdown: DomainBreakdownJson = {};
    const topicAggregates = new Map<
      string,
      {
        domain: DomainId;
        topic: string;
        axis: SkillAxis;
        attempts: number;
        correct: number;
        totalSeconds: number;
        targetSecondsTotal: number;
      }
    >();

    for (const att of attempts) {
      if (att.isCorrect) correctCount += 1;
      totalSecondsSum += att.timeSeconds;

      const domPrev = domainBreakdown[att.domain] ?? { correct: 0, total: 0, avgSeconds: 0 };
      const domTotal = domPrev.total + 1;
      const domCorrect = domPrev.correct + (att.isCorrect ? 1 : 0);
      domainBreakdown[att.domain] = {
        correct: domCorrect,
        total: domTotal,
        avgSeconds: Math.round((domPrev.avgSeconds * domPrev.total + att.timeSeconds) / domTotal),
      };

      const tKey = `${att.domain}::${att.topic}`;
      const prevT = topicAggregates.get(tKey);
      if (prevT) {
        prevT.attempts += 1;
        prevT.correct += att.isCorrect ? 1 : 0;
        prevT.totalSeconds += att.timeSeconds;
        prevT.targetSecondsTotal += att.targetSeconds;
      } else {
        topicAggregates.set(tKey, {
          domain: att.domain,
          topic: att.topic,
          axis: att.axis,
          attempts: 1,
          correct: att.isCorrect ? 1 : 0,
          totalSeconds: att.timeSeconds,
          targetSecondsTotal: att.targetSeconds,
        });
      }
    }

    const accuracy = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
    const avgSeconds = Math.round(totalSecondsSum / Math.max(1, totalQuestions));
    const clientSessionId =
      input.clientSessionId?.trim().slice(0, 80) ||
      `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const today = getTodayDateString();
    let nextStreak = user.streakDays;
    if (user.lastActiveDate !== today) {
      if (!user.lastActiveDate) {
        nextStreak = 1;
      } else {
        const prevDate = new Date(`${user.lastActiveDate}T00:00:00`);
        const currDate = new Date(`${today}T00:00:00`);
        const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
        nextStreak = diffDays === 1 ? user.streakDays + 1 : 1;
      }
    }

    const nextBestSprint =
      mode === 'sprint' ? Math.max(user.bestSprintScore, correctCount) : user.bestSprintScore;

    await db.transaction(async (tx) => {
      const [insertedSession] = await tx
        .insert(assessmentSessions)
        .values({
          clientSessionId,
          userId: user.id,
          mode,
          focusDomain: focusDomain ?? null,
          totalQuestions,
          correctCount,
          accuracy,
          avgSeconds,
          domainBreakdown,
        })
        .returning();

      if (attempts.length > 0) {
        await tx.insert(questionAttempts).values(
          attempts.map((att) => ({
            sessionId: insertedSession.id,
            userId: user.id,
            questionId: att.questionId.slice(0, 120),
            domain: att.domain,
            topic: att.topic.slice(0, 120),
            axis: att.axis,
            difficulty: att.difficulty,
            selectedIndex: att.selectedIndex,
            correctIndex: att.correctIndex,
            isCorrect: att.isCorrect,
            timeSeconds: att.timeSeconds,
            targetSeconds: att.targetSeconds,
            usedHint: att.usedHint,
          }))
        );
      }

      for (const agg of topicAggregates.values()) {
        await tx
          .insert(topicMastery)
          .values({
            userId: user.id,
            domain: agg.domain,
            topic: agg.topic,
            axis: agg.axis,
            attempts: agg.attempts,
            correct: agg.correct,
            totalSeconds: agg.totalSeconds,
            targetSecondsTotal: agg.targetSecondsTotal,
            lastPracticedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: [topicMastery.userId, topicMastery.domain, topicMastery.topic],
            set: {
              attempts: sql`${topicMastery.attempts} + ${agg.attempts}`,
              correct: sql`${topicMastery.correct} + ${agg.correct}`,
              totalSeconds: sql`${topicMastery.totalSeconds} + ${agg.totalSeconds}`,
              targetSecondsTotal: sql`${topicMastery.targetSecondsTotal} + ${agg.targetSecondsTotal}`,
              lastPracticedAt: new Date(),
            },
          });
      }

      await tx
        .update(users)
        .set({
          bestSprintScore: nextBestSprint,
          streakDays: nextStreak,
          lastActiveDate: today,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));
    });

    return await getUserProgressFromDb(uid, email, fallbackName);
  } catch (error) {
    console.error('Database query failed in saveSessionToDb:', error);
    throw new Error('Unable to save assessment session. Please try again later.', { cause: error });
  }
}

export async function updateDisplayNameInDb(
  uid: string,
  email: string,
  displayName: string
): Promise<{ studentName: string }> {
  try {
    const cleanName = displayName.trim().slice(0, 60);
    const user = await getOrCreateUser(uid, email, cleanName);
    await db
      .update(users)
      .set({ displayName: cleanName, updatedAt: new Date() })
      .where(eq(users.id, user.id));
    return { studentName: cleanName };
  } catch (error) {
    console.error('Database query failed in updateDisplayNameInDb:', error);
    throw new Error('Unable to update student profile. Please try again later.', { cause: error });
  }
}

export async function resetUserProgressInDb(
  uid: string,
  email: string
): Promise<ProgressSnapshot> {
  try {
    const user = await getOrCreateUser(uid, email);
    await db.transaction(async (tx) => {
      await tx.delete(questionAttempts).where(eq(questionAttempts.userId, user.id));
      await tx.delete(assessmentSessions).where(eq(assessmentSessions.userId, user.id));
      await tx.delete(topicMastery).where(eq(topicMastery.userId, user.id));
      await tx
        .update(users)
        .set({
          bestSprintScore: 0,
          streakDays: 0,
          lastActiveDate: '',
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));
    });

    return await getUserProgressFromDb(uid, email);
  } catch (error) {
    console.error('Database query failed in resetUserProgressInDb:', error);
    throw new Error('Unable to reset student progress. Please try again later.', { cause: error });
  }
}

export const postgresProgressRepository: ProgressRepository = {
  getUserProgress: getUserProgressFromDb,
  saveSession: saveSessionToDb,
  updateDisplayName: updateDisplayNameInDb,
  resetProgress: resetUserProgressInDb,
};
