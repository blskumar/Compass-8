import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import {
  AnswerAttempt,
  AptitudeQuestion,
  ClassTrackId,
  DIFFICULTY_LABELS,
  DOMAIN_META,
  DifficultyLevel,
  DomainId,
  StudentProgress,
  TestMode,
} from '../types/aptitude';
import { generateFreshQuestion, generateSprintQuestion } from '../data/questionEngine';
import { CLASS_TRACK_ORDER, CLASS_TRACKS } from '../data/syllabusCatalog';
import { CHECKPOINT_QUESTION_INTERVAL } from '../data/knowledgeCheckpoints';
import { classifyQuadrant, computeUpdatedProgress, getDomainMetrics } from '../utils/storage';
import { BadgeStatus, detectNewlyUnlockedBadges } from '../utils/badges';
import {
  AdaptiveProfile,
  buildInitialAdaptiveProfile,
  computeNextAdaptiveState,
  getComplexityBandLabel,
} from '../utils/adaptiveDifficulty';
import { useClassTrack } from '../context/ClassContext';
import { useSound } from '../context/SoundContext';
import { BadgeSeal } from './BadgeSeal';
import { QuestionDiagram } from './QuestionDiagram';
import { SoundToggle } from './SoundToggle';

interface DiagnosticViewProps {
  isVisible: boolean;
  progress: StudentProgress;
  initialLaunchRequest: {
    mode: TestMode;
    domain?: DomainId;
    nonce: number;
  } | null;
  onSessionComplete: (mode: TestMode, attempts: AnswerAttempt[], focusDomain?: DomainId) => void;
  onMilestoneCheckpoint?: (domain: DomainId, milestoneCount: number) => void;
  onActiveStateChange: (isActive: boolean) => void;
  onOpenLab: (domain: DomainId) => void;
}

const DOMAIN_CYCLE: DomainId[] = ['math', 'mental', 'science', 'social'];
const SPRINT_SECONDS = 90;

function safeEvaluateExpression(expr: string): string | null {
  const cleaned = expr.replace(/[^0-9+\-*/().\s]/g, '').trim();
  if (!cleaned || cleaned.length > 48) return null;
  try {
    // Only arithmetic literals and operators remain after sanitization
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const result = fn();
    if (typeof result === 'number' && Number.isFinite(result)) {
      return Number.isInteger(result) ? String(result) : Number(result.toFixed(4)).toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function DiagnosticView({
  isVisible,
  progress,
  initialLaunchRequest,
  onSessionComplete,
  onMilestoneCheckpoint,
  onActiveStateChange,
  onOpenLab,
}: DiagnosticViewProps) {
  const { playCorrectAnswerSound, playBadgeUnlockedSound } = useSound();
  const { activeClass, setActiveClass, combinedGrades } = useClassTrack();
  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [mode, setMode] = useState<TestMode>('diagnostic');
  const [focusDomain, setFocusDomain] = useState<DomainId>('math');
  const [guidedMode, setGuidedMode] = useState<boolean>(true);
  const [startingDifficulty, setStartingDifficulty] = useState<DifficultyLevel | 'auto'>('auto');
  const [sessionClassTrack, setSessionClassTrack] = useState<ClassTrackId>(activeClass);

  // Active session state with per-domain dynamic difficulty adjustment
  const [totalTarget, setTotalTarget] = useState<number>(12);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [adaptiveProfile, setAdaptiveProfile] = useState<AdaptiveProfile>(() =>
    buildInitialAdaptiveProfile(progress, 'auto')
  );
  const [currentQuestion, setCurrentQuestion] = useState<AptitudeQuestion | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<AnswerAttempt[]>([]);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeStatus[]>([]);

  // Timers
  const [questionElapsed, setQuestionElapsed] = useState<number>(0);
  const [sprintRemaining, setSprintRemaining] = useState<number>(SPRINT_SECONDS);

  // Scratchpad
  const [showScratchpad, setShowScratchpad] = useState<boolean>(false);
  const [scratchNotes, setScratchNotes] = useState<string>('');
  const [calcExpr, setCalcExpr] = useState<string>('');

  const usedIdsRef = useRef<Set<string>>(new Set());
  const attemptsRef = useRef<AnswerAttempt[]>([]);
  const adaptiveProfileRef = useRef<AdaptiveProfile>(adaptiveProfile);
  const lastHandledNonceRef = useRef<number>(-1);

  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  useEffect(() => {
    adaptiveProfileRef.current = adaptiveProfile;
  }, [adaptiveProfile]);

  useEffect(() => {
    onActiveStateChange(phase === 'active');
  }, [phase, onActiveStateChange]);

  const finishSession = useCallback(
    (finalAttempts: AnswerAttempt[], activeMode: TestMode, activeDomain?: DomainId) => {
      const projectedNext = computeUpdatedProgress(
        progress,
        activeMode,
        finalAttempts,
        activeDomain,
        sessionClassTrack
      );
      const unlocked = detectNewlyUnlockedBadges(progress, projectedNext);
      setNewlyUnlockedBadges(unlocked);
      if (unlocked.length > 0) {
        window.setTimeout(() => {
          playBadgeUnlockedSound();
        }, 280);
      }
      setPhase('summary');
      onSessionComplete(activeMode, finalAttempts, activeDomain);
    },
    [onSessionComplete, progress, playBadgeUnlockedSound, sessionClassTrack]
  );

  const loadNextQuestion = useCallback(
    (
      nextIdx: number,
      nextMode: TestMode,
      nextDomain: DomainId,
      profileSnapshot: AdaptiveProfile
    ) => {
      let q: AptitudeQuestion;
      if (nextMode === 'sprint') {
        const sprintDomain: 'math' | 'mental' = nextIdx % 2 === 0 ? 'math' : 'mental';
        const domainAdaptive = profileSnapshot[sprintDomain];
        q = generateSprintQuestion(
          domainAdaptive.difficulty,
          domainAdaptive.complexity,
          sprintDomain,
          activeClass,
          combinedGrades
        );
      } else if (nextMode === 'diagnostic') {
        const domainForIndex = DOMAIN_CYCLE[nextIdx % DOMAIN_CYCLE.length];
        const domainAdaptive = profileSnapshot[domainForIndex];
        q = generateFreshQuestion(
          domainForIndex,
          domainAdaptive.difficulty,
          usedIdsRef.current,
          domainAdaptive.complexity,
          activeClass,
          combinedGrades
        );
      } else {
        const domainAdaptive = profileSnapshot[nextDomain];
        q = generateFreshQuestion(
          nextDomain,
          domainAdaptive.difficulty,
          usedIdsRef.current,
          domainAdaptive.complexity,
          activeClass,
          combinedGrades
        );
      }
      usedIdsRef.current.add(q.id);
      setCurrentQuestion(q);
      setSelectedIndex(null);
      setShowHint(false);
      setQuestionElapsed(0);
    },
    [activeClass, combinedGrades]
  );

  const startSession = useCallback(
    (
      selectedMode: TestMode,
      selectedDomain?: DomainId,
      customDiff?: DifficultyLevel | 'auto'
    ) => {
      const dom = selectedDomain ?? focusDomain;
      const diffChoice = customDiff ?? startingDifficulty;
      const seededProfile = buildInitialAdaptiveProfile(progress, diffChoice);

      usedIdsRef.current = new Set();
      setSessionClassTrack(activeClass);
      setMode(selectedMode);
      if (selectedDomain) setFocusDomain(selectedDomain);
      const count = selectedMode === 'diagnostic' ? 12 : selectedMode === 'domain' ? 8 : 999;
      setTotalTarget(count);
      setQuestionIndex(0);
      setAdaptiveProfile(seededProfile);
      adaptiveProfileRef.current = seededProfile;
      setAttempts([]);
      attemptsRef.current = [];
      setNewlyUnlockedBadges([]);
      setSprintRemaining(SPRINT_SECONDS);
      setScratchNotes('');
      setCalcExpr('');
      setPhase('active');
      loadNextQuestion(0, selectedMode, dom, seededProfile);
    },
    [activeClass, focusDomain, startingDifficulty, progress, loadNextQuestion]
  );

  // If the student switches the active class before answering Question 1, swap the live question immediately
  useEffect(() => {
    if (
      phase === 'active' &&
      attempts.length === 0 &&
      selectedIndex === null &&
      sessionClassTrack !== activeClass
    ) {
      usedIdsRef.current = new Set();
      setSessionClassTrack(activeClass);
      loadNextQuestion(0, mode, focusDomain, adaptiveProfileRef.current);
    }
  }, [
    phase,
    attempts.length,
    selectedIndex,
    sessionClassTrack,
    activeClass,
    mode,
    focusDomain,
    loadNextQuestion,
  ]);

  // Also refresh Question 1 if Combined Prep grade checkboxes change before answering Q1
  const combinedSignature = combinedGrades.join(',');
  const prevCombinedSigRef = useRef<string>(combinedSignature);
  useEffect(() => {
    if (prevCombinedSigRef.current === combinedSignature) return;
    prevCombinedSigRef.current = combinedSignature;
    if (
      phase === 'active' &&
      activeClass === 'combined' &&
      attempts.length === 0 &&
      selectedIndex === null
    ) {
      usedIdsRef.current = new Set();
      loadNextQuestion(0, mode, focusDomain, adaptiveProfileRef.current);
    }
  }, [combinedSignature, phase, activeClass, attempts.length, selectedIndex, mode, focusDomain, loadNextQuestion]);

  // Handle external launch triggers from Overview or Progress
  useEffect(() => {
    if (initialLaunchRequest && initialLaunchRequest.nonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = initialLaunchRequest.nonce;
      startSession(initialLaunchRequest.mode, initialLaunchRequest.domain);
    }
  }, [initialLaunchRequest, startSession]);

  // Per-question stopwatch and sprint countdown (pauses when view is hidden)
  useEffect(() => {
    if (phase !== 'active' || !isVisible) return;
    const interval = window.setInterval(() => {
      if (selectedIndex === null) {
        setQuestionElapsed((prev) => prev + 1);
      }
      if (mode === 'sprint') {
        setSprintRemaining((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            finishSession(attemptsRef.current, 'sprint');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, isVisible, mode, selectedIndex, finishSession]);

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (!currentQuestion || selectedIndex !== null) return;
      setSelectedIndex(optIndex);
      const isCorrect = optIndex === currentQuestion.correctIndex;
      if (isCorrect && (guidedMode || mode === 'sprint')) {
        playCorrectAnswerSound();
      }
      const attempt: AnswerAttempt = {
        questionId: currentQuestion.id,
        domain: currentQuestion.domain,
        topic: currentQuestion.topic,
        axis: currentQuestion.axis,
        difficulty: currentQuestion.difficulty,
        grade: currentQuestion.grade,
        selectedIndex: optIndex,
        correctIndex: currentQuestion.correctIndex,
        isCorrect,
        timeSeconds: Math.max(1, questionElapsed),
        targetSeconds: currentQuestion.targetSeconds,
        usedHint: showHint,
        question: currentQuestion,
      };

      const nextAttempts = [...attempts, attempt];
      setAttempts(nextAttempts);
      attemptsRef.current = nextAttempts;

      // Dynamic difficulty update strictly for the answered question's domain
      const prevDomainState = adaptiveProfileRef.current[currentQuestion.domain];
      const nextDomainState = computeNextAdaptiveState(prevDomainState, attempt);
      const nextProfile: AdaptiveProfile = {
        ...adaptiveProfileRef.current,
        [currentQuestion.domain]: nextDomainState,
      };
      setAdaptiveProfile(nextProfile);
      adaptiveProfileRef.current = nextProfile;

      // In Sprint mode, advance quickly after brief visual flash (380ms)
      if (mode === 'sprint') {
        window.setTimeout(() => {
          setQuestionIndex((prev) => {
            const nextIdx = prev + 1;
            loadNextQuestion(nextIdx, 'sprint', focusDomain, nextProfile);
            return nextIdx;
          });
        }, 380);
      } else if (!guidedMode) {
        // Exam mode: advance after 260ms without revealing explanation until summary
        window.setTimeout(() => {
          if (questionIndex + 1 >= totalTarget) {
            finishSession(nextAttempts, mode, mode === 'domain' ? focusDomain : undefined);
          } else {
            const nextIdx = questionIndex + 1;
            setQuestionIndex(nextIdx);
            loadNextQuestion(nextIdx, mode, focusDomain, nextProfile);
          }
        }, 260);
      }
    },
    [
      currentQuestion,
      selectedIndex,
      questionElapsed,
      showHint,
      attempts,
      mode,
      guidedMode,
      questionIndex,
      totalTarget,
      focusDomain,
      finishSession,
      loadNextQuestion,
      playCorrectAnswerSound,
    ]
  );

  const handleAdvanceNext = useCallback(() => {
    if (selectedIndex === null) return;
    if (questionIndex + 1 >= totalTarget) {
      finishSession(attempts, mode, mode === 'domain' ? focusDomain : undefined);
    } else {
      if (mode === 'domain' && guidedMode && onMilestoneCheckpoint) {
        const baselineAttempts = getDomainMetrics(progress, focusDomain).attempts;
        const domainAnsweredNow = attempts.filter((a) => a.domain === focusDomain).length;
        const cumulative = baselineAttempts + domainAnsweredNow;
        if (
          domainAnsweredNow > 0 &&
          cumulative % CHECKPOINT_QUESTION_INTERVAL === 0
        ) {
          onMilestoneCheckpoint(focusDomain, cumulative);
        }
      }
      const nextIdx = questionIndex + 1;
      setQuestionIndex(nextIdx);
      loadNextQuestion(nextIdx, mode, focusDomain, adaptiveProfileRef.current);
    }
  }, [
    selectedIndex,
    questionIndex,
    totalTarget,
    finishSession,
    attempts,
    mode,
    guidedMode,
    focusDomain,
    progress,
    onMilestoneCheckpoint,
    loadNextQuestion,
  ]);

  // Keyboard shortcuts (1-4 to pick answer, Enter to advance)
  useEffect(() => {
    if (phase !== 'active' || !isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (selectedIndex === null && ['1', '2', '3', '4'].includes(e.key)) {
        handleSelectOption(Number(e.key) - 1);
      } else if (selectedIndex !== null && e.key === 'Enter' && mode !== 'sprint' && guidedMode) {
        handleAdvanceNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, isVisible, selectedIndex, mode, guidedMode, handleSelectOption, handleAdvanceNext]);

  // ============================================================================
  // VIEW 1: SETUP SCREEN
  // ============================================================================
  if (phase === 'setup') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {CLASS_TRACKS[activeClass].badgeText}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Aptitude Assessment &amp; Speed Drills
              </h1>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto w-fit">
              {CLASS_TRACK_ORDER.map((trackId) => (
                <button
                  key={trackId}
                  type="button"
                  onClick={() => setActiveClass(trackId)}
                  className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    activeClass === trackId
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {CLASS_TRACKS[trackId].shortLabel}
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm sm:text-base text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            {activeClass === 'combined'
              ? `Choose a mixed-class adaptive diagnostic across Classes ${combinedGrades.join(', ')}, focus on one subject, or launch a 90-second speed sprint.`
              : `Choose a full 4-domain adaptive diagnostic for ${CLASS_TRACKS[activeClass].label}, focus on one subject, or launch a 90-second quantitative speed sprint.`}
          </p>
        </div>

        {/* Mode Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => setMode('diagnostic')}
            className={`text-left p-6 rounded-lg border transition-colors cursor-pointer ${
              mode === 'diagnostic'
                ? 'bg-white dark:bg-[#191B17] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
            }`}
          >
            <p className="font-mono text-xs text-[#134E4A] dark:text-[#2DD4BF] font-medium">
              12 Questions · Adaptive
            </p>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Full 4-Subject Diagnostic
            </h2>
            <p className="mt-2 text-sm text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              Balanced check across Mathematics, Mental Ability, Science, and Social Analysis. Maps
              your speed-accuracy profile.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode('domain')}
            className={`text-left p-6 rounded-lg border transition-colors cursor-pointer ${
              mode === 'domain'
                ? 'bg-white dark:bg-[#191B17] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
            }`}
          >
            <p className="font-mono text-xs text-[#134E4A] dark:text-[#2DD4BF] font-medium">
              8 Questions · Focused
            </p>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Focused Domain Drill
            </h2>
            <p className="mt-2 text-sm text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              Deep-dive into a single subject with targeted hints, worked derivations, and mental
              shortcuts after each question.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode('sprint')}
            className={`text-left p-6 rounded-lg border transition-colors cursor-pointer ${
              mode === 'sprint'
                ? 'bg-white dark:bg-[#191B17] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
            }`}
          >
            <p className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B] font-medium">
              90 Seconds · Rapid-Fire
            </p>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Mental Math Speed Sprint
            </h2>
            <p className="mt-2 text-sm text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              Freshly generated ratios, linear equations, series, and cipher rules against the clock
              to build calculation reflexes.
            </p>
          </button>
        </div>

        {/* Configuration Panel */}
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
          {mode === 'domain' && (
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Select Subject Domain
              </label>
              <div className="flex flex-wrap gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md w-fit">
                {DOMAIN_CYCLE.map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setFocusDomain(dom)}
                    className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                      focusDomain === dom
                        ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    {DOMAIN_META[dom].shortName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Dynamic Difficulty Calibration
              </label>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md w-fit">
                {(['auto', 1, 2, 3] as const).map((lvl) => (
                  <button
                    key={String(lvl)}
                    type="button"
                    onClick={() => setStartingDifficulty(lvl)}
                    className={`px-3 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                      startingDifficulty === lvl
                        ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    {lvl === 'auto' ? 'Auto (History)' : DIFFICULTY_LABELS[lvl]}
                  </button>
                ))}
              </div>
              {(() => {
                const previewProfile = buildInitialAdaptiveProfile(progress, startingDifficulty);
                const mathBase = previewProfile.math;
                const logicBase = previewProfile.mental;
                return (
                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                    {startingDifficulty === 'auto' ? (
                      <>
                        Calibrated from recent performance — Math:{' '}
                        <span className="font-mono font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                          {getComplexityBandLabel(mathBase.complexity)} ({mathBase.complexity.toFixed(1)})
                        </span>
                        {' · '}Logic:{' '}
                        <span className="font-mono font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                          {getComplexityBandLabel(logicBase.complexity)} ({logicBase.complexity.toFixed(1)})
                        </span>
                        . Scales live on accuracy, speed, and hints.
                      </>
                    ) : (
                      `Starts at ${DIFFICULTY_LABELS[startingDifficulty]} and dynamically scales math & logic complexity after each answer.`
                    )}
                  </p>
                );
              })()}
            </div>

            {mode !== 'sprint' && (
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Feedback Style
                </label>
                <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md w-fit">
                  <button
                    type="button"
                    onClick={() => setGuidedMode(true)}
                    className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                      guidedMode
                        ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    Guided (Step-by-Step)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuidedMode(false)}
                    className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                      !guidedMode
                        ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    Exam Mode (Review at End)
                  </button>
                </div>
                <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                  Guided mode reveals mental shortcuts right after each answer; Exam mode simulates
                  a real test.
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Tip: Press keys{' '}
              <span className="font-mono text-[#18181B] dark:text-[#E5E2D8]">1–4</span> to answer
              and <span className="font-mono text-[#18181B] dark:text-[#E5E2D8]">Enter</span> to
              advance.
            </p>
            <button
              type="button"
              onClick={() => startSession(mode, focusDomain, startingDifficulty)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              {mode === 'sprint' ? 'Launch 90s Sprint' : 'Begin Assessment'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 2: ACTIVE TEST / SPRINT STAGE
  // ============================================================================
  if (phase === 'active' && currentQuestion) {
    const isAnswered = selectedIndex !== null;
    const isCorrect = selectedIndex === currentQuestion.correctIndex;
    const calcResult = calcExpr.trim() ? safeEvaluateExpression(calcExpr) : null;
    const progressPct =
      mode === 'sprint'
        ? Math.round((sprintRemaining / SPRINT_SECONDS) * 100)
        : Math.round(((questionIndex + (isAnswered ? 1 : 0)) / totalTarget) * 100);

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Session Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DEDAD0] dark:border-[#2C2F29]">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {mode === 'sprint'
                ? `Sprint Q${questionIndex + 1}`
                : `Question ${questionIndex + 1} of ${totalTarget}`}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Class {currentQuestion.grade ?? 8}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#57564F] dark:text-[#A3A095]">
              {DOMAIN_META[currentQuestion.domain].shortName}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            {(() => {
              const activeAdaptive = adaptiveProfile[currentQuestion.domain];
              const trendHint =
                activeAdaptive.trend === 'escalating'
                  ? '↑ Scaling up'
                  : activeAdaptive.trend === 'easing'
                    ? '↓ Easing'
                    : null;
              return (
                <span className="text-[#6B6A62] dark:text-[#8D8A7F] font-mono text-xs tabular-nums">
                  {getComplexityBandLabel(activeAdaptive.complexity)} ({activeAdaptive.complexity.toFixed(1)})
                  {trendHint && (
                    <span
                      className={`ml-2 font-sans font-medium ${
                        activeAdaptive.trend === 'escalating'
                          ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                          : 'text-[#B45309] dark:text-[#FBBF24]'
                      }`}
                    >
                      {trendHint}
                    </span>
                  )}
                </span>
              );
            })()}
          </div>

          <div className="flex items-center gap-4">
            {mode === 'sprint' ? (
              <div
                className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums ${
                  sprintRemaining <= 15
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-[#134E4A] dark:text-[#2DD4BF]'
                }`}
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
                {sprintRemaining}s left
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 font-mono text-sm text-[#57564F] dark:text-[#A3A095] tabular-nums">
                <Clock className="w-4 h-4 text-[#8C8A80] dark:text-[#78756C]" aria-hidden="true" />
                {questionElapsed}s / {currentQuestion.targetSeconds}s target
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowScratchpad((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                showScratchpad
                  ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                  : 'bg-white dark:bg-[#191B17] text-[#3F3E38] dark:text-[#D6D3C8] border-[#D6D2C7] dark:border-[#32352E] hover:bg-[#F0EEE8] dark:hover:bg-[#232620]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              Scratchpad
            </button>

            <SoundToggle variant="compact" />

            <button
              type="button"
              onClick={() => {
                if (attempts.length > 0) {
                  finishSession(attempts, mode, mode === 'domain' ? focusDomain : undefined);
                } else {
                  setPhase('setup');
                }
              }}
              className="text-xs font-medium text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] whitespace-nowrap cursor-pointer"
            >
              End Test
            </button>
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="w-full h-1.5 bg-[#E5E2D9] dark:bg-[#262924] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              mode === 'sprint' && sprintRemaining <= 15
                ? 'bg-rose-600 dark:bg-rose-500'
                : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
            }`}
            style={{ width: `${Math.max(4, Math.min(100, progressPct))}%` }}
          />
        </div>

        {/* Notice if user switches class mid-session after already answering questions */}
        {sessionClassTrack !== activeClass && attempts.length > 0 && (
          <div className="p-3.5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#134E4A]/35 dark:border-[#2DD4BF]/35 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#3F3E38] dark:text-[#D6D3C8]">
              Switched track to{' '}
              <strong className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {CLASS_TRACKS[activeClass].shortLabel}
              </strong>{' '}
              while finishing an earlier {CLASS_TRACKS[sessionClassTrack].shortLabel} session.
            </span>
            <button
              type="button"
              onClick={() => startSession(mode, focusDomain, startingDifficulty)}
              className="px-3 py-1.5 font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Restart with {CLASS_TRACKS[activeClass].shortLabel} Questions
            </button>
          </div>
        )}

        {/* Main Workspace Split (Question + Optional Scratchpad) */}
        <div className={`grid grid-cols-1 gap-6 ${showScratchpad ? 'lg:grid-cols-12' : ''}`}>
          <div className={showScratchpad ? 'lg:col-span-8' : 'max-w-3xl mx-auto w-full'}>
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  {currentQuestion.topic} · Target pace {currentQuestion.targetSeconds}s
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {currentQuestion.diagram && <QuestionDiagram spec={currentQuestion.diagram} />}

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.options.map((optionText, idx) => {
                  const isThisSelected = selectedIndex === idx;
                  const isThisCorrect = idx === currentQuestion.correctIndex;

                  let stateClasses =
                    'bg-white dark:bg-[#1D201B] border-[#DEDAD0] dark:border-[#32352E] text-[#18181B] dark:text-[#F3F1EA] hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#134E4A]/[0.04] dark:hover:bg-[#2DD4BF]/[0.08]';
                  if (isAnswered) {
                    if (guidedMode || mode === 'sprint') {
                      if (isThisCorrect) {
                        stateClasses =
                          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100';
                      } else if (isThisSelected && !isThisCorrect) {
                        stateClasses =
                          'bg-rose-50 dark:bg-rose-950/50 border-rose-600 dark:border-rose-500 text-rose-950 dark:text-rose-100';
                      } else {
                        stateClasses =
                          'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924] text-[#9D9A8F] dark:text-[#66645D]';
                      }
                    } else if (isThisSelected) {
                      stateClasses =
                        'bg-[#134E4A]/10 dark:bg-[#2DD4BF]/15 border-[#134E4A] dark:border-[#2DD4BF] text-[#134E4A] dark:text-[#CCFBF1]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-3 min-h-[56px] cursor-pointer disabled:cursor-default ${stateClasses}`}
                    >
                      <span className="font-mono text-xs font-semibold text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="text-sm font-medium leading-snug flex-1">{optionText}</span>
                      {isAnswered && (guidedMode || mode === 'sprint') && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && (guidedMode || mode === 'sprint') && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Pre-answer Hint Control (Guided mode only) */}
              {!isAnswered && guidedMode && mode !== 'sprint' && (
                <div className="pt-2">
                  {!showHint ? (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                      Need a nudge? Reveal concept hint
                    </button>
                  ) : (
                    <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] text-sm text-[#3F3E38] dark:text-[#D6D3C8]">
                      <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        Concept Hint:{' '}
                      </span>
                      {currentQuestion.hint}
                    </div>
                  )}
                </div>
              )}

              {/* Post-answer Worked Solution & Shortcut (Guided Mode) */}
              {isAnswered && guidedMode && mode !== 'sprint' && (
                <div className="pt-6 border-t border-[#E5E2D9] dark:border-[#2C2F29] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-400" aria-hidden="true" />
                      )}
                      <span
                        className={`text-sm font-semibold ${
                          isCorrect
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? 'Correct Answer' : 'Incorrect — Review the Reasoning'}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                      Solved in {Math.max(1, questionElapsed)}s (target {currentQuestion.targetSeconds}s)
                    </span>
                  </div>

                  {/* Mental Shortcut Box */}
                  <div className="p-4 rounded-md bg-[#134E4A]/[0.06] dark:bg-[#2DD4BF]/10 border border-[#134E4A]/20 dark:border-[#2DD4BF]/30 space-y-1">
                    <p className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                      Mental Shortcut
                    </p>
                    <p className="text-sm text-[#18181B] dark:text-[#F3F1EA] leading-relaxed">
                      {currentQuestion.shortcutTrick}
                    </p>
                  </div>

                  {/* Step-by-step derivation */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
                      Step-by-Step Solution
                    </p>
                    <ol className="space-y-1.5 text-sm text-[#52524E] dark:text-[#B8B5AA] list-decimal list-inside">
                      {currentQuestion.explanationSteps.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAdvanceNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {questionIndex + 1 >= totalTarget ? 'View Aptitude Report' : 'Next Question'}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Optional Rough-Work Scratchpad */}
          {showScratchpad && (
            <aside className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 flex flex-col gap-4 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Rough-Work Scratchpad
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setScratchNotes('');
                    setCalcExpr('');
                  }}
                  className="text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quick-calc" className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                  Quick Arithmetic Check
                </label>
                <input
                  id="quick-calc"
                  type="text"
                  value={calcExpr}
                  onChange={(e) => setCalcExpr(e.target.value)}
                  placeholder="e.g. (120 - 80) / 80 * 100"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#F7F6F2] dark:bg-[#131512] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:bg-white dark:focus:bg-[#191B17] focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
                />
                {calcResult !== null && (
                  <p className="text-xs font-mono text-[#134E4A] dark:text-[#2DD4BF] font-semibold tabular-nums">
                    = {calcResult}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rough-notes" className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                  Working Steps
                </label>
                <textarea
                  id="rough-notes"
                  rows={8}
                  value={scratchNotes}
                  onChange={(e) => setScratchNotes(e.target.value)}
                  placeholder="Write equations, ratios, or sequence gaps here..."
                  className="w-full p-3 text-sm font-mono bg-[#F7F6F2] dark:bg-[#131512] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] resize-none focus:bg-white dark:focus:bg-[#191B17] focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
                />
              </div>
            </aside>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 3: DIAGNOSTIC REPORT & REVIEW SUMMARY
  // ============================================================================
  const totalQ = attempts.length;
  const correctQ = attempts.filter((a) => a.isCorrect).length;
  const accuracyPct = totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : 0;
  const avgSec =
    totalQ > 0 ? Math.round(attempts.reduce((s, a) => s + a.timeSeconds, 0) / totalQ) : 0;
  const avgTarget =
    totalQ > 0 ? Math.round(attempts.reduce((s, a) => s + a.targetSeconds, 0) / totalQ) : 25;
  const overallQuadrant = classifyQuadrant(accuracyPct, avgSec, avgTarget);

  const domainSummaries = DOMAIN_CYCLE.map((dom) => {
    const domAttempts = attempts.filter((a) => a.domain === dom);
    if (domAttempts.length === 0) return null;
    const domCorrect = domAttempts.filter((a) => a.isCorrect).length;
    const domAcc = Math.round((domCorrect / domAttempts.length) * 100);
    const domAvg = Math.round(
      domAttempts.reduce((s, a) => s + a.timeSeconds, 0) / domAttempts.length
    );
    const domTarget = Math.round(
      domAttempts.reduce((s, a) => s + a.targetSeconds, 0) / domAttempts.length
    );
    return {
      domain: dom,
      correct: domCorrect,
      total: domAttempts.length,
      accuracy: domAcc,
      avgSeconds: domAvg,
      quadrant: classifyQuadrant(domAcc, domAvg, domTarget),
    };
  }).filter(Boolean) as {
    domain: DomainId;
    correct: number;
    total: number;
    accuracy: number;
    avgSeconds: number;
    quadrant: ReturnType<typeof classifyQuadrant>;
  }[];

  const weakestInSession =
    domainSummaries.length > 0
      ? [...domainSummaries].sort((a, b) => a.accuracy - b.accuracy)[0].domain
      : 'math';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DEDAD0] dark:border-[#2C2F29]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
            {CLASS_TRACKS[sessionClassTrack].shortLabel} ·{' '}
            {mode === 'sprint'
              ? '90-Second Mental Sprint Report'
              : mode === 'diagnostic'
                ? '4-Subject Adaptive Diagnostic Report'
                : `${DOMAIN_META[focusDomain].name} Report`}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Aptitude Profile Summary
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenLab(weakestInSession)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            Upgrade {DOMAIN_META[weakestInSession].shortName} in Skill Lab
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            New Test
          </button>
        </div>
      </div>

      {/* Top 4 Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Score</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {correctQ} / {totalQ}
          </p>
        </div>
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Accuracy</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {accuracyPct}%
          </p>
        </div>
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Average Pace</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {avgSec}s / Q
          </p>
        </div>
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Speed-Accuracy Status</p>
          <p className="mt-1 font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            {overallQuadrant}
          </p>
        </div>
      </div>

      {/* Newly Unlocked Achievement Badges */}
      {newlyUnlockedBadges.length > 0 && (
        <section
          aria-label="Newly unlocked achievements"
          className="bg-white dark:bg-[#1B1D19] border border-[#D4B475] dark:border-[#B45309]/70 rounded-lg p-6 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                Milestone{newlyUnlockedBadges.length > 1 ? 's' : ''} Reached
              </p>
              <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                New Virtual Badge{newlyUnlockedBadges.length > 1 ? 's' : ''} Unlocked
              </h2>
            </div>
            <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              +{newlyUnlockedBadges.length} earned this session
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {newlyUnlockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="flex items-start gap-3.5 p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29]"
              >
                <BadgeSeal icon={badge.icon} unlocked={true} tier={badge.tier} />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                    {badge.category} <span aria-hidden="true">·</span> {badge.tier} Seal
                  </p>
                  <p className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    {badge.title}
                  </p>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Domain Breakdown */}
      {domainSummaries.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Domain Performance Breakdown
          </h2>
          <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg divide-y divide-[#EFECE5] dark:divide-[#262924]">
            {domainSummaries.map((item) => (
              <div
                key={item.domain}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-[#18181B] dark:text-[#F3F1EA] text-sm">
                    {DOMAIN_META[item.domain].name}
                  </p>
                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                    {item.correct} of {item.total} correct · {item.avgSeconds}s avg · {item.quadrant}
                    {(item.domain === 'math' || item.domain === 'mental') && (
                      <>
                        {' · '}
                        <span className="font-mono text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                          Complexity {adaptiveProfile[item.domain].initialComplexity.toFixed(1)} →{' '}
                          {adaptiveProfile[item.domain].complexity.toFixed(1)} (
                          {getComplexityBandLabel(adaptiveProfile[item.domain].complexity)})
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="flex-1 h-2 bg-[#EFECE5] dark:bg-[#262924] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.accuracy >= 75
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : item.accuracy >= 50
                            ? 'bg-amber-500 dark:bg-amber-400'
                            : 'bg-rose-600 dark:bg-rose-500'
                      }`}
                      style={{ width: `${Math.max(6, item.accuracy)}%` }}
                    />
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums w-11 text-right">
                    {item.accuracy}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Question-by-Question Review */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
          Question Review &amp; Mental Shortcuts
        </h2>
        <div className="space-y-4">
          {attempts.map((att, idx) => (
            <div
              key={`${att.questionId}-${idx}`}
              className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#6B6A62] dark:text-[#8D8A7F]">
                  Q{idx + 1} · Class {att.grade ?? 8} · {DOMAIN_META[att.domain].shortName} ·{' '}
                  {att.topic}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    att.isCorrect
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {att.isCorrect ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {att.isCorrect ? 'Correct' : 'Incorrect'} · {att.timeSeconds}s
                </span>
              </div>

              <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA] leading-relaxed">
                {att.question.prompt}
              </p>

              <div className="text-xs text-[#57564F] dark:text-[#A3A095] flex flex-wrap gap-x-6 gap-y-1">
                <span>
                  Your answer:{' '}
                  <strong
                    className={
                      att.isCorrect
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-rose-800 dark:text-rose-300'
                    }
                  >
                    {att.question.options[att.selectedIndex]}
                  </strong>
                </span>
                {!att.isCorrect && (
                  <span>
                    Correct answer:{' '}
                    <strong className="text-emerald-800 dark:text-emerald-300">
                      {att.question.options[att.correctIndex]}
                    </strong>
                  </span>
                )}
              </div>

              <p className="text-xs text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3">
                <strong className="text-[#134E4A] dark:text-[#2DD4BF]">Shortcut: </strong>
                {att.question.shortcutTrick}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
