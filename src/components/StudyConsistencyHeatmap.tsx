import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { StudentProgress } from '../types/aptitude';
import {
  buildMonthlyConsistencyHeatmap,
  MONTHLY_INTENSITY_THRESHOLDS,
  MonthlyDayDatum,
} from '../utils/consistencyHeatmap';

interface StudyConsistencyHeatmapProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
}

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const LIGHT_RANGE = ['#F1EFE9', '#CCFBF1', '#5EEAD4', '#0F766E', '#134E4A'] as const;
const DARK_RANGE = ['#232620', '#134E4A', '#0F766E', '#14B8A6', '#2DD4BF'] as const;

const LEGEND_LABELS = ['0 solved', '1–4 Q', '5–9 Q', '10–17 Q', '18+ Q'] as const;

export function StudyConsistencyHeatmap({
  progress,
  onStartDiagnostic,
}: StudyConsistencyHeatmapProps) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const isDark = resolvedTheme === 'dark';

  const summary = useMemo(() => buildMonthlyConsistencyHeatmap(progress), [progress]);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(summary.todayKey);

  // Ensure selected date stays valid within the current month summary
  const activeDay: MonthlyDayDatum = useMemo(() => {
    return (
      summary.days.find((d) => d.dateKey === selectedDateKey) ??
      summary.days.find((d) => d.isToday) ??
      summary.days[0]
    );
  }, [summary.days, selectedDateKey]);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const colorScale = useMemo(() => {
    const palette = isDark ? [...DARK_RANGE] : [...LIGHT_RANGE];
    return d3
      .scaleThreshold<number, string>()
      .domain([...MONTHLY_INTENSITY_THRESHOLDS])
      .range(palette);
  }, [isDark]);

  // Render D3 SVG calendar grid whenever month data, theme, or selected date changes
  useEffect(() => {
    const svgNode = svgRef.current;
    if (!svgNode) return;

    const svg = d3.select(svgNode);
    svg.selectAll('*').remove();

    const width = 640;
    const margin = { top: 34, right: 16, bottom: 16, left: 46 };
    const cellRowHeight = 46;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = summary.weekRowsCount * cellRowHeight;
    const totalHeight = margin.top + innerHeight + margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${totalHeight}`);

    const xScale = d3
      .scaleBand<number>()
      .domain([0, 1, 2, 3, 4, 5, 6])
      .range([0, innerWidth])
      .paddingInner(0.14)
      .paddingOuter(0.04);

    const yScale = d3
      .scaleBand<number>()
      .domain(d3.range(summary.weekRowsCount))
      .range([0, innerHeight])
      .paddingInner(0.16)
      .paddingOuter(0.04);

    const root = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const mutedText = isDark ? '#8D8A7F' : '#6B6A62';
    const primaryText = isDark ? '#F3F1EA' : '#18181B';
    const baseBorder = isDark ? '#32362E' : '#DEDAD0';
    const futureFill = isDark ? '#161814' : '#FAF9F5';
    const futureStroke = isDark ? '#2A2D26' : '#E5E2D9';
    const todayStroke = isDark ? '#F59E0B' : '#D97706';
    const selectedRingStroke = isDark ? '#F3F1EA' : '#18181B';

    // Weekday column labels
    root
      .selectAll<SVGTextElement, string>('text.weekday-label')
      .data([...WEEKDAY_HEADERS])
      .join('text')
      .attr('class', 'weekday-label')
      .attr('x', (_d, i) => (xScale(i) ?? 0) + xScale.bandwidth() / 2)
      .attr('y', -12)
      .attr('text-anchor', 'middle')
      .attr('fill', mutedText)
      .style('font-size', '11px')
      .style('font-weight', '600')
      .style('letter-spacing', '0.02em')
      .text((d) => d);

    // Week row labels (W1..W6)
    root
      .selectAll<SVGTextElement, number>('text.week-row-label')
      .data(d3.range(summary.weekRowsCount))
      .join('text')
      .attr('class', 'week-row-label')
      .attr('x', -12)
      .attr('y', (w) => (yScale(w) ?? 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('fill', mutedText)
      .style('font-size', '11px')
      .style('font-family', 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace')
      .text((w) => `Wk ${w + 1}`);

    const maxQuestions = d3.max(summary.days, (d) => d.questionsSolved) ?? 0;

    // Day tile groups
    const cellGroups = root
      .selectAll<SVGGElement, MonthlyDayDatum>('g.day-cell')
      .data(summary.days, (d) => d.dateKey)
      .join('g')
      .attr('class', 'day-cell')
      .attr(
        'transform',
        (d) => `translate(${xScale(d.weekdayIndex) ?? 0},${yScale(d.weekRowIndex) ?? 0})`
      )
      .style('cursor', (d) => (d.isFuture ? 'default' : 'pointer'))
      .on('click', (_event, d) => {
        if (!d.isFuture) {
          setSelectedDateKey(d.dateKey);
        }
      })
      .on('mouseenter', function (_event, d) {
        if (d.isFuture) return;
        setSelectedDateKey(d.dateKey);
        if (!prefersReducedMotion) {
          d3.select(this).select('rect.day-rect').attr('opacity', 0.9);
        }
      })
      .on('mouseleave', function (_event, d) {
        if (d.isFuture) return;
        d3.select(this).select('rect.day-rect').attr('opacity', 1);
      });

    const bw = xScale.bandwidth();
    const bh = yScale.bandwidth();

    cellGroups
      .append('rect')
      .attr('class', 'day-rect')
      .attr('width', bw)
      .attr('height', bh)
      .attr('rx', 6)
      .attr('ry', 6)
      .attr('fill', (d) => {
        if (d.isFuture) return futureFill;
        if (!d.isActive) return colorScale(0);
        return colorScale(d.questionsSolved);
      })
      .attr('stroke', (d) => {
        if (d.dateKey === activeDay?.dateKey) return selectedRingStroke;
        if (d.isToday) return todayStroke;
        if (d.isFuture) return futureStroke;
        return baseBorder;
      })
      .attr('stroke-width', (d) => {
        if (d.dateKey === activeDay?.dateKey) return 2;
        if (d.isToday) return 1.75;
        return 1;
      })
      .attr('stroke-dasharray', (d) => (d.isFuture ? '3,3' : null));

    // Day-of-month numeral
    cellGroups
      .append('text')
      .attr('x', bw / 2)
      .attr('y', (d) => (d.isActive && !d.isFuture ? bh / 2 - 2 : bh / 2 + 4))
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('font-weight', (d) => (d.isToday || d.isActive ? '700' : '500'))
      .style('font-family', 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace')
      .style('pointer-events', 'none')
      .attr('fill', (d) => {
        if (d.isFuture) return isDark ? '#54574E' : '#B6B2A6';
        if (d.intensity >= 3) return isDark ? '#0B2422' : '#FAF9F6';
        if (d.intensity >= 1) return isDark ? '#E6FFFA' : '#134E4A';
        return primaryText;
      })
      .text((d) => String(d.dayOfMonth));

    // Activity count micro-label inside active cells
    cellGroups
      .filter((d) => d.isActive && !d.isFuture)
      .append('text')
      .attr('x', bw / 2)
      .attr('y', bh / 2 + 11)
      .attr('text-anchor', 'middle')
      .style('font-size', '9.5px')
      .style('font-weight', '600')
      .style('font-family', 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace')
      .style('pointer-events', 'none')
      .attr('fill', (d) => {
        if (d.intensity >= 3) return isDark ? '#0B2422' : '#E6FFFA';
        return isDark ? '#CCFBF1' : '#0F766E';
      })
      .text((d) => (maxQuestions > 0 ? `${d.questionsSolved}Q` : ''));

    // Accessible native SVG tooltip per tile
    cellGroups
      .append('title')
      .text((d) =>
        d.isFuture
          ? `${d.fullDateLabel}: Upcoming`
          : d.isActive
            ? `${d.fullDateLabel}: ${d.questionsSolved} questions solved across ${d.sessionCount} ${
                d.sessionCount === 1 ? 'session' : 'sessions'
              }`
            : `${d.fullDateLabel}: No activity logged`
      );
  }, [summary, colorScale, isDark, activeDay?.dateKey, prefersReducedMotion]);

  const elapsedDays = useMemo(
    () => summary.days.filter((d) => !d.isFuture),
    [summary.days]
  );

  const selectedIndex = elapsedDays.findIndex((d) => d.dateKey === activeDay?.dateKey);

  const stepSelectedDay = (delta: number) => {
    if (elapsedDays.length === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : elapsedDays.length - 1;
    const nextIdx = Math.max(0, Math.min(elapsedDays.length - 1, base + delta));
    setSelectedDateKey(elapsedDays[nextIdx].dateKey);
  };

  return (
    <section
      aria-label="Current month study consistency heatmap"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Monthly Distribution
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{summary.monthLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.activeDaysCount} / {summary.elapsedDaysCount} elapsed days active
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Study Consistency Heatmap
          </h2>

          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095]">
            Daily practice intensity across {summary.monthLabel} — hover or select any calendar tile
            to inspect questions solved and study duration.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!summary.practicedToday && (
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Log Today’s Practice
            </button>
          )}
        </div>
      </div>

      {/* Monthly KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md">
          <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Month Consistency
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
            {summary.consistencyPct}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
            {summary.activeDaysCount} of {summary.elapsedDaysCount} days
          </p>
        </div>

        <div className="p-3.5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md">
          <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Questions This Month
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {summary.totalQuestions}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
            {summary.totalSessions} {summary.totalSessions === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        <div className="p-3.5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md">
          <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            Avg / Active Day
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
            {summary.averagePerActiveDay}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
            questions per study day
          </p>
        </div>

        <div className="p-3.5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md">
          <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Peak Day</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
            {summary.peakDay ? `${summary.peakDay.questionsSolved}Q` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
            {summary.peakDay ? summary.peakDay.fullDateLabel : 'No sessions logged yet'}
          </p>
        </div>
      </div>

      {/* D3 Calendar Heatmap SVG */}
      <div className="bg-[#FCFBF8] dark:bg-[#141612] border border-[#EAE7DF] dark:border-[#262924] rounded-md p-3 sm:p-4 overflow-x-auto">
        <svg
          ref={svgRef}
          role="img"
          aria-label={`D3 calendar heatmap showing study consistency for ${summary.monthLabel}`}
          className="w-full min-w-[520px] max-w-[740px] mx-auto block select-none"
        />
      </div>

      {/* Selected Day Readout & D3 Threshold Scale Legend */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t border-[#EFECE5] dark:border-[#262924]">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="inline-flex items-center gap-1 border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md p-0.5 bg-[#FAF9F5] dark:bg-[#151714]">
            <button
              type="button"
              onClick={() => stepSelectedDay(-1)}
              disabled={selectedIndex <= 0}
              aria-label="Inspect previous day of month"
              className="p-1 rounded text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDateKey(summary.todayKey)}
              className="px-2 py-0.5 text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline whitespace-nowrap cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => stepSelectedDay(1)}
              disabled={selectedIndex < 0 || selectedIndex >= elapsedDays.length - 1}
              aria-label="Inspect next day of month"
              className="p-1 rounded text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {activeDay && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#57564F] dark:text-[#A3A095]">
              <span className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                {activeDay.fullDateLabel}
                {activeDay.isToday ? ' (Today)' : ''}
              </span>
              <span aria-hidden="true">·</span>
              {activeDay.isActive ? (
                <span className="font-mono tabular-nums text-[#134E4A] dark:text-[#2DD4BF] font-medium">
                  {activeDay.questionsSolved} solved
                  {activeDay.accuracyPct !== null ? ` (${activeDay.accuracyPct}% acc)` : ''} ·{' '}
                  {activeDay.sessionCount} {activeDay.sessionCount === 1 ? 'session' : 'sessions'}
                  {activeDay.estimatedMinutes > 0 ? ` · ~${activeDay.estimatedMinutes}m` : ''}
                </span>
              ) : (
                <span>No practice recorded on this date</span>
              )}
            </div>
          )}
        </div>

        {/* Intensity Legend driven by D3 range */}
        <div
          className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]"
          aria-label="Heatmap intensity legend"
        >
          <span>Less</span>
          {(isDark ? DARK_RANGE : LIGHT_RANGE).map((hex, idx) => (
            <span key={hex} className="inline-flex items-center gap-1">
              <span
                className="w-3.5 h-3.5 rounded-[3px] border border-[#DEDAD0] dark:border-[#32362E]"
                style={{ backgroundColor: hex }}
                title={LEGEND_LABELS[idx]}
              />
            </span>
          ))}
          <span>More (18+ Q)</span>
        </div>
      </div>
    </section>
  );
}
