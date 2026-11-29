import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AnswerAttempt, AppView, DomainId, StudentProgress, TestMode } from './types/aptitude';
import { loadProgress, recordCompletedSession, resetProgressStorage, saveProgress } from './utils/storage';
import {
  advanceLabForLogin,
  getOrCreateSessionLab,
  getRecentActiveLabs,
  markLabVisited,
  selectLabForDomain,
  SkillModuleMeta,
  SkillSubModuleId,
} from './utils/labRotation';
import {
  detectCheckpointTrigger,
  KnowledgeCheckpointQuestion,
  pickCheckpointQuestion,
} from './data/knowledgeCheckpoints';
import {
  clearCheckpointHistory,
  KnowledgeCheckpointRecord,
  loadCheckpointHistory,
  recordCheckpointAttempt,
} from './utils/checkpointHistory';
import { useAuth } from './context/AuthContext';
import { useClassTrack } from './context/ClassContext';
import {
  clearCloudProgress,
  fetchCloudProgress,
  postCompletedSession,
  updateCloudProfileName,
} from './services/apiClient';
import { ClassTrackBar } from './components/ClassTrackBar';
import { Header } from './components/Header';
import { AmbientSoundscapeToggle } from './components/AmbientSoundscapeToggle';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { ConceptFocusRequest } from './components/ConceptLibrary';
import { OverviewView } from './components/OverviewView';
import { DiagnosticView } from './components/DiagnosticView';
import { SkillLabView } from './components/SkillLabView';
import { ProgressView } from './components/ProgressView';
import {
  BadgeStatus,
  detectNewlyUnlockedBadges,
  evaluateBadges,
} from './utils/badges';
import { KnowledgeCheckpointPopup } from './components/KnowledgeCheckpointPopup';
import { AchievementCelebrationPopup } from './components/AchievementCelebrationPopup';
import { SoundToggle } from './components/SoundToggle';
import { WeeklyActivityRecapModal } from './components/WeeklyActivityRecapModal';

const STUDENT_NAME_KEY = 'compass8_student_name';

function loadSavedStudentName(): string {
  try {
    return window.localStorage.getItem(STUDENT_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const { user, getIdToken } = useAuth();
  const { activeClass, combinedGrades } = useClassTrack();
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [studentName, setStudentName] = useState<string>(() => loadSavedStudentName());
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [hasActiveTest, setHasActiveTest] = useState<boolean>(false);
  const activeTestClassRef = useRef(activeClass);
  const [labSelection, setLabSelection] = useState<{
    module: SkillModuleMeta;
    nonce: number;
  }>(() => ({
    module: getOrCreateSessionLab(null).module,
    nonce: 1,
  }));
  const [recentLabs, setRecentLabs] = useState<SkillModuleMeta[]>(() => getRecentActiveLabs(null));
  const [activeLabModuleId, setActiveLabModuleId] = useState<SkillSubModuleId>(
    () => labSelection.module.id
  );
  const [launchRequest, setLaunchRequest] = useState<{
    mode: TestMode;
    domain?: DomainId;
    nonce: number;
  } | null>(null);
  const [conceptFocusRequest, setConceptFocusRequest] = useState<ConceptFocusRequest | null>(null);
  const [activeCheckpoint, setActiveCheckpoint] = useState<{
    question: KnowledgeCheckpointQuestion;
    milestoneCount: number;
  } | null>(null);
  const [checkpointHistory, setCheckpointHistory] = useState<KnowledgeCheckpointRecord[]>(() =>
    loadCheckpointHistory(null)
  );
  const [activeCelebrationBadges, setActiveCelebrationBadges] = useState<BadgeStatus[]>([]);
  const [showWeeklyRecap, setShowWeeklyRecap] = useState<boolean>(false);

  const progressRef = useRef<StudentProgress>(progress);
  progressRef.current = progress;
  const prevAuthUidRef = useRef<string | null>(null);
  const seenCheckpointIdsRef = useRef<Set<string>>(new Set());
  const triggeredMilestonesRef = useRef<Set<string>>(new Set());
  const queuedCelebrationRef = useRef<BadgeStatus[]>([]);
  const notifiedBadgeIdsRef = useRef<Set<string>>(
    new Set(
      evaluateBadges(progress)
        .filter((b) => b.unlocked)
        .map((b) => b.id)
    )
  );

  const triggerKnowledgeCheckpoint = useCallback(
    (domain: DomainId, milestoneCount: number) => {
      const milestoneKey = `${activeClass}:${domain}:${milestoneCount}`;
      if (triggeredMilestonesRef.current.has(milestoneKey)) return;
      triggeredMilestonesRef.current.add(milestoneKey);

      const question = pickCheckpointQuestion(
        domain,
        seenCheckpointIdsRef.current,
        activeClass,
        combinedGrades
      );
      seenCheckpointIdsRef.current.add(question.id);
      setActiveCheckpoint({ question, milestoneCount });
    },
    [activeClass, combinedGrades]
  );

  const handleLaunchPracticeCheckpoint = useCallback(
    (domain?: DomainId) => {
      const domainOrder: DomainId[] = ['math', 'science', 'social', 'mental'];
      const chosenDomain =
        domain ?? domainOrder[seenCheckpointIdsRef.current.size % domainOrder.length];
      const question = pickCheckpointQuestion(
        chosenDomain,
        seenCheckpointIdsRef.current,
        activeClass,
        combinedGrades
      );
      seenCheckpointIdsRef.current.add(question.id);
      setActiveCheckpoint({ question, milestoneCount: 0 });
    },
    [activeClass, combinedGrades]
  );

  // Sync saved Knowledge Checkpoint History when user account changes
  useEffect(() => {
    setCheckpointHistory(loadCheckpointHistory(user?.uid ?? null));
  }, [user?.uid]);

  // Hydrate student profile & progress when signed in with Google
  useEffect(() => {
    let cancelled = false;

    async function hydrateFromAccount() {
      if (!user) {
        const localProgress = loadProgress();
        setProgress(localProgress);
        notifiedBadgeIdsRef.current = new Set(
          evaluateBadges(localProgress)
            .filter((b) => b.unlocked)
            .map((b) => b.id)
        );
        queuedCelebrationRef.current = [];
        setActiveCelebrationBadges([]);
        setStudentName(loadSavedStudentName());
        setSyncNotice(null);
        return;
      }

      try {
        const token = await getIdToken();
        if (!token || cancelled) return;
        const snapshot = await fetchCloudProgress(token);
        if (cancelled) return;
        setProgress(snapshot.progress);
        saveProgress(snapshot.progress);
        notifiedBadgeIdsRef.current = new Set(
          evaluateBadges(snapshot.progress)
            .filter((b) => b.unlocked)
            .map((b) => b.id)
        );
        queuedCelebrationRef.current = [];
        setActiveCelebrationBadges([]);
        const resolvedName = snapshot.studentName || user.displayName || '';
        setStudentName(resolvedName);
        try {
          window.localStorage.setItem(STUDENT_NAME_KEY, resolvedName);
        } catch {
          // Ignore storage error
        }
        setSyncNotice(null);
      } catch {
        if (!cancelled) {
          setSyncNotice('Could not load saved profile right now. Showing local progress.');
        }
      }
    }

    hydrateFromAccount();
    return () => {
      cancelled = true;
    };
  }, [user, getIdToken]);

  // Each time a user logs in, rotate to a separate, non-repeating Skill Lab
  useEffect(() => {
    const prevUid = prevAuthUidRef.current;
    const nextUid = user?.uid ?? null;
    prevAuthUidRef.current = nextUid;

    if (nextUid && nextUid !== prevUid) {
      const next = advanceLabForLogin(nextUid, user?.metadata?.lastSignInTime ?? null);
      setLabSelection({ module: next.module, nonce: Date.now() });
      setActiveLabModuleId(next.module.id);
      setRecentLabs(getRecentActiveLabs(nextUid));
    } else if (nextUid !== prevUid) {
      setRecentLabs(getRecentActiveLabs(nextUid));
    }
  }, [user]);

  const triggerAssessment = useCallback(
    (mode: TestMode, domain?: DomainId) => {
      activeTestClassRef.current = activeClass;
      setLaunchRequest({ mode, domain, nonce: Date.now() });
      setActiveView('diagnostic');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeClass]
  );

  const handleOpenLab = useCallback(
    (domain?: DomainId) => {
      if (domain) {
        const picked = selectLabForDomain(user?.uid ?? null, domain);
        setLabSelection({ module: picked.module, nonce: Date.now() });
        setActiveLabModuleId(picked.module.id);
        setRecentLabs(getRecentActiveLabs(user?.uid ?? null));
      }
      setActiveView('lab');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user]
  );

  const handleJumpToLabModule = useCallback(
    (module: SkillModuleMeta) => {
      const uid = user?.uid ?? null;
      markLabVisited(uid, module.id);
      setLabSelection({ module, nonce: Date.now() });
      setActiveLabModuleId(module.id);
      setRecentLabs(getRecentActiveLabs(uid));
      setActiveView('lab');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user]
  );

  const handleModuleVisit = useCallback(
    (moduleId: SkillSubModuleId) => {
      setActiveLabModuleId(moduleId);
      setRecentLabs(getRecentActiveLabs(user?.uid ?? null));
    },
    [user]
  );

  const handleRefreshConcept = useCallback((conceptId: string, domain: DomainId) => {
    setConceptFocusRequest({ conceptId, domain, nonce: Date.now() });
    setActiveView('overview');
  }, []);

  const handleSessionComplete = useCallback(
    (mode: TestMode, attempts: AnswerAttempt[], focusDomain?: DomainId) => {
      const prevSnapshot = progressRef.current;
      const nextSnapshot = recordCompletedSession(
        prevSnapshot,
        mode,
        attempts,
        focusDomain,
        activeClass
      );
      progressRef.current = nextSnapshot;
      setProgress(nextSnapshot);

      const checkpointTrigger = detectCheckpointTrigger(
        prevSnapshot,
        nextSnapshot,
        focusDomain,
        triggeredMilestonesRef.current
      );
      if (checkpointTrigger) {
        triggerKnowledgeCheckpoint(checkpointTrigger.domain, checkpointTrigger.milestoneCount);
      }

      const newlyUnlocked = detectNewlyUnlockedBadges(prevSnapshot, nextSnapshot).filter(
        (b) => !notifiedBadgeIdsRef.current.has(b.id)
      );
      if (newlyUnlocked.length > 0) {
        for (const badge of newlyUnlocked) {
          notifiedBadgeIdsRef.current.add(badge.id);
        }
        if (checkpointTrigger || activeCheckpoint !== null) {
          queuedCelebrationRef.current = [...queuedCelebrationRef.current, ...newlyUnlocked];
        } else {
          setActiveCelebrationBadges((prev) => [...prev, ...newlyUnlocked]);
        }
      }

      if (user) {
        void (async () => {
          try {
            const token = await getIdToken();
            if (!token) return;
            const snapshot = await postCompletedSession(token, mode, attempts, focusDomain);
            setProgress(snapshot.progress);
            saveProgress(snapshot.progress);
            setSyncNotice(null);
          } catch {
            setSyncNotice('Session saved locally. Account sync will retry next time.');
          }
        })();
      }
    },
    [user, getIdToken, triggerKnowledgeCheckpoint, activeCheckpoint, activeClass]
  );

  const handleStudentNameChange = useCallback(
    (nextName: string) => {
      setStudentName(nextName);
      try {
        window.localStorage.setItem(STUDENT_NAME_KEY, nextName);
      } catch {
        // Ignore storage error
      }
    },
    []
  );

  const handlePersistStudentName = useCallback(
    async (nameToSave: string) => {
      if (!user) return;
      try {
        const token = await getIdToken();
        if (!token) return;
        await updateCloudProfileName(token, nameToSave);
      } catch {
        // Silently keep local copy if offline
      }
    },
    [user, getIdToken]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    progressRef.current = fresh;
    setProgress(fresh);
    triggeredMilestonesRef.current.clear();
    seenCheckpointIdsRef.current.clear();
    notifiedBadgeIdsRef.current.clear();
    queuedCelebrationRef.current = [];
    clearCheckpointHistory(user?.uid ?? null);
    setCheckpointHistory([]);
    setActiveCheckpoint(null);
    setActiveCelebrationBadges([]);

    if (user) {
      void (async () => {
        try {
          const token = await getIdToken();
          if (!token) return;
          const snapshot = await clearCloudProgress(token);
          setProgress(snapshot.progress);
          saveProgress(snapshot.progress);
        } catch {
          setSyncNotice('Cleared locally. Account reset could not complete.');
        }
      })();
    }
  }, [user, getIdToken]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#18181B] dark:bg-[#111210] dark:text-[#F3F1EA] transition-colors">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickStartDiagnostic={() => {
          if (hasActiveTest && activeTestClassRef.current === activeClass) {
            setActiveView('diagnostic');
          } else {
            triggerAssessment('diagnostic');
          }
        }}
        hasActiveSession={hasActiveTest}
        recentLabs={recentLabs}
        activeModuleId={activeLabModuleId}
        onJumpToLabModule={handleJumpToLabModule}
      />

      <ClassTrackBar />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewView
            progress={progress}
            userId={user?.uid ?? null}
            conceptFocusRequest={conceptFocusRequest}
            onStartDiagnostic={() => triggerAssessment('diagnostic')}
            onStartDomainTest={(domain) => triggerAssessment('domain', domain)}
            onStartSprint={() => triggerAssessment('sprint')}
            onOpenLab={handleOpenLab}
            onOpenWeeklyRecap={() => setShowWeeklyRecap(true)}
          />
        )}

        <div className={activeView === 'diagnostic' ? 'block' : 'hidden'}>
          <DiagnosticView
            isVisible={activeView === 'diagnostic'}
            progress={progress}
            initialLaunchRequest={launchRequest}
            onSessionComplete={handleSessionComplete}
            onMilestoneCheckpoint={triggerKnowledgeCheckpoint}
            onActiveStateChange={(isActive) => {
              if (isActive && !hasActiveTest) {
                activeTestClassRef.current = activeClass;
              }
              setHasActiveTest(isActive);
            }}
            onOpenLab={handleOpenLab}
          />
        </div>

        {activeView === 'lab' && (
          <SkillLabView
            key={`${labSelection.module.id}-${labSelection.nonce}`}
            initialDomain={labSelection.module.domain}
            initialModuleId={labSelection.module.id}
            userId={user?.uid ?? null}
            onStartDomainTest={(domain) => triggerAssessment('domain', domain)}
            onModuleVisit={handleModuleVisit}
          />
        )}

        {activeView === 'progress' && (
          <ProgressView
            progress={progress}
            checkpointHistory={checkpointHistory}
            userId={user?.uid ?? null}
            studentName={studentName}
            syncNotice={syncNotice}
            onStudentNameChange={handleStudentNameChange}
            onPersistStudentName={handlePersistStudentName}
            onStartDomainTest={(domain) => triggerAssessment('domain', domain)}
            onStartDiagnostic={() => triggerAssessment('diagnostic')}
            onStartSprint={() => triggerAssessment('sprint')}
            onOpenLab={handleOpenLab}
            onRefreshConcept={handleRefreshConcept}
            onTakeCheckpoint={handleLaunchPracticeCheckpoint}
            onResetProgress={handleResetProgress}
            onOpenWeeklyRecap={() => setShowWeeklyRecap(true)}
          />
        )}
      </main>

      <footer className="border-t border-[#DEDAD0] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] mt-16 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#6B6A62] dark:text-[#9D9A8F]">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <p className="font-display font-medium text-[#3F3E38] dark:text-[#E5E2D8]">
              ScholarQuest · Classes 6–10 Quantitative &amp; Aptitude Studio
            </p>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <p>Class 6 · Class 7 · Class 8 · Class 9 · Class 10 · Combined Prep</p>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5">
            <AmbientSoundscapeToggle />
            <SoundToggle variant="footer" />
            <ThemeSwitcher variant="segmented" />
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {activeCheckpoint ? (
          <KnowledgeCheckpointPopup
            key={activeCheckpoint.question.id}
            question={activeCheckpoint.question}
            milestoneCount={activeCheckpoint.milestoneCount}
            onAnswer={(selectedIndex) => {
              const updated = recordCheckpointAttempt(
                {
                  question: activeCheckpoint.question,
                  selectedIndex,
                  milestoneCount: activeCheckpoint.milestoneCount,
                },
                user?.uid ?? null
              );
              setCheckpointHistory(updated);
            }}
            onDismiss={() => {
              setActiveCheckpoint(null);
              if (queuedCelebrationRef.current.length > 0) {
                const queued = queuedCelebrationRef.current;
                queuedCelebrationRef.current = [];
                setActiveCelebrationBadges((prev) => [...prev, ...queued]);
              }
            }}
          />
        ) : (
          activeCelebrationBadges.length > 0 && (
            <AchievementCelebrationPopup
              key={activeCelebrationBadges.map((b) => b.id).join('|')}
              badges={activeCelebrationBadges}
              onViewProgress={() => {
                setActiveCelebrationBadges([]);
                setActiveView('progress');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDismiss={() => setActiveCelebrationBadges([])}
            />
          )
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWeeklyRecap && (
          <WeeklyActivityRecapModal
            key="weekly-activity-recap-modal"
            progress={progress}
            onClose={() => setShowWeeklyRecap(false)}
            onStartDiagnostic={() => triggerAssessment('diagnostic')}
            onStartDomainTest={(domain) => triggerAssessment('domain', domain)}
            onStartSprint={() => triggerAssessment('sprint')}
            onViewProgress={
              activeView !== 'progress'
                ? () => {
                    setActiveView('progress');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : undefined
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}
