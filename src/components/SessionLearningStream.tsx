import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Play,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import { DOMAIN_META, DomainId } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import { useMentor } from '../context/MentorContext';
import { useSound } from '../context/SoundContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { FOCUS_PRESETS, FocusPresetId, formatTimerClock } from '../utils/focusTimer';
import {
  getTargetLearningsForMinutes,
  pickNextSkillLearning,
  SkillLabLearningItem,
} from '../data/skillLabLearnings';
import { getStreamQuickTip } from '../utils/quickTips';
import { FocusTimerSnapshot } from './FocusSessionBar';
import { MentorGuidePanel } from './MentorGuidePanel';
import { LabScratchpad } from './LabScratchpad';
import { QuickTipBanner } from './QuickTipBanner';

export interface CompletedFocusSessionInfo {
  presetId: FocusPresetId;
  focusMinutes: number;
  completedBlocks: number;
}

interface UnlockedLearningEntry {
  id: string;
  domain: DomainId;
  topic: string;
  title: string;
  keyLearning: string;
  isCorrect: boolean;
}

interface SessionLearningStreamProps {
  activeDomain: DomainId;
  userId?: string | null;
  focusSnapshot: FocusTimerSnapshot | null;
  completedSessionInfo: CompletedFocusSessionInfo | null;
  onClearCompletedSummary: () => void;
  onStartFocusTimer: () => void;
}

const STREAM_SEEN_KEY_PREFIX = 'compass8_stream_seen_v1';

function getSeenStorageKey(userId?: string | null): string {
  return `${STREAM_SEEN_KEY_PREFIX}:${userId || 'guest'}`;
}

function loadPersistedSeenIds(userId?: string | null): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(getSeenStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function savePersistedSeenIds(userId: string | null | undefined, ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(getSeenStorageKey(userId), JSON.stringify(ids.slice(-64)));
  } catch {
    // Ignore storage errors
  }
}

export function SessionLearningStream({
  activeDomain,
  userId,
  focusSnapshot,
  completedSessionInfo,
  onClearCompletedSummary,
  onStartFocusTimer,
}: SessionLearningStreamProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const { mentorMode, quickTips, recordFocusTrendEvent } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const itemShownAtRef = useRef<number>(Date.now());

  const [scope, setScope] = useState<'all' | 'domain'>('all');
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [seenIds, setSeenIds] = useState<string[]>(() => loadPersistedSeenIds(userId));
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [unlockedLog, setUnlockedLog] = useState<UnlockedLearningEntry[]>([]);

  useEffect(() => {
    setSeenIds(loadPersistedSeenIds(userId));
    setSelectedOption(null);
  }, [userId]);

  useEffect(() => {
    setSelectedOption(null);
    setSequenceIndex(0);
  }, [activeClass]);

  const seenSet = useMemo(() => new Set(seenIds), [seenIds]);

  const currentItem: SkillLabLearningItem = useMemo(
    () =>
      pickNextSkillLearning(
        scope === 'all' ? 'all' : activeDomain,
        seenSet,
        sequenceIndex,
        activeClass,
        combinedGrades
      ),
    [scope, activeDomain, seenSet, sequenceIndex, activeClass, combinedGrades]
  );

  const quickTip = useMemo(
    () => (quickTips ? getStreamQuickTip(currentItem.topic, currentItem.domain) : null),
    [quickTips, currentItem.topic, currentItem.domain]
  );

  useEffect(() => {
    itemShownAtRef.current = Date.now();
  }, [currentItem.id]);

  const activePresetId = focusSnapshot?.presetId ?? 'classic';
  const focusMinutes = FOCUS_PRESETS[activePresetId].focusMinutes;
  const targetLearnings = getTargetLearningsForMinutes(focusMinutes);
  const solvedCount = unlockedLog.length;
  const correctCount = unlockedLog.filter((item) => item.isCorrect).length;
  const accuracyPct =
    solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0;

  const isAnswered = selectedOption !== null;
  const isCorrectSelection =
    isAnswered && selectedOption === currentItem.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    const ok = idx === currentItem.correctIndex;
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - itemShownAtRef.current) / 1000)
    );
    recordFocusTrendEvent({
      domain: currentItem.domain,
      source: 'stream',
      label: currentItem.topic,
      isCorrect: ok,
      responseSeconds: elapsedSeconds,
    });
    if (ok) {
      playCorrectAnswerSound();
    }
    setUnlockedLog((prev) => {
      if (prev.some((entry) => entry.id === currentItem.id)) return prev;
      return [
        ...prev,
        {
          id: currentItem.id,
          domain: currentItem.domain,
          topic: currentItem.topic,
          title: currentItem.title,
          keyLearning: currentItem.keyLearning,
          isCorrect: ok,
        },
      ];
    });
  };

  const handleNextLearning = () => {
    setSeenIds((prev) => {
      const next = prev.includes(currentItem.id) ? prev : [...prev, currentItem.id];
      savePersistedSeenIds(userId, next);
      return next;
    });
    setSelectedOption(null);
    setSequenceIndex((prev) => prev + 1);
  };

  const handleScopeChange = (nextScope: 'all' | 'domain') => {
    setScope(nextScope);
    setSelectedOption(null);
  };

  const handleRestartStream = () => {
    setSeenIds([]);
    savePersistedSeenIds(userId, []);
    setUnlockedLog([]);
    setSelectedOption(null);
    setSequenceIndex(0);
    onClearCompletedSummary();
  };

  const progressRatio = Math.min(100, Math.round((solvedCount / targetLearnings) * 100));

  return (
    <section
      aria-label="Timed Session Learning Stream"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header & Session Pace Ledger */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {CLASS_TRACKS[activeClass].shortLabel} Focus Learning Stream
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Target {targetLearnings} learnings in {focusMinutes} min
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {solvedCount} unlocked
              {solvedCount > 0 ? ` · ${accuracyPct}% accuracy` : ''}
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Keep Practicing Until the Session Completes
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Domain Scope Toggle */}
          <div
            role="group"
            aria-label="Learning stream domain scope"
            className="flex flex-wrap items-center gap-0.5 p-1 rounded-md bg-[#EDEAE2] dark:bg-[#1E201C] max-w-full"
          >
            <button
              type="button"
              onClick={() => handleScopeChange('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'all'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              All 4 Domains (Recommended)
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('domain')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'domain'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {DOMAIN_META[activeDomain].shortName} Only
            </button>
          </div>

          {!focusSnapshot?.isRunning && !completedSessionInfo && (
            <button
              type="button"
              onClick={onStartFocusTimer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Start {focusMinutes}m Session
            </button>
          )}
        </div>
      </div>

      {/* Slim Progress Strip */}
      <div className="px-6 py-2.5 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <span className="font-mono text-[11px] font-medium text-[#57564F] dark:text-[#A3A095] whitespace-nowrap tabular-nums">
            Learnings: {solvedCount} / {targetLearnings}
          </span>
          <div className="flex-1 h-1.5 max-w-xs rounded-full bg-[#E5E2D9] dark:bg-[#262924] overflow-hidden">
            <div
              className="h-full bg-[#134E4A] dark:bg-[#2DD4BF] transition-all duration-300"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
          <Timer className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
          <span>
            {focusSnapshot
              ? `${formatTimerClock(focusSnapshot.secondsLeft)} remaining (${focusSnapshot.phase})`
              : `${focusMinutes}:00 budget`}
          </span>
        </div>
      </div>

      {/* Focus Session Complete Recap */}
      {completedSessionInfo ? (
        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Focus Session Complete — Learnings Recap
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {completedSessionInfo.focusMinutes}-Minute Deep Work Completed
              </h3>
              <p className="text-xs text-[#57564F] dark:text-[#A3A095] font-mono tabular-nums">
                Block #{completedSessionInfo.completedBlocks} · {solvedCount} learnings unlocked ·{' '}
                {solvedCount > 0 ? `${accuracyPct}% accuracy` : 'No checks answered yet'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClearCompletedSummary();
                  onStartFocusTimer();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Start Another Focus Session
              </button>
              <button
                type="button"
                onClick={onClearCompletedSummary}
                className="px-3.5 py-2 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                Dismiss Recap
              </button>
            </div>
          </div>

          {unlockedLog.length > 0 ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
                Key Takeaways Unlocked During This Session
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unlockedLog.map((entry) => (
                  <li
                    key={entry.id}
                    className="p-3.5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-1"
                  >
                    <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F]">
                      {DOMAIN_META[entry.domain].shortName} · {entry.topic} ·{' '}
                      <span
                        className={
                          entry.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-[#B45309] dark:text-[#FBBF24]'
                        }
                      >
                        {entry.isCorrect ? 'Mastered' : 'Reviewed'}
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {entry.title}
                    </p>
                    <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                      {entry.keyLearning}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-xs text-[#57564F] dark:text-[#A3A095]">
              You completed the timed block! Solve interactive learnings below during your next session to build a full takeaways summary.
            </div>
          )}
        </div>
      ) : (
        /* Active Interactive Learning Card */
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                Class {currentItem.grade ?? 8}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {DOMAIN_META[currentItem.domain].shortName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentItem.topic}</span>
              <span aria-hidden="true">·</span>
              <span>{currentItem.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Item #{sequenceIndex + 1}</span>
            </div>

            {unlockedLog.length > 0 && (
              <button
                type="button"
                onClick={handleRestartStream}
                className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset log
              </button>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {currentItem.title}
            </h3>
            <p className="text-sm sm:text-base text-[#27272A] dark:text-[#E5E2D8] leading-relaxed">
              {currentItem.prompt}
            </p>
          </div>

          {quickTip && <QuickTipBanner category={quickTip.category} tip={quickTip.tip} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentItem.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRight = idx === currentItem.correctIndex;
              let btnClass =
                'bg-[#FAF9F5] dark:bg-[#151714] border-[#DEDAD0] dark:border-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] hover:bg-[#EFECE5] dark:hover:bg-[#232620]';

              if (isAnswered) {
                if (isRight) {
                  btnClass =
                    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (isSelected) {
                  btnClass =
                    'bg-rose-50 dark:bg-rose-950/40 border-rose-500 dark:border-rose-600 text-rose-900 dark:text-rose-200';
                } else {
                  btnClass =
                    'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924] text-[#8C8A80] dark:text-[#6E6C64]';
                }
              }

              return (
                <button
                  key={`${currentItem.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`px-4 py-3 text-left text-sm rounded-md border transition-colors flex items-center justify-between gap-2 ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${btnClass}`}
                >
                  <span>
                    <span className="font-mono text-xs mr-2 opacity-70">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </span>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  )}
                  {isAnswered && isSelected && !isRight && (
                    <XCircle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p
                  className={`text-xs font-semibold ${
                    isCorrectSelection
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-[#B45309] dark:text-[#FBBF24]'
                  }`}
                >
                  {isCorrectSelection ? 'Core Takeaway Unlocked' : 'Key Rule to Remember'}
                </p>
                <p className="text-xs sm:text-sm text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
                  {currentItem.keyLearning}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNextLearning}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Next Learning
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <LabScratchpad
            contextKey={`stream-${currentItem.id}`}
            questionLabel={`Item #${sequenceIndex + 1} · ${currentItem.topic}`}
          />

          <MentorGuidePanel
            hint={currentItem.hint}
            steps={currentItem.reasoningSteps}
            contextKey={`stream-${currentItem.id}`}
            defaultHintOpen={mentorMode}
          />
        </div>
      )}
    </section>
  );
}
