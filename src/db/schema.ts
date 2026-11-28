import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { DomainId } from '../types/aptitude.ts';

export type DomainBreakdownJson = Partial<
  Record<DomainId, { correct: number; total: number; avgSeconds: number }>
>;

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  bestSprintScore: integer('best_sprint_score').notNull().default(0),
  streakDays: integer('streak_days').notNull().default(0),
  lastActiveDate: text('last_active_date').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const assessmentSessions = pgTable('assessment_sessions', {
  id: serial('id').primaryKey(),
  clientSessionId: text('client_session_id').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mode: text('mode').notNull(), // 'diagnostic' | 'domain' | 'sprint'
  focusDomain: text('focus_domain'),
  totalQuestions: integer('total_questions').notNull(),
  correctCount: integer('correct_count').notNull(),
  accuracy: integer('accuracy').notNull(),
  avgSeconds: integer('avg_seconds').notNull(),
  domainBreakdown: jsonb('domain_breakdown').$type<DomainBreakdownJson>().notNull(),
  completedAt: timestamp('completed_at').defaultNow().notNull(),
});

export const questionAttempts = pgTable('question_attempts', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id')
    .references(() => assessmentSessions.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  questionId: text('question_id').notNull(),
  domain: text('domain').notNull(),
  topic: text('topic').notNull(),
  axis: text('axis').notNull(),
  difficulty: integer('difficulty').notNull(),
  selectedIndex: integer('selected_index').notNull(),
  correctIndex: integer('correct_index').notNull(),
  isCorrect: boolean('is_correct').notNull(),
  timeSeconds: integer('time_seconds').notNull(),
  targetSeconds: integer('target_seconds').notNull(),
  usedHint: boolean('used_hint').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const topicMastery = pgTable(
  'topic_mastery',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    domain: text('domain').notNull(),
    topic: text('topic').notNull(),
    axis: text('axis').notNull(),
    attempts: integer('attempts').notNull().default(0),
    correct: integer('correct').notNull().default(0),
    totalSeconds: integer('total_seconds').notNull().default(0),
    targetSecondsTotal: integer('target_seconds_total').notNull().default(0),
    lastPracticedAt: timestamp('last_practiced_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('topic_mastery_user_domain_topic_idx').on(table.userId, table.domain, table.topic)]
);

export const communityChallenges = pgTable(
  'community_challenges',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    monthKey: text('month_key').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    kind: text('kind').notNull(), // 'collaborative' | 'leaderboard'
    domain: text('domain').notNull(), // 'math' | 'mental' | 'science' | 'social'
    targetQuestions: integer('target_questions').notNull(),
    createdByUserId: integer('created_by_user_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('community_challenges_slug_month_idx').on(table.slug, table.monthKey)]
);

export const communityChallengeMembers = pgTable(
  'community_challenge_members',
  {
    id: serial('id').primaryKey(),
    challengeId: integer('challenge_id')
      .references(() => communityChallenges.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('community_challenge_members_challenge_user_idx').on(
      table.challengeId,
      table.userId
    ),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(assessmentSessions),
  attempts: many(questionAttempts),
  topicMastery: many(topicMastery),
  challengeMemberships: many(communityChallengeMembers),
}));

export const assessmentSessionsRelations = relations(assessmentSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [assessmentSessions.userId],
    references: [users.id],
  }),
  attempts: many(questionAttempts),
}));

export const questionAttemptsRelations = relations(questionAttempts, ({ one }) => ({
  session: one(assessmentSessions, {
    fields: [questionAttempts.sessionId],
    references: [assessmentSessions.id],
  }),
  user: one(users, {
    fields: [questionAttempts.userId],
    references: [users.id],
  }),
}));

export const topicMasteryRelations = relations(topicMastery, ({ one }) => ({
  user: one(users, {
    fields: [topicMastery.userId],
    references: [users.id],
  }),
}));

export const communityChallengesRelations = relations(communityChallenges, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [communityChallenges.createdByUserId],
    references: [users.id],
  }),
  members: many(communityChallengeMembers),
}));

export const communityChallengeMembersRelations = relations(
  communityChallengeMembers,
  ({ one }) => ({
    challenge: one(communityChallenges, {
      fields: [communityChallengeMembers.challengeId],
      references: [communityChallenges.id],
    }),
    user: one(users, {
      fields: [communityChallengeMembers.userId],
      references: [users.id],
    }),
  })
);

