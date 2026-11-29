export type LofiSceneId = 'warm-rhodes' | 'rain-study' | 'night-library';

export interface LofiSceneMeta {
  id: LofiSceneId;
  label: string;
  description: string;
  cutoffHz: number;
  noiseLevel: number;
  chordIntervalMs: number;
  musicalKey: string;
  textureLabel: string;
}

export const AMBIENT_SCENES: LofiSceneMeta[] = [
  {
    id: 'warm-rhodes',
    label: 'Warm Keys',
    description: 'Mellow Rhodes electric piano jazz chords with soft melody & vinyl warmth',
    cutoffHz: 1850,
    noiseLevel: 0.045,
    chordIntervalMs: 3200,
    musicalKey: 'D Major',
    textureLabel: 'Rhodes Piano · Vinyl Crackle',
  },
  {
    id: 'rain-study',
    label: 'Rainy Desk',
    description: 'Cozy stereo window rain & raindrops layered over sparse felt-piano pads',
    cutoffHz: 3400,
    noiseLevel: 0.24,
    chordIntervalMs: 4800,
    musicalKey: 'F Minor',
    textureLabel: 'Window Rain · Felt Pad',
  },
  {
    id: 'night-library',
    label: 'Night Library',
    description: 'Crystalline celesta arpeggios over a warm bowed cello drone & quiet room air',
    cutoffHz: 2400,
    noiseLevel: 0.11,
    chordIntervalMs: 4200,
    musicalKey: 'E Minor',
    textureLabel: 'Celesta Bells · Bowed Fifths',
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

// Each scene uses a completely distinct musical key, register, and harmonic progression (Hz)
const LOFI_CHORD_VOICINGS: Record<LofiSceneId, number[][]> = {
  // Warm Keys — Uplifting D Major lo-fi jazz (Dmaj7 -> Bm7 -> Gmaj7 -> A6/9)
  'warm-rhodes': [
    [293.66, 369.99, 440.0, 554.37], // Dmaj7 (D4, F#4, A4, C#5)
    [246.94, 293.66, 369.99, 440.0], // Bm7   (B3, D4, F#4, A4)
    [196.0, 293.66, 369.99, 493.88], // Gmaj7 (G3, D4, F#4, B4)
    [220.0, 277.18, 329.63, 493.88], // A6/9  (A3, C#4, E4, B4)
  ],
  // Rainy Desk — Meditative F Minor / Ab Major (Fm9 -> Dbmaj7 -> Abmaj7 -> Eb6)
  'rain-study': [
    [174.61, 207.65, 261.63, 311.13], // Fm7    (F3, Ab3, C4, Eb4)
    [138.59, 207.65, 261.63, 349.23], // Dbmaj7 (Db3, Ab3, C4, F4)
    [207.65, 261.63, 311.13, 392.0], // Abmaj7 (Ab3, C4, Eb4, G4)
    [155.56, 233.08, 261.63, 311.13], // Eb6    (Eb3, Bb3, C4, Eb4)
  ],
  // Night Library — Contemplative E Minor / Dorian (Em9 -> Cmaj9 -> Gmaj7 -> Dsus2)
  'night-library': [
    [164.81, 246.94, 293.66, 369.99], // Em9   (E3, B3, D4, F#4)
    [130.81, 196.0, 246.94, 329.63], // Cmaj9 (C3, G3, B3, E4)
    [196.0, 246.94, 293.66, 369.99], // Gmaj7 (G3, B3, D4, F#4)
    [146.83, 220.0, 293.66, 329.63], // Dsus2 (D3, A3, D4, E4)
  ],
};

// Warm Keys root bass notes (one octave below harmonic anchor)
const WARM_RHODES_BASS = [146.83, 123.47, 98.0, 110.0]; // D3, B2, G2, A2

// Warm Keys gentle pentatonic top-line phrases per bar (Hz)
const WARM_RHODES_MELODIES: number[][] = [
  [587.33, 659.25, 739.99], // D5, E5, F#5
  [554.37, 493.88, 440.0], // C#5, B4, A4
  [493.88, 587.33, 659.25], // B4, D5, E5
  [554.37, 440.0, 587.33], // C#5, A4, D5
];

// Rainy Desk sparse felt-piano droplet motifs (Ab Major / F Minor pentatonic)
const RAIN_STUDY_FELT_NOTES: number[][] = [
  [523.25, 466.16], // C5, Bb4
  [415.3, 523.25], // Ab4, C5
  [622.25, 523.25], // Eb5, C5
  [466.16, 415.3], // Bb4, Ab4
];

// Night Library bowed cello open fifths (Hz)
const NIGHT_LIBRARY_FIFTHS: [number, number][] = [
  [82.41, 123.47], // E2 + B2
  [65.41, 98.0], // C2 + G2
  [98.0, 146.83], // G2 + D3
  [73.42, 110.0], // D2 + A2
];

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

interface ActiveSceneRig {
  id: number;
  sceneId: LofiSceneId;
  bus: GainNode;
  fadeGains: GainNode[];
  timers: number[];
  loopSources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
  disposed: boolean;
}

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterBus: AudioNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private activeRig: ActiveSceneRig | null = null;
  private rigCounter = 0;
  private step = 0;
  private active = false;
  private currentScene: LofiSceneId = 'warm-rhodes';
  private currentVolume = DEFAULT_AMBIENT_VOLUME;

  // Cached noise buffers per AudioContext so scene switching is instant
  private vinylBuffer: AudioBuffer | null = null;
  private stereoRainBuffer: AudioBuffer | null = null;
  private brownNoiseBuffer: AudioBuffer | null = null;

  public getCurrentScene(): LofiSceneId {
    return this.currentScene;
  }

  public isActive(): boolean {
    return this.active;
  }

  public resumeIfSuspended(): void {
    if (!this.active || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    try {
      if (typeof window === 'undefined') return null;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtx();
        this.masterGain = null;
        this.masterBus = null;
        this.reverbNode = null;
        this.vinylBuffer = null;
        this.stereoRainBuffer = null;
        this.brownNoiseBuffer = null;
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }

      this.ensureMasterChain(this.ctx);
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureMasterChain(ctx: AudioContext): void {
    if (this.masterGain && this.masterBus) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(this.currentVolume * 0.72, now);

    // Gentle soft-knee compressor keeps every scene warm and prevents clipping
    let inputNode: AudioNode = masterGain;
    if (typeof ctx.createDynamicsCompressor === 'function') {
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, now);
      compressor.knee.setValueAtTime(18, now);
      compressor.ratio.setValueAtTime(3, now);
      compressor.attack.setValueAtTime(0.015, now);
      compressor.release.setValueAtTime(0.22, now);
      compressor.connect(masterGain);
      inputNode = compressor;
    }

    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;
    this.masterBus = inputNode;

    // Warm stereo algorithmic hall reverb shared cleanly via per-scene wet sends
    if (typeof ctx.createConvolver === 'function') {
      try {
        const convolver = ctx.createConvolver();
        convolver.buffer = this.buildWarmReverbImpulse(ctx, 2.5, 2.8);
        convolver.connect(inputNode);
        this.reverbNode = convolver;
      } catch {
        this.reverbNode = null;
      }
    }
  }

  private buildWarmReverbImpulse(
    ctx: AudioContext,
    durationSeconds: number,
    decayExponent: number
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSeconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const channel = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decayExponent);
        const white = Math.random() * 2 - 1;
        // One-pole lowpass damping inside IR eliminates metallic ringing
        lp = lp * 0.68 + white * 0.32;
        channel[i] = lp * env * 0.55;
      }
    }
    return impulse;
  }

  private getVinylBuffer(ctx: AudioContext): AudioBuffer {
    if (this.vinylBuffer && this.vinylBuffer.sampleRate === ctx.sampleRate) {
      return this.vinylBuffer;
    }
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let pink = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        pink = pink * 0.96 + white * 0.04;
        // Occasional soft vinyl dust ticks (~2–3 per second)
        const crackle = Math.random() > 0.99992 ? (Math.random() * 2 - 1) * 0.45 : 0;
        const microPop = Math.random() > 0.9996 ? (Math.random() * 2 - 1) * 0.12 : 0;
        data[i] = pink * 0.18 + crackle + microPop;
      }
    }
    this.vinylBuffer = buffer;
    return buffer;
  }

  private getStereoRainBuffer(ctx: AudioContext): AudioBuffer {
    if (this.stereoRainBuffer && this.stereoRainBuffer.sampleRate === ctx.sampleRate) {
      return this.stereoRainBuffer;
    }
    const length = ctx.sampleRate * 5;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
        // Blend smooth pink wash with delicate light rain patter texture
        const patter = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.16 : 0;
        data[i] = Math.max(-0.9, Math.min(0.9, pink + patter));
      }
    }
    this.stereoRainBuffer = buffer;
    return buffer;
  }

  private getBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.brownNoiseBuffer && this.brownNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.brownNoiseBuffer;
    }
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-0.85, Math.min(0.85, lastOut * 2.4));
      }
    }
    this.brownNoiseBuffer = buffer;
    return buffer;
  }

  private createPanner(ctx: AudioContext, pan: number): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      return panner;
    }
    const fallback = ctx.createGain();
    fallback.gain.setValueAtTime(1, ctx.currentTime);
    return fallback;
  }

  private disposeRig(rig: ActiveSceneRig | null, fadeSeconds = 0.16): void {
    if (!rig || rig.disposed) return;
    rig.disposed = true;

    for (const timerId of rig.timers) {
      window.clearInterval(timerId);
      window.clearTimeout(timerId);
    }
    rig.timers = [];

    const ctx = this.ctx;
    try {
      if (ctx && ctx.state !== 'closed') {
        const now = ctx.currentTime;
        for (const gainNode of rig.fadeGains) {
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setTargetAtTime(0, now, fadeSeconds / 3);
        }
      }
    } catch {
      // Ignore parameter ramp errors cleanly
    }

    const cleanupMs = Math.round(fadeSeconds * 1000) + 80;
    window.setTimeout(() => {
      for (const src of rig.loopSources) {
        try {
          src.stop();
        } catch {
          // Ignore already stopped sources
        }
        try {
          src.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }
      for (const node of rig.nodes) {
        try {
          node.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }
      try {
        rig.bus.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }, cleanupMs);
  }

  private launchScene(sceneId: LofiSceneId): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterBus || !this.active) return;

    // Cleanly fade out and tear down any previously running scene rig
    if (this.activeRig) {
      this.disposeRig(this.activeRig, 0.16);
      this.activeRig = null;
    }

    this.step = 0;
    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + 0.24);
    bus.connect(this.masterBus);

    const rig: ActiveSceneRig = {
      id: ++this.rigCounter,
      sceneId,
      bus,
      fadeGains: [bus],
      timers: [],
      loopSources: [],
      nodes: [],
      disposed: false,
    };
    this.activeRig = rig;

    if (sceneId === 'warm-rhodes') {
      this.setupWarmRhodesScene(ctx, rig);
    } else if (sceneId === 'rain-study') {
      this.setupRainStudyScene(ctx, rig);
    } else {
      this.setupNightLibraryScene(ctx, rig);
    }
  }

  // =========================================================================
  // SCENE 1: WARM KEYS — Fender Rhodes Jazz Chords + Melody + Vinyl Crackle
  // =========================================================================
  private setupWarmRhodesScene(ctx: AudioContext, rig: ActiveSceneRig): void {
    const now = ctx.currentTime;
    const meta = getAmbientSceneMeta('warm-rhodes');

    // Warm electric piano tone shaper + stereo reverb send
    const pianoLowpass = ctx.createBiquadFilter();
    pianoLowpass.type = 'lowpass';
    pianoLowpass.frequency.setValueAtTime(meta.cutoffHz, now);
    pianoLowpass.Q.setValueAtTime(0.55, now);

    // Subtle classic Rhodes stereo tremolo (gentle volume shimmer)
    const tremoloGain = ctx.createGain();
    tremoloGain.gain.setValueAtTime(0.92, now);
    const tremoloLfo = ctx.createOscillator();
    tremoloLfo.type = 'sine';
    tremoloLfo.frequency.setValueAtTime(2.4, now);
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.setValueAtTime(0.08, now);
    tremoloLfo.connect(tremoloDepth);
    tremoloDepth.connect(tremoloGain.gain);
    tremoloLfo.start(now);

    pianoLowpass.connect(tremoloGain);
    tremoloGain.connect(rig.bus);

    if (this.reverbNode) {
      const wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.28, now);
      tremoloGain.connect(wetSend);
      wetSend.connect(this.reverbNode);
      rig.fadeGains.push(wetSend);
      rig.nodes.push(wetSend);
    }

    // Subtle analog vinyl crackle texture
    const vinylSrc = ctx.createBufferSource();
    vinylSrc.buffer = this.getVinylBuffer(ctx);
    vinylSrc.loop = true;

    const vinylHp = ctx.createBiquadFilter();
    vinylHp.type = 'highpass';
    vinylHp.frequency.setValueAtTime(900, now);

    const vinylLp = ctx.createBiquadFilter();
    vinylLp.type = 'lowpass';
    vinylLp.frequency.setValueAtTime(4200, now);

    const vinylGain = ctx.createGain();
    vinylGain.gain.setValueAtTime(meta.noiseLevel, now);

    vinylSrc.connect(vinylHp);
    vinylHp.connect(vinylLp);
    vinylLp.connect(vinylGain);
    vinylGain.connect(rig.bus);
    vinylSrc.start(now);

    rig.loopSources.push(tremoloLfo, vinylSrc);
    rig.nodes.push(pianoLowpass, tremoloGain, tremoloDepth, vinylHp, vinylLp, vinylGain);

    const playRhodesNote = (
      freq: number,
      startTime: number,
      durationSec: number,
      velocity: number,
      pan: number
    ) => {
      if (rig.disposed) return;
      try {
        const panner = this.createPanner(ctx, pan);
        panner.connect(pianoLowpass);

        // Warm fundamental body
        const bodyOsc = ctx.createOscillator();
        bodyOsc.type = 'sine';
        bodyOsc.frequency.setValueAtTime(freq, startTime);
        bodyOsc.detune.setValueAtTime((Math.random() - 0.5) * 5, startTime);

        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(0.0001, startTime);
        bodyGain.gain.linearRampToValueAtTime(velocity, startTime + 0.022);
        bodyGain.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.55);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

        // Glassy Rhodes tine overtone (2x harmonic with fast woody decay)
        const tineOsc = ctx.createOscillator();
        tineOsc.type = 'sine';
        tineOsc.frequency.setValueAtTime(freq * 2, startTime);

        const tineGain = ctx.createGain();
        tineGain.gain.setValueAtTime(0.0001, startTime);
        tineGain.gain.linearRampToValueAtTime(velocity * 0.24, startTime + 0.009);
        tineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.28);

        bodyOsc.connect(bodyGain);
        tineOsc.connect(tineGain);
        bodyGain.connect(panner);
        tineGain.connect(panner);

        bodyOsc.start(startTime);
        tineOsc.start(startTime);
        bodyOsc.stop(startTime + durationSec + 0.06);
        tineOsc.stop(startTime + 0.34);
      } catch {
        // Ignore single note scheduling error
      }
    };

    const triggerBar = () => {
      if (!this.active || rig.disposed || this.activeRig?.id !== rig.id) return;
      const t = ctx.currentTime + 0.02;
      const barIdx = this.step++ % 4;
      const chord = getChordFrequenciesForStep('warm-rhodes', barIdx);
      const bassFreq = WARM_RHODES_BASS[barIdx];
      const melody = WARM_RHODES_MELODIES[barIdx];

      // 1. Warm round sub-bass anchor
      try {
        const bassOsc = ctx.createOscillator();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, t);
        const bassGain = ctx.createGain();
        bassGain.gain.setValueAtTime(0.0001, t);
        bassGain.gain.linearRampToValueAtTime(0.145, t + 0.04);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);
        bassOsc.connect(bassGain);
        bassGain.connect(pianoLowpass);
        bassOsc.start(t);
        bassOsc.stop(t + 3.0);
      } catch {
        // Ignore bass voice error
      }

      // 2. Rolled Rhodes jazz chord (warm stereo spread across keyboard)
      chord.forEach((freq, idx) => {
        const rollDelay = idx * 0.036;
        const pan = -0.35 + (idx / Math.max(1, chord.length - 1)) * 0.7;
        const vel = idx === 0 ? 0.11 : 0.088;
        playRhodesNote(freq, t + rollDelay, 2.85, vel, pan);
      });

      // 3. Gentle syncopated Rhodes top-voice melody fills (mid-bar groove)
      playRhodesNote(melody[0], t + 1.15, 1.35, 0.065, 0.25);
      playRhodesNote(melody[1], t + 1.85, 1.25, 0.058, -0.18);
      if (barIdx % 2 === 1) {
        playRhodesNote(melody[2], t + 2.45, 1.15, 0.05, 0.3);
      }
    };

    triggerBar();
    const barTimer = window.setInterval(triggerBar, meta.chordIntervalMs);
    rig.timers.push(barTimer);
  }

  // =========================================================================
  // SCENE 2: RAINY DESK — Stereo Window Rain + Glass Drops + Sparse Felt Pad
  // =========================================================================
  private setupRainStudyScene(ctx: AudioContext, rig: ActiveSceneRig): void {
    const now = ctx.currentTime;
    const meta = getAmbientSceneMeta('rain-study');

    // Layer A: Main Stereo Window Rain Wash (natural sculpted bandpass rain)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.getStereoRainBuffer(ctx);
    rainSrc.loop = true;

    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.setValueAtTime(420, now);

    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.setValueAtTime(meta.cutoffHz, now);
    rainLp.Q.setValueAtTime(0.45, now);

    // Slow natural rain-gust modulation so rain breathes organically
    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(meta.noiseLevel, now);

    const gustLfo = ctx.createOscillator();
    gustLfo.type = 'sine';
    gustLfo.frequency.setValueAtTime(0.11, now);
    const gustDepth = ctx.createGain();
    gustDepth.gain.setValueAtTime(0.055, now);
    gustLfo.connect(gustDepth);
    gustDepth.connect(rainGain.gain);
    gustLfo.start(now);

    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(rig.bus);
    rainSrc.start(now);

    // Layer B: Cozy Muffled Roof / Indoor Rain Depth (warm low rumble)
    const roofSrc = ctx.createBufferSource();
    roofSrc.buffer = this.getBrownNoiseBuffer(ctx);
    roofSrc.loop = true;

    const roofLp = ctx.createBiquadFilter();
    roofLp.type = 'lowpass';
    roofLp.frequency.setValueAtTime(340, now);

    const roofGain = ctx.createGain();
    roofGain.gain.setValueAtTime(0.14, now);

    roofSrc.connect(roofLp);
    roofLp.connect(roofGain);
    roofGain.connect(rig.bus);
    roofSrc.start(now);

    // Layer C: Airy Melancholic Pad & Felt-Piano Bus (heavy lush reverb)
    const padLowpass = ctx.createBiquadFilter();
    padLowpass.type = 'lowpass';
    padLowpass.frequency.setValueAtTime(980, now);
    padLowpass.Q.setValueAtTime(0.5, now);
    padLowpass.connect(rig.bus);

    if (this.reverbNode) {
      const wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.46, now);
      padLowpass.connect(wetSend);
      wetSend.connect(this.reverbNode);
      rig.fadeGains.push(wetSend);
      rig.nodes.push(wetSend);
    }

    let dropWetSend: GainNode | null = null;
    if (this.reverbNode) {
      dropWetSend = ctx.createGain();
      dropWetSend.gain.setValueAtTime(0.22, now);
      dropWetSend.connect(this.reverbNode);
      rig.fadeGains.push(dropWetSend);
      rig.nodes.push(dropWetSend);
    }

    rig.loopSources.push(rainSrc, gustLfo, roofSrc);
    rig.nodes.push(rainHp, rainLp, rainGain, gustDepth, roofLp, roofGain, padLowpass);

    // Layer D: Stochastic Raindrops on Window Glass
    const scheduleRaindrop = () => {
      if (!this.active || rig.disposed || this.activeRig?.id !== rig.id) return;
      const t = ctx.currentTime + 0.01;
      try {
        // Subtle pitch-chirped water droplet tap on window glass
        const dropOsc = ctx.createOscillator();
        dropOsc.type = 'sine';
        const baseHz = 950 + Math.random() * 1450;
        dropOsc.frequency.setValueAtTime(baseHz, t);
        dropOsc.frequency.exponentialRampToValueAtTime(baseHz * 1.38, t + 0.032);

        const dropGain = ctx.createGain();
        const peak = 0.012 + Math.random() * 0.016;
        dropGain.gain.setValueAtTime(0.0001, t);
        dropGain.gain.linearRampToValueAtTime(peak, t + 0.004);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

        const panner = this.createPanner(ctx, (Math.random() - 0.5) * 1.45);
        dropOsc.connect(dropGain);
        dropGain.connect(panner);
        panner.connect(rig.bus);
        if (dropWetSend) {
          panner.connect(dropWetSend);
        }

        dropOsc.start(t);
        dropOsc.stop(t + 0.065);
      } catch {
        // Ignore droplet scheduling error
      }

      const nextDelay = 260 + Math.floor(Math.random() * 520);
      const dropTimeout = window.setTimeout(scheduleRaindrop, nextDelay);
      rig.timers.push(dropTimeout);
    };

    const initialDropTimer = window.setTimeout(scheduleRaindrop, 300);
    rig.timers.push(initialDropTimer);

    // Slow, silky harmonic pad swells + sparse muffled felt-piano notes under the rain
    const triggerRainPad = () => {
      if (!this.active || rig.disposed || this.activeRig?.id !== rig.id) return;
      const t = ctx.currentTime + 0.02;
      const barIdx = this.step++ % 4;
      const chord = getChordFrequenciesForStep('rain-study', barIdx);
      const feltPair = RAIN_STUDY_FELT_NOTES[barIdx];

      chord.forEach((freq, idx) => {
        try {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, t);

          const noteGain = ctx.createGain();
          const peak = idx === 0 ? 0.072 : 0.052;
          noteGain.gain.setValueAtTime(0.0001, t);
          noteGain.gain.linearRampToValueAtTime(peak, t + 1.35);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, t + 5.1);

          const panner = this.createPanner(ctx, idx % 2 === 0 ? -0.4 : 0.4);
          osc.connect(noteGain);
          noteGain.connect(panner);
          panner.connect(padLowpass);

          osc.start(t);
          osc.stop(t + 5.2);
        } catch {
          // Ignore single pad voice error
        }
      });

      // Sparse, intimate felt-piano high notes gently punctuating the rain
      feltPair.forEach((noteHz, nIdx) => {
        const startAt = t + 0.9 + nIdx * 1.9;
        try {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(noteHz, startAt);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, startAt);
          g.gain.linearRampToValueAtTime(0.052, startAt + 0.035);
          g.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.3);

          const panner = this.createPanner(ctx, nIdx === 0 ? -0.25 : 0.28);
          osc.connect(g);
          g.connect(panner);
          panner.connect(padLowpass);

          osc.start(startAt);
          osc.stop(startAt + 2.4);
        } catch {
          // Ignore felt note error
        }
      });
    };

    triggerRainPad();
    const padTimer = window.setInterval(triggerRainPad, meta.chordIntervalMs);
    rig.timers.push(padTimer);
  }

  // =========================================================================
  // SCENE 3: NIGHT LIBRARY — Celesta Arpeggios + Bowed Cello Fifths + Quiet Air
  // =========================================================================
  private setupNightLibraryScene(ctx: AudioContext, rig: ActiveSceneRig): void {
    const now = ctx.currentTime;
    const meta = getAmbientSceneMeta('night-library');

    // Layer A: Deep Velvety Quiet-Room Air (strictly low-passed brown noise, zero hiss)
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.getBrownNoiseBuffer(ctx);
    airSrc.loop = true;

    const airLp = ctx.createBiquadFilter();
    airLp.type = 'lowpass';
    airLp.frequency.setValueAtTime(240, now);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(meta.noiseLevel, now);

    airSrc.connect(airLp);
    airLp.connect(airGain);
    airGain.connect(rig.bus);
    airSrc.start(now);

    // Layer B: Warm Bowed Cello Drone Bus (dark velvet lowpass)
    const droneLp = ctx.createBiquadFilter();
    droneLp.type = 'lowpass';
    droneLp.frequency.setValueAtTime(380, now);
    droneLp.Q.setValueAtTime(0.6, now);
    droneLp.connect(rig.bus);

    // Layer C: Crystalline Celesta / Music-Box Bus with Dreamy Stereo Delay + Hall Reverb
    const celestaBus = ctx.createGain();
    celestaBus.gain.setValueAtTime(0.95, now);
    celestaBus.connect(rig.bus);

    // Warm dark-feedback stereo echo for hypnotic midnight library atmosphere
    if (typeof ctx.createDelay === 'function') {
      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.setValueAtTime(0.42, now);
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.setValueAtTime(0.63, now);

      const echoLp = ctx.createBiquadFilter();
      echoLp.type = 'lowpass';
      echoLp.frequency.setValueAtTime(1600, now);

      const fbL = ctx.createGain();
      fbL.gain.setValueAtTime(0.28, now);
      const fbR = ctx.createGain();
      fbR.gain.setValueAtTime(0.24, now);

      const panL = this.createPanner(ctx, -0.55);
      const panR = this.createPanner(ctx, 0.55);

      celestaBus.connect(echoLp);
      echoLp.connect(delayL);
      echoLp.connect(delayR);

      delayL.connect(fbL);
      fbL.connect(delayR);
      delayR.connect(fbR);
      fbR.connect(delayL);

      delayL.connect(panL);
      delayR.connect(panR);
      panL.connect(rig.bus);
      panR.connect(rig.bus);

      rig.fadeGains.push(fbL, fbR);
      rig.nodes.push(delayL, delayR, echoLp, fbL, fbR, panL, panR);
    }

    if (this.reverbNode) {
      const wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.5, now);
      celestaBus.connect(wetSend);
      wetSend.connect(this.reverbNode);

      const droneWet = ctx.createGain();
      droneWet.gain.setValueAtTime(0.32, now);
      droneLp.connect(droneWet);
      droneWet.connect(this.reverbNode);

      rig.fadeGains.push(wetSend, droneWet);
      rig.nodes.push(wetSend, droneWet);
    }

    rig.loopSources.push(airSrc);
    rig.nodes.push(airLp, airGain, droneLp, celestaBus);

    const playCelestaBell = (freq: number, startTime: number, pan: number, velocity: number) => {
      if (rig.disposed) return;
      try {
        const panner = this.createPanner(ctx, pan);
        panner.connect(celestaBus);

        // Pure crystalline fundamental
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, startTime);

        const g1 = ctx.createGain();
        g1.gain.setValueAtTime(0.0001, startTime);
        g1.gain.linearRampToValueAtTime(velocity, startTime + 0.012);
        g1.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.4);

        // Delicate bell shimmer overtone (octave + fifth = 3x, very soft & short)
        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 3, startTime);

        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, startTime);
        g2.gain.linearRampToValueAtTime(velocity * 0.14, startTime + 0.006);
        g2.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(panner);
        g2.connect(panner);

        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + 2.5);
        osc2.stop(startTime + 0.52);
      } catch {
        // Ignore single bell voice error
      }
    };

    const triggerLibraryCycle = () => {
      if (!this.active || rig.disposed || this.activeRig?.id !== rig.id) return;
      const t = ctx.currentTime + 0.02;
      const barIdx = this.step++ % 4;
      const chord = getChordFrequenciesForStep('night-library', barIdx);
      const [rootBass, fifthBass] = NIGHT_LIBRARY_FIFTHS[barIdx];

      // 1. Deep warm bowed cello fifth drone (slow breath in & out)
      [
        { freq: rootBass, gain: 0.09, pan: -0.2 },
        { freq: rootBass * 2, gain: 0.045, pan: 0.18 },
        { freq: fifthBass, gain: 0.055, pan: 0.22 },
      ].forEach(({ freq, gain, pan }) => {
        try {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth'; // heavily low-passed at 380Hz -> silky bowed string warmth!
          osc.frequency.setValueAtTime(freq, t);
          osc.detune.setValueAtTime((Math.random() - 0.5) * 8, t);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(gain, t + 1.5);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 4.65);

          const panner = this.createPanner(ctx, pan);
          osc.connect(g);
          g.connect(panner);
          panner.connect(droneLp);

          osc.start(t);
          osc.stop(t + 4.75);
        } catch {
          // Ignore drone voice error
        }
      });

      // 2. Flowing 6-step crystalline celesta arpeggio in sparkling upper register
      const arpNotes = [
        chord[0] * 2,
        chord[1] * 2,
        chord[2] * 2,
        chord[3] * 2,
        chord[2] * 2,
        chord[1] * 2,
      ];
      const arpPans = [-0.45, -0.15, 0.2, 0.45, 0.15, -0.25];
      arpNotes.forEach((freq, idx) => {
        const noteStart = t + 0.12 + idx * 0.66;
        const vel = idx === 0 || idx === 3 ? 0.072 : 0.054;
        playCelestaBell(freq, noteStart, arpPans[idx], vel);
      });
    };

    triggerLibraryCycle();
    const libraryTimer = window.setInterval(triggerLibraryCycle, meta.chordIntervalMs);
    rig.timers.push(libraryTimer);
  }

  public start(sceneId: LofiSceneId, volume: number): boolean {
    const previousScene = this.currentScene;
    this.currentScene = sceneId;
    this.currentVolume = clampVolume(volume);

    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (this.active) {
      this.setVolume(this.currentVolume);
      if (previousScene !== sceneId || !this.activeRig || this.activeRig.sceneId !== sceneId) {
        this.launchScene(sceneId);
      }
      return true;
    }

    try {
      this.active = true;
      this.setVolume(this.currentVolume);

      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            if (this.active && (!this.activeRig || this.activeRig.sceneId !== this.currentScene)) {
              this.launchScene(this.currentScene);
            }
          })
          .catch(() => {});
      }

      this.launchScene(sceneId);
      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  public setVolume(volume: number): void {
    this.currentVolume = clampVolume(volume);
    if (!this.ctx || !this.masterGain) return;
    try {
      const target = this.currentVolume * 0.72;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    } catch {
      // Ignore audio param update errors
    }
  }

  public setScene(sceneId: LofiSceneId): void {
    const changed = this.currentScene !== sceneId;
    this.currentScene = sceneId;
    if (!this.active) return;

    if (changed || !this.activeRig || this.activeRig.sceneId !== sceneId) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.launchScene(sceneId);
    }
  }

  public stop(): void {
    this.active = false;
    if (this.activeRig) {
      this.disposeRig(this.activeRig, 0.14);
      this.activeRig = null;
    }
  }
}
