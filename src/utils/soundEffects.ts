export type SoundCueType = 'correct-answer' | 'badge-unlocked';

export interface CueNote {
  freq: number;
  delaySec: number;
  durationSec: number;
  peakGain: number;
  type: OscillatorType;
}

const SOUND_PREF_KEY = 'compass8_sound_enabled_v1';

let sharedAudioContext: AudioContext | null = null;

export function loadSoundEnabled(): boolean {
  try {
    if (typeof window === 'undefined') return true;
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors cleanly
  }
}

export function getCueNotes(cue: SoundCueType): CueNote[] {
  if (cue === 'correct-answer') {
    return [
      { freq: 659.25, delaySec: 0, durationSec: 0.14, peakGain: 0.045, type: 'sine' }, // E5
      { freq: 830.61, delaySec: 0.075, durationSec: 0.2, peakGain: 0.052, type: 'sine' }, // G#5
    ];
  }

  // badge-unlocked: warm four-note academic merit chime (C5 -> E5 -> G5 -> C6)
  return [
    { freq: 523.25, delaySec: 0, durationSec: 0.16, peakGain: 0.045, type: 'triangle' },
    { freq: 659.25, delaySec: 0.09, durationSec: 0.18, peakGain: 0.05, type: 'triangle' },
    { freq: 783.99, delaySec: 0.18, durationSec: 0.2, peakGain: 0.052, type: 'sine' },
    { freq: 1046.5, delaySec: 0.27, durationSec: 0.34, peakGain: 0.058, type: 'sine' },
  ];
}

function getAudioContextInstance(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx();
    }
    if (sharedAudioContext.state === 'suspended') {
      void sharedAudioContext.resume().catch(() => {});
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

export function playSoundCue(cue: SoundCueType, enabled = loadSoundEnabled()): boolean {
  if (!enabled) return false;

  const ctx = getAudioContextInstance();
  if (!ctx) return false;

  try {
    const notes = getCueNotes(cue);
    const startTime = ctx.currentTime + 0.01;

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, startTime + note.delaySec);

      gain.gain.setValueAtTime(0.0001, startTime + note.delaySec);
      gain.gain.exponentialRampToValueAtTime(
        note.peakGain,
        startTime + note.delaySec + 0.018
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + note.delaySec + note.durationSec
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + note.delaySec);
      osc.stop(startTime + note.delaySec + note.durationSec + 0.02);
    }

    return true;
  } catch {
    return false;
  }
}
