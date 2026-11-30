import { describe, expect, it } from 'vitest';
import { StudentProgress } from '../../src/types/aptitude';
import {
  buildDomainProficiencyRadarData,
  classifyDomainProficiencyTier,
  CORE_RADAR_DOMAINS,
  MASTERY_BENCHMARK_PCT,
} from '../../src/utils/domainProficiencyRadar';

function createEmptyProgress(): StudentProgress {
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

describe('Unit Tests: Four-Domain Proficiency Radar Data Builder', () => {
  it('returns all four core domains in math, science, social, mental order for empty progress', () => {
    const summary = buildDomainProficiencyRadarData(createEmptyProgress(), 'class8', [8]);

    expect(summary.data.map((d) => d.domain)).toEqual(CORE_RADAR_DOMAINS);
    expect(summary.data.map((d) => d.label)).toEqual([
      'Math',
      'Science',
      'Social Studies',
      'Mental Ability',
    ]);
    expect(summary.testedDomainsCount).toBe(0);
    expect(summary.averageProficiency).toBeNull();
    expect(summary.balanceScore).toBeNull();
    expect(summary.strongestDomain).toBeNull();
    expect(summary.data.every((d) => d.proficiency === 0 && d.benchmark === MASTERY_BENCHMARK_PCT)).toBe(
      true
    );
    expect(summary.data.every((d) => d.tier === 'Untested')).toBe(true);
  });

  it('computes domain proficiencies, tiers, strongest domain, growth domain, and balance score', () => {
    const progress: StudentProgress = {
      ...createEmptyProgress(),
      totalSolved: 20,
      totalCorrect: 15,
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          grade: 8,
          attempts: 5,
          correct: 5,
          totalSeconds: 100,
          targetSecondsTotal: 125,
          lastPracticed: 1000,
        },
        'science::Force & Pressure': {
          topic: 'Force & Pressure',
          domain: 'science',
          axis: 'scientificInquiry',
          grade: 8,
          attempts: 5,
          correct: 4,
          totalSeconds: 110,
          targetSecondsTotal: 125,
          lastPracticed: 1000,
        },
        'social::Longitude & Time Zones': {
          topic: 'Longitude & Time Zones',
          domain: 'social',
          axis: 'socialData',
          grade: 8,
          attempts: 5,
          correct: 3,
          totalSeconds: 130,
          targetSecondsTotal: 125,
          lastPracticed: 1000,
        },
        'mental::Number Series': {
          topic: 'Number Series',
          domain: 'mental',
          axis: 'logicalPatterns',
          grade: 8,
          attempts: 5,
          correct: 3,
          totalSeconds: 90,
          targetSecondsTotal: 125,
          lastPracticed: 1000,
        },
      },
    };

    const summary = buildDomainProficiencyRadarData(progress, 'class8', [8]);
    expect(summary.testedDomainsCount).toBe(4);
    expect(summary.averageProficiency).toBe(75);
    expect(summary.strongestDomain?.domain).toBe('math');
    expect(summary.strongestDomain?.tier).toBe('Expert');
    expect(summary.balanceScore).toBe(60); // 100 - (100 - 60)

    const byDomain = Object.fromEntries(summary.data.map((d) => [d.domain, d]));
    expect(byDomain.math.proficiency).toBe(100);
    expect(byDomain.math.tier).toBe('Expert');
    expect(byDomain.science.proficiency).toBe(80);
    expect(byDomain.science.tier).toBe('Proficient');
    expect(byDomain.social.proficiency).toBe(60);
    expect(byDomain.social.tier).toBe('Developing');
    expect(byDomain.mental.proficiency).toBe(60);
    expect(byDomain.mental.tier).toBe('Developing');
  });

  it('classifies proficiency tiers accurately', () => {
    expect(classifyDomainProficiencyTier(null, 0)).toBe('Untested');
    expect(classifyDomainProficiencyTier(90, 2)).toBe('Proficient'); // Needs >=3 attempts for Expert
    expect(classifyDomainProficiencyTier(90, 3)).toBe('Expert');
    expect(classifyDomainProficiencyTier(75, 4)).toBe('Proficient');
    expect(classifyDomainProficiencyTier(55, 4)).toBe('Developing');
  });
});
