import { describe, expect, it } from 'vitest';
import {
  FOCUS_PRESETS,
  formatTimerClock,
  getNextFocusPhase,
  getPhaseDurationSeconds,
} from '../../src/utils/focusTimer.ts';

describe('Unit Tests: Skill Lab Focus Session Pomodoro Timer', () => {
  it('computes accurate phase durations for every Pomodoro preset', () => {
    expect(getPhaseDurationSeconds('classic', 'focus')).toBe(25 * 60);
    expect(getPhaseDurationSeconds('classic', 'short-break')).toBe(5 * 60);
    expect(getPhaseDurationSeconds('classic', 'long-break')).toBe(15 * 60);

    expect(getPhaseDurationSeconds('sprint-study', 'focus')).toBe(15 * 60);
    expect(getPhaseDurationSeconds('deep-work', 'focus')).toBe(45 * 60);
    expect(Object.keys(FOCUS_PRESETS)).toHaveLength(3);
  });

  it('formats countdown clocks with zero-padded MM:SS tabular layout', () => {
    expect(formatTimerClock(1500)).toBe('25:00');
    expect(formatTimerClock(65)).toBe('01:05');
    expect(formatTimerClock(0)).toBe('00:00');
    expect(formatTimerClock(-12)).toBe('00:00');
  });

  it('transitions through short breaks and triggers a long break after every 4th focus block', () => {
    const after1 = getNextFocusPhase('focus', 0);
    expect(after1).toEqual({ nextPhase: 'short-break', nextCompletedFocusBlocks: 1 });

    const backToFocus = getNextFocusPhase('short-break', 1);
    expect(backToFocus).toEqual({ nextPhase: 'focus', nextCompletedFocusBlocks: 1 });

    const after4 = getNextFocusPhase('focus', 3);
    expect(after4).toEqual({ nextPhase: 'long-break', nextCompletedFocusBlocks: 4 });

    const afterLongBreak = getNextFocusPhase('long-break', 4);
    expect(afterLongBreak).toEqual({ nextPhase: 'focus', nextCompletedFocusBlocks: 4 });
  });
});
