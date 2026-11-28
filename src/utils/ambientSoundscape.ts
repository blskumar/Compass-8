export type LofiSceneId = 'warm-rhodes' | 'rain-study' | 'night-library';

export interface LofiSceneMeta {
  id: LofiSceneId;
  label: string;
  description: string;
  cutoffHz: number;
  noiseLevel: number;
  chordIntervalMs: number;
}

export const AMBIENT_SCENES: LofiSceneMeta[] = [
  {
    id: 'warm-rhodes',
    label: 'Warm Keys',
    description: 'Mellow electric piano chords with subtle vinyl warmth',
    cutoffHz: 950,
    noiseLevel: 0.018,
    chordIntervalMs: 3200,
  },
  {
    id: 'rain-study',
    label: 'Rainy Desk',
    description: 'Soft window rain layered over gentle harmonic pads',
    cutoffHz: 1350,
    noiseLevel: 0.052,
    chordIntervalMs: 4000,
  },
  {
    id: 'night-library',
    label: 'Night Library',
    description: 'Deep quiet analog hum with sparse bell overtones',
    cutoffHz: 780,
    noiseLevel: 0.024,
    chordIntervalMs: 3800,
  },
];

export const DEFAULT_AMBIENT_VOLUME = 0.45;
export const AMBIENT_PREFS_STORAGE_KEY = 'compass8_ambient_lofi_v1';

export interface AmbientSoundscapePrefs {
  enabled: boolean;
  volume: number;
  sceneId: LofiSceneId;
}

export function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return DEFAULT_AMBIENT_VOLUME;
  return Math.max(0, Math.min(1, Number(volume.toFixed(2))));
}

export function formatVolumePercent(volume: number): string {
  return `${Math.round(clampVolume(volume) * 100)}%`;
}

export function getAmbientSceneMeta(sceneId: LofiSceneId): LofiSceneMeta {
  return AMBIENT_SCENES.find((s) => s.id === sceneId) ?? AMBIENT_SCENES[0];
}

// Gentle Fmaj7 -> Em7 -> Dm9 -> Cmaj9 lo-fi chord voicings (Hz)
const LOFI_CHORD_VOICINGS: Record<LofiSceneId, number[][]> = {
  'warm-rhodes': [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [130.81, 196.0, 246.94, 293.66], // Cmaj9
  ],
  'rain-study': [
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
  ],
  'night-library': [
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
    [110.0, 164.81, 220.0, 261.63], // Am7
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [123.47, 174.61, 220.0, 293.66], // Bm7b5 soft
  ],
};

export function getChordFrequenciesForStep(sceneId: LofiSceneId, step: number): number[] {
  const bank = LOFI_CHORD_VOICINGS[sceneId] ?? LOFI_CHORD_VOICINGS['warm-rhodes'];
  const idx = ((step % bank.length) + bank.length) % bank.length;
  return bank[idx];
}

export function loadAmbientPrefs(): AmbientSoundscapePrefs {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        enabled: false,
        volume: DEFAULT_AMBIENT_VOLUME,
        sceneId: 'warm-rhodes',
      };
    }
    const raw = window.localStorage.getItem(AMBIENT_PREFS_STORAGE_KEY);
    if (!raw) {
      return {
        enabled: false,
        volume: DEFAULT_AMBIENT_VOLUME,
        sceneId: 'warm-rhodes',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AmbientSoundscapePrefs>;
    const sceneId: LofiSceneId =
      parsed.sceneId && AMBIENT_SCENES.some((s) => s.id === parsed.sceneId)
        ? parsed.sceneId
        : 'warm-rhodes';
    return {
      enabled: Boolean(parsed.enabled),
      volume:
        typeof parsed.volume === 'number'
          ? clampVolume(parsed.volume)
          : DEFAULT_AMBIENT_VOLUME,
      sceneId,
    };
  } catch {
    return {
      enabled: false,
      volume: DEFAULT_AMBIENT_VOLUME,
      sceneId: 'warm-rhodes',
    };
  }
}

export function saveAmbientPrefs(prefs: AmbientSoundscapePrefs): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      AMBIENT_PREFS_STORAGE_KEY,
      JSON.stringify({
        enabled: Boolean(prefs.enabled),
        volume: clampVolume(prefs.volume),
        sceneId: prefs.sceneId,
      })
    );
  } catch {
    // Ignore storage errors cleanly
  }
}

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private chordTimer: number | null = null;
  private step = 0;
  private active = false;
  private currentScene: LofiSceneId = 'warm-rhodes';
  private currentVolume = DEFAULT_AMBIENT_VOLUME;

  private ensureContext(): AudioContext | null {
    try {
      if (typeof window === 'undefined') return null;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private buildPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private triggerChord(): void {
    if (!this.active || !this.ctx || !this.lowpass) return;
    const ctx = this.ctx;
    const meta = getAmbientSceneMeta(this.currentScene);
    const freqs = getChordFrequenciesForStep(this.currentScene, this.step++);
    const now = ctx.currentTime;
    const duration = meta.chordIntervalMs / 1000 + 0.6;

    freqs.forEach((freq, idx) => {
      try {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        // Slight warm detune for analog lo-fi shimmer
        const detuneCents = idx % 2 === 0 ? -4 : 4;
        osc.type = this.currentScene === 'night-library' && idx === freqs.length - 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents, now);

        const stagger = idx * 0.06;
        const peak = idx === 0 ? 0.11 : 0.065;
        noteGain.gain.setValueAtTime(0.0001, now + stagger);
        noteGain.gain.linearRampToValueAtTime(peak, now + stagger + 0.45);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(noteGain);
        noteGain.connect(this.lowpass!);

        osc.start(now + stagger);
        osc.stop(now + duration + 0.05);
      } catch {
        // Ignore single voice scheduling error cleanly
      }
    });
  }

  public start(sceneId: LofiSceneId, volume: number): boolean {
    this.currentScene = sceneId;
    this.currentVolume = clampVolume(volume);

    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (this.active) {
      this.applySceneAndVolume();
      return true;
    }

    try {
      const meta = getAmbientSceneMeta(this.currentScene);
      const now = ctx.currentTime;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(meta.cutoffHz, now);
      lowpass.Q.setValueAtTime(0.7, now);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(this.currentVolume * 0.5, now + 0.35);

      lowpass.connect(masterGain);
      masterGain.connect(ctx.destination);

      const noiseBuffer = this.buildPinkNoiseBuffer(ctx);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(meta.noiseLevel, now);

      noiseSource.connect(noiseGain);
      noiseGain.connect(lowpass);
      noiseSource.start(now);

      this.lowpass = lowpass;
      this.masterGain = masterGain;
      this.noiseSource = noiseSource;
      this.noiseGain = noiseGain;
      this.active = true;

      this.triggerChord();
      this.chordTimer = window.setInterval(() => {
        this.triggerChord();
      }, meta.chordIntervalMs);

      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  private applySceneAndVolume(): void {
    if (!this.active || !this.ctx) return;
    const now = this.ctx.currentTime;
    const meta = getAmbientSceneMeta(this.currentScene);

    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume * 0.5, now, 0.06);
    }
    if (this.lowpass) {
      this.lowpass.frequency.setTargetAtTime(meta.cutoffHz, now, 0.12);
    }
    if (this.noiseGain) {
      this.noiseGain.gain.setTargetAtTime(meta.noiseLevel, now, 0.12);
    }
  }

  public setVolume(volume: number): void {
    this.currentVolume = clampVolume(volume);
    if (!this.active || !this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(this.currentVolume * 0.5, this.ctx.currentTime, 0.05);
  }

  public setScene(sceneId: LofiSceneId): void {
    if (this.currentScene === sceneId) return;
    this.currentScene = sceneId;
    if (!this.active) return;

    const meta = getAmbientSceneMeta(sceneId);
    this.applySceneAndVolume();
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = window.setInterval(() => {
        this.triggerChord();
      }, meta.chordIntervalMs);
    }
    this.triggerChord();
  }

  public stop(): void {
    this.active = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }

    const master = this.masterGain;
    const noise = this.noiseSource;
    const lowpass = this.lowpass;
    const noiseGain = this.noiseGain;
    const ctx = this.ctx;

    this.masterGain = null;
    this.noiseSource = null;
    this.lowpass = null;
    this.noiseGain = null;

    try {
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.setTargetAtTime(0.0001, now, 0.05);
        window.setTimeout(() => {
          try {
            noise?.stop();
            noise?.disconnect();
            noiseGain?.disconnect();
            lowpass?.disconnect();
            master.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        }, 180);
      } else {
        noise?.stop();
        noise?.disconnect();
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}
