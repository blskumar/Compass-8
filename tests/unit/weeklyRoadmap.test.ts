import { afterEach, describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import {
  generateWeeklyStudyRoadmap,
  loadRoadmapCompletions,
  makeRoadmapCompletionKey,
  saveRoadmapCompletion,
} from '../../src/utils/weeklyRoadmap.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    },
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  if ('window' in globalThis) {
    delete (globalThis as { window?: unknown }).window;
  }
});

describe('Unit Tests: Weekly Study Roadmap', () => {
  const refDate = new Date(2026, 10, 27, 10, 0, 0);

  it('builds a 7-day onboarding schedule starting Today with a baseline diagnostic when totalSolved is 0', () => {
    const roadmap = generateWeeklyStudyRoadmap(getInitialProgress(), {
      referenceDate: refDate,
    });

    expect(roadmap.mode).toBe('onboarding');
    expect(roadmap.gapCountTargeted).toBe(0);
    expect(roadmap.days).toHaveLength(7);
    expect(roadmap.days[0].dayShortLabel).toBe('Today');
    expect(roadmap.days[0].isToday).toBe(true);
    expect(roadmap.days[0].actionKind).toBe('diagnostic');
    expect(roadmap.days[1].dayShortLabel).toBe('Tomorrow');
    expect(roadmap.days[6].actionKind).toBe('sprint');
    expect(roadmap.completedCount).toBe(0);
  });

  it('prioritizes identified knowledge gaps in gap-driven mode with domain balancing and severity tags', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 16,
      totalCorrect: 10,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 1, // 25% -> high severity gap
          totalSeconds: 120,
          targetSecondsTotal: 96,
          lastPracticed: 1700000005000,
        },
        'math::Percentages & Interest': {
          topic: 'Percentages & Interest',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 2, // 50% -> high severity gap
          totalSeconds: 110,
          targetSecondsTotal: 96,
          lastPracticed: 1700000004000,
        },
        'science::Light & Reflection': {
          topic: 'Light & Reflection',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 2, // 50% -> high severity gap (different domain from math)
          totalSeconds: 80,
          targetSecondsTotal: 96,
          lastPracticed: 1700000003000,
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 4,
          correct: 4, // 100% accurate but slow -> pace gap
          totalSeconds: 180,
          targetSecondsTotal: 96,
          lastPracticed: 1700000002000,
        },
      },
    };

    const roadmap = generateWeeklyStudyRoadmap(progress, { referenceDate: refDate });

    expect(roadmap.mode).toBe('gap-driven');
    expect(roadmap.gapCountTargeted).toBe(4);
    expect(roadmap.days).toHaveLength(7);

    // Day 1 targets the top high-severity math gap; Day 2 avoids consecutive math pileup
    expect(roadmap.days[0].topic).toBe('Ratio & Proportion');
    expect(roadmap.days[0].gapSeverity).toBe('high');
    expect(roadmap.days[0].actionKind).toBe('gap-repair');
    expect(roadmap.days[1].domain).not.toBe('math');

    const paceDay = roadmap.days.find((d) => d.topic === 'Longitude & Time Zones');
    expect(paceDay?.gapSeverity).toBe('pace');
    expect(paceDay?.actionKind).toBe('speed-drill');

    expect(roadmap.days[5].actionKind).toBe('new-topic');
    expect(roadmap.days[6].actionKind).toBe('diagnostic');
  });

  it('switches to mastery-expansion mode when practiced topics have zero knowledge gaps', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 8,
      totalCorrect: 8,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 4,
          correct: 4,
          totalSeconds: 60,
          targetSecondsTotal: 96,
          lastPracticed: 1700000000000,
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 4,
          totalSeconds: 64,
          targetSecondsTotal: 100,
          lastPracticed: 1700000000000,
        },
      },
    };

    const roadmap = generateWeeklyStudyRoadmap(progress, { referenceDate: refDate });

    expect(roadmap.mode).toBe('mastery-expansion');
    expect(roadmap.gapCountTargeted).toBe(0);
    expect(roadmap.days).toHaveLength(7);
    expect(roadmap.days[0].actionKind).toBe('new-topic');
    expect(roadmap.days[5].actionKind).toBe('sprint');
    expect(roadmap.days[6].actionKind).toBe('diagnostic');
  });

  it('detects automatic session completion and isolates manual check-offs per user', () => {
    installMockLocalStorage();

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 8,
      totalCorrect: 4,
      topicStats: {
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          attempts: 4,
          correct: 1,
          totalSeconds: 100,
          targetSecondsTotal: 100,
          lastPracticed: refDate.getTime(),
        },
      },
      sessions: [
        {
          id: 'sess-1',
          timestamp: refDate.getTime(),
          mode: 'domain',
          focusDomain: 'science',
          totalQuestions: 4,
          correctCount: 3,
          accuracy: 75,
          avgSeconds: 20,
          domainBreakdown: {
            science: { correct: 3, total: 4, avgSeconds: 20 },
          },
        },
      ],
    };

    const initialRoadmap = generateWeeklyStudyRoadmap(progress, { referenceDate: refDate });
    expect(initialRoadmap.days[0].completedBySession).toBe(true);
    expect(initialRoadmap.days[0].isCompleted).toBe(true);
    expect(initialRoadmap.completedCount).toBe(1);

    const day2 = initialRoadmap.days[1];
    const key = makeRoadmapCompletionKey(day2.dateKey, day2.topic);
    const saved = saveRoadmapCompletion(key, true, 'student-1');
    expect(saved[key]).toBe(true);
    expect(loadRoadmapCompletions('student-1')[key]).toBe(true);
    expect(loadRoadmapCompletions('student-2')).toEqual({});

    const updatedRoadmap = generateWeeklyStudyRoadmap(progress, {
      referenceDate: refDate,
      manualCompletions: saved,
    });
    expect(updatedRoadmap.days[1].completedManually).toBe(true);
    expect(updatedRoadmap.days[1].isCompleted).toBe(true);
    expect(updatedRoadmap.completedCount).toBe(2);

    const cleared = saveRoadmapCompletion(key, false, 'student-1');
    expect(cleared[key]).toBeUndefined();
  });

  it('isolates Weekly Study Roadmap gaps by active class so Class 8 gaps never leak into Class 7', () => {
    const progressWithClass8Gaps: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 12,
      totalCorrect: 4,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          grade: 8,
          axis: 'quantitative',
          attempts: 6,
          correct: 2,
          totalSeconds: 180,
          targetSecondsTotal: 144,
          lastPracticed: refDate.getTime(),
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          grade: 8,
          axis: 'scientificInquiry',
          attempts: 6,
          correct: 2,
          totalSeconds: 180,
          targetSecondsTotal: 144,
          lastPracticed: refDate.getTime(),
        },
      },
    };

    const class7Roadmap = generateWeeklyStudyRoadmap(progressWithClass8Gaps, {
      referenceDate: refDate,
      classTrack: 'class7',
    });

    expect(class7Roadmap.mode).toBe('onboarding');
    expect(class7Roadmap.gapCountTargeted).toBe(0);
    expect(class7Roadmap.days.some((d) => d.topic === 'Ratio & Proportion')).toBe(false);
    expect(class7Roadmap.days.some((d) => d.topic === 'Force & Pressure')).toBe(false);
    expect(class7Roadmap.days.some((d) => d.topic === 'Integers & Rational Fractions')).toBe(true);
    expect(class7Roadmap.days.every((d) => (d.conceptSheet.grade ?? 8) === 7)).toBe(true);
  });
});
