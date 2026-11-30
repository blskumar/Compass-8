import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import {
  buildDomainKnowledgeSummary,
  DEFAULT_RECENT_SESSION_WINDOW,
} from '../utils/domainKnowledgeSummary';
import { resolveConceptForTopic } from '../utils/knowledgeGaps';

interface DomainKnowledgeSummaryProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
  onRefreshConcept?: (conceptId: string, domain: DomainId) => void;
}

type WindowMode = 'recent' | 'all';

export function DomainKnowledgeSummary({
  progress,
  onStartDomainTest,
  onStartDiagnostic,
  onRefreshConcept,
}: DomainKnowledgeSummaryProps) {
  const [windowMode, setWindowMode] = useState<WindowMode>('recent');

  const summary = useMemo(
    () =>
      buildDomainKnowledgeSummary(progress, {
        recentSessionLimit: windowMode === 'recent' ? DEFAULT_RECENT_SESSION_WINDOW : null,
      }),
    [progress, windowMode]
  );

  const showWindowToggle = progress.sessions.length > DEFAULT_RECENT_SESSION_WINDOW;
  const lowestConceptSheet =
    summary.lowestDomain && summary.lowestDomain.focusTopic
      ? resolveConceptForTopic(summary.lowestDomain.domain, summary.lowestDomain.focusTopic)
      : null;

  return (
    <section
      aria-label="Domain Knowledge Summary"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header Row */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Recent Test Narrative
            </span>
            {summary.dataSource !== 'empty' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.dataSource === 'recent-sessions'
                    ? `${summary.sessionsAnalyzed} ${summary.sessionsAnalyzed === 1 ? 'test' : 'tests'} analyzed`
                    : 'Practice record'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.questionsAnalyzed}{' '}
                  {summary.questionsAnalyzed === 1 ? 'question' : 'questions'}
                </span>
                {summary.overallRecentAccuracy !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                      {summary.overallRecentAccuracy}% overall
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
            Domain Knowledge Summary
          </h2>
        </div>

        {showWindowToggle && (
          <div
            role="group"
            aria-label="Select test window for domain summary"
            className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md shrink-0 w-fit"
          >
            <button
              type="button"
              onClick={() => setWindowMode('recent')}
              aria-pressed={windowMode === 'recent'}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                windowMode === 'recent'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              Last {DEFAULT_RECENT_SESSION_WINDOW} Tests
            </button>
            <button
              type="button"
              onClick={() => setWindowMode('all')}
              aria-pressed={windowMode === 'all'}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                windowMode === 'all'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              All {progress.sessions.length} Tests
            </button>
          </div>
        )}
      </div>

      {summary.dataSource === 'empty' ? (
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
              {summary.headlineSummary}
            </p>
            <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] leading-relaxed">
              {summary.actionRecommendation}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            Start Baseline Diagnostic
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <>
          {/* Concise Executive Narrative Lead */}
          <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924]">
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#27272A] dark:text-[#E4E1D6] max-w-4xl">
              {summary.headlineSummary}
            </p>
          </div>

          {/* Two-Column Text-Based Top vs. Lowest Domain Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EFECE5] dark:divide-[#262924]">
            {/* Top-Performing Domain */}
            {summary.topDomain && (
              <div className="p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Top-Performing Domain
                    </span>
                    <span className="font-mono text-lg font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {summary.topDomain.accuracy}%
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {summary.topDomain.label}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
                      <span>
                        {summary.topDomain.correct}/{summary.topDomain.total} correct
                      </span>
                      {summary.topDomain.avgSeconds !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{summary.topDomain.avgSeconds}s avg</span>
                        </>
                      )}
                      {summary.topDomain.sessionsCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {summary.topDomain.sessionsCount}{' '}
                            {summary.topDomain.sessionsCount === 1 ? 'test' : 'tests'}
                          </span>
                        </>
                      )}
                      {summary.topDomain.recentDelta !== null &&
                        summary.topDomain.recentDelta !== 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                summary.topDomain.recentDelta > 0
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {summary.topDomain.recentDelta > 0 ? '+' : ''}
                              {summary.topDomain.recentDelta}% vs prior
                            </span>
                          </>
                        )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                    {summary.topDomainNarrative}
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onStartDomainTest(summary.topDomain!.domain)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Keep {summary.topDomain.label} Sharp
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Lowest-Performing Domain (or Untested Prompt if Only 1 Domain Tested) */}
            {summary.lowestDomain ? (
              <div className="p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        summary.lowestDomain.accuracy < 65
                          ? 'text-rose-700 dark:text-rose-400'
                          : summary.lowestDomain.accuracy < 80
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[#134E4A] dark:text-[#2DD4BF]'
                      }`}
                    >
                      <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Lowest-Performing Domain
                    </span>
                    <span
                      className={`font-mono text-lg font-semibold tabular-nums ${
                        summary.lowestDomain.accuracy < 65
                          ? 'text-rose-700 dark:text-rose-400'
                          : summary.lowestDomain.accuracy < 80
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[#18181B] dark:text-[#F3F1EA]'
                      }`}
                    >
                      {summary.lowestDomain.accuracy}%
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {summary.lowestDomain.label}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
                      <span>
                        {summary.lowestDomain.correct}/{summary.lowestDomain.total} correct
                      </span>
                      {summary.lowestDomain.avgSeconds !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{summary.lowestDomain.avgSeconds}s avg</span>
                        </>
                      )}
                      {summary.lowestDomain.sessionsCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {summary.lowestDomain.sessionsCount}{' '}
                            {summary.lowestDomain.sessionsCount === 1 ? 'test' : 'tests'}
                          </span>
                        </>
                      )}
                      {summary.spreadPct !== null && summary.spreadPct > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{summary.spreadPct} pts below top</span>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                    {summary.lowestDomainNarrative}
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onStartDomainTest(summary.lowestDomain!.domain)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Practice {summary.lowestDomain.label}
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>

                  {onRefreshConcept && lowestConceptSheet && (
                    <button
                      type="button"
                      onClick={() =>
                        onRefreshConcept(lowestConceptSheet.id, lowestConceptSheet.domain)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Review {lowestConceptSheet.topic}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57564F] dark:text-[#A3A095]">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Lowest-Performing Domain Pending
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Need at least 2 domains to compare
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                    Only {summary.topDomain?.label} appears in your recent test window. Complete a
                    quick set in{' '}
                    {summary.untestedDomains
                      .map((id) => DOMAIN_META[id].shortName)
                      .join(', ')}{' '}
                    so we can identify where to focus next.
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  {summary.untestedDomains[0] && (
                    <button
                      type="button"
                      onClick={() => onStartDomainTest(summary.untestedDomains[0])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    >
                      Try {DOMAIN_META[summary.untestedDomains[0]].shortName} Drill
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Concise Footer Recommendation & Untested Note */}
          <div className="px-6 py-3.5 bg-[#FAF9F5] dark:bg-[#151714] border-t border-[#EFECE5] dark:border-[#262924] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57564F] dark:text-[#A3A095]">
            <p className="leading-relaxed">
              <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Recommended Next Step:
              </strong>{' '}
              {summary.actionRecommendation}
            </p>
            {summary.untestedDomains.length > 0 && (
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1 font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
              >
                Run Full Diagnostic
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
