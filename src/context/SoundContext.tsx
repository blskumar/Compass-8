import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AmbientSoundscapeEngine,
  clampVolume,
  DEFAULT_AMBIENT_VOLUME,
  loadAmbientPrefs,
  LofiSceneId,
  saveAmbientPrefs,
} from '../utils/ambientSoundscape';
import { loadSoundEnabled, playSoundCue, saveSoundEnabled } from '../utils/soundEffects';

interface SoundContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  playCorrectAnswerSound: () => void;
  playBadgeUnlockedSound: () => void;
  ambientEnabled: boolean;
  ambientVolume: number;
  ambientScene: LofiSceneId;
  setAmbientEnabled: (enabled: boolean) => void;
  toggleAmbient: () => void;
  setAmbientVolume: (volume: number) => void;
  setAmbientScene: (sceneId: LofiSceneId) => void;
}

const SoundContext = createContext<SoundContextValue | undefined>(undefined);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => loadSoundEnabled());

  const [initialAmbient] = useState(() => loadAmbientPrefs());
  const [ambientEnabled, setAmbientEnabledState] = useState<boolean>(initialAmbient.enabled);
  const [ambientVolume, setAmbientVolumeState] = useState<number>(initialAmbient.volume);
  const [ambientScene, setAmbientSceneState] = useState<LofiSceneId>(initialAmbient.sceneId);

  const engineRef = useRef<AmbientSoundscapeEngine | null>(null);
  if (!engineRef.current && typeof window !== 'undefined') {
    engineRef.current = new AmbientSoundscapeEngine();
  }

  useEffect(() => {
    saveAmbientPrefs({
      enabled: ambientEnabled,
      volume: ambientVolume,
      sceneId: ambientScene,
    });
  }, [ambientEnabled, ambientVolume, ambientScene]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (ambientEnabled) {
      engine.start(ambientScene, ambientVolume);
    } else {
      engine.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambientEnabled, ambientScene]);

  useEffect(() => {
    engineRef.current?.setVolume(ambientVolume);
  }, [ambientVolume]);

  useEffect(() => {
    if (!ambientEnabled || typeof window === 'undefined') return;
    const handleGestureResume = () => {
      engineRef.current?.resumeIfSuspended();
    };
    window.addEventListener('pointerdown', handleGestureResume, { passive: true });
    window.addEventListener('keydown', handleGestureResume, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleGestureResume);
      window.removeEventListener('keydown', handleGestureResume);
    };
  }, [ambientEnabled]);

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    saveSoundEnabled(enabled);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      return next;
    });
  }, []);

  const playCorrectAnswerSound = useCallback(() => {
    playSoundCue('correct-answer', soundEnabled);
  }, [soundEnabled]);

  const playBadgeUnlockedSound = useCallback(() => {
    playSoundCue('badge-unlocked', soundEnabled);
  }, [soundEnabled]);

  const setAmbientEnabled = useCallback(
    (enabled: boolean) => {
      setAmbientEnabledState(enabled);
      if (enabled) {
        engineRef.current?.start(ambientScene, ambientVolume);
      } else {
        engineRef.current?.stop();
      }
    },
    [ambientScene, ambientVolume]
  );

  const toggleAmbient = useCallback(() => {
    setAmbientEnabledState((prev) => {
      const next = !prev;
      if (next) {
        engineRef.current?.start(ambientScene, ambientVolume);
      } else {
        engineRef.current?.stop();
      }
      return next;
    });
  }, [ambientScene, ambientVolume]);

  const setAmbientVolume = useCallback((volume: number) => {
    const next = clampVolume(volume);
    setAmbientVolumeState(next);
    engineRef.current?.setVolume(next);
  }, []);

  const setAmbientScene = useCallback((sceneId: LofiSceneId) => {
    setAmbientSceneState(sceneId);
    engineRef.current?.setScene(sceneId);
  }, []);

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        setSoundEnabled,
        toggleSound,
        playCorrectAnswerSound,
        playBadgeUnlockedSound,
        ambientEnabled,
        ambientVolume,
        ambientScene,
        setAmbientEnabled,
        toggleAmbient,
        setAmbientVolume,
        setAmbientScene,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    return {
      soundEnabled: false,
      setSoundEnabled: () => {},
      toggleSound: () => {},
      playCorrectAnswerSound: () => {},
      playBadgeUnlockedSound: () => {},
      ambientEnabled: false,
      ambientVolume: DEFAULT_AMBIENT_VOLUME,
      ambientScene: 'warm-rhodes',
      setAmbientEnabled: () => {},
      toggleAmbient: () => {},
      setAmbientVolume: () => {},
      setAmbientScene: () => {},
    };
  }
  return ctx;
}
