import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { loadSoundEnabled, playSoundCue, saveSoundEnabled } from '../utils/soundEffects';

interface SoundContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  playCorrectAnswerSound: () => void;
  playBadgeUnlockedSound: () => void;
}

const SoundContext = createContext<SoundContextValue | undefined>(undefined);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => loadSoundEnabled());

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

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        setSoundEnabled,
        toggleSound,
        playCorrectAnswerSound,
        playBadgeUnlockedSound,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    // Safe fallback if rendered in isolation without SoundProvider
    return {
      soundEnabled: false,
      setSoundEnabled: () => {},
      toggleSound: () => {},
      playCorrectAnswerSound: () => {},
      playBadgeUnlockedSound: () => {},
    };
  }
  return ctx;
}
