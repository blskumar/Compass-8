import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Filter,
  RotateCcw,
  Search,
  ShieldCheck,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import {
  buildConceptMasteryMap,
  CheckpointDateRangeFilter,
  CheckpointDomainFilter,
  CheckpointMasteryFilter,
  CheckpointOutcomeFilter,
  ConceptMasteryLevel,
  filterCheckpointHistory,
  getCheckpointConceptKey,
  KnowledgeCheckpointRecord,
  summarizeCheckpointHistory,
} from '../utils/checkpointHistory';
import { resolveConceptForTopic } from '../utils/knowledgeGaps';

interface KnowledgeCheckpointHistoryProps {
  records: KnowledgeCheckpointRecord[];
  progress?: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
  onRefreshConcept?: (conceptId: string, domain: DomainId) => void;
  onTakeCheckpoint?: (domain?: DomainId) => void;
}

const DOMAIN_FILTER_OPTIONS: { id: CheckpointDomainFilter; label: string }[] = [
  { id: 'all', label: 'All Domains' },
  { id: 'math', label: 'Math' },
  { id: 'science', label: 'Science' },
  { id: 'social', label: 'Social Studies' },
  { id: 'mental', label: 'Mental Ability' },
];

const DATE_RANGE_OPTIONS: { id: CheckpointDateRangeFilter; label: string }[] = [
  { id: 'all', label: 'All Time' },
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
];

const MASTERY_FILTER_OPTIONS: { id: CheckpointMasteryFilter; label: string }[] = [
  { id: 'all', label: 'All Levels' },
  { id: 'Expert', label: 'Expert' },
  { id: 'Proficient', label: 'Proficient' },
  { id: 'Beginner', label: 'Beginner' },
];

const INITIAL_VISIBLE_LIMIT = 8;

function getMasteryTagVisuals(level: ConceptMasteryLevel) {
  switch (level) {
    case 'Expert':
      return {
        Icon: Award,
        className:
          'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/55 border-emerald-300/90 dark:border-emerald-700/70',
      };
    case 'Proficient':
      return {
        Icon: ShieldCheck,
        className:
          'text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/55 border-sky-300/90 dark:border-sky-700/70',
      };
    default:
      return {
        Icon: Compass,
        className:
          'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/55 border-amber-300/90 dark:border-amber-700/70',
      };
  }
}

function MasteryTag({
  level,
  summaryText,
}: {
  level: ConceptMasteryLevel;
  summaryText?: string;
}) {
  const { Icon, className } = getMasteryTagVisuals(level);
  return (
    <span
      title={summaryText ?? `${level} proficiency`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{level}</span>
    </span>
  );
}

function formatCheckpointDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function KnowledgeCheckpointHistory({
  records,
  progress,
  onStartDomainTest,
  onStartDiagnostic,
  onRefreshConcept,
  onTakeCheckpoint,
}: KnowledgeCheckpointHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<CheckpointDomainFilter>('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<CheckpointDateRangeFilter>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<CheckpointOutcomeFilter>('all');
  const [masteryFilter, setMasteryFilter] = useState<CheckpointMasteryFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAllRows, setShowAllRows] = useState(false);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    domainFilter !== 'all' ||
    dateRangeFilter !== 'all' ||
    outcomeFilter !== 'all' ||
    masteryFilter !== 'all';

  const resetAllFilters = () => {
    setSearchQuery('');
    setDomainFilter('all');
    setDateRangeFilter('all');
    setOutcomeFilter('all');
    setMasteryFilter('all');
    setShowAllRows(false);
  };

  const masteryMap = useMemo(
    () => buildConceptMasteryMap(records, progress),
    [records, progress]
  );

  const summary = useMemo(
    () => summarizeCheckpointHistory(records, progress),
    [records, progress]
  );

  const filteredRecords = useMemo(
    () =>
      filterCheckpointHistory(records, {
        domain: domainFilter,
        dateRange: dateRangeFilter,
        searchQuery,
        outcome: outcomeFilter,
        mastery: masteryFilter,
        masteryMap,
      }),
    [records, domainFilter, dateRangeFilter, searchQuery, outcomeFilter, masteryFilter, masteryMap]
  );

  const visibleRecords = showAllRows
    ? filteredRecords
    : filteredRecords.slice(0, INITIAL_VISIBLE_LIMIT);

  const domainCountsMap = useMemo(() => {
    const map = new Map<DomainId, { total: number; correct: number }>();
    for (const item of summary.domainBreakdown) {
      map.set(item.domain, { total: item.total, correct: item.correct });
    }
    return map;
  }, [summary.domainBreakdown]);

  return (
    <section
      aria-label="Knowledge Checkpoint History"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header Row */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Conceptual Mastery Log
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.totalAnswered}{' '}
              {summary.totalAnswered === 1 ? 'checkpoint' : 'checkpoints'} answered
            </span>
            {summary.accuracyPct !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                  {summary.accuracyPct}% verified ({summary.correctCount}/{summary.totalAnswered})
                </span>
              </>
            )}
            {summary.recentTrendDelta !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                    summary.recentTrendDelta >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  <TrendingUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                  {summary.recentTrendDelta >= 0 ? '+' : ''}
                  {summary.recentTrendDelta}% recent trend
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
            Knowledge Checkpoint History
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Review every conceptual checkpoint you have answered and its color-coded mastery tier
            (Beginner, Proficient, or Expert) to track which NCERT principles are locked in over
            time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {records.length > 0 && (
            <div
              role="group"
              aria-label="Filter checkpoints by correctness"
              className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
            >
              {(
                [
                  { id: 'all', label: `All (${summary.totalAnswered})` },
                  { id: 'correct', label: `Correct (${summary.correctCount})` },
                  { id: 'review', label: `Needs Review (${summary.incorrectCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setOutcomeFilter(tab.id);
                    setShowAllRows(false);
                  }}
                  aria-pressed={outcomeFilter === tab.id}
                  className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    outcomeFilter === tab.id
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {onTakeCheckpoint && (
            <button
              type="button"
              onClick={() =>
                onTakeCheckpoint(domainFilter === 'all' ? undefined : domainFilter)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Try Quick Checkpoint
            </button>
          )}
        </div>
      </div>

      {/* Search Bar & Domain / Date Range Dropdown Filters */}
      <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <label htmlFor="checkpoint-history-search" className="sr-only">
              Search checkpoint history by concept, question, or note
            </label>
            <Search
              className="w-4 h-4 text-[#78756C] dark:text-[#8D8A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="checkpoint-history-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAllRows(false);
              }}
              placeholder="Search concepts, questions, or reinforcement notes..."
              className="w-full min-h-[40px] pl-9 pr-9 py-2 text-xs sm:text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#78756C] dark:placeholder:text-[#8D8A7F] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] focus-visible:ring-2 focus-visible:ring-[#134E4A]/20 dark:focus-visible:ring-[#2DD4BF]/25 transition-colors"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowAllRows(false);
                }}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[#6B6A62] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#EFECE5] dark:hover:bg-[#262924] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Domain & Date Range Dropdowns */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
            <div className="relative">
              <label htmlFor="checkpoint-domain-filter" className="sr-only">
                Filter checkpoint history by domain
              </label>
              <Filter
                className="w-3.5 h-3.5 text-[#6B6A62] dark:text-[#8D8A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="checkpoint-domain-filter"
                value={domainFilter}
                onChange={(e) => {
                  setDomainFilter(e.target.value as CheckpointDomainFilter);
                  setShowAllRows(false);
                }}
                className="w-full sm:w-auto min-w-[168px] min-h-[40px] appearance-none pl-8 pr-9 py-2 text-xs font-medium bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] hover:border-[#B8B3A6] dark:hover:border-[#464A41] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] focus-visible:ring-2 focus-visible:ring-[#134E4A]/20 dark:focus-visible:ring-[#2DD4BF]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                {DOMAIN_FILTER_OPTIONS.map((opt) => {
                  const stats = opt.id !== 'all' ? domainCountsMap.get(opt.id) : null;
                  const optionLabel =
                    stats && stats.total > 0
                      ? `${opt.label} (${stats.correct}/${stats.total})`
                      : opt.label;
                  return (
                    <option
                      key={opt.id}
                      value={opt.id}
                      className="bg-white dark:bg-[#191B17] text-[#18181B] dark:text-[#F3F1EA]"
                    >
                      {optionLabel}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#6B6A62] dark:text-[#8D8A7F] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <div className="relative">
              <label htmlFor="checkpoint-date-filter" className="sr-only">
                Filter checkpoint history by date range
              </label>
              <Calendar
                className="w-3.5 h-3.5 text-[#6B6A62] dark:text-[#8D8A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="checkpoint-date-filter"
                value={dateRangeFilter}
                onChange={(e) => {
                  setDateRangeFilter(e.target.value as CheckpointDateRangeFilter);
                  setShowAllRows(false);
                }}
                className="w-full sm:w-auto min-w-[152px] min-h-[40px] appearance-none pl-8 pr-9 py-2 text-xs font-medium bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] hover:border-[#B8B3A6] dark:hover:border-[#464A41] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] focus-visible:ring-2 focus-visible:ring-[#134E4A]/20 dark:focus-visible:ring-[#2DD4BF]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-white dark:bg-[#191B17] text-[#18181B] dark:text-[#F3F1EA]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#6B6A62] dark:text-[#8D8A7F] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Mastery Level Filter Row + Active Filter Status */}
        {records.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Color-Coded Mastery Level Filter Controls */}
            <div
              role="group"
              aria-label="Filter checkpoint history by mastery proficiency level"
              className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto max-w-full min-w-0 w-fit"
            >
              {MASTERY_FILTER_OPTIONS.map((opt) => {
                const isActive = masteryFilter === opt.id;
                const count = opt.id === 'all' ? null : summary.masteryCounts[opt.id];
                const activeStyle =
                  opt.id === 'Expert'
                    ? 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs'
                    : opt.id === 'Proficient'
                      ? 'bg-sky-700 dark:bg-sky-600 text-white shadow-xs'
                      : opt.id === 'Beginner'
                        ? 'bg-amber-700 dark:bg-amber-600 text-white shadow-xs'
                        : 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMasteryFilter(opt.id);
                      setShowAllRows(false);
                    }}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? activeStyle
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {count !== null && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? 'opacity-90' : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#57564F] dark:text-[#A3A095] shrink-0">
              <span className="font-mono tabular-nums">
                {filteredRecords.length} of {records.length}{' '}
                {records.length === 1 ? 'record' : 'records'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Concise Mastery Insight Line */}
        {records.length > 0 &&
          (summary.masteredConcepts.length > 0 || summary.needsReviewConcepts.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E8E5DC] dark:border-[#262924] text-xs">
              <div className="space-y-1.5 min-w-0">
                <p className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                  Recent Proficient &amp; Expert Concepts
                </p>
                {summary.masteredConcepts.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {summary.masteredConcepts.slice(0, 3).map((concept) => (
                      <span
                        key={`${concept.domain}::${concept.conceptTitle}`}
                        className="inline-flex items-center gap-1.5 text-[#3F3E38] dark:text-[#D6D3C8] min-w-0"
                      >
                        <span className="truncate max-w-[180px]">{concept.conceptTitle}</span>
                        <MasteryTag
                          level={concept.masteryLevel}
                          summaryText={`${concept.masteryLevel} · ${concept.correctCount}/${concept.attempts} verified`}
                        />
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#52524E] dark:text-[#B8B5AA]">
                    Answer a checkpoint correctly to reach Proficient or Expert mastery.
                  </p>
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <p className="font-medium text-[#B45309] dark:text-[#FBBF24]">
                  Concepts to Reinforce
                </p>
                {summary.needsReviewConcepts.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {summary.needsReviewConcepts.slice(0, 3).map((concept) => (
                      <span
                        key={`${concept.domain}::${concept.conceptTitle}`}
                        className="inline-flex items-center gap-1.5 text-[#3F3E38] dark:text-[#D6D3C8] min-w-0"
                      >
                        <span className="truncate max-w-[180px]">{concept.conceptTitle}</span>
                        <MasteryTag
                          level={concept.masteryLevel}
                          summaryText={`${concept.masteryLevel} · ${concept.correctCount}/${concept.attempts} verified`}
                        />
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#52524E] dark:text-[#B8B5AA]">
                    None flagged — all latest checkpoint attempts are verified.
                  </p>
                )}
              </div>
            </div>
          )}
      </div>

      {/* Empty State when No Checkpoints Answered Yet */}
      {records.length === 0 ? (
        <div className="p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <p className="text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              No knowledge checkpoints answered yet
            </p>
            <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              Knowledge Checkpoints pop up automatically after every 4 solved questions in a
              subject to test core conceptual intuition. Every answer you submit receives a
              proficiency Mastery Tag and appears here with its reinforcement note.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <MasteryTag level="Beginner" summaryText="Beginner · Needs initial reinforcement" />
              <MasteryTag level="Proficient" summaryText="Proficient · Core concept verified" />
              <MasteryTag
                level="Expert"
                summaryText="Expert · Consistently verified across checkpoints & practice"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onTakeCheckpoint && (
              <button
                type="button"
                onClick={() =>
                  onTakeCheckpoint(domainFilter === 'all' ? undefined : domainFilter)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {domainFilter === 'all'
                  ? 'Answer First Checkpoint'
                  : `Try ${DOMAIN_META[domainFilter].shortName} Checkpoint`}
              </button>
            )}
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              Start Diagnostic
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filtered Log List */}
          {filteredRecords.length === 0 ? (
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095]">
                {searchQuery.trim()
                  ? `No checkpoint records match "${searchQuery.trim()}" with the current domain, date range, and mastery filters.`
                  : 'No checkpoint records match the selected domain, date range, correctness, and mastery filters.'}
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Show All Checkpoints
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#EFECE5] dark:divide-[#262924]">
                {visibleRecords.map((record) => {
                  const isExpanded = expandedId === record.id;
                  const domainName = DOMAIN_META[record.domain].shortName;
                  const linkedSheet = resolveConceptForTopic(
                    record.domain,
                    record.conceptTitle,
                    record.grade
                  );
                  const conceptKey = getCheckpointConceptKey(record.domain, record.conceptTitle);
                  const masteryInfo = masteryMap.get(conceptKey);
                  const masteryLevel: ConceptMasteryLevel =
                    masteryInfo?.level ?? (record.isCorrect ? 'Proficient' : 'Beginner');

                  return (
                    <li
                      key={record.id}
                      className="px-6 py-4 hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C] transition-colors space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                record.isCorrect
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {record.isCorrect ? (
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                              {record.isCorrect ? 'Correct' : 'Needs Review'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                              {domainName}
                            </span>
                            {record.grade && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">Class {record.grade}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatCheckpointDate(record.answeredAt)}
                            </span>
                            {record.milestoneCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  Milestone {record.milestoneCount}Q
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                              {record.conceptTitle}
                            </h3>
                            <MasteryTag
                              level={masteryLevel}
                              summaryText={masteryInfo?.summaryText}
                            />
                          </div>

                          <p className="text-xs sm:text-[13px] text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                            {record.prompt}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : record.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Hide Note
                                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              </>
                            ) : (
                              <>
                                Review Answer
                                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              </>
                            )}
                          </button>

                          {!record.isCorrect && onRefreshConcept && (
                            <button
                              type="button"
                              onClick={() =>
                                onRefreshConcept(linkedSheet.id, linkedSheet.domain)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              Refresh Rule
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onStartDomainTest(record.domain)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 px-1.5 py-1.5 whitespace-nowrap cursor-pointer"
                          >
                            Practice {domainName}
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262924] grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                          <div className="lg:col-span-5 space-y-2">
                            {masteryInfo && (
                              <p className="font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
                                {masteryInfo.summaryText}
                              </p>
                            )}
                            <div>
                              <span className="font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                                Your Answer:{' '}
                              </span>
                              <span
                                className={`font-medium ${
                                  record.isCorrect
                                    ? 'text-emerald-800 dark:text-emerald-300'
                                    : 'text-rose-800 dark:text-rose-300'
                                }`}
                              >
                                {String.fromCharCode(65 + record.selectedIndex)}.{' '}
                                {record.selectedOption}
                              </span>
                            </div>

                            {!record.isCorrect && (
                              <div>
                                <span className="font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                                  Correct Answer:{' '}
                                </span>
                                <span className="font-medium text-emerald-800 dark:text-emerald-300">
                                  {String.fromCharCode(65 + record.correctIndex)}.{' '}
                                  {record.correctOption}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="lg:col-span-7 bg-[#FAF9F5] dark:bg-[#151714] rounded-md p-3 space-y-1">
                            <p className="text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                              Reinforcement Note
                            </p>
                            <p className="text-xs text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
                              {record.reinforcementNote}
                            </p>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {filteredRecords.length > INITIAL_VISIBLE_LIMIT && (
                <div className="px-6 py-3.5 border-t border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                    Showing {visibleRecords.length} of {filteredRecords.length} checkpoints
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllRows((prev) => !prev)}
                    className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    {showAllRows
                      ? `Show Latest ${INITIAL_VISIBLE_LIMIT}`
                      : `Show All ${filteredRecords.length} Checkpoints`}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
