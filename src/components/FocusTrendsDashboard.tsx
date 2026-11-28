import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Minus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useMentor } from '../context/MentorContext';
import { DOMAIN_META } from '../types/aptitude';
import {
  buildFocusTrendsSnapshot,
  FocusTrendFilter,
} from '../utils/focusTrends';

const FILTER_OPTIONS: Array<{ id: FocusTrendFilter; label: string }> = [
  { id: 'all', label: 'All Activity' },
  { id: 'simulator', label: 'Simulators' },
  { id: 'stream', label: 'Learning Stream' },
];

export function FocusTrendsDashboard() {
  const { focusTrendEvents, clearFocusTrendEvents } = useMentor();
  const [filter, setFilter] = useState<FocusTrendFilter>('all');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedBucketIdx, setSelectedBucketIdx] = useState<number | null>(null);

  // Refresh the rolling 30-minute window every 15s and immediately whenever new events arrive
  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, [focusTrendEvents.length]);

  const snapshot = useMemo(
    () => buildFocusTrendsSnapshot(focusTrendEvents, { now: nowMs, filter }),
    [focusTrendEvents, nowMs, filter]
  );

  // Default active bucket highlight to the most recent 5-minute interval with activity
  const effectiveBucketIdx = useMemo(() => {
    if (selectedBucketIdx !== null) return selectedBucketIdx;
    const latestActive = [...snapshot.buckets].reverse().find((b) => b.attempts > 0);
    return latestActive ? latestActive.index : 5;
  }, [selectedBucketIdx, snapshot.buckets]);

  const activeBucket = snapshot.buckets[effectiveBucketIdx] ?? snapshot.buckets[5];

  // Chart coordinate geometry
  const svgW = 660;
  const svgH = 210;
  const padL = 44;
  const padR = 46;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const slotW = plotW / snapshot.buckets.length;
  const barW = Math.min(34, slotW * 0.44);

  const maxSpeedScale = useMemo(() => {
    const peak = Math.max(
      45,
      ...snapshot.buckets.map((b) => (b.avgSeconds ?? 0))
    );
    return Math.ceil(peak / 15) * 15;
  }, [snapshot.buckets]);

  const accuracyToY = (pct: number) => padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;
  const speedToY = (sec: number) =>
    padT + plotH - (Math.max(0, Math.min(maxSpeedScale, sec)) / maxSpeedScale) * plotH;

  const speedPoints = snapshot.buckets
    .map((b) => {
      if (b.avgSeconds === null) return null;
      const cx = padL + slotW * (b.index + 0.5);
      const cy = speedToY(b.avgSeconds);
      return { index: b.index, cx, cy, avgSeconds: b.avgSeconds };
    })
    .filter((pt): pt is { index: number; cx: number; cy: number; avgSeconds: number } => pt !== null);

  const speedPolylinePoints = speedPoints.map((p) => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ');

  return (
    <section
      aria-label="Real-Time Focus Trends"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-5"
    >
      {/* Header & Source Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Activity className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Focus Trends
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Rolling 30-Minute Window</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">5m Intervals</span>
          </div>
          <h2 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Live Session Accuracy &amp; Solving Speed
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter Focus Trends by Skill Lab activity"
            className="inline-flex items-center gap-0.5 p-1 rounded-md bg-[#EDEAE2] dark:bg-[#1E201C]"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  filter === opt.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {focusTrendEvents.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearFocusTrendEvents();
                setSelectedBucketIdx(null);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear 30m Log
            </button>
          )}
        </div>
      </div>

      {/* 3-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4 border-y border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            30m Session Accuracy
          </p>
          <p className="font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {snapshot.overallAccuracyPct !== null ? `${snapshot.overallAccuracyPct}%` : '—'}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
            {snapshot.accuracyDeltaPct !== null && snapshot.accuracyDeltaPct >= 5 ? (
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : snapshot.accuracyDeltaPct !== null && snapshot.accuracyDeltaPct <= -5 ? (
              <ArrowDownRight className="w-3.5 h-3.5 shrink-0 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
            ) : (
              <Minus className="w-3.5 h-3.5 shrink-0 text-[#6B6A62] dark:text-[#8D8A7F]" aria-hidden="true" />
            )}
            <span
              className={
                snapshot.accuracyDeltaPct !== null && snapshot.accuracyDeltaPct <= -5
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : undefined
              }
            >
              {snapshot.accuracyTrendLabel}
            </span>
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Avg Solve Speed
          </p>
          <p className="font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {snapshot.avgSpeedSeconds !== null ? `${snapshot.avgSpeedSeconds}s / check` : '—'}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
            <Clock className="w-3.5 h-3.5 shrink-0 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>{snapshot.speedTrendLabel}</span>
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Checks in Last 30m
          </p>
          <p className="font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {snapshot.totalAttempts}
          </p>
          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
            {snapshot.simulatorCount} simulator · {snapshot.streamCount} stream
          </p>
        </div>
      </div>

      {/* Dual-Metric SVG Chart (Accuracy Bars + Speed Trend Polyline) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57564F] dark:text-[#A3A095]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#134E4A] dark:bg-[#2DD4BF] inline-block" aria-hidden="true" />
              Accuracy (%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-[#D97706] dark:bg-[#F59E0B] inline-block" aria-hidden="true" />
              Avg Speed (sec/check)
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
            Select any 5-minute interval to inspect
          </span>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-4">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto"
            role="img"
            aria-label="Accuracy percentage and average solve speed over the last 30 minutes in 5-minute intervals"
          >
            {/* Horizontal Accuracy Gridlines */}
            {[0, 25, 50, 75, 100].map((pct) => {
              const y = accuracyToY(pct);
              const speedTick = Math.round((pct / 100) * maxSpeedScale);
              return (
                <g key={pct}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    className="stroke-[#E5E2D9] dark:stroke-[#262924]"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]"
                  >
                    {pct}%
                  </text>
                  {pct % 50 === 0 && (
                    <text
                      x={svgW - padR + 8}
                      y={y + 3.5}
                      textAnchor="start"
                      className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[10px]"
                    >
                      {speedTick}s
                    </text>
                  )}
                </g>
              );
            })}

            {/* 6 x 5-Minute Interval Columns */}
            {snapshot.buckets.map((bucket) => {
              const slotX = padL + slotW * bucket.index;
              const cx = slotX + slotW / 2;
              const isSelected = activeBucket.index === bucket.index;
              const barH =
                bucket.accuracyPct !== null
                  ? Math.max(6, (bucket.accuracyPct / 100) * plotH)
                  : 0;
              const barY = padT + plotH - barH;

              return (
                <g
                  key={bucket.index}
                  onClick={() => setSelectedBucketIdx(bucket.index)}
                  className="cursor-pointer"
                >
                  {/* Interactive Column Highlight */}
                  <rect
                    x={slotX + 3}
                    y={padT}
                    width={slotW - 6}
                    height={plotH}
                    rx="4"
                    className={
                      isSelected
                        ? 'fill-[#134E4A]/[0.06] dark:fill-[#2DD4BF]/[0.08] stroke-[#134E4A]/35 dark:stroke-[#2DD4BF]/35'
                        : 'fill-transparent hover:fill-[#134E4A]/[0.03] dark:hover:fill-[#2DD4BF]/[0.04]'
                    }
                    strokeWidth={isSelected ? 1 : 0}
                  />

                  {/* Accuracy Bar */}
                  {bucket.accuracyPct !== null ? (
                    <rect
                      x={cx - barW / 2}
                      y={barY}
                      width={barW}
                      height={barH}
                      rx="3"
                      className={
                        isSelected
                          ? 'fill-[#134E4A] dark:fill-[#2DD4BF]'
                          : 'fill-[#134E4A]/70 dark:fill-[#0F766E]'
                      }
                    />
                  ) : (
                    <line
                      x1={cx - barW / 2}
                      y1={padT + plotH - 2}
                      x2={cx + barW / 2}
                      y2={padT + plotH - 2}
                      className="stroke-[#D6D2C7] dark:stroke-[#32352E]"
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Interval Label */}
                  <text
                    x={cx}
                    y={svgH - 12}
                    textAnchor="middle"
                    className={
                      isSelected
                        ? 'fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[10.5px] font-semibold'
                        : 'fill-[#6B6A62] dark:fill-[#8D8A7F] font-mono text-[10px]'
                    }
                  >
                    {bucket.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Speed Trend Polyline */}
            {speedPoints.length >= 2 && (
              <polyline
                fill="none"
                points={speedPolylinePoints}
                className="stroke-[#D97706] dark:stroke-[#F59E0B]"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Speed Data Nodes */}
            {speedPoints.map((pt) => {
              const isSelected = activeBucket.index === pt.index;
              return (
                <g
                  key={`spd-${pt.index}`}
                  onClick={() => setSelectedBucketIdx(pt.index)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={isSelected ? 5.5 : 4}
                    className="fill-[#D97706] dark:fill-[#F59E0B] stroke-white dark:stroke-[#151714]"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>

          {/* Interval Inspection Bar */}
          <div className="mt-3 pt-3 border-t border-[#E5E2D9] dark:border-[#262924] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
              {activeBucket.rangeLabel}
            </span>
            {activeBucket.attempts > 0 ? (
              <span className="font-mono text-[#57564F] dark:text-[#A3A095] tabular-nums">
                {activeBucket.attempts} {activeBucket.attempts === 1 ? 'check' : 'checks'} ·{' '}
                <strong className="text-[#134E4A] dark:text-[#2DD4BF]">
                  {activeBucket.accuracyPct}% accuracy
                </strong>{' '}
                ·{' '}
                <strong className="text-[#B45309] dark:text-[#FBBF24]">
                  {activeBucket.avgSeconds}s avg speed
                </strong>
              </span>
            ) : (
              <span className="text-[#6B6A62] dark:text-[#8D8A7F]">
                No checks recorded in this 5-minute interval
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Empty Prompt OR Live Recent Checks List */}
      {snapshot.totalAttempts === 0 ? (
        <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
          Answer a Continuous Focus Learning Stream question above or verify any Skill Lab
          simulator check below to plot your live accuracy and solve-speed trend across the
          last 30 minutes.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
            Recent Checks in Current 30m Window
          </p>
          <ul className="divide-y divide-[#EFECE5] dark:divide-[#262924] border-t border-[#EFECE5] dark:border-[#262924]">
            {snapshot.recentEvents.slice(0, 4).map((ev) => (
              <li
                key={ev.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                    {DOMAIN_META[ev.domain].shortName}
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span className="font-medium text-[#18181B] dark:text-[#F3F1EA] truncate max-w-[260px]">
                    {ev.label}
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span className="text-[#6B6A62] dark:text-[#8D8A7F]">
                    {ev.source === 'simulator' ? 'Simulator' : 'Stream'}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                  <span className="text-[#57564F] dark:text-[#A3A095]">
                    {ev.responseSeconds}s
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-sans font-semibold ${
                      ev.isCorrect
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {ev.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        Missed
                      </>
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
