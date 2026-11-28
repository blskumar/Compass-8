export type FocusPhase = 'focus' | 'short-break' | 'long-break';

export type FocusPresetId = 'sprint-study' | 'classic' | 'deep-work';

export interface FocusPreset {
  id: FocusPresetId;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export const FOCUS_PRESETS: Record<FocusPresetId, FocusPreset> = {
  'sprint-study': {
    id: 'sprint-study',
    label: '15 / 3 min',
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
  },
  classic: {
    id: 'classic',
    label: '25 / 5 min',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  },
  'deep-work': {
    id: 'deep-work',
    label: '45 / 10 min',
    focusMinutes: 45,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
  },
};

export const FOCUS_PHASE_LABELS: Record<FocusPhase, string> = {
  focus: 'Deep Focus',
  'short-break': 'Short Break',
  'long-break': 'Long Break',
};

export function getPhaseDurationSeconds(presetId: FocusPresetId, phase: FocusPhase): number {
  const preset = FOCUS_PRESETS[presetId];
  switch (phase) {
    case 'focus':
      return preset.focusMinutes * 60;
    case 'short-break':
      return preset.shortBreakMinutes * 60;
    case 'long-break':
      return preset.longBreakMinutes * 60;
  }
}

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getNextFocusPhase(
  currentPhase: FocusPhase,
  completedFocusBlocks: number
): { nextPhase: FocusPhase; nextCompletedFocusBlocks: number } {
  if (currentPhase === 'focus') {
    const nextCompleted = completedFocusBlocks + 1;
    const nextPhase: FocusPhase = nextCompleted % 4 === 0 ? 'long-break' : 'short-break';
    return { nextPhase, nextCompletedFocusBlocks: nextCompleted };
  }
  return { nextPhase: 'focus', nextCompletedFocusBlocks: completedFocusBlocks };
}

export function playGentleIntervalChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25]; // C5 -> E5 soft academic chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.48);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore audio context errors cleanly in restricted environments
  }
}
