import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Flame, Snowflake } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import {
  buildDomainIntensityHeatmap,
  formatRecencyLabel,
  formatStudyDuration,
  StudyIntensityBand,
  StudyIntensitySubTopicCell,
} from '../utils/domainIntensityHeatmap';

interface DomainHeatmapProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onRefreshConcept?: (conceptId: string, domain: DomainId) => void;
}

const INTENSITY_CELL_STYLES: Record<StudyIntensityBand, string> = {
  cold: 'bg-sky-50/80 dark:bg-sky-950/35 border-sky-200 dark:border-sky-800/75 text-sky-950 dark:text-sky-100',
  cool: 'bg-slate-100/90 dark:bg-slate-800/55 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100',
  steady:
    'bg-amber-100/80 dark:bg-amber-950/45 border-amber-300 dark:border-amber-800/75 text-amber-950 dark:text-amber-100',
  active:
    'bg-orange-200/80 dark:bg-orange-900/55 border-orange-400 dark:border-orange-700 text-orange-950 dark:text-orange-50',
  intense:
    'bg-[#9A3412] dark:bg-[#C2410C] border-[#7C2D12] dark:border-[#EA580C] text-white dark:text-white',
};

const INTENSITY_SWATCH_STYLES: Record<StudyIntensityBand, string> = {
  cold: 'bg-sky-100 dark:bg-sky-950 border-sky-300 dark:border-sky-700',
  cool: 'bg-slate-200 dark:bg-slate-800 border-slate-400 dark:border-slate-600',
  steady: 'bg-amber-200 dark:bg-amber-900 border-amber-400 dark:border-amber-700',
  active: 'bg-orange-300 dark:bg-orange-800 border-orange-500 dark:border-orange-600',
  intense: 'bg-[#9A3412] dark:bg-[#C2410C] border-[#7C2D12] dark:border-[#EA580C]',
};

const INTENSITY_META_TEXT_STYLES: Record<StudyIntensityBand, string> = {
  cold: 'text-sky-800 dark:text-sky-300',
  cool: 'text-slate-600 dark:text-slate-300',
  steady: 'text-amber-800 dark:text-amber-300',
  active: 'text-orange-900 dark:text-orange-200',
  intense: 'text-orange-100 dark:text-orange-100',
};

const INTENSITY_LEGEND: { band: StudyIntensityBand; label: string }[] = [
  { band: 'cold', label: 'Cold (0Q)' },
  { band: 'cool', label: 'Cool (1–2Q)' },
  { band: 'steady', label: 'Steady (3–5Q)' },
  { band: 'active', label: 'Active (6–9Q)' },
  { band: 'intense', label: 'Intense (10+Q)' },
];

export function DomainHeatmap({
  progress,
  onStartDomainTest,
  onRefreshConcept,
}: DomainHeatmapProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const [coldSpotsOnly, setColdSpotsOnly] = useState(false);

  const report = useMemo(
    () => buildDomainIntensityHeatmap(progress, activeClass, combinedGrades),
    [progress, activeClass, combinedGrades]
  );

  const [selectedCellKey, setSelectedCellKey] = useState<string>(
    () => report.defaultInspectedCell?.key ?? ''
  );

  const inspectedCell: StudyIntensitySubTopicCell | undefined = useMemo(() => {
    for (const domainGroup of report.domains) {
      const found = domainGroup.cells.find((cell) => cell.key === selectedCellKey);
      if (found) return found;
    }
    return report.defaultInspectedCell;
  }, [report, selectedCellKey]);

  return (
    <section
      aria-label="Domain Study Intensity Heatmap"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header & Legend */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412] dark:text-[#FB923C]">
                <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Study Intensity Grid
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-sky-800 dark:text-sky-300 font-medium">
                {report.coldSpotCount} cold {report.coldSpotCount === 1 ? 'spot' : 'spots'} needing
                attention
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {report.activeOrIntenseCount}/{report.totalTopics} high-intensity
              </span>
              {report.totalStudySeconds > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatStudyDuration(report.totalStudySeconds)} logged
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
              Domain Heatmap
            </h2>
            <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
              Visualizes study intensity across every {CLASS_TRACKS[activeClass].shortLabel}{' '}
              sub-topic by practice volume, time spent, and recency so cold spots stand out
              immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Filter heatmap tiles by study temperature"
              className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
            >
              <button
                type="button"
                onClick={() => setColdSpotsOnly(false)}
                aria-pressed={!coldSpotsOnly}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  !coldSpotsOnly
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                All Sub-Topics ({report.totalTopics})
              </button>
              <button
                type="button"
                onClick={() => setColdSpotsOnly(true)}
                aria-pressed={coldSpotsOnly}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  coldSpotsOnly
                    ? 'bg-sky-700 dark:bg-sky-600 text-white shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Cold Spots ({report.coldSpotCount})
              </button>
            </div>
          </div>
        </div>

        {/* Thermal Scale Legend */}
        <div
          aria-label="Study intensity scale legend"
          className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFECE5] dark:border-[#262924] text-[11px] text-[#57564F] dark:text-[#A3A095]"
        >
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            {INTENSITY_LEGEND.map((item) => (
              <span key={item.band} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className={`w-3 h-3 rounded-[2px] border shrink-0 ${INTENSITY_SWATCH_STYLES[item.band]}`}
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>

          {report.coldestDomain && (
            <span className="font-mono text-[11px] text-sky-800 dark:text-sky-300 tabular-nums">
              Most cold spots: {report.coldestDomain.label} ({report.coldestDomain.coldSpotCount})
            </span>
          )}
        </div>
      </div>

      {/* 2x2 Domain Grid Layout with Hairline Separators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-[#EFECE5] dark:bg-[#262924]">
        {report.domains.map((group) => {
          const displayedCells = coldSpotsOnly
            ? group.cells.filter((cell) => cell.isColdSpot)
            : group.cells;

          return (
            <div
              key={group.domain}
              className="bg-white dark:bg-[#191B17] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                {/* Domain Quadrant Header */}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {group.shortName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
                      <span>{group.totalAttempts}Q practiced</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatStudyDuration(group.totalStudySeconds)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          group.coldSpotCount > 0
                            ? 'text-sky-800 dark:text-sky-300 font-semibold'
                            : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        }
                      >
                        {group.coldSpotCount} cold {group.coldSpotCount === 1 ? 'spot' : 'spots'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartDomainTest(group.domain)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Warm Up
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                {/* Sub-Topic Intensity Grid */}
                {displayedCells.length === 0 ? (
                  <div className="py-6 px-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-dashed border-[#DEDAD0] dark:border-[#2C2F29] text-center">
                    <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      No cold spots in {group.shortName} — every sub-topic has steady study
                      activity.
                    </p>
                  </div>
                ) : (
                  <div
                    role="grid"
                    aria-label={`${group.shortName} sub-topic study intensity cells`}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                  >
                    {displayedCells.map((cell) => {
                      const isSelected = inspectedCell?.key === cell.key;
                      const ariaDesc = `${cell.topic} (${group.shortName}): ${cell.bandLabel} study intensity, ${cell.attempts} questions practiced, ${formatStudyDuration(cell.totalSeconds)} studied, ${formatRecencyLabel(cell.daysSinceLastPracticed)}`;

                      return (
                        <button
                          key={cell.key}
                          type="button"
                          onClick={() => setSelectedCellKey(cell.key)}
                          onMouseEnter={() => setSelectedCellKey(cell.key)}
                          onFocus={() => setSelectedCellKey(cell.key)}
                          aria-label={ariaDesc}
                          aria-pressed={isSelected}
                          className={`text-left p-2.5 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-2 min-h-[78px] focus-visible:outline-none ${
                            INTENSITY_CELL_STYLES[cell.band]
                          } ${
                            cell.band === 'cold' ? 'border-dashed' : ''
                          } ${
                            isSelected
                              ? 'ring-2 ring-[#18181B] dark:ring-[#F3F1EA] ring-offset-1 ring-offset-white dark:ring-offset-[#191B17]'
                              : 'hover:opacity-95'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span className="text-xs font-medium leading-snug line-clamp-2">
                              {cell.topic}
                            </span>
                            {cell.band === 'cold' && (
                              <Snowflake
                                className="w-3 h-3 shrink-0 mt-0.5 text-sky-700 dark:text-sky-300"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="flex items-baseline justify-between gap-1.5 font-mono text-[11px] tabular-nums">
                            <span className="font-semibold">{cell.attempts}Q</span>
                            <span
                              className={`font-sans text-[11px] font-medium whitespace-nowrap ${INTENSITY_META_TEXT_STYLES[cell.band]}`}
                            >
                              {cell.bandLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Sub-Topic Intensity Inspector */}
      {inspectedCell && (
        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#151714] border-t border-[#EFECE5] dark:border-[#262924] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {inspectedCell.topic}
              </span>
              <span aria-hidden="true" className="text-[#8C8A80]">
                ·
              </span>
              <span className="text-[#57564F] dark:text-[#A3A095]">
                {DOMAIN_META[inspectedCell.domain].shortName}
              </span>
              <span aria-hidden="true" className="text-[#8C8A80]">
                ·
              </span>
              <span
                className={`font-semibold ${
                  inspectedCell.isColdSpot
                    ? 'text-sky-800 dark:text-sky-300'
                    : 'text-[#9A3412] dark:text-[#FB923C]'
                }`}
              >
                {inspectedCell.bandLabel} Intensity ({inspectedCell.intensityScore}/100)
              </span>
            </div>

            <p className="font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
              {inspectedCell.attempts > 0
                ? `${inspectedCell.attempts} questions practiced · ${formatStudyDuration(inspectedCell.totalSeconds)} spent · ${inspectedCell.accuracy}% accuracy · ${formatRecencyLabel(inspectedCell.daysSinceLastPracticed)}`
                : 'Cold spot (0 questions practiced) — review the concept guide or run a targeted drill to warm up this sub-topic.'}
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
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Review Concept
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartDomainTest(inspectedCell.domain)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              {inspectedCell.isColdSpot ? 'Warm Up' : 'Practice'}{' '}
              {DOMAIN_META[inspectedCell.domain].shortName}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
