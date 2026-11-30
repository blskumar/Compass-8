import { useMemo, useState } from 'react';
import { ArrowRight, Compass, Radar as RadarIcon, Target } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useClassTrack } from '../context/ClassContext';
import { useTheme } from '../context/ThemeContext';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  buildDomainProficiencyRadarData,
  DomainProficiencyTier,
  DomainRadarDatum,
  MASTERY_BENCHMARK_PCT,
} from '../utils/domainProficiencyRadar';

interface DomainProficiencyRadarProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
}

const TIER_TEXT_CLASSES: Record<DomainProficiencyTier, string> = {
  Expert: 'text-emerald-700 dark:text-emerald-400',
  Proficient: 'text-[#134E4A] dark:text-[#2DD4BF]',
  Developing: 'text-[#B45309] dark:text-[#FBBF24]',
  Untested: 'text-[#6B6A62] dark:text-[#8D8A7F]',
};

function CustomRadarTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: DomainRadarDatum }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="rounded-md border border-[#DEDAD0] dark:border-[#32352E] bg-white dark:bg-[#191B17] px-3.5 py-2.5 shadow-md text-xs space-y-1">
      <div className="flex items-center justify-between gap-4">
        <span className="font-display font-semibold text-[#18181B] dark:text-[#F3F1EA]">
          {datum.label}
        </span>
        <span className={`font-semibold ${TIER_TEXT_CLASSES[datum.tier]}`}>
          {datum.tier}
        </span>
      </div>
      <p className="font-mono text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
        {datum.accuracy !== null
          ? `${datum.proficiency}% accuracy (${datum.correct}/${datum.attempts} solved)`
          : 'Not yet assessed'}
      </p>
      <p className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
        {datum.avgSeconds !== null ? `${datum.avgSeconds}s avg · ` : ''}
        {datum.topicsCovered}/{datum.totalClassTopics} class topics covered
      </p>
    </div>
  );
}

export function DomainProficiencyRadar({
  progress,
  onStartDomainTest,
  onStartDiagnostic,
}: DomainProficiencyRadarProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const { resolvedTheme } = useTheme();
  const [showBenchmark, setShowBenchmark] = useState(true);

  const summary = useMemo(
    () => buildDomainProficiencyRadarData(progress, activeClass, combinedGrades),
    [progress, activeClass, combinedGrades]
  );

  const isDark = resolvedTheme === 'dark';
  const gridStroke = isDark ? '#2E312B' : '#E2DED4';
  const axisLabelFill = isDark ? '#D6D3C8' : '#3F3E38';
  const radiusTickFill = isDark ? '#8D8A7F' : '#75736A';
  const proficiencyStroke = isDark ? '#2DD4BF' : '#134E4A';
  const proficiencyFill = isDark ? '#2DD4BF' : '#134E4A';
  const benchmarkStroke = isDark ? '#F59E0B' : '#B45309';

  return (
    <section
      aria-label="Four-Domain Proficiency Radar"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <RadarIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Core Domain Balance
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.testedDomainsCount}/4 domains assessed
            </span>
            {summary.averageProficiency !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {summary.averageProficiency}% avg proficiency
                </span>
              </>
            )}
            {summary.balanceScore !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.balanceScore}% domain balance
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
            Four-Domain Proficiency Radar
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Holistic comparison of your proficiency across Math, Science, Social Studies, and
            Mental Ability plotted against the {MASTERY_BENCHMARK_PCT}% mastery benchmark.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowBenchmark((prev) => !prev)}
            aria-pressed={showBenchmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
              showBenchmark
                ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#B45309]/60 dark:border-[#F59E0B]/60 text-[#B45309] dark:text-[#FBBF24]'
                : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29] text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
            }`}
          >
            <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {MASTERY_BENCHMARK_PCT}% Target Ring
          </button>
        </div>
      </div>

      {/* Main 2-Column Visualization + Domain Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Recharts Radar Chart */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div
            className="h-[310px] sm:h-[330px] w-full min-w-0"
            role="img"
            aria-label={`Radar chart showing proficiency across Math (${summary.data[0].proficiency}%), Science (${summary.data[1].proficiency}%), Social Studies (${summary.data[2].proficiency}%), and Mental Ability (${summary.data[3].proficiency}%)`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="72%"
                data={summary.data}
              >
                <PolarGrid stroke={gridStroke} />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{
                    fill: axisLabelFill,
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tickCount={5}
                  tick={{
                    fill: radiusTickFill,
                    fontSize: 10,
                  }}
                  axisLine={false}
                />
                {showBenchmark && (
                  <Radar
                    name={`${MASTERY_BENCHMARK_PCT}% Benchmark`}
                    dataKey="benchmark"
                    stroke={benchmarkStroke}
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="none"
                    isAnimationActive={false}
                  />
                )}
                <Radar
                  name="Your Proficiency"
                  dataKey="proficiency"
                  stroke={proficiencyStroke}
                  strokeWidth={2.25}
                  fill={proficiencyFill}
                  fillOpacity={isDark ? 0.24 : 0.18}
                  dot={{
                    r: 4,
                    fill: proficiencyStroke,
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 5.5,
                    fill: proficiencyStroke,
                    stroke: isDark ? '#191B17' : '#FFFFFF',
                    strokeWidth: 2,
                  }}
                />
                <Tooltip content={<CustomRadarTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Quiet Legend Row */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-3 h-0.5 rounded-full bg-[#134E4A] dark:bg-[#2DD4BF]"
              />
              Your Proficiency (%)
            </span>
            {showBenchmark && (
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="w-3 border-t border-dashed border-[#B45309] dark:border-[#F59E0B]"
                />
                {MASTERY_BENCHMARK_PCT}% Mastery Benchmark
              </span>
            )}
          </div>
        </div>

        {/* Right: Domain Strengths & Actionable Breakdown */}
        <div className="lg:col-span-5 space-y-4 border-t lg:border-t-0 lg:border-l border-[#EFECE5] dark:border-[#262924] pt-6 lg:pt-0 lg:pl-7 min-w-0">
          {summary.testedDomainsCount === 0 ? (
            <div className="p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-dashed border-[#D6D2C7] dark:border-[#32352E] space-y-3">
              <div className="flex items-start gap-2.5">
                <Compass
                  className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Establish your four-domain baseline
                  </p>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                    Complete a 12-question adaptive diagnostic to map your live strengths across
                    Math, Science, Social Studies, and Mental Ability.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                Start Adaptive Diagnostic
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 pb-3 border-b border-[#EFECE5] dark:border-[#262924] text-xs">
              <div className="space-y-0.5 min-w-0">
                <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Strongest Pillar</p>
                <p className="font-display text-base font-semibold text-[#134E4A] dark:text-[#2DD4BF] truncate">
                  {summary.strongestDomain?.label ?? '—'}
                </p>
                {summary.strongestDomain && (
                  <p className="font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
                    {summary.strongestDomain.proficiency}% accuracy
                  </p>
                )}
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-[#6B6A62] dark:text-[#8D8A7F]">Next Growth Focus</p>
                <p className="font-display text-base font-semibold text-[#B45309] dark:text-[#FBBF24] truncate">
                  {summary.growthDomain?.label ?? '—'}
                </p>
                {summary.growthDomain && (
                  <p className="font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
                    {summary.growthDomain.accuracy !== null
                      ? `${summary.growthDomain.proficiency}% accuracy`
                      : 'Ready for baseline'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 4-Domain Detail Rows */}
          <ul className="divide-y divide-[#EFECE5] dark:divide-[#262924]">
            {summary.data.map((item) => (
              <li
                key={item.domain}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {item.label}
                    </span>
                    <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                      ·
                    </span>
                    <span className={`text-xs font-medium ${TIER_TEXT_CLASSES[item.tier]}`}>
                      {item.tier}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                    {item.attempts > 0
                      ? `${item.correct}/${item.attempts} correct · ${item.topicsCovered}/${item.totalClassTopics} ${summary.classLabel} topics`
                      : `0 solved · ${item.totalClassTopics} ${summary.classLabel} topics ready`}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                    {item.accuracy !== null ? `${item.proficiency}%` : '—'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartDomainTest(item.domain)}
                    className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Practice →
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
