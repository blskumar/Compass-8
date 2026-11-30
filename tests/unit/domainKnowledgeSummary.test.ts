import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude';
import { buildDomainKnowledgeSummary } from '../../src/utils/domainKnowledgeSummary';

function makeEmptyProgress(): StudentProgress {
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

describe('Unit Tests: Domain Knowledge Summary', () => {
  it('returns an empty-state narrative when no recent tests or topic stats exist', () => {
    const report = buildDomainKnowledgeSummary(makeEmptyProgress());
    expect(report.dataSource).toBe('empty');
    expect(report.topDomain).toBeNull();
    expect(report.lowestDomain).toBeNull();
    expect(report.untestedDomains).toEqual(['math', 'science', 'social', 'mental']);
    expect(report.headlineSummary).toMatch(/No recent test sessions/i);
  });

  it('identifies top-performing and lowest-performing domains from recent test sessions and respects the recent window', () => {
    const progress: StudentProgress = {
      totalSolved: 48,
      totalCorrect: 36,
      bestSprintScore: 10,
      streakDays: 4,
      lastActiveDate: '2026-11-30',
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 8,
          correct: 8,
          totalSeconds: 144,
          targetSecondsTotal: 200,
          lastPracticed: 6000,
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          attempts: 6,
          correct: 3,
          totalSeconds: 180,
          targetSecondsTotal: 150,
          lastPracticed: 6000,
        },
      },
      sessions: [
        // Older session #6 (outside default last-5 window) where social was 100%
        {
          id: 'sess-old',
          timestamp: 1000,
          mode: 'domain',
          focusDomain: 'social',
          totalQuestions: 10,
          correctCount: 10,
          accuracy: 100,
          avgSeconds: 15,
          domainBreakdown: {
            social: { correct: 10, total: 10, avgSeconds: 15 },
          },
        },
        // 5 recent sessions
        {
          id: 'sess-1',
          timestamp: 2000,
          mode: 'diagnostic',
          totalQuestions: 8,
          correctCount: 6,
          accuracy: 75,
          avgSeconds: 22,
          domainBreakdown: {
            math: { correct: 4, total: 4, avgSeconds: 18 },
            science: { correct: 2, total: 4, avgSeconds: 26 },
          },
        },
        {
          id: 'sess-2',
          timestamp: 3000,
          mode: 'diagnostic',
          totalQuestions: 8,
          correctCount: 5,
          accuracy: 63,
          avgSeconds: 25,
          domainBreakdown: {
            social: { correct: 2, total: 4, avgSeconds: 30 },
            mental: { correct: 3, total: 4, avgSeconds: 20 },
          },
        },
        {
          id: 'sess-3',
          timestamp: 4000,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 6,
          correctCount: 5,
          accuracy: 83,
          avgSeconds: 19,
          domainBreakdown: {
            math: { correct: 5, total: 6, avgSeconds: 19 },
          },
        },
        {
          id: 'sess-4',
          timestamp: 5000,
          mode: 'domain',
          focusDomain: 'science',
          totalQuestions: 6,
          correctCount: 5,
          accuracy: 83,
          avgSeconds: 21,
          domainBreakdown: {
            science: { correct: 5, total: 6, avgSeconds: 21 },
          },
        },
        {
          id: 'sess-5',
          timestamp: 6000,
          mode: 'domain',
          focusDomain: 'social',
          totalQuestions: 4,
          correctCount: 2,
          accuracy: 50,
          avgSeconds: 32,
          domainBreakdown: {
            social: { correct: 2, total: 4, avgSeconds: 32 },
          },
        },
      ],
    };

    const recentReport = buildDomainKnowledgeSummary(progress, { recentSessionLimit: 5 });
    expect(recentReport.dataSource).toBe('recent-sessions');
    expect(recentReport.sessionsAnalyzed).toBe(5);
    expect(recentReport.topDomain?.domain).toBe('math');
    expect(recentReport.topDomain?.accuracy).toBe(90); // 9/10
    expect(recentReport.lowestDomain?.domain).toBe('social');
    expect(recentReport.lowestDomain?.accuracy).toBe(50); // 4/8 (excludes sess-old)
    expect(recentReport.spreadPct).toBe(40);
    expect(recentReport.untestedDomains).toEqual([]);
    expect(recentReport.headlineSummary).toContain('Mathematics');
    expect(recentReport.headlineSummary).toContain('Social Studies');
    expect(recentReport.topDomainNarrative).toContain('Ratio & Proportion');
    expect(recentReport.lowestDomainNarrative).toContain('Longitude & Time Zones');

    // When inspecting all sessions, sess-old lifts social from 50% to 78% (14/18)
    const allReport = buildDomainKnowledgeSummary(progress, { recentSessionLimit: null });
    expect(allReport.sessionsAnalyzed).toBe(6);
    const socialAll = allReport.rankedDomains.find((d) => d.domain === 'social');
    expect(socialAll?.accuracy).toBe(78);
  });

  it('handles single-domain recent history gracefully without fabricating a lowest-performing domain', () => {
    const progress: StudentProgress = {
      ...makeEmptyProgress(),
      totalSolved: 6,
      totalCorrect: 5,
      sessions: [
        {
          id: 'sess-only-math',
          timestamp: 5000,
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 6,
          correctCount: 5,
          accuracy: 83,
          avgSeconds: 20,
          domainBreakdown: {
            math: { correct: 5, total: 6, avgSeconds: 20 },
          },
        },
      ],
    };

    const report = buildDomainKnowledgeSummary(progress);
    expect(report.topDomain?.domain).toBe('math');
    expect(report.lowestDomain).toBeNull();
    expect(report.untestedDomains).toEqual(['science', 'social', 'mental']);
    expect(report.headlineSummary).toContain('only tested Mathematics');
  });
});
