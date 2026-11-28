import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { DOMAIN_META, DomainId } from '../types/aptitude';
import { useSound } from '../context/SoundContext';
import { FocusSessionBar } from './FocusSessionBar';

interface SkillLabViewProps {
  initialDomain?: DomainId;
  onStartDomainTest: (domain: DomainId) => void;
}

const LAB_TABS: { id: DomainId; label: string }[] = [
  { id: 'math', label: 'Math · Ratio & Percent' },
  { id: 'mental', label: 'Mental · Pattern Decoder' },
  { id: 'science', label: 'Science · Force & Pressure' },
  { id: 'social', label: 'Social · Longitude & Time' },
];

// ============================================================================
// LAB 1: MATH — RATIO & PERCENTAGE MIXER
// ============================================================================
function RatioMixerLab({ onPractice }: { onPractice: () => void }) {
  const { playCorrectAnswerSound } = useSound();
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(5);
  const [totalMass, setTotalMass] = useState(240);
  const [guessInput, setGuessInput] = useState('');
  const [checkResult, setCheckResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const sumParts = partA + partB;
  const pctA = Math.round((partA / sumParts) * 100);
  const pctB = 100 - pctA;
  const massA = Number(((partA / sumParts) * totalMass).toFixed(1));
  const massB = Number((totalMass - massA).toFixed(1));

  // Mini challenge: find mass of B if total becomes 2x totalMass
  const challengeTotal = sumParts * 25;
  const challengeAnswer = partB * 25;

  const verifyGuess = () => {
    const num = Number(guessInput.trim());
    if (!Number.isFinite(num)) return;
    const ok = Math.abs(num - challengeAnswer) < 0.01;
    setCheckResult(ok ? 'correct' : 'wrong');
    if (ok) {
      playCorrectAnswerSound();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 65% Interactive Visual Stage */}
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Ratio &amp; Percentage Alloy Mixer
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              See how changing ratio parts shifts both percentage share and exact gram weight.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            Ratio {partA} : {partB} ({sumParts} parts)
          </span>
        </div>

        {/* Visual Bar Model SVG */}
        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5 space-y-5">
          {/* Proportional stacked bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
              <span>Zinc ({partA} parts · {pctA}%)</span>
              <span>Copper ({partB} parts · {pctB}%)</span>
            </div>
            <div className="h-12 w-full rounded-md overflow-hidden flex border border-[#D6D2C7] dark:border-[#32352E] bg-white dark:bg-[#191B17]">
              <div
                className="bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] font-mono text-xs font-semibold flex items-center justify-center transition-all duration-150 tabular-nums"
                style={{ width: `${(partA / sumParts) * 100}%` }}
              >
                {massA} g
              </div>
              <div
                className="bg-[#D97706] dark:bg-[#F59E0B] text-[#18181B] font-mono text-xs font-semibold flex items-center justify-center transition-all duration-150 tabular-nums"
                style={{ width: `${(partB / sumParts) * 100}%` }}
              >
                {massB} g
              </div>
            </div>
          </div>

          {/* Unit-part blocks breakdown */}
          <div className="space-y-2">
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Visual Unit-Part Tiles (1 single part ={' '}
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {(totalMass / sumParts).toFixed(1)} g
              </span>
              )
            </p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: partA }).map((_, i) => (
                <div
                  key={`a-${i}`}
                  className="w-9 h-9 rounded-md bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] font-mono text-[11px] font-semibold flex items-center justify-center"
                >
                  Zn
                </div>
              ))}
              {Array.from({ length: partB }).map((_, i) => (
                <div
                  key={`b-${i}`}
                  className="w-9 h-9 rounded-md bg-[#EAB308] dark:bg-[#F59E0B] text-[#18181B] font-mono text-[11px] font-semibold flex items-center justify-center"
                >
                  Cu
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Intuition Check */}
        <div className="p-4 rounded-lg bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-3">
          <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Quick Quantitative Check
          </p>
          <p className="text-sm text-[#3F3E38] dark:text-[#D6D3C8]">
            Keeping your current ratio{' '}
            <strong className="font-mono text-[#18181B] dark:text-[#F3F1EA]">
              {partA} : {partB}
            </strong>
            , if a new batch weighs exactly{' '}
            <strong className="font-mono text-[#18181B] dark:text-[#F3F1EA]">{challengeTotal} g</strong>
            , how many grams of <strong>Copper</strong> are in it?
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={guessInput}
              onChange={(e) => {
                setGuessInput(e.target.value);
                setCheckResult('idle');
              }}
              placeholder="Enter grams..."
              className="w-36 px-3 py-2 text-sm font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64]"
            />
            <button
              type="button"
              onClick={verifyGuess}
              className="px-4 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              Check Answer
            </button>
            {checkResult === 'correct' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Correct! ({challengeTotal} ÷ {sumParts} = 25 g/part × {partB} = {challengeAnswer} g)
              </span>
            )}
            {checkResult === 'wrong' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <XCircle className="w-4 h-4" />
                Try dividing {challengeTotal} by {sumParts} parts first, then multiply by {partB}.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right 35% Controls & Concept Deck */}
      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Controls &amp; Formula
          </h3>
          <button
            type="button"
            onClick={() => {
              setPartA(3);
              setPartB(5);
              setTotalMass(240);
              setGuessInput('');
              setCheckResult('idle');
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
              <label htmlFor="slider-zinc" className="text-[#57564F] dark:text-[#A3A095]">
                Zinc Ratio Parts
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {partA} parts
              </span>
            </div>
            <input
              id="slider-zinc"
              type="range"
              min={1}
              max={8}
              value={partA}
              onChange={(e) => {
                setPartA(Number(e.target.value));
                setCheckResult('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="slider-copper" className="text-[#57564F] dark:text-[#A3A095]">
                Copper Ratio Parts
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {partB} parts
              </span>
            </div>
            <input
              id="slider-copper"
              type="range"
              min={1}
              max={8}
              value={partB}
              onChange={(e) => {
                setPartB(Number(e.target.value));
                setCheckResult('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="slider-mass" className="text-[#57564F] dark:text-[#A3A095]">
                Total Alloy Mass
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {totalMass} g
              </span>
            </div>
            <input
              id="slider-mass"
              type="range"
              min={80}
              max={800}
              step={20}
              value={totalMass}
              onChange={(e) => setTotalMass(Number(e.target.value))}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">Live Calculation</p>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>1 part = {totalMass} ÷ ({partA} + {partB}) = {(totalMass / sumParts).toFixed(1)} g</p>
            <p>Zinc = {partA} × {(totalMass / sumParts).toFixed(1)} = {massA} g ({pctA}%)</p>
            <p>Copper = {partB} × {(totalMass / sumParts).toFixed(1)} = {massB} g ({pctB}%)</p>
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
// LAB 2: MENTAL ABILITY — SEQUENCE PATTERN DECODER
// ============================================================================
type PatternType = 'arithmetic' | 'second-diff' | 'square-offset';

function SequenceDecoderLab({ onPractice }: { onPractice: () => void }) {
  const [patternType, setPatternType] = useState<PatternType>('second-diff');
  const [startVal, setStartVal] = useState(3);
  const [stepVal, setStepVal] = useState(3);
  const [revealSixth, setRevealSixth] = useState(false);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const terms = useMemo(() => {
    if (patternType === 'arithmetic') {
      return [0, 1, 2, 3, 4, 5].map((i) => startVal + i * stepVal);
    }
    if (patternType === 'second-diff') {
      const arr = [startVal];
      let gap = stepVal;
      for (let i = 0; i < 5; i++) {
        arr.push(arr[arr.length - 1] + gap);
        gap += 2;
      }
      return arr;
    }
    // square-offset: (n + startVal)^2 + stepVal
    const base = Math.max(1, Math.min(4, startVal));
    return [0, 1, 2, 3, 4, 5].map((i) => (base + i) * (base + i) + stepVal);
  }, [patternType, startVal, stepVal]);

  const firstDiffs = terms.slice(1).map((v, i) => v - terms[i]);
  const secondDiffs = firstDiffs.slice(1).map((v, i) => v - firstDiffs[i]);

  const checkPrediction = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val)) return;
    if (val === terms[5]) {
      setFeedback('correct');
      setRevealSixth(true);
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Number Sequence &amp; Finite Difference Decoder
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Inspect 1st and 2nd differences visually — the #1 Olympiad trick for decoding sequences.
            </p>
          </div>
        </div>

        {/* Visual Difference Layers */}
        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-6 space-y-5 overflow-x-auto">
          {/* Row 1: Sequence Terms */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Sequence Terms</p>
            <div className="grid grid-cols-6 gap-2 min-w-[440px]">
              {terms.map((val, idx) => {
                const isHidden = idx === 5 && !revealSixth;
                return (
                  <div
                    key={idx}
                    className={`h-12 rounded-md border flex items-center justify-center font-mono text-lg font-semibold tabular-nums ${
                      isHidden
                        ? 'bg-[#134E4A]/10 dark:bg-[#2DD4BF]/15 border-[#134E4A] dark:border-[#2DD4BF] border-dashed text-[#134E4A] dark:text-[#5EEAD4]'
                        : 'bg-white dark:bg-[#1F221D] border-[#DEDAD0] dark:border-[#32352E] text-[#18181B] dark:text-[#F3F1EA]'
                    }`}
                  >
                    {isHidden ? '?' : val}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 2: First Differences (Delta 1) */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              Layer 1 Gaps (Δ₁ = Term[n+1] − Term[n])
            </p>
            <div className="grid grid-cols-5 gap-2 px-6 min-w-[440px]">
              {firstDiffs.map((d, idx) => {
                const isHidden = idx === 4 && !revealSixth;
                return (
                  <div
                    key={idx}
                    className={`h-9 rounded-md border flex items-center justify-center font-mono text-sm font-medium tabular-nums ${
                      isHidden
                        ? 'bg-[#EFECE5] dark:bg-[#1F221D] border-[#D6D2C7] dark:border-[#32352E] border-dashed text-[#8C8A80] dark:text-[#6E6C64]'
                        : 'bg-[#134E4A]/[0.08] dark:bg-[#2DD4BF]/12 border-[#134E4A]/25 dark:border-[#2DD4BF]/30 text-[#134E4A] dark:text-[#5EEAD4]'
                    }`}
                  >
                    {isHidden ? '+?' : `+${d}`}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Second Differences (Delta 2) */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
              Layer 2 Constant Signal (Δ₂ = difference of gaps)
            </p>
            <div className="grid grid-cols-4 gap-2 px-12 min-w-[440px]">
              {secondDiffs.map((d2, idx) => {
                const isHidden = idx === 3 && !revealSixth;
                return (
                  <div
                    key={idx}
                    className={`h-8 rounded-md border flex items-center justify-center font-mono text-xs font-semibold tabular-nums ${
                      isHidden
                        ? 'bg-[#EFECE5] dark:bg-[#1F221D] border-[#D6D2C7] dark:border-[#32352E] border-dashed text-[#8C8A80] dark:text-[#6E6C64]'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    {isHidden ? '?' : `${d2 >= 0 ? '+' : ''}${d2}`}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Predict the 6th Term Interactive Challenge */}
        <div className="p-4 rounded-lg bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Predict the 6th Term
            </p>
            <button
              type="button"
              onClick={() => setRevealSixth((v) => !v)}
              className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
            >
              {revealSixth ? 'Hide 6th Term' : 'Reveal Answer'}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={guess}
              onChange={(e) => {
                setGuess(e.target.value);
                setFeedback('idle');
              }}
              placeholder="Your prediction..."
              className="w-40 px-3 py-2 text-sm font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64]"
            />
            <button
              type="button"
              onClick={checkPrediction}
              className="px-4 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              Verify Prediction
            </button>
            {feedback === 'correct' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Spot on! Next gap is +{firstDiffs[4]}, giving {terms[5]}.
              </span>
            )}
            {feedback === 'wrong' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <XCircle className="w-4 h-4" />
                Check Layer 2 (Δ₂ = +{secondDiffs[0]}): add it to the last gap (+{firstDiffs[3]}) first.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Controls Deck */}
      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
          Pattern Generator
        </h3>

        <div className="space-y-2">
          <label className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">Rule Family</label>
          <div className="flex flex-col gap-1.5">
            {(
              [
                { id: 'arithmetic', label: 'Constant Step (Δ₁ constant)' },
                { id: 'second-diff', label: 'Growing Gap (Δ₂ = +2)' },
                { id: 'square-offset', label: 'Perfect Squares + Offset (n² + k)' },
              ] as { id: PatternType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPatternType(opt.id);
                  setRevealSixth(false);
                  setGuess('');
                  setFeedback('idle');
                }}
                className={`px-3 py-2 text-left text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                  patternType === opt.id
                    ? 'bg-[#134E4A]/10 dark:bg-[#2DD4BF]/15 border-[#134E4A] dark:border-[#2DD4BF] text-[#134E4A] dark:text-[#CCFBF1]'
                    : 'bg-white dark:bg-[#1D201B] border-[#DEDAD0] dark:border-[#32352E] text-[#3F3E38] dark:text-[#D6D3C8] hover:bg-[#FAF9F5] dark:hover:bg-[#232620]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="seq-start" className="text-[#57564F] dark:text-[#A3A095]">
                {patternType === 'square-offset' ? 'Starting Base n' : 'Starting Term'}
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {patternType === 'square-offset' ? Math.max(1, Math.min(4, startVal)) : startVal}
              </span>
            </div>
            <input
              id="seq-start"
              type="range"
              min={1}
              max={10}
              value={startVal}
              onChange={(e) => {
                setStartVal(Number(e.target.value));
                setRevealSixth(false);
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="seq-step" className="text-[#57564F] dark:text-[#A3A095]">
                {patternType === 'square-offset' ? 'Offset k' : 'Initial Step Gap'}
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {stepVal}
              </span>
            </div>
            <input
              id="seq-step"
              type="range"
              min={1}
              max={9}
              value={stepVal}
              onChange={(e) => {
                setStepVal(Number(e.target.value));
                setRevealSixth(false);
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="p-3 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
          <strong className="text-[#18181B] dark:text-[#F3F1EA]">Mental Heuristic:</strong> Whenever a sequence grows
          faster than linear, take two difference rows. If Δ₂ stays flat, you have a quadratic /
          growing-gap series!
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
// LAB 3: SCIENCE — FORCE, AREA & PRESSURE SANDBOX
// ============================================================================
function ForcePressureLab({ onPractice }: { onPractice: () => void }) {
  const [forceN, setForceN] = useState(120);
  const [areaCm2, setAreaCm2] = useState(100);

  const areaM2 = areaCm2 / 10000;
  const pressurePa = Math.round(forceN / areaM2);
  const pressureKPa = (pressurePa / 1000).toFixed(1);

  // Visual indentation depth in px (capped smoothly)
  const sinkPx = Math.min(44, Math.max(4, Math.round((pressurePa / 40000) * 44)));
  const blockWidthPx = Math.min(180, Math.max(42, Math.round((areaCm2 / 400) * 180)));

  const statusInfo =
    pressurePa >= 25000
      ? { label: 'HIGH PRESSURE · DEEP SINK', color: 'text-rose-700 dark:text-rose-400' }
      : pressurePa >= 10000
        ? { label: 'MODERATE PRESSURE · FIRM INDENT', color: 'text-[#B45309] dark:text-[#FBBF24]' }
        : { label: 'DISTRIBUTED LOAD · LOW SINK', color: 'text-emerald-700 dark:text-emerald-400' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Force, Contact Area &amp; Pressure Simulator
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Class 8 Physics: observe why snowshoes float while narrow blades slice effortlessly.
            </p>
          </div>
          <span className={`font-mono text-xs font-semibold ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        {/* Live SVG Physics Canvas */}
        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-4">
          <svg viewBox="0 0 460 220" className="w-full max-w-[520px] mx-auto" role="img" aria-label="Interactive force and pressure sand simulation">
            {/* Soft sand bed with dynamic indentation */}
            <path
              d={`M 20 155 L ${230 - blockWidthPx / 2 - 12} 155 Q ${230 - blockWidthPx / 2} ${155 + sinkPx} ${230 - blockWidthPx / 2} ${155 + sinkPx} L ${230 + blockWidthPx / 2} ${155 + sinkPx} Q ${230 + blockWidthPx / 2} ${155 + sinkPx} ${230 + blockWidthPx / 2 + 12} 155 L 440 155 L 440 208 L 20 208 Z`}
              className="fill-[#FDE68A] dark:fill-[#78350F]/60 stroke-[#D97706] dark:stroke-[#F59E0B]"
              strokeWidth="1.5"
            />

            {/* Force arrow above block */}
            <line
              x1="230"
              y1="14"
              x2="230"
              y2={92 + sinkPx - 8}
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth={Math.max(2.5, Math.min(7, forceN / 55))}
            />
            <polygon
              points={`230,${92 + sinkPx} 221,${92 + sinkPx - 12} 239,${92 + sinkPx - 12}`}
              className="fill-[#134E4A] dark:fill-[#2DD4BF]"
            />
            <text x="246" y="42" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[13px] font-semibold">
              Force F = {forceN} N
            </text>

            {/* Steel block */}
            <rect
              x={230 - blockWidthPx / 2}
              y={95 + sinkPx}
              width={blockWidthPx}
              height={60}
              rx="5"
              className="fill-[#1F2421] dark:fill-[#343934]"
            />
            <text
              x="230"
              y={130 + sinkPx}
              textAnchor="middle"
              className="fill-[#FAF9F6] font-mono text-[12px] font-semibold"
            >
              {areaCm2} cm²
            </text>

            {/* Depth ruler indicator */}
            <text x="34" y="192" className="fill-[#78350F] dark:fill-[#FDE68A] font-mono text-[11px] font-medium">
              Sand bed indentation: {(sinkPx * 0.4).toFixed(1)} mm
            </text>
            <text x="426" y="192" textAnchor="end" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[13px] font-semibold">
              P = {pressurePa.toLocaleString()} Pa ({pressureKPa} kPa)
            </text>
          </svg>
        </div>

        {/* Real-World Presets */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
            Compare Real Class 8 Scenarios
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setForceN(200);
                setAreaCm2(360);
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#1D201B] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#262924] cursor-pointer"
            >
              Wide Camel Foot (200 N, 360 cm²)
            </button>
            <button
              type="button"
              onClick={() => {
                setForceN(200);
                setAreaCm2(40);
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#1D201B] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#262924] cursor-pointer"
            >
              Narrow Heel (200 N, 40 cm²)
            </button>
            <button
              type="button"
              onClick={() => {
                setForceN(60);
                setAreaCm2(25);
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#1D201B] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#262924] cursor-pointer"
            >
              Sharp Knife Edge (60 N, 25 cm²)
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Lab Parameters
          </h3>
          <button
            type="button"
            onClick={() => {
              setForceN(120);
              setAreaCm2(100);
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
              <label htmlFor="sci-force" className="text-[#57564F] dark:text-[#A3A095]">
                Applied Force (F)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {forceN} N
              </span>
            </div>
            <input
              id="sci-force"
              type="range"
              min={20}
              max={400}
              step={10}
              value={forceN}
              onChange={(e) => setForceN(Number(e.target.value))}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sci-area" className="text-[#57564F] dark:text-[#A3A095]">
                Contact Area (A)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {areaCm2} cm²
              </span>
            </div>
            <input
              id="sci-area"
              type="range"
              min={25}
              max={400}
              step={5}
              value={areaCm2}
              onChange={(e) => setAreaCm2(Number(e.target.value))}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
            SI Unit Conversion &amp; Formula
          </p>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>A = {areaCm2} cm² = {areaM2.toFixed(4)} m²</p>
            <p>P = F ÷ A = {forceN} ÷ {areaM2.toFixed(4)}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              P = {pressurePa.toLocaleString()} Pa
            </p>
          </div>
          <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed pt-1">
            Notice: Halving the contact area doubles the pressure even when weight does not change.
          </p>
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
// LAB 4: SOCIAL STUDIES — LONGITUDE & TIME ZONE ATLAS
// ============================================================================
function formatClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = Math.round(normalized % 60);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

function LongitudeTimeLab({ onPractice }: { onPractice: () => void }) {
  const [longitude, setLongitude] = useState(82.5); // Default to IST 82.5°E!
  const [gmtHour, setGmtHour] = useState(12); // 12:00 Noon GMT

  const offsetMinutes = Math.round(longitude * 4);
  const absOffsetMin = Math.abs(offsetMinutes);
  const offsetH = Math.floor(absOffsetMin / 60);
  const offsetM = absOffsetMin % 60;
  const gmtTotalMin = gmtHour * 60;
  const localTotalMin = gmtTotalMin + offsetMinutes;
  const istTotalMin = gmtTotalMin + 330; // +5h 30m

  const lonLabel =
    longitude === 0
      ? '0° Prime Meridian (Greenwich)'
      : longitude > 0
        ? `${longitude}° East`
        : `${Math.abs(longitude)}° West`;

  // Map -180..+180 onto x=40..420
  const mapLonToX = (lon: number) => 230 + (lon / 180) * 190;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Earth Meridian &amp; Solar Time Calculator
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Earth rotates 360° in 24 hours → 15° per hour → 4 minutes per degree of longitude.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {lonLabel}
          </span>
        </div>

        {/* SVG Longitude Meridian Projection */}
        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-lg p-5">
          <svg viewBox="0 0 460 190" className="w-full max-w-[520px] mx-auto" role="img" aria-label="Earth meridian longitude grid">
            {/* Map Frame */}
            <rect
              x="40"
              y="26"
              width="380"
              height="118"
              rx="8"
              className="fill-white dark:fill-[#191B17] stroke-[#D6D2C7] dark:stroke-[#32352E]"
              strokeWidth="1.5"
            />

            {/* Meridian ticks every 30 deg */}
            {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((deg) => {
              const x = mapLonToX(deg);
              const isPrime = deg === 0;
              return (
                <g key={deg}>
                  <line
                    x1={x}
                    y1="26"
                    x2={x}
                    y2="144"
                    className={
                      isPrime
                        ? 'stroke-[#18181B] dark:stroke-[#E5E2D8]'
                        : 'stroke-[#E5E2D9] dark:stroke-[#2A2D27]'
                    }
                    strokeWidth={isPrime ? 2 : 1}
                    strokeDasharray={isPrime ? '4 3' : undefined}
                  />
                  {deg % 60 === 0 && (
                    <text
                      x={x}
                      y="162"
                      textAnchor="middle"
                      className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]"
                    >
                      {deg === 0 ? '0° GMT' : deg > 0 ? `${deg}°E` : `${Math.abs(deg)}°W`}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Equator */}
            <line
              x1="40"
              y1="85"
              x2="420"
              y2="85"
              className="stroke-[#CBC6B9] dark:stroke-[#3A3E36]"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* IST Reference Line (82.5°E) */}
            <line
              x1={mapLonToX(82.5)}
              y1="26"
              x2={mapLonToX(82.5)}
              y2="144"
              className="stroke-[#B45309] dark:stroke-[#F59E0B]"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text
              x={mapLonToX(82.5)}
              y="18"
              textAnchor="middle"
              className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[10px] font-semibold"
            >
              IST 82.5°E
            </text>

            {/* Active Selected Longitude Marker */}
            <line
              x1={mapLonToX(longitude)}
              y1="26"
              x2={mapLonToX(longitude)}
              y2="144"
              className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
              strokeWidth="3"
            />
            <circle cx={mapLonToX(longitude)} cy="85" r="7" className="fill-[#134E4A] dark:fill-[#2DD4BF]" />
          </svg>

          {/* Synchronized Clocks Row */}
          <div className="grid grid-cols-3 gap-4 pt-4 mt-2 border-t border-[#E5E2D9] dark:border-[#2C2F29] text-center">
            <div>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">Greenwich (0° GMT)</p>
              <p className="font-mono text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {formatClock(gmtTotalMin)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#134E4A] dark:text-[#2DD4BF] font-medium">
                Selected ({lonLabel.split(' ')[0]})
              </p>
              <p className="font-mono text-lg font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {formatClock(localTotalMin)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#B45309] dark:text-[#FBBF24] font-medium">
                India (82.5°E IST)
              </p>
              <p className="font-mono text-lg font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                {formatClock(istTotalMin)}
              </p>
            </div>
          </div>
        </div>

        {/* City Presets */}
        <div className="flex flex-wrap gap-2">
          {[
            { name: 'New York (75°W)', lon: -75 },
            { name: 'London (0°)', lon: 0 },
            { name: 'Cairo (30°E)', lon: 30 },
            { name: 'India IST (82.5°E)', lon: 82.5 },
            { name: 'Tokyo (135°E)', lon: 135 },
          ].map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => setLongitude(city.lon)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                longitude === city.lon
                  ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                  : 'bg-white dark:bg-[#1D201B] text-[#3F3E38] dark:text-[#D6D3C8] border-[#D6D2C7] dark:border-[#32352E] hover:bg-[#F0EEE8] dark:hover:bg-[#262924]'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Deck */}
      <div className="lg:col-span-4 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Atlas Controls
          </h3>
          <button
            type="button"
            onClick={() => {
              setLongitude(82.5);
              setGmtHour(12);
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
              <label htmlFor="soc-lon" className="text-[#57564F] dark:text-[#A3A095]">
                Longitude Position
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {longitude >= 0 ? `${longitude}°E` : `${Math.abs(longitude)}°W`}
              </span>
            </div>
            <input
              id="soc-lon"
              type="range"
              min={-165}
              max={165}
              step={7.5}
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="soc-gmt" className="text-[#57564F] dark:text-[#A3A095]">
                Reference Time at GMT (0°)
              </label>
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {formatClock(gmtTotalMin)}
              </span>
            </div>
            <input
              id="soc-gmt"
              type="range"
              min={0}
              max={23}
              step={1}
              value={gmtHour}
              onChange={(e) => setGmtHour(Number(e.target.value))}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
            Quantitative Time Rule
          </p>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Offset = {Math.abs(longitude)}° × 4 min = {absOffsetMin} min</p>
            <p>
              Direction: {longitude >= 0 ? 'East Gain Add (+)' : 'West Lose Subtract (−)'}{' '}
              {offsetH}h {offsetM}m
            </p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Local Time = {formatClock(localTotalMin)}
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
// MAIN SKILL LAB VIEW
// ============================================================================
export function SkillLabView({ initialDomain = 'math', onStartDomainTest }: SkillLabViewProps) {
  const [activeTab, setActiveTab] = useState<DomainId>(initialDomain);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Interactive Skill Upgrade Labs
          </h1>
          <p className="text-sm sm:text-base text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Build lasting quantitative intuition by manipulating Class 8 formulas directly before
            testing under time pressure.
          </p>
        </div>
      </div>

      {/* Pomodoro Focus Session Deep-Work Timer */}
      <FocusSessionBar activeDomain={activeTab} />

      {/* Segmented Interactive Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto w-fit max-w-full">
        {LAB_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Sandbox */}
      <div>
        {activeTab === 'math' && <RatioMixerLab onPractice={() => onStartDomainTest('math')} />}
        {activeTab === 'mental' && (
          <SequenceDecoderLab onPractice={() => onStartDomainTest('mental')} />
        )}
        {activeTab === 'science' && (
          <ForcePressureLab onPractice={() => onStartDomainTest('science')} />
        )}
        {activeTab === 'social' && (
          <LongitudeTimeLab onPractice={() => onStartDomainTest('social')} />
        )}
      </div>

      <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
        Active pillar: {DOMAIN_META[activeTab].name} · {DOMAIN_META[activeTab].syllabusFocus.join(' · ')}
      </p>
    </div>
  );
}
