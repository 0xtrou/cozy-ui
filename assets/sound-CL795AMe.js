var e=`import * as React from "react";
import {
  COZY_SOUND_PRESET,
  COZY_THEME_PACK,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
  type CozySoundCue,
  type CozyThemePack,
  type SoundCueSource,
  type SoundPreset,
} from "@/lib/sound-engine";

export type CozySoundContextValue = {
  muted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  volume: number;
  setVolume: (volume: number) => void;
  preset: string;
  setPreset: (preset: string) => void;
  play: (cue: CozySoundCue) => boolean;
};

const CozySoundContext = React.createContext<CozySoundContextValue | null>(null);

export type CozySoundProviderProps = {
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (volume: number) => void;
  /** Sound pack preset name ("cozy" by default; extensible via registerSoundPreset). */
  preset?: string;
  /** Override individual cues with custom Web Audio synth functions or audio file URLs. */
  overrides?: Partial<Record<CozySoundCue, SoundCueSource>>;
  children: React.ReactNode;
};

/** Optional Web Audio sound provider for Cozy UI controls and app-triggered outcome cues. */
function CozySoundProvider({
  muted: controlledMuted,
  defaultMuted = false,
  onMutedChange,
  volume: controlledVolume,
  defaultVolume = 0.7,
  onVolumeChange,
  preset: presetProp = "cozy",
  overrides,
  children,
}: CozySoundProviderProps) {
  const [innerMuted, setInnerMuted] = React.useState(defaultMuted);
  const [innerVolume, setInnerVolume] = React.useState(defaultVolume);
  const [innerPreset, setInnerPreset] = React.useState(presetProp);

  const muted = controlledMuted !== undefined ? controlledMuted : innerMuted;
  const volume = controlledVolume !== undefined ? controlledVolume : innerVolume;
  const preset = presetProp ?? innerPreset;

  const engineRef = React.useRef<ReturnType<typeof createSoundEngine> | null>(null);
  if (!engineRef.current) {
    engineRef.current = createSoundEngine({ muted, volume, preset, overrides });
  }

  React.useEffect(() => {
    engineRef.current?.setMuted(muted);
  }, [muted]);
  React.useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);
  React.useEffect(() => {
    engineRef.current?.setPreset(preset);
  }, [preset]);
  React.useEffect(() => {
    engineRef.current?.setOverrides(overrides);
  }, [overrides]);

  const setMuted = React.useCallback(
    (next: boolean) => {
      if (controlledMuted === undefined) setInnerMuted(next);
      engineRef.current?.setMuted(next);
      onMutedChange?.(next);
    },
    [controlledMuted, onMutedChange],
  );

  const toggleMuted = React.useCallback(() => setMuted(!muted), [muted, setMuted]);

  const setVolume = React.useCallback(
    (next: number) => {
      const clamped = Math.min(1, Math.max(0, next));
      if (controlledVolume === undefined) setInnerVolume(clamped);
      engineRef.current?.setVolume(clamped);
      onVolumeChange?.(clamped);
    },
    [controlledVolume, onVolumeChange],
  );

  const play = React.useCallback((cue: CozySoundCue) => engineRef.current?.play(cue) ?? false, []);

  const value = React.useMemo<CozySoundContextValue>(
    () => ({
      muted,
      setMuted,
      toggleMuted,
      volume,
      setVolume,
      preset,
      setPreset: setInnerPreset,
      play,
    }),
    [muted, setMuted, toggleMuted, volume, setVolume, preset, play],
  );

  return <CozySoundContext.Provider value={value}>{children}</CozySoundContext.Provider>;
}

export function useCozySound(): CozySoundContextValue {
  const ctx = React.useContext(CozySoundContext);
  if (!ctx) throw new Error("useCozySound must be used inside <CozySoundProvider>");
  return ctx;
}

export function useOptionalCozySound(): CozySoundContextValue | null {
  return React.useContext(CozySoundContext);
}

export {
  CozySoundProvider,
  COZY_SOUND_PRESET,
  COZY_THEME_PACK,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
};
export type { CozySoundCue, CozyThemePack, SoundCueSource, SoundPreset };
`;export{e as default};