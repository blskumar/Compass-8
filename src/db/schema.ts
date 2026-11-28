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

export const studyBuddyProfiles = pgTable('study_buddy_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  focusDomain: text('focus_domain').notNull(), // 'math' | 'mental' | 'science' | 'social'
  goalFocus: text('goal_focus').notNull(), // 'accuracy' | 'speed' | 'consistency' | 'olympiad'
  studyWindow: text('study_window').notNull(), // 'morning' | 'afternoon' | 'evening' | 'weekend'
  weeklyTarget: integer('weekly_target').notNull().default(40),
  studyNote: text('study_note').notNull().default(''),
  isLooking: boolean('is_looking').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const studyBuddyPairings = pgTable('study_buddy_pairings', {
  id: serial('id').primaryKey(),
  requesterUserId: integer('requester_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  partnerUserId: integer('partner_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  focusDomain: text('focus_domain').notNull(),
  goalFocus: text('goal_focus').notNull(),
  studyWindow: text('study_window').notNull(),
  sessionTitle: text('session_title').notNull(),
  sharedTargetQuestions: integer('shared_target_questions').notNull().default(30),
  status: text('status').notNull().default('paired'), // 'paired' | 'ended'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studyBuddyCheckins = pgTable('study_buddy_checkins', {
  id: serial('id').primaryKey(),
  pairingId: integer('pairing_id')
    .references(() => studyBuddyPairings.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityTips = pgTable('community_tips', {
  id: serial('id').primaryKey(),
  slug: text('slug').unique(),
  domain: text('domain').notNull(), // 'math' | 'science'
  conceptId: text('concept_id').notNull(),
  conceptTopic: text('concept_topic').notNull(),
  tipText: text('tip_text').notNull(),
  authorUserId: integer('author_user_id').references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  baseVotes: integer('base_votes').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const communityTipVotes = pgTable(
  'community_tip_votes',
  {
    id: serial('id').primaryKey(),
    tipId: integer('tip_id')
      .references(() => communityTips.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('community_tip_votes_tip_user_idx').on(table.tipId, table.userId)]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  sessions: many(assessmentSessions),
  attempts: many(questionAttempts),
  topicMastery: many(topicMastery),
  challengeMemberships: many(communityChallengeMembers),
  studyBuddyProfile: one(studyBuddyProfiles, {
    fields: [users.id],
    references: [studyBuddyProfiles.userId],
  }),
  studyBuddyCheckins: many(studyBuddyCheckins),
  communityTips: many(communityTips),
  communityTipVotes: many(communityTipVotes),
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

export const studyBuddyProfilesRelations = relations(studyBuddyProfiles, ({ one }) => ({
  user: one(users, {
    fields: [studyBuddyProfiles.userId],
    references: [users.id],
  }),
}));

export const studyBuddyPairingsRelations = relations(studyBuddyPairings, ({ one, many }) => ({
  requester: one(users, {
    fields: [studyBuddyPairings.requesterUserId],
    references: [users.id],
  }),
  partner: one(users, {
    fields: [studyBuddyPairings.partnerUserId],
    references: [users.id],
  }),
  checkins: many(studyBuddyCheckins),
}));

export const studyBuddyCheckinsRelations = relations(studyBuddyCheckins, ({ one }) => ({
  pairing: one(studyBuddyPairings, {
    fields: [studyBuddyCheckins.pairingId],
    references: [studyBuddyPairings.id],
  }),
  user: one(users, {
    fields: [studyBuddyCheckins.userId],
    references: [users.id],
  }),
}));

export const communityTipsRelations = relations(communityTips, ({ one, many }) => ({
  author: one(users, {
    fields: [communityTips.authorUserId],
    references: [users.id],
  }),
  votes: many(communityTipVotes),
}));

export const communityTipVotesRelations = relations(communityTipVotes, ({ one }) => ({
  tip: one(communityTips, {
    fields: [communityTipVotes.tipId],
    references: [communityTips.id],
  }),
  user: one(users, {
    fields: [communityTipVotes.userId],
    references: [users.id],
  }),
}));


