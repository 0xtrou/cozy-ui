// Procedural Web Audio sound engine for Cozy UI tactile feedback.
// Zero external audio assets required; runs offline and silently no-ops under SSR or when muted.

export type CozySoundCue =
  | "press"
  | "release"
  | "hover"
  | "panelOpen"
  | "panelClose"
  | "drag"
  | "drop"
  | "tick"
  | "success"
  | "error";

export type SoundSynthFn = (ctx: AudioContext, volume: number) => void;
export type SoundCueSource = SoundSynthFn | string; // synth patch or URL to an audio file
export type SoundPreset = Record<CozySoundCue, SoundCueSource>;

export type CozyThemePack = {
  id: string;
  label: string;
  soundPreset: string;
};

export const COZY_THEME_PACK: CozyThemePack = {
  id: "cozy",
  label: "Cozy",
  soundPreset: "cozy",
};

function tone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    from: number;
    to: number;
    duration: number;
    gain: number;
    delay?: number;
  },
) {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = opts.type ?? "triangle";
  osc.frequency.setValueAtTime(Math.max(20, opts.from), now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), now + opts.duration);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(Math.max(0.0001, opts.gain), now + Math.min(0.008, opts.duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.duration + 0.01);
}

function noiseClick(ctx: AudioContext, duration: number, freq: number, gain: number) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 1.6;
  const amp = ctx.createGain();
  amp.gain.value = Math.max(0.0001, gain);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start();
}

/** Default Cozy tactile plastic sound preset. */
export const COZY_SOUND_PRESET: SoundPreset = {
  press: (ctx, vol) => {
    tone(ctx, { type: "triangle", from: 280, to: 118, duration: 0.055, gain: 0.22 * vol });
    noiseClick(ctx, 0.018, 1800, 0.14 * vol);
  },
  release: (ctx, vol) => {
    tone(ctx, { type: "sine", from: 210, to: 330, duration: 0.04, gain: 0.12 * vol });
  },
  hover: (ctx, vol) => {
    tone(ctx, { type: "sine", from: 660, to: 720, duration: 0.018, gain: 0.04 * vol });
  },
  panelOpen: (ctx, vol) => {
    tone(ctx, { type: "sine", from: 240, to: 480, duration: 0.12, gain: 0.12 * vol });
    noiseClick(ctx, 0.07, 900, 0.05 * vol);
  },
  panelClose: (ctx, vol) => {
    tone(ctx, { type: "sine", from: 420, to: 210, duration: 0.11, gain: 0.11 * vol });
  },
  drag: (ctx, vol) => {
    tone(ctx, { type: "triangle", from: 320, to: 470, duration: 0.05, gain: 0.14 * vol });
  },
  drop: (ctx, vol) => {
    tone(ctx, { type: "triangle", from: 250, to: 135, duration: 0.07, gain: 0.2 * vol });
    noiseClick(ctx, 0.02, 1200, 0.09 * vol);
  },
  tick: (ctx, vol) => {
    tone(ctx, { type: "triangle", from: 540, to: 360, duration: 0.02, gain: 0.1 * vol });
  },
  success: (ctx, vol) => {
    tone(ctx, { type: "triangle", from: 523.25, to: 523.25, duration: 0.11, gain: 0.18 * vol });
    tone(ctx, { type: "triangle", from: 783.99, to: 783.99, duration: 0.18, gain: 0.2 * vol, delay: 0.075 });
  },
  error: (ctx, vol) => {
    tone(ctx, { type: "sawtooth", from: 195, to: 150, duration: 0.08, gain: 0.11 * vol });
    tone(ctx, { type: "sawtooth", from: 160, to: 120, duration: 0.1, gain: 0.11 * vol, delay: 0.085 });
  },
};

const presetRegistry = new Map<string, SoundPreset>([["cozy", COZY_SOUND_PRESET]]);

export function registerSoundPreset(name: string, preset: Partial<SoundPreset>): void {
  presetRegistry.set(name, { ...COZY_SOUND_PRESET, ...preset });
}

export function getSoundPreset(name: string): SoundPreset {
  return presetRegistry.get(name) ?? COZY_SOUND_PRESET;
}

export type SoundEngineOptions = {
  muted?: boolean;
  volume?: number;
  preset?: string;
  overrides?: Partial<Record<CozySoundCue, SoundCueSource>>;
  /** Optional AudioContext factory for testing. */
  createContext?: () => AudioContext | null;
  /** Optional observer invoked whenever a cue fires (after mute/volume filtering). */
  onCuePlayed?: (cue: CozySoundCue, volume: number) => void;
};

export type SoundEngine = {
  play: (cue: CozySoundCue) => boolean;
  isMuted: () => boolean;
  setMuted: (muted: boolean) => void;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  getPreset: () => string;
  setPreset: (preset: string) => void;
  setOverrides: (overrides?: Partial<Record<CozySoundCue, SoundCueSource>>) => void;
};

function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.min(1, Math.max(0, v));
}

function defaultCreateContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

export function createSoundEngine(options: SoundEngineOptions = {}): SoundEngine {
  let muted = Boolean(options.muted ?? false);
  let volume = clampVolume(options.volume ?? 0.7);
  let preset = options.preset ?? "cozy";
  let overrides = options.overrides;
  let audioCtx: AudioContext | null = null;
  const decodedCache = new Map<string, AudioBuffer>();
  const makeCtx = options.createContext ?? defaultCreateContext;

  const ensureContext = (): AudioContext | null => {
    if (!audioCtx) audioCtx = makeCtx();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume?.().catch(() => {});
    }
    return audioCtx;
  };

  const playUrl = async (ctx: AudioContext, url: string, vol: number) => {
    try {
      let buf = decodedCache.get(url);
      if (!buf) {
        const res = await fetch(url);
        const arr = await res.arrayBuffer();
        buf = await ctx.decodeAudioData(arr);
        decodedCache.set(url, buf);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore offline/broken custom audio URLs so UI never crashes
    }
  };

  return {
    play(cue: CozySoundCue): boolean {
      if (muted || volume <= 0) return false;
      const source = overrides?.[cue] ?? getSoundPreset(preset)[cue];
      if (!source) return false;
      const ctx = ensureContext();
      if (!ctx) return false;
      try {
        if (typeof source === "function") source(ctx, volume);
        else void playUrl(ctx, source, volume);
        options.onCuePlayed?.(cue, volume);
        return true;
      } catch {
        return false;
      }
    },
    isMuted: () => muted,
    setMuted: (m) => { muted = Boolean(m); },
    getVolume: () => volume,
    setVolume: (v) => { volume = clampVolume(v); },
    getPreset: () => preset,
    setPreset: (p) => { preset = p; },
    setOverrides: (o) => { overrides = o; },
  };
}
