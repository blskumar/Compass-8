import { describe, expect, it, vi } from 'vitest';
import { generateMasteryPdfReport } from '../../src/utils/pdfReport.ts';
import { getInitialProgress } from '../../src/utils/storage.ts';
import type { StudentProgress } from '../../src/types/aptitude.ts';

const capturedPdfStrings: string[] = [];

vi.mock('jspdf', async () => {
  const actual = await vi.importActual<typeof import('jspdf')>('jspdf');
  const OriginalJsPDF = actual.jsPDF;
  class SpyJsPDF extends OriginalJsPDF {
    constructor(options?: ConstructorParameters<typeof OriginalJsPDF>[0]) {
      super(options);
      const origText = this.text.bind(this);
      this.text = ((text: string | string[], x: number, y: number, opts?: unknown) => {
        if (Array.isArray(text)) {
          capturedPdfStrings.push(...text);
        } else {
          capturedPdfStrings.push(String(text));
        }
        return origText(text, x, y, opts as never);
      }) as typeof this.text;
      this.save = (() => this) as unknown as typeof this.save;
    }
  }
  return { ...actual, jsPDF: SpyJsPDF };
});

describe('Unit Tests: Printable Learning Report PDF Export', () => {
  it('compiles recent performance metrics, streak, and earned badges into the PDF report', () => {
    capturedPdfStrings.length = 0;

    const progress: StudentProgress = {
      ...getInitialProgress(),
      totalSolved: 16,
      totalCorrect: 14,
      bestSprintScore: 9,
      streakDays: 7,
      lastActiveDate: '2026-11-27',
      topicStats: {
        'math::Ratio & Proportion': {
          topic: 'Ratio & Proportion',
          domain: 'math',
          axis: 'quantitative',
          attempts: 10,
          correct: 10,
          totalSeconds: 170,
          targetSecondsTotal: 250,
          lastPracticed: Date.now(),
        },
        'mental::Number Series': {
          topic: 'Number Series',
          domain: 'mental',
          axis: 'logicalPatterns',
          attempts: 6,
          correct: 4,
          totalSeconds: 120,
          targetSecondsTotal: 150,
          lastPracticed: Date.now(),
        },
      },
      sessions: [
        {
          id: 'sess-1',
          timestamp: Date.now(),
          mode: 'domain',
          focusDomain: 'math',
          totalQuestions: 8,
          correctCount: 8,
          accuracy: 100,
          avgSeconds: 17,
          domainBreakdown: {
            math: { correct: 8, total: 8, avgSeconds: 17 },
          },
        },
      ],
    };

    const filename = generateMasteryPdfReport(progress, { studentName: 'Aarav Rao' });
    expect(filename).toMatch(/^compass8-mastery-report-aarav-rao-\d{4}-\d{2}-\d{2}\.pdf$/);

    const combined = capturedPdfStrings.join('\n');
    expect(combined).toContain('Prepared for: Aarav Rao');
    expect(combined).toContain('7d');
    expect(combined).toContain('88%');
    expect(combined).toContain('10 Math Problems Solved');
    expect(combined).toContain('Weekly Consistency Streak');
    expect(combined).toContain('Math Perfectionist');
    expect(combined).toContain('Mental Speed Sprinter');
    expect(combined).toContain('Domain Expert: Ratio & Proportion');
    expect(combined).toContain('Recent Assessment Sessions');
  });

  it('handles fresh profile with zero earned badges gracefully', () => {
    capturedPdfStrings.length = 0;
    const filename = generateMasteryPdfReport(getInitialProgress());
    expect(filename).toMatch(/^compass8-mastery-report-class-8-student-\d{4}-\d{2}-\d{2}\.pdf$/);
    const combined = capturedPdfStrings.join('\n');
    expect(combined).toContain('Earned Achievement Badges (0 of 34)');
    expect(combined).toContain('No badges unlocked yet.');
  });
});
