import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DomainId } from '../types/aptitude';
import {
  clearStoredFocusTrendEvents,
  FocusTrendEvent,
  FocusTrendSource,
  loadFocusTrendEvents,
  saveFocusTrendEvents,
} from '../utils/focusTrends';
import { loadMentorMode, saveMentorMode } from '../utils/mentorMode';
import { loadQuickTipsEnabled, saveQuickTipsEnabled } from '../utils/quickTips';
import {
  ActiveLabChallenge,
  ActiveLabMeta,
  ActiveLabQuestionContext,
  mergeLabContext,
} from '../utils/studyPartner';

export interface RecordFocusTrendInput {
  domain?: DomainId;
  source: FocusTrendSource;
  label: string;
  isCorrect: boolean;
  responseSeconds: number;
}

interface MentorContextValue {
  mentorMode: boolean;
  setMentorMode: (enabled: boolean) => void;
  toggleMentorMode: () => void;
  quickTips: boolean;
  setQuickTips: (enabled: boolean) => void;
  toggleQuickTips: () => void;
  activeLabQuestion: ActiveLabQuestionContext | null;
  setActiveLabMeta: (meta: ActiveLabMeta | null) => void;
  setActiveLabChallenge: (challenge: ActiveLabChallenge | null) => void;
  focusTrendEvents: FocusTrendEvent[];
  recordFocusTrendEvent: (input: RecordFocusTrendInput) => void;
  clearFocusTrendEvents: () => void;
  syncFocusTrendsUser: (userId?: string | null) => void;
}

const MentorContext = createContext<MentorContextValue | undefined>(undefined);

export function MentorProvider({ children }: { children: ReactNode }) {
  const [mentorMode, setMentorModeState] = useState<boolean>(() => loadMentorMode());
  const [quickTips, setQuickTipsState] = useState<boolean>(() => loadQuickTipsEnabled());
  const [activeLabMeta, setActiveLabMetaState] = useState<ActiveLabMeta | null>(null);
  const [activeLabChallenge, setActiveLabChallenge] = useState<ActiveLabChallenge | null>(null);
  const [focusTrendEvents, setFocusTrendEvents] = useState<FocusTrendEvent[]>(() =>
    loadFocusTrendEvents(null)
  );

  const activeLabMetaRef = useRef<ActiveLabMeta | null>(null);
  const trendsUserIdRef = useRef<string | null | undefined>(null);

  const setActiveLabMeta = useCallback((meta: ActiveLabMeta | null) => {
    activeLabMetaRef.current = meta;
    setActiveLabMetaState(meta);
  }, []);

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

  const setQuickTips = useCallback((enabled: boolean) => {
    setQuickTipsState(enabled);
    saveQuickTipsEnabled(enabled);
  }, []);

  const toggleQuickTips = useCallback(() => {
    setQuickTipsState((prev) => {
      const next = !prev;
      saveQuickTipsEnabled(next);
      return next;
    });
  }, []);

  const syncFocusTrendsUser = useCallback((userId?: string | null) => {
    const normalized = userId ?? null;
    if (trendsUserIdRef.current === normalized) return;
    trendsUserIdRef.current = normalized;
    setFocusTrendEvents(loadFocusTrendEvents(normalized));
  }, []);

  const recordFocusTrendEvent = useCallback((input: RecordFocusTrendInput) => {
    const now = Date.now();
    const nextEvent: FocusTrendEvent = {
      id: `ft-${now}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      domain: input.domain ?? activeLabMetaRef.current?.domain ?? 'math',
      source: input.source,
      label: input.label,
      isCorrect: input.isCorrect,
      responseSeconds: Math.max(1, Math.min(300, Math.round(input.responseSeconds))),
    };
    setFocusTrendEvents((prev) =>
      saveFocusTrendEvents([...prev, nextEvent], trendsUserIdRef.current, now)
    );
  }, []);

  const clearFocusTrendEvents = useCallback(() => {
    clearStoredFocusTrendEvents(trendsUserIdRef.current);
    setFocusTrendEvents([]);
  }, []);

  const activeLabQuestion = useMemo(
    () => mergeLabContext(activeLabMeta, activeLabChallenge),
    [activeLabMeta, activeLabChallenge]
  );

  const value = useMemo<MentorContextValue>(
    () => ({
      mentorMode,
      setMentorMode,
      toggleMentorMode,
      quickTips,
      setQuickTips,
      toggleQuickTips,
      activeLabQuestion,
      setActiveLabMeta,
      setActiveLabChallenge,
      focusTrendEvents,
      recordFocusTrendEvent,
      clearFocusTrendEvents,
      syncFocusTrendsUser,
    }),
    [
      mentorMode,
      setMentorMode,
      toggleMentorMode,
      quickTips,
      setQuickTips,
      toggleQuickTips,
      activeLabQuestion,
      setActiveLabMeta,
      focusTrendEvents,
      recordFocusTrendEvent,
      clearFocusTrendEvents,
      syncFocusTrendsUser,
    ]
  );

  return <MentorContext.Provider value={value}>{children}</MentorContext.Provider>;
}

export function useMentor(): MentorContextValue {
  const ctx = useContext(MentorContext);
  if (!ctx) {
    return {
      mentorMode: false,
      setMentorMode: () => {},
      toggleMentorMode: () => {},
      quickTips: false,
      setQuickTips: () => {},
      toggleQuickTips: () => {},
      activeLabQuestion: null,
      setActiveLabMeta: () => {},
      setActiveLabChallenge: () => {},
      focusTrendEvents: [],
      recordFocusTrendEvent: () => {},
      clearFocusTrendEvents: () => {},
      syncFocusTrendsUser: () => {},
    };
  }
  return ctx;
}
