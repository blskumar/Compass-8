import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Grid3X3 } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  buildSubjectMasteryHeatmap,
  HeatmapAccuracyBand,
  HeatmapSubTopicCell,
} from '../utils/masteryHeatmap';
import { DomainTrendSparkline } from './DomainTrendSparkline';

interface SubjectMasteryHeatmapProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onRefreshConcept?: (conceptId: string, domain: DomainId) => void;
}

const BAND_CELL_CLASSES: Record<HeatmapAccuracyBand, string> = {
  untested:
    'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#2A2D27] text-[#6B6A62] dark:text-[#8D8A7F]',
  critical:
    'bg-rose-50 dark:bg-rose-950/45 border-rose-300 dark:border-rose-800/80 text-rose-950 dark:text-rose-100',
  developing:
    'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/75 text-amber-950 dark:text-amber-100',
  proficient:
    'bg-[#CCFBF1]/65 dark:bg-[#115E59]/50 border-[#5EEAD4] dark:border-[#0F766E] text-[#134E4A] dark:text-[#CCFBF1]',
  strong:
    'bg-[#134E4A] dark:bg-[#0F766E] border-[#0F3F3C] dark:border-[#2DD4BF]/70 text-[#FAF9F6] dark:text-[#F3F1EA]',
};

const BAND_SWATCH_CLASSES: Record<HeatmapAccuracyBand, string> = {
  untested: 'bg-[#FAF9F5] dark:bg-[#151714] border-[#D6D2C7] dark:border-[#32352E]',
  critical: 'bg-rose-200 dark:bg-rose-900 border-rose-400 dark:border-rose-700',
  developing: 'bg-amber-200 dark:bg-amber-900 border-amber-400 dark:border-amber-700',
  proficient: 'bg-[#99F6E4] dark:bg-[#115E59] border-[#2DD4BF] dark:border-[#0F766E]',
  strong: 'bg-[#134E4A] dark:bg-[#0F766E] border-[#0F3F3C] dark:border-[#2DD4BF]',
};

const BAND_VALUE_COLOR: Record<HeatmapAccuracyBand, string> = {
  untested: 'text-[#8C8A80] dark:text-[#6E6C64]',
  critical: 'text-rose-800 dark:text-rose-300',
  developing: 'text-amber-800 dark:text-amber-300',
  proficient: 'text-[#0F766E] dark:text-[#5EEAD4]',
  strong: 'text-[#CCFBF1] dark:text-[#CCFBF1]',
};

const LEGEND_ITEMS: { band: HeatmapAccuracyBand; label: string }[] = [
  { band: 'untested', label: 'Untested' },
  { band: 'critical', label: '<50% Critical' },
  { band: 'developing', label: '50–74% Building' },
  { band: 'proficient', label: '75–89% Proficient' },
  { band: 'strong', label: '90%+ Strong' },
];

export function SubjectMasteryHeatmap({
  progress,
  onStartDomainTest,
  onRefreshConcept,
}: SubjectMasteryHeatmapProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const summary = useMemo(
    () => buildSubjectMasteryHeatmap(progress, activeClass, combinedGrades),
    [progress, activeClass, combinedGrades]
  );
  const [selectedCellKey, setSelectedCellKey] = useState<string>(
    () => summary.defaultInspectedCell.key
  );

  const inspectedCell: HeatmapSubTopicCell = useMemo(() => {
    for (const row of summary.rows) {
      const found = row.cells.find((c) => c.key === selectedCellKey);
      if (found) return found;
    }
    return summary.defaultInspectedCell;
  }, [summary, selectedCellKey]);

  return (
    <section
      aria-label="Subject Mastery Heatmap"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header & Accuracy Legend */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              <Grid3X3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Accuracy Heatmap
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.testedTopics} of {summary.totalTopics} sub-topics tested
            </span>
            {summary.strongestDomain && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#134E4A] dark:text-[#2DD4BF] font-medium">
                  Strongest: {summary.strongestDomain.label} ({summary.strongestDomain.accuracy}%)
                </span>
              </>
            )}
            {summary.weakestDomain && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-rose-700 dark:text-rose-400 font-medium">
                  Weakest: {summary.weakestDomain.label} ({summary.weakestDomain.accuracy}%)
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Subject Mastery Heatmap
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Sub-topics color-coded by historical accuracy across all four{' '}
            {CLASS_TRACKS[activeClass].shortLabel} domains. Select any tile to inspect pace details
            or refresh theory.
          </p>
        </div>

        {/* Color + Text Legend */}
        <div
          aria-label="Mastery accuracy color scale"
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[#57564F] dark:text-[#A3A095] shrink-0"
        >
          {LEGEND_ITEMS.map((item) => (
            <span key={item.band} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                aria-hidden="true"
                className={`w-3 h-3 rounded-[2px] border shrink-0 ${BAND_SWATCH_CLASSES[item.band]}`}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Domain Matrix Rows */}
      <div className="space-y-4">
        {summary.rows.map((row) => (
          <div
            key={row.domain}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start pb-4 last:pb-0 border-b last:border-b-0 border-[#EFECE5] dark:border-[#262924]"
          >
            {/* Left Domain Summary Column */}
            <div className="lg:col-span-3 space-y-1.5 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between lg:justify-start gap-x-2">
                <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  {row.shortName}
                </h3>
                <span className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {row.domainAccuracy !== null ? `${row.domainAccuracy}%` : '—'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
                <span>
                  {row.attemptedTopics}/{row.totalTopics} topics
                </span>
                {row.isStrongest && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                      Strongest domain
                    </span>
                  </>
                )}
                {row.isWeakest && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans font-semibold text-rose-700 dark:text-rose-400">
                      Weakest domain
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-[10px] font-medium text-[#6B6A62] dark:text-[#8D8A7F] whitespace-nowrap">
                  Last 5 sessions
                </span>
                <DomainTrendSparkline progress={progress} domain={row.domain} />
              </div>
            </div>

            {/* Sub-Topic Heatmap Tiles Grid */}
            <div
              role="grid"
              aria-label={`${row.shortName} sub-topic accuracy tiles`}
              className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              {row.cells.map((cell) => {
                const isSelected = inspectedCell.key === cell.key;
                const ariaDesc =
                  cell.accuracy !== null
                    ? `${cell.topic} (${row.shortName}): ${cell.accuracy}% accuracy across ${cell.attempts} questions, ${cell.bandLabel}`
                    : `${cell.topic} (${row.shortName}): untested`;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedCellKey(cell.key)}
                    onMouseEnter={() => setSelectedCellKey(cell.key)}
                    onFocus={() => setSelectedCellKey(cell.key)}
                    aria-label={ariaDesc}
                    aria-pressed={isSelected}
                    className={`text-left p-3 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-2 min-h-[76px] focus-visible:outline-none ${
                      BAND_CELL_CLASSES[cell.band]
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#18181B] dark:ring-[#F3F1EA] ring-offset-1 ring-offset-white dark:ring-offset-[#191B17]'
                        : 'hover:opacity-95'
                    }`}
                  >
                    <span className="text-xs font-medium leading-snug line-clamp-2">
                      {cell.topic}
                    </span>

                    <div className="flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums">
                      <span className="text-sm font-semibold">
                        {cell.accuracy !== null ? `${cell.accuracy}%` : '—'}
                      </span>
                      <span className={`font-sans text-[11px] font-medium ${BAND_VALUE_COLOR[cell.band]}`}>
                        {cell.bandLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Tile Inspector Footer */}
      <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {inspectedCell.topic}
            </span>
            <span aria-hidden="true" className="text-[#8C8A80]">
              ·
            </span>
            <span className="text-[#57564F] dark:text-[#A3A095]">
              {summary.rows.find((r) => r.domain === inspectedCell.domain)?.shortName}
            </span>
            <span aria-hidden="true" className="text-[#8C8A80]">
              ·
            </span>
            <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              {inspectedCell.bandLabel}
            </span>
          </div>

          <p className="font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
            {inspectedCell.attempts > 0
              ? `${inspectedCell.correct}/${inspectedCell.attempts} correct (${inspectedCell.accuracy}%) · ${inspectedCell.avgSeconds}s avg vs ${inspectedCell.targetSeconds}s target`
              : 'Not attempted yet — start a drill or preview the concept sheet first.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onRefreshConcept && (
            <button
              type="button"
              onClick={() =>
                onRefreshConcept(inspectedCell.conceptSheet.id, inspectedCell.domain)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Review Concept
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartDomainTest(inspectedCell.domain)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            Practice {summary.rows.find((r) => r.domain === inspectedCell.domain)?.shortName}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
