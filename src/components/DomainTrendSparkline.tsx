import { useId, useMemo } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  buildSparklineGeometry,
  DomainTrendDirection,
  extractDomainTrendSeries,
} from '../utils/domainTrendSparkline';

interface DomainTrendSparklineProps {
  progress: StudentProgress;
  domain: DomainId;
  maxSessions?: number;
  compact?: boolean;
}

const DIRECTION_STYLES: Record<
  DomainTrendDirection,
  {
    strokeClass: string;
    fillStopClass: string;
    dotClass: string;
    textClass: string;
    Icon: typeof TrendingUp | null;
  }
> = {
  improving: {
    strokeClass: 'stroke-emerald-600 dark:stroke-emerald-400',
    fillStopClass: 'text-emerald-500 dark:text-emerald-400',
    dotClass: 'fill-emerald-600 dark:fill-emerald-400',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    Icon: TrendingUp,
  },
  steady: {
    strokeClass: 'stroke-[#B45309] dark:stroke-[#FBBF24]',
    fillStopClass: 'text-[#B45309] dark:text-[#FBBF24]',
    dotClass: 'fill-[#B45309] dark:fill-[#FBBF24]',
    textClass: 'text-[#B45309] dark:text-[#FBBF24]',
    Icon: Minus,
  },
  declining: {
    strokeClass: 'stroke-rose-600 dark:stroke-rose-400',
    fillStopClass: 'text-rose-500 dark:text-rose-400',
    dotClass: 'fill-rose-600 dark:fill-rose-400',
    textClass: 'text-rose-700 dark:text-rose-400',
    Icon: TrendingDown,
  },
  insufficient: {
    strokeClass: 'stroke-[#B5B0A2] dark:stroke-[#52564E]',
    fillStopClass: 'text-[#B5B0A2] dark:text-[#52564E]',
    dotClass: 'fill-[#9A9587] dark:fill-[#78756C]',
    textClass: 'text-[#6B6A62] dark:text-[#8D8A7F]',
    Icon: null,
  },
};

export function DomainTrendSparkline({
  progress,
  domain,
  maxSessions = 5,
  compact = false,
}: DomainTrendSparklineProps) {
  const gradientId = useId();
  const width = compact ? 64 : 78;
  const height = compact ? 20 : 24;

  const series = useMemo(
    () => extractDomainTrendSeries(progress, domain, maxSessions),
    [progress, domain, maxSessions]
  );

  const geometry = useMemo(
    () => buildSparklineGeometry(series.points, width, height, 4, 3.5),
    [series.points, width, height]
  );

  const style = DIRECTION_STYLES[series.direction];
  const TrendIcon = style.Icon;

  return (
    <div
      title={series.tooltipText}
      className={`inline-flex items-center gap-2 ${compact ? 'pt-0.5' : 'pt-1'}`}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={series.ariaSummary}
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="currentColor"
              stopOpacity="0.24"
              className={style.fillStopClass}
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              stopOpacity="0.01"
              className={style.fillStopClass}
            />
          </linearGradient>
        </defs>

        {/* Quiet baseline reference */}
        <line
          x1={3}
          y1={height - 2}
          x2={width - 3}
          y2={height - 2}
          className="stroke-[#E5E2D9] dark:stroke-[#2C2F29]"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {geometry.coords.length >= 2 ? (
          <>
            <path d={geometry.areaPath} fill={`url(#${gradientId})`} />
            <path
              d={geometry.linePath}
              fill="none"
              className={style.strokeClass}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {geometry.coords.map((coord, idx) => {
              const isLatest = idx === geometry.coords.length - 1;
              return (
                <circle
                  key={coord.point.sessionId}
                  cx={coord.x}
                  cy={coord.y}
                  r={isLatest ? 2.4 : 1.5}
                  className={style.dotClass}
                />
              );
            })}
          </>
        ) : geometry.coords.length === 1 ? (
          <>
            <line
              x1={6}
              y1={geometry.coords[0].y}
              x2={width - 6}
              y2={geometry.coords[0].y}
              className="stroke-[#D6D2C7] dark:stroke-[#383C34]"
              strokeWidth="1.25"
              strokeDasharray="2 2"
            />
            <circle
              cx={geometry.coords[0].x}
              cy={geometry.coords[0].y}
              r={2.4}
              className={style.dotClass}
            />
          </>
        ) : (
          <line
            x1={6}
            y1={height / 2}
            x2={width - 6}
            y2={height / 2}
            className="stroke-[#DEDAD0] dark:stroke-[#2E312B]"
            strokeWidth="1.25"
            strokeDasharray="2 3"
          />
        )}
      </svg>

      <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums whitespace-nowrap">
        {TrendIcon && (
          <TrendIcon
            className={`w-3 h-3 shrink-0 ${style.textClass}`}
            aria-hidden="true"
          />
        )}
        <span className={`font-semibold ${style.textClass}`}>{series.summaryLabel}</span>
        {!compact && series.points.length >= 2 && (
          <span className="font-sans text-[10px] text-[#6B6A62] dark:text-[#8D8A7F]">
            ({series.points.length}s)
          </span>
        )}
      </div>
    </div>
  );
}
