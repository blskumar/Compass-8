import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useMentor } from '../context/MentorContext';
import { useSound } from '../context/SoundContext';
import {
  buildClockLabChallenge,
  buildMapScaleLabChallenge,
  buildMirrorLabChallenge,
  buildPopulationLabChallenge,
  buildProfitLabChallenge,
  buildSoundLabChallenge,
  buildTrainLabChallenge,
  buildVectorLabChallenge,
  LabChallengeSpec,
  LabChallengeTier,
} from '../utils/mentorMode';
import { getSimulatorQuickTip } from '../utils/quickTips';
import { MentorGuidePanel } from './MentorGuidePanel';
import { LabScratchpad } from './LabScratchpad';
import { QuickTipBanner } from './QuickTipBanner';

export interface LabChallengeBoxProps {
  spec: LabChallengeSpec;
  tier: LabChallengeTier;
  onTierChange: (tier: LabChallengeTier) => void;
  inputValue: string;
  onInputChange: (val: string) => void;
  result: 'idle' | 'correct' | 'wrong';
  onVerify: () => void;
  placeholder: string;
  mentorMode: boolean;
  mentorContextKey: string;
  headerAction?: ReactNode;
}

export function LabChallengeBox({
  spec,
  tier,
  onTierChange,
  inputValue,
  onInputChange,
  result,
  onVerify,
  placeholder,
  mentorMode,
  mentorContextKey,
  headerAction,
}: LabChallengeBoxProps) {
  const { quickTips, setActiveLabChallenge, recordFocusTrendEvent } = useMentor();
  const promptStartedAtRef = useRef<number>(Date.now());
  const pendingVerifyRef = useRef<boolean>(false);
  const [verifyAttemptNonce, setVerifyAttemptNonce] = useState(0);

  const quickTip = useMemo(
    () => (quickTips ? getSimulatorQuickTip(mentorContextKey, tier) : null),
    [quickTips, mentorContextKey, tier]
  );

  useEffect(() => {
    promptStartedAtRef.current = Date.now();
    pendingVerifyRef.current = false;
  }, [mentorContextKey]);

  const handleVerifyTrigger = () => {
    const trimmed = inputValue.trim();
    if (trimmed !== '' && Number.isFinite(Number(trimmed))) {
      pendingVerifyRef.current = true;
      setVerifyAttemptNonce((n) => n + 1);
    }
    onVerify();
  };

  useEffect(() => {
    if (!pendingVerifyRef.current || result === 'idle') return;
    pendingVerifyRef.current = false;
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - promptStartedAtRef.current) / 1000)
    );
    promptStartedAtRef.current = Date.now();
    recordFocusTrendEvent({
      source: 'simulator',
      label: spec.title,
      isCorrect: result === 'correct',
      responseSeconds: elapsedSeconds,
    });
  }, [result, verifyAttemptNonce, spec.title, recordFocusTrendEvent]);

  useEffect(() => {
    setActiveLabChallenge({
      contextKey: mentorContextKey,
      title: spec.title,
      prompt: spec.prompt,
      unitLabel: spec.unitLabel,
      tier,
      attemptStatus: result,
      studentGuess: inputValue,
      hint: spec.hint,
      reasoningSteps: spec.reasoningSteps,
    });
  }, [
    setActiveLabChallenge,
    mentorContextKey,
    spec.title,
    spec.prompt,
    spec.unitLabel,
    spec.hint,
    spec.reasoningSteps,
    tier,
    result,
    inputValue,
  ]);

  useEffect(() => {
    return () => {
      setActiveLabChallenge(null);
    };
  }, [setActiveLabChallenge]);

  return (
    <div className="p-4 rounded-lg bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">{spec.title}</p>
        <div className="flex items-center gap-3">
          {headerAction}
          <div
            role="group"
            aria-label="Challenge difficulty"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-[#EDEAE2] dark:bg-[#1E201C]"
          >
            {(
              [
                { id: 'core', label: 'Core' },
                { id: 'challenge', label: 'Challenging' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onTierChange(opt.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  tier === opt.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-sm text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">{spec.prompt}</p>

      {quickTip && <QuickTipBanner category={quickTip.category} tip={quickTip.tip} />}

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            step="any"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleVerifyTrigger();
            }}
            placeholder={placeholder}
            className="w-36 px-3 py-2 text-sm font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64]"
          />
          {spec.unitLabel && (
            <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              {spec.unitLabel}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleVerifyTrigger}
          className="px-4 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
        >
          Check Answer
        </button>
        {result === 'correct' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {spec.correctFeedback}
          </span>
        )}
        {result === 'wrong' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
            <XCircle className="w-4 h-4 shrink-0" />
            {spec.wrongFeedback}
          </span>
        )}
      </div>

      <LabScratchpad contextKey={mentorContextKey} questionLabel={spec.title} />

      {mentorMode && (
        <MentorGuidePanel
          hint={spec.hint}
          steps={spec.reasoningSteps}
          contextKey={mentorContextKey}
        />
      )}
    </div>
  );
}

// ============================================================================
// MATH LAB 2: MARKUP, DISCOUNT & PROFIT WATERFALL
// ============================================================================
export function ProfitDiscountLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [costPrice, setCostPrice] = useState(400);
  const [markupPct, setMarkupPct] = useState(50);
  const [discountPct, setDiscountPct] = useState(20);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const markedPrice = Math.round(costPrice * (1 + markupPct / 100));
  const discountAmt = Math.round((markedPrice * discountPct) / 100);
  const sellingPrice = markedPrice - discountAmt;
  const netDelta = sellingPrice - costPrice;
  const netPct = Number(((netDelta / costPrice) * 100).toFixed(1));

  const maxBar = Math.max(costPrice, markedPrice, sellingPrice, 100);
  const scaleH = (val: number) => Math.max(16, Math.round((val / maxBar) * 116));

  const challengeSpec = useMemo(
    () => buildProfitLabChallenge(costPrice, markupPct, discountPct, tier),
    [costPrice, markupPct, discountPct, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Markup, Discount &amp; Net Profit Waterfall
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              See why markup raises Cost Price first and discount always cuts from the higher Marked Price.
            </p>
          </div>
          {isSolved ? (
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                netDelta >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              Net {netDelta >= 0 ? `+${netPct}% Profit` : `${netPct}% Loss`}
            </span>
          ) : (
            <span className="font-mono text-sm font-semibold text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              Markup +{markupPct}% · Discount −{discountPct}%
            </span>
          )}
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg
            viewBox="0 0 460 190"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Cost Price, Marked Price, and Selling Price bar waterfall"
          >
            {/* Baseline */}
            <line
              x1="36"
              y1="150"
              x2="424"
              y2="150"
              className="stroke-[#D6D2C7] dark:stroke-[#32352E]"
              strokeWidth="1.5"
            />
            {/* Cost Price Bar */}
            <rect
              x="64"
              y={150 - scaleH(costPrice)}
              width="78"
              height={scaleH(costPrice)}
              rx="4"
              className="fill-[#57564F] dark:fill-[#7E7B70]"
            />
            <text
              x="103"
              y={142 - scaleH(costPrice)}
              textAnchor="middle"
              className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[12px] font-semibold"
            >
              ₹{costPrice}
            </text>
            <text
              x="103"
              y="168"
              textAnchor="middle"
              className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-sans text-[11px] font-medium"
            >
              Cost Price
            </text>

            {/* Marked Price Bar */}
            <rect
              x="191"
              y={150 - scaleH(markedPrice)}
              width="78"
              height={scaleH(markedPrice)}
              rx="4"
              className="fill-[#D97706] dark:fill-[#F59E0B]"
            />
            <text
              x="230"
              y={142 - scaleH(markedPrice)}
              textAnchor="middle"
              className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[12px] font-semibold"
            >
              {isSolved ? `₹${markedPrice}` : '₹?'}
            </text>
            <text
              x="230"
              y="168"
              textAnchor="middle"
              className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-sans text-[11px] font-medium"
            >
              Marked (+{markupPct}%)
            </text>

            {/* Selling Price Bar */}
            <rect
              x="318"
              y={150 - scaleH(sellingPrice)}
              width="78"
              height={scaleH(sellingPrice)}
              rx="4"
              className={
                netDelta >= 0
                  ? 'fill-[#134E4A] dark:fill-[#0F766E]'
                  : 'fill-rose-700 dark:fill-rose-500'
              }
            />
            <text
              x="357"
              y={142 - scaleH(sellingPrice)}
              textAnchor="middle"
              className={
                netDelta >= 0
                  ? 'fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[12px] font-semibold'
                  : 'fill-rose-700 dark:fill-rose-400 font-mono text-[12px] font-semibold'
              }
            >
              {isSolved ? `₹${sellingPrice}` : '₹?'}
            </text>
            <text
              x="357"
              y="168"
              textAnchor="middle"
              className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-sans text-[11px] font-medium"
            >
              Selling (−{discountPct}%)
            </text>

            {/* Connecting Cost Reference Line */}
            <line
              x1="64"
              y1={150 - scaleH(costPrice)}
              x2="396"
              y2={150 - scaleH(costPrice)}
              className="stroke-[#18181B]/30 dark:stroke-[#F3F1EA]/30"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder={tier === 'core' ? 'Enter ₹...' : 'Enter %...'}
          mentorMode={mentorMode}
          mentorContextKey={`profit-${tier}-${costPrice}-${markupPct}-${discountPct}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Pricing Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setCostPrice(400);
              setMarkupPct(50);
              setDiscountPct(20);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="profit-cp" className="text-[#57564F] dark:text-[#A3A095]">
                Cost Price (CP)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                ₹{costPrice}
              </span>
            </div>
            <input
              id="profit-cp"
              type="range"
              min={200}
              max={1000}
              step={50}
              value={costPrice}
              onChange={(e) => {
                setCostPrice(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="profit-markup" className="text-[#57564F] dark:text-[#A3A095]">
                Markup on CP
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                +{markupPct}%
              </span>
            </div>
            <input
              id="profit-markup"
              type="range"
              min={10}
              max={80}
              step={5}
              value={markupPct}
              onChange={(e) => {
                setMarkupPct(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="profit-discount" className="text-[#57564F] dark:text-[#A3A095]">
                Discount on Marked Price
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                −{discountPct}%
              </span>
            </div>
            <input
              id="profit-discount"
              type="range"
              min={5}
              max={50}
              step={5}
              value={discountPct}
              onChange={(e) => {
                setDiscountPct(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">Live Waterfall</p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>
              MP = ₹{costPrice} × {(1 + markupPct / 100).toFixed(2)} = {isSolved ? `₹${markedPrice}` : '₹?'}
            </p>
            <p>
              Discount = {discountPct}% of {isSolved ? `₹${markedPrice}` : 'MP'} = {isSolved ? `₹${discountAmt}` : '₹?'}
            </p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              SP = {isSolved ? `₹${sellingPrice} (${netDelta >= 0 ? `+₹${netDelta}` : `−₹${Math.abs(netDelta)}`})` : '₹?'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Math Aptitude Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MATH LAB 3: TRAIN CLEARANCE & SPEED CONVERTER
// ============================================================================
export function TrainCrossingLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [speedKmh, setSpeedKmh] = useState(72);
  const [trainLenM, setTrainLenM] = useState(140);
  const [bridgeLenM, setBridgeLenM] = useState(220);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const speedMs = Number(((speedKmh * 5) / 18).toFixed(1));
  const totalClearanceM = trainLenM + bridgeLenM;
  const poleTimeS = Number((trainLenM / speedMs).toFixed(1));
  const bridgeTimeS = Number((totalClearanceM / speedMs).toFixed(1));

  // Scale SVG bar widths within 380px track
  const trackMax = Math.max(650, totalClearanceM);
  const trainPx = Math.max(36, Math.round((trainLenM / trackMax) * 340));
  const bridgePx = Math.max(48, Math.round((bridgeLenM / trackMax) * 340));

  const challengeSpec = useMemo(
    () => buildTrainLabChallenge(speedKmh, trainLenM, bridgeLenM, tier),
    [speedKmh, trainLenM, bridgeLenM, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Train Speed (km/h ↔ m/s) &amp; Bridge Clearance Lab
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Visualise why clearing a platform requires traveling Train Length + Bridge Length.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {isSolved ? `${speedKmh} km/h = ${speedMs} m/s` : `${speedKmh} km/h = ? m/s`}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg
            viewBox="0 0 460 185"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Train entering and clearing a bridge track diagram"
          >
            {/* Track Rail */}
            <line
              x1="28"
              y1="92"
              x2="432"
              y2="92"
              className="stroke-[#57564F] dark:stroke-[#7E7B70]"
              strokeWidth="2.5"
            />
            {/* Bridge Span */}
            <rect
              x={210}
              y="92"
              width={bridgePx}
              height="16"
              rx="2"
              className="fill-[#D97706]/30 dark:fill-[#F59E0B]/25 stroke-[#D97706] dark:stroke-[#F59E0B]"
              strokeWidth="1.5"
            />
            <text
              x={210 + bridgePx / 2}
              y="126"
              textAnchor="middle"
              className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[11px] font-semibold"
            >
              Bridge {bridgeLenM} m
            </text>

            {/* Train Body approaching/entering */}
            <rect
              x={210 - trainPx}
              y="62"
              width={trainPx}
              height="26"
              rx="4"
              className="fill-[#134E4A] dark:fill-[#0F766E]"
            />
            <text
              x={210 - trainPx / 2}
              y="79"
              textAnchor="middle"
              className="fill-[#FAF9F6] font-mono text-[11px] font-semibold"
            >
              {trainLenM} m
            </text>

            {/* Total Travel Distance Brace */}
            <line
              x1={210 - trainPx}
              y1="150"
              x2={210 + bridgePx}
              y2="150"
              className="stroke-[#18181B] dark:stroke-[#E5E2D8]"
              strokeWidth="1.5"
            />
            <line
              x1={210 - trainPx}
              y1="143"
              x2={210 - trainPx}
              y2="157"
              className="stroke-[#18181B] dark:stroke-[#E5E2D8]"
              strokeWidth="1.5"
            />
            <line
              x1={210 + bridgePx}
              y1="143"
              x2={210 + bridgePx}
              y2="157"
              className="stroke-[#18181B] dark:stroke-[#E5E2D8]"
              strokeWidth="1.5"
            />
            <text
              x={210 + (bridgePx - trainPx) / 2}
              y="170"
              textAnchor="middle"
              className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[11px] font-semibold"
            >
              Total Clearance Distance = {trainLenM} + {bridgeLenM}{isSolved ? ` = ${totalClearanceM} m` : ' m'}
            </text>
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder="Enter seconds..."
          mentorMode={mentorMode}
          mentorContextKey={`train-${tier}-${speedKmh}-${trainLenM}-${bridgeLenM}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Track Parameters
          </h3>
          <button
            type="button"
            onClick={() => {
              setSpeedKmh(72);
              setTrainLenM(140);
              setBridgeLenM(220);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="train-speed" className="text-[#57564F] dark:text-[#A3A095]">
                Train Speed
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {speedKmh} km/h
              </span>
            </div>
            <input
              id="train-speed"
              type="range"
              min={36}
              max={144}
              step={18}
              value={speedKmh}
              onChange={(e) => {
                setSpeedKmh(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="train-len" className="text-[#57564F] dark:text-[#A3A095]">
                Train Length
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {trainLenM} m
              </span>
            </div>
            <input
              id="train-len"
              type="range"
              min={80}
              max={300}
              step={20}
              value={trainLenM}
              onChange={(e) => {
                setTrainLenM(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="bridge-len" className="text-[#57564F] dark:text-[#A3A095]">
                Bridge / Platform Length
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {bridgeLenM} m
              </span>
            </div>
            <input
              id="bridge-len"
              type="range"
              min={100}
              max={400}
              step={20}
              value={bridgeLenM}
              onChange={(e) => {
                setBridgeLenM(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">Live Conversion</p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>{speedKmh} × (5/18) = {isSolved ? `${speedMs} m/s` : '? m/s'}</p>
            <p>Pole crossing = {isSolved ? `${poleTimeS} s` : '? s'}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Bridge clearance = {isSolved ? `${bridgeTimeS} s` : '? s'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Math Aptitude Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MENTAL LAB 2: COMPASS & SHORTEST DISPLACEMENT VECTORS
// ============================================================================
export function DirectionVectorLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [eastKm, setEastKm] = useState(9);
  const [westKm, setWestKm] = useState(4);
  const [northKm, setNorthKm] = useState(12);
  const [southKm, setSouthKm] = useState(0);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const netX = eastKm - westKm;
  const netY = northKm - southKm;
  const straightDist = Number(Math.hypot(netX, netY).toFixed(1));
  const totalWalked = eastKm + westKm + northKm + southKm;

  // Map grid coordinates around origin (230, 105) with scale 7 px/km
  const originX = 230;
  const originY = 105;
  const pxPerKm = 6.5;
  const p1X = originX + eastKm * pxPerKm;
  const p1Y = originY;
  const p2X = p1X;
  const p2Y = originY - northKm * pxPerKm;
  const p3X = p2X - westKm * pxPerKm;
  const p3Y = p2Y;
  const endX = p3X;
  const endY = p3Y + southKm * pxPerKm;

  const challengeSpec = useMemo(
    () => buildVectorLabChallenge(eastKm, westKm, northKm, southKm, tier),
    [eastKm, westKm, northKm, southKm, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Compass Path &amp; Shortest Displacement Grid
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Cancel opposite legs first, then measure the direct dashed hypotenuse from Start to Finish.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            Walked {totalWalked} km · Direct {isSolved ? `${straightDist} km` : '? km'}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-4">
          <svg
            viewBox="0 0 460 210"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Compass displacement coordinate grid"
          >
            {/* Axes */}
            <line
              x1="40"
              y1={originY}
              x2="420"
              y2={originY}
              className="stroke-[#E2DFD5] dark:stroke-[#2B2E28]"
              strokeWidth="1.5"
            />
            <line
              x1={originX}
              y1="18"
              x2={originX}
              y2="192"
              className="stroke-[#E2DFD5] dark:stroke-[#2B2E28]"
              strokeWidth="1.5"
            />
            <text x="424" y={originY + 4} className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]">
              E
            </text>
            <text x="24" y={originY + 4} className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]">
              W
            </text>
            <text x={originX} y="13" textAnchor="middle" className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]">
              N
            </text>
            <text x={originX} y="205" textAnchor="middle" className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]">
              S
            </text>

            {/* Walked Polyline */}
            <polyline
              fill="none"
              points={`${originX},${originY} ${p1X},${p1Y} ${p2X},${p2Y} ${p3X},${p3Y} ${endX},${endY}`}
              className="stroke-[#6B6A62] dark:stroke-[#9D9A8F]"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Direct Displacement Hypotenuse */}
            <line
              x1={originX}
              y1={originY}
              x2={endX}
              y2={endY}
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />

            {/* Start & Finish Nodes */}
            <circle cx={originX} cy={originY} r="5" className="fill-[#18181B] dark:fill-[#EDEAE2]" />
            <circle cx={endX} cy={endY} r="6" className="fill-[#D97706] dark:fill-[#F59E0B]" />
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder="Enter km..."
          mentorMode={mentorMode}
          mentorContextKey={`vec-${tier}-${eastKm}-${westKm}-${northKm}-${southKm}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Compass Legs
          </h3>
          <button
            type="button"
            onClick={() => {
              setEastKm(9);
              setWestKm(4);
              setNorthKm(12);
              setSouthKm(0);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-3.5">
          {[
            { id: 'vec-e', label: 'East', val: eastKm, set: setEastKm },
            { id: 'vec-n', label: 'North', val: northKm, set: setNorthKm },
            { id: 'vec-w', label: 'West', val: westKm, set: setWestKm },
            { id: 'vec-s', label: 'South', val: southKm, set: setSouthKm },
          ].map((ctrl) => (
            <div key={ctrl.id} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor={ctrl.id} className="text-[#57564F] dark:text-[#A3A095]">
                  {ctrl.label} Leg
                </label>
                <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {ctrl.val} km
                </span>
              </div>
              <input
                id={ctrl.id}
                type="range"
                min={0}
                max={15}
                step={1}
                value={ctrl.val}
                onChange={(e) => {
                  ctrl.set(Number(e.target.value));
                  setFeedback('idle');
                }}
                className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Axis Reduction
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>
              Δx = {eastKm}E − {westKm}W ={' '}
              {isSolved ? (netX >= 0 ? `${netX} km E` : `${Math.abs(netX)} km W`) : '? km'}
            </p>
            <p>
              Δy = {northKm}N − {southKm}S ={' '}
              {isSolved ? (netY >= 0 ? `${netY} km N` : `${Math.abs(netY)} km S`) : '? km'}
            </p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              {isSolved
                ? `Direct = √(${Math.abs(netX)}² + ${Math.abs(netY)}²) = ${straightDist} km`
                : 'Direct = √(Δx² + Δy²) = ? km'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Mental Ability Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// MENTAL LAB 3: ANALOG CLOCK HAND ANGLE PROTRACTOR
// ============================================================================
export function ClockAngleLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [hour, setHour] = useState(4);
  const [minute, setMinute] = useState(20);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const hourDeg = (hour % 12) * 30 + minute * 0.5;
  const minDeg = minute * 6;
  const rawDiff = Math.abs(hourDeg - minDeg);
  const smallerAngle = Number(Math.min(rawDiff, 360 - rawDiff).toFixed(1));

  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const hourX = 110 + 48 * Math.cos(toRad(hourDeg));
  const hourY = 110 + 48 * Math.sin(toRad(hourDeg));
  const minX = 110 + 72 * Math.cos(toRad(minDeg));
  const minY = 110 + 72 * Math.sin(toRad(minDeg));

  const challengeSpec = useMemo(
    () => buildClockLabChallenge(hour, minute, tier),
    [hour, minute, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Analog Clock Hand Angular Speed Simulator
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Watch how the hour hand creeps 0.5° every minute while the minute hand sweeps 6° per minute.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {hour}:{String(minute).padStart(2, '0')} · Gap {isSolved ? `${smallerAngle}°` : '?°'}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5 flex flex-col sm:flex-row items-center justify-around gap-6">
          <svg
            viewBox="0 0 220 220"
            className="w-52 h-52 shrink-0"
            role="img"
            aria-label={`Analog clock showing ${hour}:${String(minute).padStart(2, '0')}`}
          >
            <circle
              cx="110"
              cy="110"
              r="94"
              className="fill-white dark:fill-[#191B17] stroke-[#D6D2C7] dark:stroke-[#32352E]"
              strokeWidth="2"
            />
            {Array.from({ length: 12 }).map((_, idx) => {
              const num = idx === 0 ? 12 : idx;
              const angle = idx * 30;
              const tx = 110 + 78 * Math.cos(toRad(angle));
              const ty = 110 + 78 * Math.sin(toRad(angle)) + 4;
              return (
                <text
                  key={num}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  className="fill-[#6B6A62] dark:fill-[#9D9A8F] font-mono text-[11px] font-semibold"
                >
                  {num}
                </text>
              );
            })}
            {/* Minute Hand */}
            <line
              x1="110"
              y1="110"
              x2={minX}
              y2={minY}
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Hour Hand */}
            <line
              x1="110"
              y1="110"
              x2={hourX}
              y2={hourY}
              className="stroke-[#D97706] dark:stroke-[#F59E0B]"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="110" cy="110" r="5" className="fill-[#18181B] dark:fill-[#EDEAE2]" />
          </svg>

          <div className="space-y-3 font-mono text-xs tabular-nums">
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Hour Hand Position</p>
              <p className="text-base font-semibold text-[#B45309] dark:text-[#FBBF24]">
                {isSolved ? `${hourDeg.toFixed(1)}° from 12` : '?° from 12'}
              </p>
            </div>
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Minute Hand Position</p>
              <p className="text-base font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {isSolved ? `${minDeg}° from 12` : '?° from 12'}
              </p>
            </div>
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Smaller Angle Between Hands</p>
              <p className="text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {isSolved ? `${smallerAngle}°` : '?°'}
              </p>
            </div>
          </div>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder="Enter degrees..."
          mentorMode={mentorMode}
          mentorContextKey={`clock-${tier}-${hour}-${minute}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Clock Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setHour(4);
              setMinute(20);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="clock-hour" className="text-[#57564F] dark:text-[#A3A095]">
                Hour (H)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {hour}
              </span>
            </div>
            <input
              id="clock-hour"
              type="range"
              min={1}
              max={12}
              step={1}
              value={hour}
              onChange={(e) => {
                setHour(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="clock-min" className="text-[#57564F] dark:text-[#A3A095]">
                Minutes (M)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {String(minute).padStart(2, '0')} min
              </span>
            </div>
            <input
              id="clock-min"
              type="range"
              min={0}
              max={55}
              step={5}
              value={minute}
              onChange={(e) => {
                setMinute(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Exact Formula
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Angle = |30H − 5.5M|</p>
            <p>= |30({hour % 12}) − 5.5({minute})|</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Smaller angle = {isSolved ? `${smallerAngle}°` : '?°'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Mental Ability Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SCIENCE LAB 2: MIRROR OPTICS & MULTIPLE REFLECTIONS
// ============================================================================
export function MirrorOpticsLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [incidentDeg, setIncidentDeg] = useState(35);
  const [mirrorAngleDeg, setMirrorAngleDeg] = useState(60);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const rawRatio = 360 / mirrorAngleDeg;
  const imageCount = Number.isInteger(rawRatio) ? rawRatio - 1 : Math.floor(rawRatio);

  // Ray coordinates centered at hit point (230, 155)
  const rad = (incidentDeg * Math.PI) / 180;
  const rayLen = 115;
  const incX = 230 - rayLen * Math.sin(rad);
  const incY = 155 - rayLen * Math.cos(rad);
  const refX = 230 + rayLen * Math.sin(rad);
  const refY = 155 - rayLen * Math.cos(rad);

  const challengeSpec = useMemo(
    () => buildMirrorLabChallenge(incidentDeg, mirrorAngleDeg, tier),
    [incidentDeg, mirrorAngleDeg, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Reflection Ray Bench &amp; Hinged-Mirror Lab
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Angles always measure from the perpendicular normal (∠i = ∠r); hinged mirrors multiply reflections.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {isSolved ? `∠i = ∠r = ${incidentDeg}° · ${imageCount} images` : `∠i = ${incidentDeg}° · θ = ${mirrorAngleDeg}°`}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg
            viewBox="0 0 460 190"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Plane mirror light ray reflection diagram"
          >
            {/* Mirror surface */}
            <rect
              x="70"
              y="155"
              width="320"
              height="10"
              rx="2"
              className="fill-[#134E4A] dark:fill-[#0F766E]"
            />
            {/* Perpendicular Normal */}
            <line
              x1="230"
              y1="26"
              x2="230"
              y2="155"
              className="stroke-[#6B6A62] dark:stroke-[#9D9A8F]"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x="230"
              y="18"
              textAnchor="middle"
              className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]"
            >
              Normal (90°)
            </text>
            {/* Incident Ray */}
            <line
              x1={incX}
              y1={incY}
              x2="230"
              y2="155"
              className="stroke-[#D97706] dark:stroke-[#F59E0B]"
              strokeWidth="3"
            />
            <text
              x={incX - 8}
              y={incY - 4}
              textAnchor="end"
              className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[11px] font-semibold"
            >
              Incident ∠i={incidentDeg}°
            </text>
            {/* Reflected Ray */}
            <line
              x1="230"
              y1="155"
              x2={refX}
              y2={refY}
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="3"
            />
            <text
              x={refX + 8}
              y={refY - 4}
              textAnchor="start"
              className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[11px] font-semibold"
            >
              Reflected ∠r={isSolved ? `${incidentDeg}°` : '?°'}
            </text>
            <circle cx="230" cy="155" r="4" className="fill-[#18181B] dark:fill-[#EDEAE2]" />
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder={tier === 'core' ? 'Enter degrees...' : 'Enter count...'}
          mentorMode={mentorMode}
          mentorContextKey={`mirror-${tier}-${incidentDeg}-${mirrorAngleDeg}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Optics Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setIncidentDeg(35);
              setMirrorAngleDeg(60);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="opt-inc" className="text-[#57564F] dark:text-[#A3A095]">
                Incidence Angle (∠i)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {incidentDeg}°
              </span>
            </div>
            <input
              id="opt-inc"
              type="range"
              min={15}
              max={75}
              step={5}
              value={incidentDeg}
              onChange={(e) => {
                setIncidentDeg(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
              Hinged Two-Mirror Angle (θ)
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[30, 45, 60, 90].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => {
                    setMirrorAngleDeg(deg);
                    setFeedback('idle');
                  }}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md border transition-colors cursor-pointer ${
                    mirrorAngleDeg === deg
                      ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                      : 'bg-[#FAF9F5] dark:bg-[#151714] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29]'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Optics Readout
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Surface glance = 90° − {incidentDeg}° = {isSolved ? `${90 - incidentDeg}°` : '?°'}</p>
            <p>Ray total turn = ∠i + ∠r = {isSolved ? `${incidentDeg * 2}°` : '?°'}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Images (360/{mirrorAngleDeg} − 1) = {isSolved ? imageCount : '?'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Science Aptitude Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SCIENCE LAB 3: SOUND WAVE FREQUENCY & AMPLITUDE OSCILLOSCOPE
// ============================================================================
export function SoundWaveLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [freqHz, setFreqHz] = useState(250);
  const [amplitudeMm, setAmplitudeMm] = useState(3);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const cyclesShown = (freqHz / 100) * 1.5;
  const ampPx = amplitudeMm * 10;
  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 20; x <= 440; x += 4) {
      const t = (x - 20) / 420;
      const y = 90 - ampPx * Math.sin(t * cyclesShown * Math.PI * 2);
      pts.push(`${x === 20 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [ampPx, cyclesShown]);

  const challengeSpec = useMemo(
    () => buildSoundLabChallenge(freqHz, amplitudeMm, tier),
    [freqHz, amplitudeMm, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Sound Wave Pitch (Hz) &amp; Loudness (Amplitude²) Lab
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Separate frequency (controls shrillness/pitch) from wave height (intensity scales as A²).
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {freqHz} Hz · {isSolved ? `${amplitudeMm * amplitudeMm}× energy` : `Amplitude ${amplitudeMm} mm`}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg
            viewBox="0 0 460 180"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Live sound oscilloscope wave"
          >
            <line
              x1="20"
              y1="90"
              x2="440"
              y2="90"
              className="stroke-[#D6D2C7] dark:stroke-[#32352E]"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d={wavePath}
              fill="none"
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <text
              x="24"
              y="22"
              className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[11px]"
            >
              Amplitude = {amplitudeMm} mm · Pitch = {freqHz >= 350 ? 'High / Shrill' : freqHz >= 200 ? 'Medium' : 'Low / Bass'}
            </text>
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder={tier === 'core' ? 'Enter cycles...' : 'Enter factor...'}
          mentorMode={mentorMode}
          mentorContextKey={`sound-${tier}-${freqHz}-${amplitudeMm}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Wave Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setFreqHz(250);
              setAmplitudeMm(3);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="snd-freq" className="text-[#57564F] dark:text-[#A3A095]">
                Frequency (Pitch)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {freqHz} Hz
              </span>
            </div>
            <input
              id="snd-freq"
              type="range"
              min={100}
              max={500}
              step={50}
              value={freqHz}
              onChange={(e) => {
                setFreqHz(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="snd-amp" className="text-[#57564F] dark:text-[#A3A095]">
                Amplitude (Loudness)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {amplitudeMm} mm
              </span>
            </div>
            <input
              id="snd-amp"
              type="range"
              min={1}
              max={6}
              step={1}
              value={amplitudeMm}
              onChange={(e) => {
                setAmplitudeMm(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Wave Physics
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Time period T = 1/{freqHz} = {isSolved ? `${(1 / freqHz).toFixed(4)} s` : '? s'}</p>
            <p>In 10 s: {isSolved ? `${freqHz * 10} oscillations` : '? oscillations'}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Relative loudness = {amplitudeMm}² = {isSolved ? `${amplitudeMm * amplitudeMm}×` : '?×'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Science Aptitude Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SOCIAL LAB 2: CARTOGRAPHIC MAP SCALE CONVERTER
// ============================================================================
export function MapScaleLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [scaleDenominator, setScaleDenominator] = useState(50000);
  const [mapDistCm, setMapDistCm] = useState(8);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const groundCm = mapDistCm * scaleDenominator;
  const groundKm = Number((groundCm / 100000).toFixed(2));
  const barWidthPx = Math.min(340, Math.max(40, mapDistCm * 20));

  const challengeSpec = useMemo(
    () => buildMapScaleLabChallenge(scaleDenominator, mapDistCm, tier),
    [scaleDenominator, mapDistCm, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Cartographic Representative Fraction (1 : N) Explorer
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Convert centimetre ruler spans on a map directly into real-world kilometres.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            1 : {scaleDenominator.toLocaleString()} · {isSolved ? `${groundKm} km` : `${mapDistCm} cm map span`}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg
            viewBox="0 0 460 165"
            className="w-full max-w-[520px] mx-auto"
            role="img"
            aria-label="Map scale ruler and ground distance diagram"
          >
            {/* Map Line Segment */}
            <text x="56" y="34" className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[11px]">
              Map Ruler Distance ({mapDistCm} cm)
            </text>
            <line
              x1="56"
              y1="56"
              x2={56 + barWidthPx}
              y2="56"
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="4"
            />
            <circle cx="56" cy="56" r="5" className="fill-[#18181B] dark:fill-[#EDEAE2]" />
            <circle cx={56 + barWidthPx} cy="56" r="5" className="fill-[#D97706] dark:fill-[#F59E0B]" />
            <text x="56" y="76" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[10px]">
              Station A
            </text>
            <text
              x={56 + barWidthPx}
              y="76"
              textAnchor="middle"
              className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[10px]"
            >
              Station B
            </text>

            {/* Real Ground Equivalent Bar */}
            <rect
              x="56"
              y="102"
              width={barWidthPx}
              height="26"
              rx="4"
              className="fill-[#134E4A]/15 dark:fill-[#2DD4BF]/15 stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="1.5"
            />
            <text
              x={56 + barWidthPx / 2}
              y="119"
              textAnchor="middle"
              className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[11px] font-semibold"
            >
              {isSolved ? `${groundKm} km` : '? km'}
            </text>
          </svg>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder="Enter km..."
          mentorMode={mentorMode}
          mentorContextKey={`map-${tier}-${scaleDenominator}-${mapDistCm}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Scale Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setScaleDenominator(50000);
              setMapDistCm(8);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
              Representative Fraction
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[25000, 50000, 100000, 250000].map((denom) => (
                <button
                  key={denom}
                  type="button"
                  onClick={() => {
                    setScaleDenominator(denom);
                    setFeedback('idle');
                  }}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md border transition-colors cursor-pointer ${
                    scaleDenominator === denom
                      ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                      : 'bg-[#FAF9F5] dark:bg-[#151714] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29]'
                  }`}
                >
                  1 : {denom.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="map-cm" className="text-[#57564F] dark:text-[#A3A095]">
                Map Span (cm)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {mapDistCm} cm
              </span>
            </div>
            <input
              id="map-cm"
              type="range"
              min={2}
              max={16}
              step={1}
              value={mapDistCm}
              onChange={(e) => {
                setMapDistCm(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Unit Formula
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>1 km = 100,000 cm</p>
            <p>Ground = {mapDistCm} × {scaleDenominator.toLocaleString()}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              = {isSolved ? `${groundKm} km` : '? km'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Social Studies Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// SOCIAL LAB 3: POPULATION DENSITY & GROWTH PROJECTION
// ============================================================================
export function PopulationDensityLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [populationK, setPopulationK] = useState(480);
  const [areaKm2, setAreaKm2] = useState(1200);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const population = populationK * 1000;
  const density = Math.round(population / areaKm2);
  const projectedDensity = Math.round((population * 1.2) / areaKm2);

  // Number of representative settlement dots inside a fixed visual square (max 36)
  const dotCount = Math.min(36, Math.max(3, Math.round(density / 35)));

  const challengeSpec = useMemo(
    () => buildPopulationLabChallenge(populationK, areaKm2, tier),
    [populationK, areaKm2, tier]
  );

  const verify = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) playCorrectAnswerSound();
  };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Population Density &amp; Carrying Capacity Model
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Compare how raw population vs fixed land area changes crowding per square kilometre.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {isSolved ? `${density} persons / km²` : `${population.toLocaleString()} people · ${areaKm2.toLocaleString()} km²`}
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5 flex flex-col sm:flex-row items-center justify-around gap-6">
          {/* 1 km² Density Grid */}
          <div className="space-y-2 text-center">
            <div className="w-40 h-40 rounded-md border-2 border-[#134E4A] dark:border-[#2DD4BF] bg-white dark:bg-[#191B17] p-3 grid grid-cols-6 gap-1.5 place-items-center">
              {Array.from({ length: 36 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    idx < dotCount
                      ? 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                      : 'bg-[#EDEAE2] dark:bg-[#262924]'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F]">
              Sample 1 km² land block
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs tabular-nums">
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Total Population</p>
              <p className="text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {population.toLocaleString()} people
              </p>
            </div>
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">District Land Area</p>
              <p className="text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {areaKm2.toLocaleString()} km²
              </p>
            </div>
            <div>
              <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Current vs +20% Growth</p>
              <p className="text-base font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {isSolved ? `${density}/km² → ${projectedDensity}/km²` : '?/km² → ?/km²'}
              </p>
            </div>
          </div>
        </div>

        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={verify}
          placeholder="Enter persons/km²..."
          mentorMode={mentorMode}
          mentorContextKey={`pop-${tier}-${populationK}-${areaKm2}`}
        />
      </div>

      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Demographic Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setPopulationK(480);
              setAreaKm2(1200);
              setGuess('');
              setFeedback('idle');
            }}
            className="inline-flex items-center gap-1 text-xs text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="pop-count" className="text-[#57564F] dark:text-[#A3A095]">
                Population
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {populationK}k
              </span>
            </div>
            <input
              id="pop-count"
              type="range"
              min={100}
              max={1200}
              step={40}
              value={populationK}
              onChange={(e) => {
                setPopulationK(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="pop-area" className="text-[#57564F] dark:text-[#A3A095]">
                Land Area
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {areaKm2.toLocaleString()} km²
              </span>
            </div>
            <input
              id="pop-area"
              type="range"
              min={400}
              max={2400}
              step={100}
              value={areaKm2}
              onChange={(e) => {
                setAreaKm2(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Density Equation
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Density = Population ÷ Area</p>
            <p>{population.toLocaleString()} ÷ {areaKm2.toLocaleString()}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              = {isSolved ? `${density} persons/km²` : '? persons/km²'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onPractice}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
        >
          Practice Social Studies Test
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
