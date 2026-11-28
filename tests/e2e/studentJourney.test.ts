import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { generateFreshQuestion } from '../../src/data/questionEngine.ts';
import { createApiApp } from '../../src/server/createApp.ts';
import { getAxisScores, getDomainMetrics, getInitialProgress } from '../../src/utils/storage.ts';
import { generateMasteryPdfReport } from '../../src/utils/pdfReport.ts';
import type { DifficultyLevel, DomainId } from '../../src/types/aptitude.ts';
import type { ProgressRepository, ProgressSnapshot } from '../../src/db/repository.ts';

// Mock jsPDF save to avoid filesystem/DOM anchor side effects inside Node test runner
vi.mock('jspdf', async () => {
  const actual = await vi.importActual<typeof import('jspdf')>('jspdf');
  const OriginalJsPDF = actual.jsPDF;
  class TestJsPDF extends OriginalJsPDF {
    constructor(options?: ConstructorParameters<typeof OriginalJsPDF>[0]) {
      super(options);
      this.save = (() => this) as unknown as typeof this.save;
    }
  }
  return { ...actual, jsPDF: TestJsPDF };
});

function createE2ERepo(): ProgressRepository {
  const snap: ProgressSnapshot = { studentName: '', progress: getInitialProgress() };
  return {
    async getUserProgress() {
      return structuredClone(snap);
    },
    async saveSession(_uid, _email, input) {
      const correctCount = input.attempts.filter((a) => a.isCorrect).length;
      const totalSeconds = input.attempts.reduce((s, a) => s + a.timeSeconds, 0);
      for (const att of input.attempts) {
        const key = `${att.domain}::${att.topic}`;
        const prev = snap.progress.topicStats[key];
        snap.progress.topicStats[key] = {
          topic: att.topic,
          domain: att.domain,
          axis: att.axis,
          attempts: (prev?.attempts ?? 0) + 1,
          correct: (prev?.correct ?? 0) + (att.isCorrect ? 1 : 0),
          totalSeconds: (prev?.totalSeconds ?? 0) + att.timeSeconds,
          targetSecondsTotal: (prev?.targetSecondsTotal ?? 0) + att.targetSeconds,
          lastPracticed: Date.now(),
        };
      }
      snap.progress.totalSolved += input.attempts.length;
      snap.progress.totalCorrect += correctCount;
      if (input.mode === 'sprint') {
        snap.progress.bestSprintScore = Math.max(snap.progress.bestSprintScore, correctCount);
      }
      snap.progress.sessions.unshift({
        id: input.clientSessionId || 'e2e-sess',
        timestamp: Date.now(),
        mode: input.mode,
        focusDomain: input.focusDomain,
        totalQuestions: input.attempts.length,
        correctCount,
        accuracy: Math.round((correctCount / input.attempts.length) * 100),
        avgSeconds: Math.round(totalSeconds / input.attempts.length),
        domainBreakdown: {},
      });
      return structuredClone(snap);
    },
    async updateDisplayName(_uid, _email, name) {
      snap.studentName = name;
      return { studentName: name };
    },
    async resetProgress() {
      snap.progress = getInitialProgress();
      return structuredClone(snap);
    },
  };
}

describe('End-to-End & Spec Compliance Suite', () => {
  it('simulates full 12-question balanced adaptive diagnostic -> REST sync -> analytics -> PDF generation', async () => {
    const token = 'e2e-token';
    const app = createApiApp({
      verifyToken: async () => ({ uid: 'e2e-student', email: 'student@class8.edu', name: 'Meera' }),
      repo: createE2ERepo(),
    });

    const cycle: DomainId[] = ['math', 'mental', 'science', 'social'];
    const usedIds = new Set<string>();
    let difficulty: DifficultyLevel = 2;
    let streak = 0;

    const attempts = [];
    for (let idx = 0; idx < 12; idx++) {
      const domain = cycle[idx % 4];
      const q = generateFreshQuestion(domain, difficulty, usedIds);
      usedIds.add(q.id);

      // Simulate student answering 9 correctly and missing every 4th (Social)
      const isCorrect = idx % 4 !== 3;
      attempts.push({
        questionId: q.id,
        domain: q.domain,
        topic: q.topic,
        axis: q.axis,
        difficulty: q.difficulty,
        selectedIndex: isCorrect ? q.correctIndex : (q.correctIndex + 1) % 4,
        correctIndex: q.correctIndex,
        isCorrect,
        timeSeconds: isCorrect ? 18 : 34,
        targetSeconds: q.targetSeconds,
        usedHint: !isCorrect,
      });

      if (isCorrect) {
        streak += 1;
        if (streak >= 2 && difficulty < 3) {
          difficulty = (difficulty + 1) as DifficultyLevel;
          streak = 0;
        }
      } else {
        streak = 0;
        if (difficulty > 1) {
          difficulty = (difficulty - 1) as DifficultyLevel;
        }
      }
    }

    // Verify 3-3-3-3 balance per LLD Section 2.3
    for (const dom of cycle) {
      expect(attempts.filter((a) => a.domain === dom)).toHaveLength(3);
    }

    // Persist through REST API
    const saveRes = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'diagnostic', attempts });

    expect(saveRes.status).toBe(201);
    const updatedProgress = saveRes.body.progress;
    expect(updatedProgress.totalSolved).toBe(12);
    expect(updatedProgress.totalCorrect).toBe(9);

    // Verify per-domain metrics and radar axes
    expect(getDomainMetrics(updatedProgress, 'math').accuracy).toBe(100);
    expect(getDomainMetrics(updatedProgress, 'social').accuracy).toBe(0);
    expect(getAxisScores(updatedProgress).mentalSpeed.score).toBeGreaterThan(0);

    // Verify PDF mastery report generates cleanly with personalized filename
    const filename = generateMasteryPdfReport(updatedProgress, { studentName: 'Meera Nair' });
    expect(filename).toMatch(/^compass8-mastery-report-meera-nair-\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  it('validates presence of all 4 specification & design docs and UI/UX compliance invariants', () => {
    const root = process.cwd();
    const requiredDocs = [
      'docs/PRODUCT_SPEC.md',
      'docs/WIREFRAMES.md',
      'docs/HLD.md',
      'docs/LLD.md',
    ];
    for (const rel of requiredDocs) {
      const fullPath = path.join(root, rel);
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(fs.readFileSync(fullPath, 'utf8').length).toBeGreaterThan(500);
    }

    // UI/UX & Iframe Safety Contract: Ensure zero window.alert/confirm/open in src/
    const srcFiles = [
      'src/App.tsx',
      'src/components/Header.tsx',
      'src/components/OverviewView.tsx',
      'src/components/DiagnosticView.tsx',
      'src/components/SkillLabView.tsx',
      'src/components/ProgressView.tsx',
    ];
    for (const rel of srcFiles) {
      const code = fs.readFileSync(path.join(root, rel), 'utf8');
      expect(code).not.toMatch(/window\.(alert|confirm|open)\s*\(/);
    }
  });
});
