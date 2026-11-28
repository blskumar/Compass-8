import { describe, expect, it } from 'vitest';
import {
  buildStudyPartnerContents,
  buildStudyPartnerSystemInstruction,
  STUDY_PARTNER_MODEL,
} from '../../src/server/studyPartnerAi.ts';
import {
  ActiveLabQuestionContext,
  buildQuickStudyPrompts,
  mergeLabContext,
} from '../../src/utils/studyPartner.ts';

describe('Unit Tests: Skill Lab Study Partner & Mentor Context Integration', () => {
  const sampleContext: ActiveLabQuestionContext = {
    domain: 'math',
    moduleId: 'math-profit',
    moduleLabel: 'Profit & Discount',
    contextKey: 'profit-core-400-50-20',
    title: 'Selling Price Check',
    prompt:
      'With Cost Price ₹400, a 50% markup, and a 20% discount on Marked Price, what is the final Selling Price (₹)?',
    unitLabel: '₹',
    tier: 'core',
    attemptStatus: 'wrong',
    studentGuess: '520',
    hint: 'Calculate Marked Price from ₹400 first, then subtract 20% from Marked Price.',
    reasoningSteps: [
      'Compute Marked Price: ₹400 × 1.50 = ₹600.',
      'Discount is 20% of ₹600 = ₹120.',
      'Final Selling Price = ₹600 − ₹120 = ₹480.',
    ],
  };

  it('uses gemini-4-hydrogen and merges Skill Lab metadata with active challenge state', () => {
    expect(STUDY_PARTNER_MODEL).toBe('gemini-4-hydrogen');
    expect(mergeLabContext({ domain: 'math', moduleId: 'math-profit', moduleLabel: 'Profit & Discount' }, null)).toBeNull();

    const merged = mergeLabContext(
      { domain: 'math', moduleId: 'math-profit', moduleLabel: 'Profit & Discount' },
      {
        contextKey: sampleContext.contextKey,
        title: sampleContext.title,
        prompt: sampleContext.prompt,
        unitLabel: sampleContext.unitLabel,
        tier: sampleContext.tier,
        attemptStatus: sampleContext.attemptStatus,
        studentGuess: sampleContext.studentGuess,
        hint: sampleContext.hint,
        reasoningSteps: sampleContext.reasoningSteps,
      }
    );
    expect(merged?.domain).toBe('math');
    expect(merged?.moduleLabel).toBe('Profit & Discount');
    expect(merged?.studentGuess).toBe('520');
  });

  it('builds tailored quick prompts when a student gets stuck or submits a wrong guess', () => {
    const wrongPrompts = buildQuickStudyPrompts(sampleContext, true);
    expect(wrongPrompts).toHaveLength(3);
    expect(wrongPrompts[0].id).toBe('check-attempt');
    expect(wrongPrompts[0].message).toContain('520');
    expect(wrongPrompts.some((p) => p.id === 'alt-example')).toBe(true);

    const idlePrompts = buildQuickStudyPrompts(
      { ...sampleContext, attemptStatus: 'idle', studentGuess: '' },
      false
    );
    expect(idlePrompts[0].id).toBe('clarify-step');
    expect(idlePrompts.some((p) => p.id === 'formula-rule')).toBe(true);
  });

  it('instructs Gemini never to spoil unsolved answers and adapts to Mentor Mode', () => {
    const unsolvedWithMentor = buildStudyPartnerSystemInstruction(true, sampleContext);
    expect(unsolvedWithMentor).toContain('Mentor Mode is ON');
    expect(unsolvedWithMentor).toContain('NEVER reveal the final numeric answer');
    expect(unsolvedWithMentor).toContain('Profit & Discount');
    expect(unsolvedWithMentor).toContain("Student's Current Input: 520");

    const solvedNoMentor = buildStudyPartnerSystemInstruction(false, {
      ...sampleContext,
      attemptStatus: 'correct',
    });
    expect(solvedNoMentor).toContain('Mentor Mode is OFF');
    expect(solvedNoMentor).toContain('ALREADY solved');
  });

  it('formats multi-turn chat history cleanly for Gemini contents', () => {
    const single = buildStudyPartnerContents({
      message: 'Show an easier example',
      mentorMode: true,
      questionContext: sampleContext,
    });
    expect(single).toBe('Show an easier example');

    const multi = buildStudyPartnerContents({
      message: 'Thanks, what about 10% off 300?',
      history: [
        { role: 'user', text: 'I got 520.' },
        { role: 'assistant', text: 'Check what price the 20% discount applies to.' },
      ],
      mentorMode: true,
      questionContext: sampleContext,
    });
    expect(multi).toContain('Student: I got 520.');
    expect(multi).toContain('Study Partner: Check what price the 20% discount applies to.');
    expect(multi).toContain('Thanks, what about 10% off 300?');
  });
});
