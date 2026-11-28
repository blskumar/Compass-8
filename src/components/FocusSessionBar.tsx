import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSound } from '../context/SoundContext';
import {
  AMBIENT_SCENES,
  formatVolumePercent,
  getAmbientSceneMeta,
} from '../utils/ambientSoundscape';
import { DOMAIN_META, DomainId } from '../types/aptitude';
import {
  FOCUS_PHASE_LABELS,
  FOCUS_PRESETS,
  FocusPhase,
  FocusPresetId,
  formatTimerClock,
  getNextFocusPhase,
  getPhaseDurationSeconds,
  playGentleIntervalChime,
} from '../utils/focusTimer';

export interface FocusTimerSnapshot {
  isRunning: boolean;
  phase: FocusPhase;
  presetId: FocusPresetId;
  secondsLeft: number;
  totalPhaseSeconds: number;
  completedBlocks: number;
}

interface FocusSessionBarProps {
  activeDomain: DomainId;
  externalStartNonce?: number;
  onStatusChange?: (snapshot: FocusTimerSnapshot) => void;
  onFocusSessionComplete?: (info: { presetId: FocusPresetId; focusMinutes: number; completedBlocks: number }) => void;
}

const STORAGE_KEY = 'compass8_focus_timer_v1';

function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function loadSavedFocusStats(): { presetId: FocusPresetId; completedBlocks: number; soundOn: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { presetId: 'classic', completedBlocks: 0, soundOn: true };
    const parsed = JSON.parse(raw) as {
      presetId?: FocusPresetId;
      completedBlocks?: number;
      dateKey?: string;
      soundOn?: boolean;
    };
    const presetId: FocusPresetId =
      parsed.presetId && parsed.presetId in FOCUS_PRESETS ? parsed.presetId : 'classic';
    const completedBlocks =
      parsed.dateKey === getTodayDateKey() && typeof parsed.completedBlocks === 'number'
        ? Math.max(0, parsed.completedBlocks)
        : 0;
    const soundOn = typeof parsed.soundOn === 'boolean' ? parsed.soundOn : true;
    return { presetId, completedBlocks, soundOn };
  } catch {
    return { presetId: 'classic', completedBlocks: 0, soundOn: true };
  }
}

export function FocusSessionBar({
  activeDomain,
  externalStartNonce,
  onStatusChange,
  onFocusSessionComplete,
}: FocusSessionBarProps) {
  const [initial] = useState(() => loadSavedFocusStats());
  const [presetId, setPresetId] = useState<FocusPresetId>(initial.presetId);
  const [phase, setPhase] = useState<FocusPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getPhaseDurationSeconds(initial.presetId, 'focus')
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedBlocks, setCompletedBlocks] = useState<number>(initial.completedBlocks);
  const [soundOn, setSoundOn] = useState<boolean>(initial.soundOn);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);
  const {
    ambientEnabled,
    ambientVolume,
    ambientScene,
    toggleAmbient,
    setAmbientVolume,
    setAmbientScene,
  } = useSound();

  const activeSceneMeta = getAmbientSceneMeta(ambientScene);
  const ambientPct = Math.round(ambientVolume * 100);

  const totalPhaseSeconds = getPhaseDurationSeconds(presetId, phase);

  useEffect(() => {
    onStatusChange?.({
      isRunning,
      phase,
      presetId,
      secondsLeft,
      totalPhaseSeconds,
      completedBlocks,
    });
  }, [isRunning, phase, presetId, secondsLeft, totalPhaseSeconds, completedBlocks, onStatusChange]);

  useEffect(() => {
    if (!externalStartNonce) return;
    setPhase('focus');
    setSecondsLeft(getPhaseDurationSeconds(presetId, 'focus'));
    setCompletionBanner(null);
    setIsRunning(true);
  }, [externalStartNonce, presetId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          presetId,
          completedBlocks,
          dateKey: getTodayDateKey(),
          soundOn,
        })
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }, [presetId, completedBlocks, soundOn]);

  const completeCurrentPhase = useCallback(
    (naturallyEnded: boolean) => {
      const { nextPhase, nextCompletedFocusBlocks } = getNextFocusPhase(phase, completedBlocks);
      setIsRunning(false);
      setPhase(nextPhase);
      setCompletedBlocks(nextCompletedFocusBlocks);
      setSecondsLeft(getPhaseDurationSeconds(presetId, nextPhase));

      if (phase === 'focus') {
        onFocusSessionComplete?.({
          presetId,
          focusMinutes: FOCUS_PRESETS[presetId].focusMinutes,
          completedBlocks: nextCompletedFocusBlocks,
        });
      }

      if (naturallyEnded) {
        if (soundOn) {
          playGentleIntervalChime();
        }
        setCompletionBanner(
          phase === 'focus'
            ? `Focus block #${nextCompletedFocusBlocks} finished. Take a ${FOCUS_PHASE_LABELS[nextPhase].toLowerCase()} or start the next interval when ready.`
            : `${FOCUS_PHASE_LABELS[phase]} finished. Ready for your next deep focus block.`
        );
      } else {
        setCompletionBanner(null);
      }
    },
    [phase, completedBlocks, presetId, soundOn, onFocusSessionComplete]
  );

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(() => completeCurrentPhase(true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, completeCurrentPhase]);

  const handleSelectPreset = (nextPreset: FocusPresetId) => {
    setPresetId(nextPreset);
    setIsRunning(false);
    setCompletionBanner(null);
    setSecondsLeft(getPhaseDurationSeconds(nextPreset, phase));
  };

  const handleSelectPhase = (nextPhase: FocusPhase) => {
    setPhase(nextPhase);
    setIsRunning(false);
    setCompletionBanner(null);
    setSecondsLeft(getPhaseDurationSeconds(presetId, nextPhase));
  };

  const handleReset = () => {
    setIsRunning(false);
    setCompletionBanner(null);
    setSecondsLeft(getPhaseDurationSeconds(presetId, phase));
  };

  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((totalPhaseSeconds - secondsLeft) / totalPhaseSeconds) * 100))
  );

  return (
    <section
      aria-label="Focus Session Pomodoro Timer"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Interval Context & Mode Controls */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Focus Session
            </span>
            <span aria-hidden="true">·</span>
            <span>{FOCUS_PHASE_LABELS[phase]}</span>
            <span aria-hidden="true">·</span>
            <span>{DOMAIN_META[activeDomain].shortName} Lab</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {completedBlocks} {completedBlocks === 1 ? 'block' : 'blocks'} today
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Phase Switcher */}
            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md">
              {(['focus', 'short-break', 'long-break'] as const).map((phaseKey) => (
                <button
                  key={phaseKey}
                  type="button"
                  onClick={() => handleSelectPhase(phaseKey)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    phase === phaseKey
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {FOCUS_PHASE_LABELS[phaseKey]}
                </button>
              ))}
            </div>

            {/* Interval Length Presets */}
            <div className="flex items-center gap-1">
              {(Object.keys(FOCUS_PRESETS) as FocusPresetId[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectPreset(key)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    presetId === key
                      ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                      : 'bg-[#FAF9F5] dark:bg-[#151714] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {FOCUS_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Countdown Readout & Transport Controls */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
          <div className="text-left lg:text-right">
            <p
              className={`font-mono text-3xl sm:text-4xl font-semibold tabular-nums leading-none ${
                phase === 'focus'
                  ? 'text-[#18181B] dark:text-[#F3F1EA]'
                  : 'text-[#B45309] dark:text-[#FBBF24]'
              }`}
              aria-live="off"
            >
              {formatTimerClock(secondsLeft)}
            </p>
            <p className="mt-1 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
              {isRunning ? 'Interval active' : 'Ready'} · {elapsedPct}% elapsed
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCompletionBanner(null);
                setIsRunning((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                isRunning
                  ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF]'
                  : 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488]'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  {secondsLeft < totalPhaseSeconds ? 'Resume' : 'Start Focus'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset current timer interval"
              title="Reset interval"
              className="p-2 rounded-md border border-[#D6D2C7] dark:border-[#32352E] bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => completeCurrentPhase(false)}
              aria-label="Advance to next focus or break phase"
              title="Next phase"
              className="p-2 rounded-md border border-[#D6D2C7] dark:border-[#32352E] bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setSoundOn((prev) => !prev)}
              aria-label={soundOn ? 'Mute interval chime' : 'Enable interval chime'}
              title={soundOn ? 'Chime enabled' : 'Chime muted'}
              className="p-2 rounded-md border border-[#D6D2C7] dark:border-[#32352E] bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Integrated Ambient Lo-Fi Soundscape Bar */}
      <div
        role="region"
        aria-label="Ambient lo-fi focus soundscape player"
        className="px-5 py-3 border-t border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            <Headphones
              className={`w-3.5 h-3.5 shrink-0 ${
                ambientEnabled
                  ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                  : 'text-[#6B6A62] dark:text-[#8D8A7F]'
              }`}
              aria-hidden="true"
            />
            Ambient Lo-Fi Soundscape
          </span>
          <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
            ·
          </span>
          <span className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            {ambientEnabled ? activeSceneMeta.description : 'Warm lo-fi focus audio for study sessions'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Scene Presets */}
          <div
            role="group"
            aria-label="Lo-Fi soundscape presets"
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
          >
            {AMBIENT_SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setAmbientScene(scene.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  ambientScene === scene.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {scene.label}
              </button>
            ))}
          </div>

          {/* Volume Control */}
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md">
            <button
              type="button"
              onClick={() => setAmbientVolume(ambientPct === 0 ? 0.45 : 0)}
              aria-label={ambientPct === 0 ? 'Restore lo-fi volume' : 'Mute lo-fi volume'}
              className="text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
            >
              {ambientPct === 0 ? (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={ambientPct}
              onChange={(e) => setAmbientVolume(Number(e.target.value) / 100)}
              aria-label="Focus session lo-fi volume"
              className="w-20 sm:w-24 h-1 accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
            <span className="font-mono text-[11px] tabular-nums text-[#57564F] dark:text-[#9D9A8F] w-8 text-right">
              {formatVolumePercent(ambientVolume)}
            </span>
          </div>

          {/* Play / Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={ambientEnabled}
            aria-label={ambientEnabled ? 'Pause lo-fi soundscape' : 'Play lo-fi soundscape'}
            onClick={toggleAmbient}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
              ambientEnabled
                ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E] hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488]'
                : 'bg-white dark:bg-[#191B17] text-[#18181B] dark:text-[#F3F1EA] border-[#D6D2C7] dark:border-[#32352E] hover:bg-[#EFECE5] dark:hover:bg-[#232620]'
            }`}
          >
            {ambientEnabled ? (
              <>
                <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
                Lo-Fi Playing
              </>
            ) : (
              <>
                <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
                Play Lo-Fi
              </>
            )}
          </button>
        </div>
      </div>

      {completionBanner && (
        <div className="px-5 py-2.5 border-t border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {completionBanner}
          </span>
          <button
            type="button"
            onClick={() => setCompletionBanner(null)}
            className="text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] font-medium cursor-pointer whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Subtle Interval Progress Track */}
      <div className="h-1 w-full bg-[#EFECE5] dark:bg-[#262924]">
        <div
          className={`h-full transition-all duration-300 ${
            phase === 'focus'
              ? 'bg-[#134E4A] dark:bg-[#2DD4BF]'
              : 'bg-[#B45309] dark:bg-[#F59E0B]'
          }`}
          style={{ width: `${elapsedPct}%` }}
        />
      </div>
    </section>
  );
}
