import { ConceptCheatSheet } from '../data/conceptLibrary';
import { getAllTopicCatalog } from '../data/questionEngine';
import { CLASS_TRACKS, GRADE_LEVELS, inferTopicGrade } from '../data/syllabusCatalog';
import { ClassTrackId, DOMAIN_META, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';
import { analyzeKnowledgeGaps, KnowledgeGap, resolveConceptForTopic } from './knowledgeGaps';
import { addDays, formatDateKey } from './streakHeatmap';

export const WEEKLY_ROADMAP_STORAGE_PREFIX = 'compass8_weekly_roadmap_v1';

export type RoadmapActionKind = 'gap-repair' | 'speed-drill' | 'new-topic' | 'diagnostic' | 'sprint';

export interface RoadmapDayPlan {
  dayIndex: number; // 0 = Today .. 6
  dateKey: string;
  dayShortLabel: string; // e.g., "Today" | "Sat"
  dateLabel: string; // e.g., "Nov 27"
  isToday: boolean;
  domain: DomainId;
  topic: string;
  actionKind: RoadmapActionKind;
  actionLabel: string;
  estimatedMinutes: number;
  questionTarget: number;
  rationale: string;
  steps: [string, string];
  conceptSheet: ConceptCheatSheet;
  gapSeverity?: KnowledgeGap['severity'];
  sourceGapAccuracy?: number;
  completedBySession: boolean;
  completedManually: boolean;
  isCompleted: boolean;
}

export interface WeeklyStudyRoadmap {
  startDateKey: string;
  days: RoadmapDayPlan[];
  gapCountTargeted: number;
  totalEstimatedMinutes: number;
  completedCount: number;
  mode: 'gap-driven' | 'mastery-expansion' | 'onboarding';
  headlineNote: string;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const DOMAIN_ROTATION: DomainId[] = ['math', 'mental', 'science', 'social'];

function getRoadmapStorageKey(userId?: string | null): string {
  return `${WEEKLY_ROADMAP_STORAGE_PREFIX}:${userId || 'guest'}`;
}

export function loadRoadmapCompletions(userId?: string | null): Record<string, boolean> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(getRoadmapStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const sanitized: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === true) sanitized[k] = true;
    }
    return sanitized;
  } catch {
    return {};
  }
}

export function saveRoadmapCompletion(
  completionKey: string,
  completed: boolean,
  userId?: string | null
): Record<string, boolean> {
  const current = loadRoadmapCompletions(userId);
  const next = { ...current };
  if (completed) {
    next[completionKey] = true;
  } else {
    delete next[completionKey];
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getRoadmapStorageKey(userId), JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function makeRoadmapCompletionKey(dateKey: string, topic: string): string {
  return `${dateKey}::${topic}`;
}

function didSessionCoverDomainOnDate(
  progress: StudentProgress,
  dateKey: string,
  domain: DomainId,
  actionKind: RoadmapActionKind
): boolean {
  for (const sess of progress.sessions) {
    const sessKey = formatDateKey(new Date(sess.timestamp));
    if (sessKey !== dateKey) continue;

    if (actionKind === 'diagnostic' && sess.mode === 'diagnostic') return true;
    if (actionKind === 'sprint' && sess.mode === 'sprint') return true;
    if (sess.focusDomain === domain) return true;
    if ((sess.domainBreakdown[domain]?.total ?? 0) > 0) return true;
  }
  return false;
}

function formatDayShort(date: Date, dayIndex: number): string {
  if (dayIndex === 0) return 'Today';
  if (dayIndex === 1) return 'Tomorrow';
  return SHORT_WEEKDAYS[date.getDay()];
}

function formatMonthDay(date: Date): string {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

function distributeGapsByDomainBalance(gaps: KnowledgeGap[]): KnowledgeGap[] {
  // Preserve priority order while gently avoiding same-domain pileups when alternatives exist
  const remaining = [...gaps];
  const ordered: KnowledgeGap[] = [];
  let lastDomain: DomainId | null = null;

  while (remaining.length > 0) {
    const altIdx = remaining.findIndex((g) => g.domain !== lastDomain);
    const chosenIdx = altIdx >= 0 ? altIdx : 0;
    const [picked] = remaining.splice(chosenIdx, 1);
    ordered.push(picked);
    lastDomain = picked.domain;
  }

  return ordered;
}

export function generateWeeklyStudyRoadmap(
  progress: StudentProgress,
  options?: {
    referenceDate?: Date;
    manualCompletions?: Record<string, boolean>;
    classTrack?: ClassTrackId;
    combinedGrades?: GradeLevel[];
  }
): WeeklyStudyRoadmap {
  const ref = options?.referenceDate ?? new Date();
  const startDay = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const startDateKey = formatDateKey(startDay);
  const manualCompletions = options?.manualCompletions ?? {};
  const classTrack: ClassTrackId = options?.classTrack ?? 'class8';
  const combinedGrades = options?.combinedGrades ?? [...GRADE_LEVELS];
  const classMeta = CLASS_TRACKS[classTrack];
  const classLabel = classMeta.shortLabel;
  const activeGrade: GradeLevel | undefined = classMeta.grade ?? combinedGrades[0] ?? 8;

  const allGaps = analyzeKnowledgeGaps(progress, 0, { classTrack, combinedGrades });
  const prioritizedGaps = distributeGapsByDomainBalance(allGaps).slice(0, 5);
  const rawCatalog = getAllTopicCatalog(classTrack);
  const catalog =
    classTrack === 'combined'
      ? rawCatalog.filter((entry) => combinedGrades.includes(entry.grade))
      : rawCatalog;

  const allowedGrades: GradeLevel[] =
    classTrack === 'combined'
      ? combinedGrades
      : classMeta.grade
        ? [classMeta.grade]
        : [...GRADE_LEVELS];

  const classPracticedCount = Object.values(progress.topicStats).reduce((sum, stat) => {
    if (stat.attempts <= 0) return sum;
    const statGrade = inferTopicGrade(stat.domain, stat.topic, stat.grade);
    return allowedGrades.includes(statGrade) ? sum + stat.attempts : sum;
  }, 0);

  const untestedTopics = catalog.filter((entry) => {
    const stat = progress.topicStats[`${entry.domain}::${entry.topic}`];
    return !stat || stat.attempts === 0;
  });

  const makeDayMeta = (dayIndex: number) => {
    const dt = addDays(startDay, dayIndex);
    return {
      dayIndex,
      dateKey: formatDateKey(dt),
      dayShortLabel: formatDayShort(dt, dayIndex),
      dateLabel: formatMonthDay(dt),
      isToday: dayIndex === 0,
    };
  };

  const buildDay = (
    dayIndex: number,
    spec: Omit<
      RoadmapDayPlan,
      | 'dayIndex'
      | 'dateKey'
      | 'dayShortLabel'
      | 'dateLabel'
      | 'isToday'
      | 'completedBySession'
      | 'completedManually'
      | 'isCompleted'
    >
  ): RoadmapDayPlan => {
    const meta = makeDayMeta(dayIndex);
    const completedBySession = didSessionCoverDomainOnDate(
      progress,
      meta.dateKey,
      spec.domain,
      spec.actionKind
    );
    const completedManually = Boolean(
      manualCompletions[makeRoadmapCompletionKey(meta.dateKey, spec.topic)]
    );

    return {
      ...meta,
      ...spec,
      completedBySession,
      completedManually,
      isCompleted: completedBySession || completedManually,
    };
  };

  const days: RoadmapDayPlan[] = [];
  let mode: WeeklyStudyRoadmap['mode'] = 'gap-driven';
  let headlineNote = '';

  if (progress.totalSolved === 0 || classPracticedCount === 0) {
    mode = 'onboarding';
    headlineNote =
      `Starter ${classLabel} 7-day plan ready — complete Day 1’s baseline diagnostic to auto-tailor the rest of your week around real knowledge gaps.`;

    const mathStarterTopic =
      classTrack === 'class8'
        ? 'Ratio & Proportion'
        : classMeta.domainSyllabus.math[0];
    const mentalStarterTopic =
      classTrack === 'class8'
        ? 'Number Series'
        : classMeta.domainSyllabus.mental[0];
    const scienceStarterTopic =
      classTrack === 'class8'
        ? 'Force & Pressure'
        : classMeta.domainSyllabus.science[0];
    const socialStarterTopic =
      classTrack === 'class8'
        ? 'Longitude & Time Zones'
        : classMeta.domainSyllabus.social[0];

    days.push(
      buildDay(0, {
        domain: 'math',
        topic: '4-Subject Baseline Diagnostic',
        actionKind: 'diagnostic',
        actionLabel: 'Baseline Diagnostic',
        estimatedMinutes: 8,
        questionTarget: 12,
        rationale:
          `Maps your starting speed and accuracy across all four ${classLabel} pillars so future days target exact weak spots.`,
        steps: [
          'Answer 12 adaptive questions (3 per subject) at a steady pace.',
          'Review instant step-by-step explanations to log your first gaps.',
        ],
        conceptSheet: resolveConceptForTopic('math', mathStarterTopic, activeGrade),
      })
    );

    const starterDomains: { domain: DomainId; topic: string }[] = [
      { domain: 'math', topic: mathStarterTopic },
      { domain: 'mental', topic: mentalStarterTopic },
      { domain: 'science', topic: scienceStarterTopic },
      { domain: 'social', topic: socialStarterTopic },
    ];

    starterDomains.forEach((item, idx) => {
      const sheet = resolveConceptForTopic(item.domain, item.topic, activeGrade);
      days.push(
        buildDay(idx + 1, {
          domain: item.domain,
          topic: item.topic,
          actionKind: 'new-topic',
          actionLabel: 'Concept + Core Drill',
          estimatedMinutes: 10,
          questionTarget: 6,
          rationale: `Builds your ${classLabel} foundation in ${DOMAIN_META[item.domain].shortName}.`,
          steps: [
            `Skim the "${sheet.topic}" cheat sheet rule (3 min).`,
            `Solve 6 guided ${DOMAIN_META[item.domain].shortName} practice questions.`,
          ],
          conceptSheet: sheet,
        })
      );
    });

    days.push(
      buildDay(5, {
        domain: 'science',
        topic: 'Interactive Skill Lab Sandbox',
        actionKind: 'new-topic',
        actionLabel: 'Visual Concept Lab',
        estimatedMinutes: 10,
        questionTarget: 4,
        rationale: 'Hands-on visual sliders reinforce formulas before timed drills.',
        steps: [
          'Open the Skill Lab and test two slider scenarios.',
          'Complete the Core & Challenging concept checks without hints.',
        ],
        conceptSheet: resolveConceptForTopic('science', scienceStarterTopic, activeGrade),
      })
    );

    days.push(
      buildDay(6, {
        domain: 'mental',
        topic: '90-Second Mental Sprint',
        actionKind: 'sprint',
        actionLabel: 'Speed Reflex Check',
        estimatedMinutes: 5,
        questionTarget: 8,
        rationale: 'Short end-of-week reflex check to sharpen calculation speed.',
        steps: [
          'Run one 90-second Mental Sprint session.',
          'Note one pattern or shortcut to try faster next week.',
        ],
        conceptSheet: resolveConceptForTopic('mental', mentalStarterTopic, activeGrade),
      })
    );
  } else if (prioritizedGaps.length > 0) {
    mode = 'gap-driven';
    headlineNote = `Auto-scheduled around your top ${prioritizedGaps.length} identified knowledge ${prioritizedGaps.length === 1 ? 'gap' : 'gaps'} in 10–12 minute daily sessions.`;

    for (let i = 0; i < 7; i++) {
      if (i < prioritizedGaps.length) {
        const gap = prioritizedGaps[i];
        const isPaceGap = gap.severity === 'pace';
        days.push(
          buildDay(i, {
            domain: gap.domain,
            topic: gap.topic,
            actionKind: isPaceGap ? 'speed-drill' : 'gap-repair',
            actionLabel: isPaceGap ? 'Pace & Shortcut Drill' : 'Gap Repair Session',
            estimatedMinutes: isPaceGap ? 10 : 12,
            questionTarget: isPaceGap ? 6 : 8,
            rationale: `${gap.accuracy}% accuracy (${gap.avgSeconds}s avg vs ${gap.targetSeconds}s target) — ${gap.reasonLabel}`,
            steps: isPaceGap
              ? [
                  `Review the mental shortcut in "${gap.conceptSheet.topic}" (3 min).`,
                  `Solve 6 ${DOMAIN_META[gap.domain].shortName} problems aiming under ${gap.targetSeconds}s each.`,
                ]
              : [
                  `Refresh "${gap.conceptSheet.topic}" theory & worked example (4 min).`,
                  `Complete 8 targeted ${DOMAIN_META[gap.domain].shortName} drill questions.`,
                ],
            conceptSheet: gap.conceptSheet,
            gapSeverity: gap.severity,
            sourceGapAccuracy: gap.accuracy,
          })
        );
      } else if (i === 5 && untestedTopics.length > 0) {
        const nextNew = untestedTopics[0];
        const sheet = resolveConceptForTopic(nextNew.domain, nextNew.topic, nextNew.grade);
        days.push(
          buildDay(i, {
            domain: nextNew.domain,
            topic: nextNew.topic,
            actionKind: 'new-topic',
            actionLabel: 'New Syllabus Topic',
            estimatedMinutes: 10,
            questionTarget: 6,
            rationale: `Expand ${classLabel} coverage into untested ${DOMAIN_META[nextNew.domain].shortName} material.`,
            steps: [
              `Read "${sheet.topic}" key rule in the Concept Library (3 min).`,
              `Solve 6 introductory ${DOMAIN_META[nextNew.domain].shortName} questions.`,
            ],
            conceptSheet: sheet,
          })
        );
      } else if (i < 6) {
        const fallbackGap = prioritizedGaps[i % prioritizedGaps.length];
        days.push(
          buildDay(i, {
            domain: fallbackGap.domain,
            topic: `${fallbackGap.topic} · Speed Check`,
            actionKind: 'speed-drill',
            actionLabel: 'Follow-up Reinforcement',
            estimatedMinutes: 10,
            questionTarget: 6,
            rationale: `Second spaced touchpoint on ${fallbackGap.topic} to lock in accuracy gains.`,
            steps: [
              `Recall the core formula from "${fallbackGap.conceptSheet.topic}" without peeking.`,
              `Complete 6 ${DOMAIN_META[fallbackGap.domain].shortName} questions to verify retention.`,
            ],
            conceptSheet: fallbackGap.conceptSheet,
            gapSeverity: fallbackGap.severity,
            sourceGapAccuracy: fallbackGap.accuracy,
          })
        );
      } else {
        days.push(
          buildDay(i, {
            domain: prioritizedGaps[0].domain,
            topic: 'End-of-Week Re-Check Diagnostic',
            actionKind: 'diagnostic',
            actionLabel: 'Weekly Check-In',
            estimatedMinutes: 10,
            questionTarget: 12,
            rationale:
              'Measures how much your accuracy and solving speed improved across this week’s targeted gaps.',
            steps: [
              'Take a fresh 12-question 4-Subject Diagnostic.',
              'Check your Subject Mastery Heatmap for cleared gaps.',
            ],
            conceptSheet: prioritizedGaps[0].conceptSheet,
          })
        );
      }
    }
  } else {
    mode = 'mastery-expansion';
    headlineNote =
      `No active knowledge gaps detected — this week expands into untouched ${classLabel} syllabus topics and speed fluency.`;

    for (let i = 0; i < 7; i++) {
      if (i < 5 && untestedTopics.length > 0) {
        const pick = untestedTopics[i % untestedTopics.length];
        const sheet = resolveConceptForTopic(pick.domain, pick.topic, pick.grade);
        days.push(
          buildDay(i, {
            domain: pick.domain,
            topic: pick.topic,
            actionKind: 'new-topic',
            actionLabel: 'Syllabus Expansion',
            estimatedMinutes: 10,
            questionTarget: 6,
            rationale: `Untested ${classLabel} topic in ${DOMAIN_META[pick.domain].shortName} — unlock full heatmap coverage.`,
            steps: [
              `Preview "${sheet.topic}" in the Concept Library (3 min).`,
              `Solve 6 ${DOMAIN_META[pick.domain].shortName} questions to log baseline mastery.`,
            ],
            conceptSheet: sheet,
          })
        );
      } else if (i === 5) {
        const dom = DOMAIN_ROTATION[i % DOMAIN_ROTATION.length];
        days.push(
          buildDay(i, {
            domain: dom,
            topic: '90-Second Mental Sprint',
            actionKind: 'sprint',
            actionLabel: 'Speed Reflexes',
            estimatedMinutes: 5,
            questionTarget: 8,
            rationale: 'Maintain sharp calculation reflexes alongside your high accuracy.',
            steps: [
              'Run one 90-second Mental Sprint and aim to beat your best score.',
              'Spot any shortcut tricks you can apply in Olympiad drills.',
            ],
            conceptSheet: resolveConceptForTopic('mental', classMeta.domainSyllabus.mental[0], activeGrade),
          })
        );
      } else {
        const dom = DOMAIN_ROTATION[i % DOMAIN_ROTATION.length];
        days.push(
          buildDay(i, {
            domain: dom,
            topic: 'Mixed Olympiad Diagnostic',
            actionKind: 'diagnostic',
            actionLabel: 'Weekly Benchmark',
            estimatedMinutes: 10,
            questionTarget: 12,
            rationale: `Balanced end-of-week check across all four ${classLabel} pillars.`,
            steps: [
              'Complete one 12-question adaptive diagnostic.',
              'Review your Learning Velocity forecast in the Progress tab.',
            ],
            conceptSheet: resolveConceptForTopic(dom, classMeta.domainSyllabus[dom][0], activeGrade),
          })
        );
      }
    }
  }

  return {
    startDateKey,
    days,
    gapCountTargeted: prioritizedGaps.length,
    totalEstimatedMinutes: days.reduce((sum, d) => sum + d.estimatedMinutes, 0),
    completedCount: days.filter((d) => d.isCompleted).length,
    mode,
    headlineNote,
  };
}
