import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
  Zap,
} from 'lucide-react';
import { DOMAIN_META, DomainId } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import { useMentor } from '../context/MentorContext';
import { useSound } from '../context/SoundContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import {
  buildRatioLabChallenge,
  buildScienceLabChallenge,
  buildSequenceLabChallenge,
  buildSocialLabChallenge,
  LabChallengeTier,
} from '../utils/mentorMode';
import {
  getModuleMeta,
  loadLabRotationState,
  markLabVisited,
  SKILL_MODULE_CATALOG,
  SkillSubModuleId,
} from '../utils/labRotation';
import { FocusSessionBar, FocusTimerSnapshot } from './FocusSessionBar';
import { FocusTrendsDashboard } from './FocusTrendsDashboard';
import { CompletedFocusSessionInfo, SessionLearningStream } from './SessionLearningStream';
import {
  ClockAngleLab,
  DirectionVectorLab,
  LabChallengeBox,
  MapScaleLab,
  MirrorOpticsLab,
  PopulationDensityLab,
  ProfitDiscountLab,
  SoundWaveLab,
  TrainCrossingLab,
} from './SkillLabExplorers';
import { StudyPartnerChatBubble } from './StudyPartnerChatBubble';

interface SkillLabViewProps {
  initialDomain?: DomainId;
  initialModuleId?: SkillSubModuleId;
  userId?: string | null;
  onStartDomainTest: (domain: DomainId) => void;
  onModuleVisit?: (moduleId: SkillSubModuleId) => void;
}

const LAB_TABS: { id: DomainId; label: string }[] = [
  { id: 'math', label: 'Math · 3 Labs' },
  { id: 'mental', label: 'Mental · 3 Labs' },
  { id: 'science', label: 'Science · 3 Labs' },
  { id: 'social', label: 'Social · 3 Labs' },
];

type SubModuleId = SkillSubModuleId;

const DOMAIN_MODULES: Record<DomainId, { id: SubModuleId; label: string }[]> = {
  math: SKILL_MODULE_CATALOG.filter((m) => m.domain === 'math').map(({ id, label }) => ({ id, label })),
  mental: SKILL_MODULE_CATALOG.filter((m) => m.domain === 'mental').map(({ id, label }) => ({ id, label })),
  science: SKILL_MODULE_CATALOG.filter((m) => m.domain === 'science').map(({ id, label }) => ({ id, label })),
  social: SKILL_MODULE_CATALOG.filter((m) => m.domain === 'social').map(({ id, label }) => ({ id, label })),
};

// ============================================================================
// LAB 1: MATH — RATIO & PERCENTAGE MIXER
// ============================================================================
function RatioMixerLab({ onPractice }: { onPractice: () => void }) {
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(5);
  const [totalMass, setTotalMass] = useState(240);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guessInput, setGuessInput] = useState('');
  const [checkResult, setCheckResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const sumParts = partA + partB;
  const pctA = Math.round((partA / sumParts) * 100);
  const pctB = 100 - pctA;
  const massA = Number(((partA / sumParts) * totalMass).toFixed(1));
  const massB = Number((totalMass - massA).toFixed(1));

  const challengeSpec = useMemo(
    () => buildRatioLabChallenge(partA, partB, tier),
    [partA, partB, tier]
  );

  const verifyGuess = () => {
    const num = Number(guessInput.trim());
    if (!Number.isFinite(num) || guessInput.trim() === '') return;
    const ok = Math.abs(num - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setCheckResult(ok ? 'correct' : 'wrong');
    if (ok) {
      playCorrectAnswerSound();
    }
  };

  const isSolved = checkResult === 'correct';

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
              <span>Zinc ({partA} parts · {isSolved ? `${pctA}%` : '?%'})</span>
              <span>Copper ({partB} parts · {isSolved ? `${pctB}%` : '?%'})</span>
            </div>
            <div className="h-12 w-full rounded-md overflow-hidden flex border border-[#D6D2C7] dark:border-[#32352E] bg-white dark:bg-[#191B17]">
              <div
                className="bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] font-mono text-xs font-semibold flex items-center justify-center transition-all duration-150 tabular-nums"
                style={{ width: `${(partA / sumParts) * 100}%` }}
              >
                {isSolved ? `${massA} g` : `${partA} parts`}
              </div>
              <div
                className="bg-[#D97706] dark:bg-[#F59E0B] text-[#18181B] font-mono text-xs font-semibold flex items-center justify-center transition-all duration-150 tabular-nums"
                style={{ width: `${(partB / sumParts) * 100}%` }}
              >
                {isSolved ? `${massB} g` : `${partB} parts`}
              </div>
            </div>
          </div>

          {/* Unit-part blocks breakdown */}
          <div className="space-y-2">
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Visual Unit-Part Tiles (1 single part ={' '}
              <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {isSolved ? `${(totalMass / sumParts).toFixed(1)} g` : '? g'}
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

        {/* Quick Intuition & Ratio-Shift Challenge */}
        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setGuessInput('');
            setCheckResult('idle');
          }}
          inputValue={guessInput}
          onInputChange={(val) => {
            setGuessInput(val);
            setCheckResult('idle');
          }}
          result={checkResult}
          onVerify={verifyGuess}
          placeholder="Enter grams..."
          mentorMode={mentorMode}
          mentorContextKey={`ratio-${tier}-${partA}-${partB}`}
        />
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
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">Live Calculation</p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>
              1 part = {totalMass} ÷ ({partA} + {partB}) ={' '}
              {isSolved ? `${(totalMass / sumParts).toFixed(1)} g` : '? g'}
            </p>
            <p>Zinc = {isSolved ? `${partA} × ${(totalMass / sumParts).toFixed(1)} = ${massA} g (${pctA}%)` : '? g (?%)'}</p>
            <p>Copper = {isSolved ? `${partB} × ${(totalMass / sumParts).toFixed(1)} = ${massB} g (${pctB}%)` : '? g (?%)'}</p>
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
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [patternType, setPatternType] = useState<PatternType>('second-diff');
  const [startVal, setStartVal] = useState(3);
  const [stepVal, setStepVal] = useState(3);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [revealSixth, setRevealSixth] = useState(false);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const terms7 = useMemo(() => {
    if (patternType === 'arithmetic') {
      return [0, 1, 2, 3, 4, 5, 6].map((i) => startVal + i * stepVal);
    }
    if (patternType === 'second-diff') {
      const arr = [startVal];
      let gap = stepVal;
      for (let i = 0; i < 6; i++) {
        arr.push(arr[arr.length - 1] + gap);
        gap += 2;
      }
      return arr;
    }
    // square-offset: (n + startVal)^2 + stepVal
    const base = Math.max(1, Math.min(4, startVal));
    return [0, 1, 2, 3, 4, 5, 6].map((i) => (base + i) * (base + i) + stepVal);
  }, [patternType, startVal, stepVal]);

  const terms = useMemo(() => terms7.slice(0, 6), [terms7]);
  const firstDiffs = terms.slice(1).map((v, i) => v - terms[i]);
  const secondDiffs = firstDiffs.slice(1).map((v, i) => v - firstDiffs[i]);

  const challengeSpec = useMemo(
    () => buildSequenceLabChallenge(patternType, startVal, stepVal, terms7, tier),
    [patternType, startVal, stepVal, terms7, tier]
  );

  const checkPrediction = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    if (Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance) {
      setFeedback('correct');
      setRevealSixth(true);
      playCorrectAnswerSound();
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

        {/* Predict the 6th or 7th Term Interactive Challenge */}
        <LabChallengeBox
          spec={challengeSpec}
          tier={tier}
          onTierChange={(nextTier) => {
            setTier(nextTier);
            setRevealSixth(false);
            setGuess('');
            setFeedback('idle');
          }}
          inputValue={guess}
          onInputChange={(val) => {
            setGuess(val);
            setFeedback('idle');
          }}
          result={feedback}
          onVerify={checkPrediction}
          placeholder="Your prediction..."
          mentorMode={mentorMode}
          mentorContextKey={`seq-${tier}-${patternType}-${startVal}-${stepVal}`}
          headerAction={
            feedback === 'correct' ? (
              <button
                type="button"
                onClick={() => setRevealSixth((v) => !v)}
                className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                {revealSixth ? 'Hide 6th Term' : 'Show 6th Term'}
              </button>
            ) : undefined
          }
        />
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
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [forceN, setForceN] = useState(120);
  const [areaCm2, setAreaCm2] = useState(100);
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const areaM2 = areaCm2 / 10000;
  const pressurePa = Math.round(forceN / areaM2);
  const pressureKPa = (pressurePa / 1000).toFixed(1);

  const challengeSpec = useMemo(
    () => buildScienceLabChallenge(forceN, areaCm2, tier),
    [forceN, areaCm2, tier]
  );

  const verifyPressure = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) {
      playCorrectAnswerSound();
    }
  };

  // Visual indentation depth in px (capped smoothly)
  const sinkPx = Math.min(44, Math.max(4, Math.round((pressurePa / 40000) * 44)));
  const blockWidthPx = Math.min(180, Math.max(42, Math.round((areaCm2 / 400) * 180)));

  const statusInfo =
    pressurePa >= 25000
      ? { label: 'HIGH PRESSURE · DEEP SINK', color: 'text-rose-700 dark:text-rose-400' }
      : pressurePa >= 10000
        ? { label: 'MODERATE PRESSURE · FIRM INDENT', color: 'text-[#B45309] dark:text-[#FBBF24]' }
        : { label: 'DISTRIBUTED LOAD · LOW SINK', color: 'text-emerald-700 dark:text-emerald-400' };

  const isSolved = feedback === 'correct';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Force, Contact Area &amp; Pressure Simulator
            </h2>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mt-0.5">
              Physics Lab: observe why snowshoes float while narrow blades slice effortlessly.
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
              Sand bed indentation: {isSolved ? `${(sinkPx * 0.4).toFixed(1)} mm` : 'Live visual'}
            </text>
            <text x="426" y="192" textAnchor="end" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[13px] font-semibold">
              {isSolved ? `P = ${pressurePa.toLocaleString()} Pa (${pressureKPa} kPa)` : 'P = ? Pa (? kPa)'}
            </text>
          </svg>
        </div>

        {/* Real-World Presets */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
            Compare Real-World Scenarios
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setForceN(200);
                setAreaCm2(360);
                setFeedback('idle');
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
                setFeedback('idle');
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
                setFeedback('idle');
              }}
              className="px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#1D201B] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#262924] cursor-pointer"
            >
              Sharp Knife Edge (60 N, 25 cm²)
            </button>
          </div>
        </div>

        {/* Applied Pressure Challenge */}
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
          onVerify={verifyPressure}
          placeholder="Enter kPa..."
          mentorMode={mentorMode}
          mentorContextKey={`science-${tier}-${forceN}-${areaCm2}`}
        />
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
              onChange={(e) => {
                setForceN(Number(e.target.value));
                setFeedback('idle');
              }}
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
              onChange={(e) => {
                setAreaCm2(Number(e.target.value));
                setFeedback('idle');
              }}
              className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              SI Unit Conversion &amp; Formula
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>A = {areaCm2} cm² = {isSolved ? `${areaM2.toFixed(4)} m²` : '? m²'}</p>
            <p>P = F ÷ A = {forceN} ÷ {isSolved ? areaM2.toFixed(4) : 'A (m²)'}</p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              P = {isSolved ? `${pressurePa.toLocaleString()} Pa (${pressureKPa} kPa)` : '? Pa (? kPa)'}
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
  const { mentorMode } = useMentor();
  const { playCorrectAnswerSound } = useSound();
  const [longitude, setLongitude] = useState(82.5); // Default to IST 82.5°E!
  const [gmtHour, setGmtHour] = useState(12); // 12:00 Noon GMT
  const [tier, setTier] = useState<LabChallengeTier>(() => (mentorMode ? 'challenge' : 'core'));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const offsetMinutes = Math.round(longitude * 4);
  const absOffsetMin = Math.abs(offsetMinutes);
  const offsetH = Math.floor(absOffsetMin / 60);
  const offsetM = absOffsetMin % 60;
  const gmtTotalMin = gmtHour * 60;
  const localTotalMin = gmtTotalMin + offsetMinutes;
  const istTotalMin = gmtTotalMin + 330; // +5h 30m

  const challengeSpec = useMemo(
    () => buildSocialLabChallenge(longitude, tier),
    [longitude, tier]
  );

  const verifyTimeGap = () => {
    const val = Number(guess.trim());
    if (!Number.isFinite(val) || guess.trim() === '') return;
    const ok = Math.abs(val - challengeSpec.expectedValue) <= challengeSpec.tolerance;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) {
      playCorrectAnswerSound();
    }
  };

  const lonLabel =
    longitude === 0
      ? '0° Prime Meridian (Greenwich)'
      : longitude > 0
        ? `${longitude}° East`
        : `${Math.abs(longitude)}° West`;

  // Map -180..+180 onto x=40..420
  const mapLonToX = (lon: number) => 230 + (lon / 180) * 190;

  const isSolved = feedback === 'correct';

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
                {isSolved ? formatClock(localTotalMin) : '?:??'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#B45309] dark:text-[#FBBF24] font-medium">
                India (82.5°E IST)
              </p>
              <p className="font-mono text-lg font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                {isSolved ? formatClock(istTotalMin) : '?:??'}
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
              onClick={() => {
                setLongitude(city.lon);
                setFeedback('idle');
              }}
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

        {/* Meridian Time Challenge */}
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
          onVerify={verifyTimeGap}
          placeholder="Enter minutes..."
          mentorMode={mentorMode}
          mentorContextKey={`social-${tier}-${longitude}`}
        />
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
              onChange={(e) => {
                setLongitude(Number(e.target.value));
                setFeedback('idle');
              }}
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
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Quantitative Time Rule
            </p>
            <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {isSolved ? 'Unlocked' : 'Solve check to reveal'}
            </span>
          </div>
          <div className="font-mono text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-3 space-y-1 text-[#18181B] dark:text-[#E5E2D8] tabular-nums">
            <p>Offset = {Math.abs(longitude)}° × 4 min = {isSolved ? `${absOffsetMin} min` : '? min'}</p>
            <p>
              Direction: {longitude >= 0 ? 'East Gain Add (+)' : 'West Lose Subtract (−)'}{' '}
              {isSolved ? `${offsetH}h ${offsetM}m` : '?h ?m'}
            </p>
            <p className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Local Time = {isSolved ? formatClock(localTotalMin) : '?:??'}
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
export function SkillLabView({
  initialDomain,
  initialModuleId,
  userId,
  onStartDomainTest,
  onModuleVisit,
}: SkillLabViewProps) {
  const {
    mentorMode,
    toggleMentorMode,
    quickTips,
    toggleQuickTips,
    setActiveLabMeta,
    syncFocusTrendsUser,
  } = useMentor();
  const resolvedInitialMeta = initialModuleId ? getModuleMeta(initialModuleId) : null;
  const startDomain: DomainId = initialDomain ?? resolvedInitialMeta?.domain ?? 'math';

  const { activeClass } = useClassTrack();
  const activeClassMeta = CLASS_TRACKS[activeClass];
  const [activeTab, setActiveTab] = useState<DomainId>(startDomain);
  const [activeModuleByDomain, setActiveModuleByDomain] = useState<Record<DomainId, SubModuleId>>(() => {
    const base: Record<DomainId, SubModuleId> = {
      math: 'math-ratio',
      mental: 'mental-seq',
      science: 'science-pressure',
      social: 'social-longitude',
    };
    if (resolvedInitialMeta) {
      base[resolvedInitialMeta.domain] = resolvedInitialMeta.id;
    }
    return base;
  });
  const [visitedLabIds, setVisitedLabIds] = useState<SubModuleId[]>(() => {
    const saved = loadLabRotationState(userId).seenIds;
    if (resolvedInitialMeta && !saved.includes(resolvedInitialMeta.id)) {
      return [...saved, resolvedInitialMeta.id];
    }
    return saved;
  });
  const [focusSnapshot, setFocusSnapshot] = useState<FocusTimerSnapshot | null>(null);
  const [completedSessionInfo, setCompletedSessionInfo] =
    useState<CompletedFocusSessionInfo | null>(null);
  const [externalStartNonce, setExternalStartNonce] = useState(0);

  const handleStatusChange = useCallback((snapshot: FocusTimerSnapshot) => {
    setFocusSnapshot(snapshot);
  }, []);

  const handleFocusSessionComplete = useCallback((info: CompletedFocusSessionInfo) => {
    setCompletedSessionInfo(info);
  }, []);

  const currentModuleId = activeModuleByDomain[activeTab];
  const currentModuleMeta = getModuleMeta(currentModuleId);
  const domainModules = DOMAIN_MODULES[activeTab];
  const visitedSet = useMemo(() => new Set(visitedLabIds), [visitedLabIds]);

  useEffect(() => {
    setActiveLabMeta({
      domain: activeTab,
      moduleId: currentModuleId,
      moduleLabel: currentModuleMeta.label,
    });
    markLabVisited(userId, currentModuleId);
    onModuleVisit?.(currentModuleId);
  }, [setActiveLabMeta, activeTab, currentModuleId, currentModuleMeta.label, userId, onModuleVisit]);

  useEffect(() => {
    syncFocusTrendsUser(userId);
  }, [syncFocusTrendsUser, userId]);

  useEffect(() => {
    return () => {
      setActiveLabMeta(null);
    };
  }, [setActiveLabMeta]);

  const handleSelectDomainTab = (domain: DomainId) => {
    setActiveTab(domain);
    const domainPool = DOMAIN_MODULES[domain];
    const currentInDomain = activeModuleByDomain[domain];
    const nextUnvisited = domainPool.find((m) => !visitedSet.has(m.id));
    const chosenId = !visitedSet.has(currentInDomain)
      ? currentInDomain
      : nextUnvisited?.id ?? currentInDomain;
    setActiveModuleByDomain((prev) => ({ ...prev, [domain]: chosenId }));
    markLabVisited(userId, chosenId);
    setVisitedLabIds((prev) => (prev.includes(chosenId) ? prev : [...prev, chosenId]));
  };

  const handleSelectModule = (modId: SubModuleId) => {
    setActiveModuleByDomain((prev) => ({
      ...prev,
      [activeTab]: modId,
    }));
    markLabVisited(userId, modId);
    setVisitedLabIds((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {activeClassMeta.shortLabel}
            </span>{' '}
            <span aria-hidden="true">·</span>{' '}
            Session Skill:{' '}
            <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              {DOMAIN_META[activeTab].shortName} · {currentModuleMeta.label}
            </span>{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">
              {visitedLabIds.length} of {SKILL_MODULE_CATALOG.length} labs explored
            </span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Interactive Skill Upgrade Labs
          </h1>
          <p className="text-sm sm:text-base text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Each login opens a fresh, non-repeating {activeClassMeta.shortLabel} simulator alongside
            continuous timed learnings until your Focus Session finishes.
          </p>
        </div>
        <div
          role="region"
          aria-label="Skill Lab settings"
          className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-4 shrink-0"
        >
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B6A62] dark:text-[#8D8A7F] sm:pr-3 sm:border-r sm:border-[#EFECE5] dark:sm:border-[#262924]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
            <span>Skill Lab Settings</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Quick Tips Toggle */}
            <div className="flex items-center gap-3">
              <div className="space-y-0.5">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  <Zap
                    className={`w-3.5 h-3.5 shrink-0 ${
                      quickTips
                        ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                        : 'text-[#8C8A80] dark:text-[#6E6C64]'
                    }`}
                    aria-hidden="true"
                  />
                  Quick Tips
                </p>
                <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                  1-sentence speed-math shortcuts
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={quickTips}
                aria-label="Toggle Quick Tips"
                onClick={toggleQuickTips}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  quickTips
                    ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#134E4A] dark:border-[#0F766E]'
                    : 'bg-[#E5E2D9] dark:bg-[#2C2F29] border-[#D6D2C7] dark:border-[#3A3E36]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    quickTips ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Mentor Mode Toggle */}
            <div className="flex items-center gap-3 sm:pl-4 sm:border-l sm:border-[#EFECE5] dark:sm:border-[#262924]">
              <div className="space-y-0.5">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  <Compass
                    className={`w-3.5 h-3.5 shrink-0 ${
                      mentorMode
                        ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                        : 'text-[#8C8A80] dark:text-[#6E6C64]'
                    }`}
                    aria-hidden="true"
                  />
                  Mentor Mode
                </p>
                <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                  Step-by-step hints &amp; logic
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={mentorMode}
                aria-label="Toggle Mentor Mode"
                onClick={toggleMentorMode}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  mentorMode
                    ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#134E4A] dark:border-[#0F766E]'
                    : 'bg-[#E5E2D9] dark:bg-[#2C2F29] border-[#D6D2C7] dark:border-[#3A3E36]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    mentorMode ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pomodoro Focus Session Deep-Work Timer */}
      <FocusSessionBar
        activeDomain={activeTab}
        externalStartNonce={externalStartNonce}
        onStatusChange={handleStatusChange}
        onFocusSessionComplete={handleFocusSessionComplete}
      />

      {/* Continuous Timed Learning Stream Synced to Focus Session */}
      <SessionLearningStream
        activeDomain={activeTab}
        userId={userId}
        focusSnapshot={focusSnapshot}
        completedSessionInfo={completedSessionInfo}
        onClearCompletedSummary={() => setCompletedSessionInfo(null)}
        onStartFocusTimer={() => setExternalStartNonce((n) => n + 1)}
      />

      {/* Real-Time Focus Trends Dashboard (Rolling 30 Minutes) */}
      <FocusTrendsDashboard />

      {/* Domain Pillar Switcher & Interactive Visualizer Sub-Modules */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto w-fit max-w-full">
            {LAB_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectDomainTab(tab.id)}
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

          <div
            role="group"
            aria-label={`${DOMAIN_META[activeTab].shortName} interactive simulators`}
            className="flex items-center gap-1 p-1 bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md overflow-x-auto w-fit max-w-full"
          >
            {domainModules.map((mod) => {
              const isSelected = currentModuleId === mod.id;
              const isVisited = visitedSet.has(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {isVisited && !isSelected && (
                    <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  )}
                  {mod.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Interactive Visualizer */}
        <div>
          {currentModuleId === 'math-ratio' && (
            <RatioMixerLab onPractice={() => onStartDomainTest('math')} />
          )}
          {currentModuleId === 'math-profit' && (
            <ProfitDiscountLab onPractice={() => onStartDomainTest('math')} />
          )}
          {currentModuleId === 'math-train' && (
            <TrainCrossingLab onPractice={() => onStartDomainTest('math')} />
          )}

          {currentModuleId === 'mental-seq' && (
            <SequenceDecoderLab onPractice={() => onStartDomainTest('mental')} />
          )}
          {currentModuleId === 'mental-vector' && (
            <DirectionVectorLab onPractice={() => onStartDomainTest('mental')} />
          )}
          {currentModuleId === 'mental-clock' && (
            <ClockAngleLab onPractice={() => onStartDomainTest('mental')} />
          )}

          {currentModuleId === 'science-pressure' && (
            <ForcePressureLab onPractice={() => onStartDomainTest('science')} />
          )}
          {currentModuleId === 'science-optics' && (
            <MirrorOpticsLab onPractice={() => onStartDomainTest('science')} />
          )}
          {currentModuleId === 'science-sound' && (
            <SoundWaveLab onPractice={() => onStartDomainTest('science')} />
          )}

          {currentModuleId === 'social-longitude' && (
            <LongitudeTimeLab onPractice={() => onStartDomainTest('social')} />
          )}
          {currentModuleId === 'social-scale' && (
            <MapScaleLab onPractice={() => onStartDomainTest('social')} />
          )}
          {currentModuleId === 'social-density' && (
            <PopulationDensityLab onPractice={() => onStartDomainTest('social')} />
          )}
        </div>
      </div>

      <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
        Active pillar ({activeClassMeta.shortLabel}): {DOMAIN_META[activeTab].name} ·{' '}
        {activeClassMeta.domainSyllabus[activeTab].join(' · ')}
      </p>

      <StudyPartnerChatBubble />
    </div>
  );
}
