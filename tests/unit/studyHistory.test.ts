import { describe, expect, it } from 'vitest';
import type { SessionRecord, StudentProgress } from '../../src/types/aptitude.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import {
  buildSessionAnalysis,
  formatSessionDuration,
  formatSessionTimestamp,
  getSessionTimeSpentSeconds,
  getSessionTitle,
  getStudyHistoryTotals,
} from '../../src/utils/studyHistory.ts';

describe('Unit Tests: Study History Timeline & Session Analysis', () => {
  it('formats durations and timestamps accurately for timeline display', () => {
    expect(formatSessionDuration(42)).toBe('42s');
    expect(formatSessionDuration(120)).toBe('2m');
    expect(formatSessionDuration(195)).toBe('3m 15s');
    expect(formatSessionDuration(3720)).toBe('1h 2m');

    const now = new Date(2026, 10, 28, 15, 30, 0).getTime();
    const todaySession = new Date(2026, 10, 28, 9, 15, 0).getTime();
    const yesterdaySession = new Date(2026, 10, 27, 18, 45, 0).getTime();
    const earlierSession = new Date(2026, 10, 20, 11, 5, 0).getTime();

    expect(formatSessionTimestamp(todaySession, now).dateLabel).toBe('Today');
    expect(formatSessionTimestamp(yesterdaySession, now).dateLabel).toBe('Yesterday');
    expect(formatSessionTimestamp(earlierSession, now).dateLabel).toBe('Nov 20');
  });

  it('computes totals across recent sessions including sprint duration caps', () => {
    const sessions: SessionRecord[] = [
      {
        id: 'sess-diag',
        timestamp: 1000,
        mode: 'diagnostic',
        totalQuestions: 12,
        correctCount: 10,
        accuracy: 83,
        avgSeconds: 20,
        domainBreakdown: {
          math: { correct: 3, total: 3, avgSeconds: 18 },
          mental: { correct: 3, total: 3, avgSeconds: 19 },
          science: { correct: 2, total: 3, avgSeconds: 22 },
          social: { correct: 2, total: 3, avgSeconds: 21 },
        },
      },
      {
        id: 'sess-sprint',
        timestamp: 2000,
        mode: 'sprint',
        totalQuestions: 11,
        correctCount: 9,
        accuracy: 82,
        avgSeconds: 9,
        domainBreakdown: {},
      },
    ];

    expect(getSessionTitle(sessions[0])).toBe('4-Subject Adaptive Diagnostic');
    expect(getSessionTitle(sessions[1])).toBe('90-Second Mental Speed Sprint');
    expect(getSessionTimeSpentSeconds(sessions[0])).toBe(240);
    expect(getSessionTimeSpentSeconds(sessions[1])).toBe(90);

    const totals = getStudyHistoryTotals(sessions);
    expect(totals.sessionCount).toBe(2);
    expect(totals.totalProblemsSolved).toBe(23);
    expect(totals.totalTimeSeconds).toBe(330);
    expect(totals.totalTimeLabel).toBe('5m 30s');
    expect(totals.averageAccuracy).toBe(83);
  });

  it('builds complete session summary analysis with domain breakdown, delta, and fallback focus domain', () => {
    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 20,
      totalCorrect: 14,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 8,
          correct: 6,
          totalSeconds: 160,
          targetSecondsTotal: 200,
          lastPracticed: Date.now(),
        },
      },
    };

    const diagSession: SessionRecord = {
      id: 'sess-1',
      timestamp: Date.now(),
      mode: 'diagnostic',
      totalQuestions: 12,
      correctCount: 10,
      accuracy: 83,
      avgSeconds: 20,
      domainBreakdown: {
        math: { correct: 3, total: 3, avgSeconds: 18 },
        mental: { correct: 3, total: 3, avgSeconds: 17 },
        science: { correct: 3, total: 3, avgSeconds: 20 },
        social: { correct: 1, total: 3, avgSeconds: 25 },
      },
    };

    const diagAnalysis = buildSessionAnalysis(diagSession, progress);
    expect(diagAnalysis.overallQuadrant).toBe('Mastered');
    expect(diagAnalysis.domainSummaries).toHaveLength(4);
    expect(diagAnalysis.weakestDomain).toBe('social');
    expect(diagAnalysis.vsOverallDelta).toBe(13); // 83% - 70%

    // Compact domain session without breakdown still populates summary using focusDomain
    const compactDomainSession: SessionRecord = {
      id: 'sess-2',
      timestamp: Date.now(),
      mode: 'domain',
      focusDomain: 'math',
      totalQuestions: 8,
      correctCount: 7,
      accuracy: 88,
      avgSeconds: 21,
      domainBreakdown: {},
    };

    const domainAnalysis = buildSessionAnalysis(compactDomainSession, progress);
    expect(domainAnalysis.title).toBe('Mathematics Focused Drill');
    expect(domainAnalysis.domainSummaries).toHaveLength(1);
    expect(domainAnalysis.domainSummaries[0].domain).toBe('math');
    expect(domainAnalysis.vsOverallDelta).toBe(13); // 88% - 75% math avg
  });
});
