import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCueNotes, playSoundCue } from '../../src/utils/soundEffects.ts';

describe('Unit Tests: Subtle Sound Notification System', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defines distinct, low-volume acoustic profiles for correct answers and earned badges', () => {
    const correctNotes = getCueNotes('correct-answer');
    const badgeNotes = getCueNotes('badge-unlocked');

    expect(correctNotes).toHaveLength(2);
    expect(badgeNotes).toHaveLength(4);

    for (const note of [...correctNotes, ...badgeNotes]) {
      expect(note.peakGain).toBeGreaterThan(0);
      expect(note.peakGain).toBeLessThanOrEqual(0.08);
      expect(note.freq).toBeGreaterThan(200);
      expect(note.durationSec).toBeGreaterThan(0.05);
    }

    // Badge fanfare spans longer and ascends across 4 notes
    expect(badgeNotes[3].freq).toBeGreaterThan(badgeNotes[0].freq);
  });

  it('returns false safely without throwing when muted or when AudioContext is unavailable', () => {
    expect(playSoundCue('correct-answer', false)).toBe(false);
    expect(playSoundCue('badge-unlocked', false)).toBe(false);
    // In Node test environment without window.AudioContext
    expect(playSoundCue('correct-answer', true)).toBe(false);
  });

  it('schedules Web Audio oscillators cleanly when enabled and AudioContext exists', () => {
    const startSpy = vi.fn();
    const stopSpy = vi.fn();
    const connectSpy = vi.fn();

    class MockAudioContext {
      currentTime = 1.0;
      state: AudioContextState = 'running';
      destination = {} as AudioDestinationNode;
      resume = vi.fn().mockResolvedValue(undefined);
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime: vi.fn() },
          connect: connectSpy,
          start: startSpy,
          stop: stopSpy,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: connectSpy,
        };
      }
    }

    vi.stubGlobal('window', {
      AudioContext: MockAudioContext,
      localStorage: {
        getItem: () => 'true',
        setItem: () => {},
      },
    });

    expect(playSoundCue('correct-answer', false)).toBe(false);
    expect(startSpy).not.toHaveBeenCalled();

    expect(playSoundCue('correct-answer', true)).toBe(true);
    expect(startSpy).toHaveBeenCalledTimes(2);
    expect(stopSpy).toHaveBeenCalledTimes(2);

    expect(playSoundCue('badge-unlocked', true)).toBe(true);
    expect(startSpy).toHaveBeenCalledTimes(6);
  });
});
