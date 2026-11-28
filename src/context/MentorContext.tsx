import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { loadMentorMode, saveMentorMode } from '../utils/mentorMode';

interface MentorContextValue {
  mentorMode: boolean;
  setMentorMode: (enabled: boolean) => void;
  toggleMentorMode: () => void;
}

const MentorContext = createContext<MentorContextValue | undefined>(undefined);

export function MentorProvider({ children }: { children: ReactNode }) {
  const [mentorMode, setMentorModeState] = useState<boolean>(() => loadMentorMode());

  const setMentorMode = useCallback((enabled: boolean) => {
    setMentorModeState(enabled);
    saveMentorMode(enabled);
  }, []);

  const toggleMentorMode = useCallback(() => {
    setMentorModeState((prev) => {
      const next = !prev;
      saveMentorMode(next);
      return next;
    });
  }, []);

  return (
    <MentorContext.Provider
      value={{
        mentorMode,
        setMentorMode,
        toggleMentorMode,
      }}
    >
      {children}
    </MentorContext.Provider>
  );
}

export function useMentor(): MentorContextValue {
  const ctx = useContext(MentorContext);
  if (!ctx) {
    return {
      mentorMode: false,
      setMentorMode: () => {},
      toggleMentorMode: () => {},
    };
  }
  return ctx;
}
