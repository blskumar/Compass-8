import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Gauge, TrendingUp } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  analyzeAllLearningVelocities,
  DomainVelocityEstimate,
  VelocityStatus,
} from '../utils/learningVelocity';
import { DomainTrendSparkline } from './DomainTrendSparkline';

interface LearningVelocityModuleProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
}

function getStatusTextAndColor(status: VelocityStatus): { label: string; colorClass: string } {
  switch (status) {
    case 'mastered':
      return {
        label: 'Benchmark Met',
        colorClass: 'text-[#134E4A] dark:text-[#2DD4BF]',
      };
    case 'fast':
      return {
        label: 'Fast Track',
        colorClass: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'steady':
      return {
        label: 'Steady Pace',
        colorClass: 'text-[#134E4A] dark:text-[#2DD4BF]',
      };
    case 'light':
      return {
        label: 'Light Cadence',
        colorClass: 'text-[#B45309] dark:text-[#FBBF24]',
      };
    default:
      return {
        label: 'Awaiting Baseline',
        colorClass: 'text-[#6B6A62] dark:text-[#8D8A7F]',
      };
  }
}

export function LearningVelocityModule({
  progress,
  onStartDomainTest,
  onStartDiagnostic,
}: LearningVelocityModuleProps) {
  const { activeClass, combinedGrades } = useClassTrack();
  const summary = useMemo(
    () => analyzeAllLearningVelocities(progress, new Date(), activeClass, combinedGrades),
    [progress, activeClass, combinedGrades]
  );
  const [selectedDomain, setSelectedDomain] = useState<DomainId>(
    () => summary.recommendedDomain ?? 'math'
  );

  const activeEstimate: DomainVelocityEstimate = summary.domains[selectedDomain];
  const statusMeta = getStatusTextAndColor(activeEstimate.status);

  return (
    <section
      aria-label="Learning Velocity and Mastery Forecast"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              <Gauge className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Learning Velocity
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Overall pace {summary.overallQuestionsPerWeek} Q/week ({summary.overallSessionsPerWeek}{' '}
              sessions/wk)
            </span>
            {summary.activeWindowDays > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.activeWindowDays}-day study window
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Domain Mastery Forecast
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Estimates how long each {CLASS_TRACKS[activeClass].shortLabel} domain will take to
            master based on your historical completion pace and remaining syllabus topics.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            progress.totalSolved === 0
              ? onStartDiagnostic()
              : onStartDomainTest(activeEstimate.domain)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
        >
          {progress.totalSolved === 0
            ? 'Start First Diagnostic'
            : `Boost ${activeEstimate.label} Pace`}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {progress.totalSolved === 0 ? (
        <div className="p-6 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-dashed border-[#D6D2C7] dark:border-[#32352E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <TrendingUp
              className="w-5 h-5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                Complete one session to unlock domain mastery forecasts
              </p>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                Once you complete a 12-question diagnostic or domain drill, your completion velocity
                (questions per day and syllabus coverage) will project how many days each domain
                needs to reach mastery.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Domain Comparison Selector Strip */}
          <div
            role="tablist"
            aria-label="Select domain for Learning Velocity breakdown"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            {summary.orderedDomains.map((dom) => {
              const isSelected = dom.domain === selectedDomain;
              const domStatus = getStatusTextAndColor(dom.status);
              return (
                <button
                  key={dom.domain}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedDomain(dom.domain)}
                  className={`text-left p-4 rounded-md border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                      : 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {dom.label}
                    </span>
                    <span className={`text-[11px] font-medium ${domStatus.colorClass}`}>
                      {domStatus.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                      {dom.estimatedTimeLabel}
                    </p>
                    <DomainTrendSparkline progress={progress} domain={dom.domain} compact />
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          dom.status === 'mastered'
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                        }`}
                        style={{ width: `${Math.max(dom.masteryPercent, dom.domainAttempts > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                      {dom.masteredTopics}/{dom.totalTopics} topics · {dom.questionsPerWeek} Q/wk
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Domain Velocity Deep-Dive */}
          <div className="p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                {activeEstimate.label} · Estimated Time to Mastery
              </p>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {activeEstimate.estimatedTimeLabel}
                </span>
                {activeEstimate.status === 'mastered' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    100% syllabus topics mastered
                  </span>
                ) : activeEstimate.projectedMasteryDateLabel ? (
                  <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                    Target date: {activeEstimate.projectedMasteryDateLabel}
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                {activeEstimate.recommendation}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E5E2D9] dark:border-[#2C2F29] lg:pl-6">
              <div>
                <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  Current Study Pace
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {activeEstimate.questionsPerWeek} Q/wk
                </p>
                <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  {activeEstimate.questionsPerDay} Q/day · {activeEstimate.sessionsPerWeek} sess/wk
                </p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  Remaining Scope
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                  {activeEstimate.estimatedQuestionsRemaining} Q
                </p>
                <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  {activeEstimate.masteredTopics} of {activeEstimate.totalTopics} topics mastered
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  {activeEstimate.acceleratedTimeLabel ? 'Accelerated Pace' : 'Domain Accuracy'}
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                  {activeEstimate.acceleratedTimeLabel ??
                    (activeEstimate.domainAccuracy !== null
                      ? `${activeEstimate.domainAccuracy}%`
                      : '—')}
                </p>
                <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  {activeEstimate.acceleratedTimeLabel
                    ? 'At +1 drill every 2 days'
                    : `${activeEstimate.domainAttempts} questions solved`}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
