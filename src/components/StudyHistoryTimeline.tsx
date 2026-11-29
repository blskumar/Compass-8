import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  History,
  Target,
  Zap,
} from 'lucide-react';
import { DOMAIN_META, DomainId, SessionRecord, StudentProgress, TestMode } from '../types/aptitude';
import {
  formatSessionDuration,
  formatSessionTimestamp,
  getSessionModeLabel,
  getSessionTimeSpentSeconds,
  getSessionTitle,
  getStudyHistoryTotals,
} from '../utils/studyHistory';
import { SessionSummaryModal } from './SessionSummaryModal';

interface StudyHistoryTimelineProps {
  progress: StudentProgress;
  onStartDiagnostic: () => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartSprint?: () => void;
  onOpenLab?: (domain: DomainId) => void;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];
const INITIAL_VISIBLE_COUNT = 6;

function getModeMarker(mode: TestMode) {
  switch (mode) {
    case 'diagnostic':
      return {
        icon: Compass,
        ringClass:
          'border-[#134E4A] dark:border-[#2DD4BF] bg-[#CCFBF1]/60 dark:bg-[#134E4A]/40 text-[#134E4A] dark:text-[#2DD4BF]',
      };
    case 'sprint':
      return {
        icon: Zap,
        ringClass:
          'border-[#B45309] dark:border-[#F59E0B] bg-[#FEF3C7]/70 dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FBBF24]',
      };
    case 'domain':
      return {
        icon: Target,
        ringClass:
          'border-[#57564F] dark:border-[#8D8A7F] bg-[#F0EEE8] dark:bg-[#232620] text-[#3F3E38] dark:text-[#D6D3C8]',
      };
  }
}

export function StudyHistoryTimeline({
  progress,
  onStartDiagnostic,
  onStartDomainTest,
  onStartSprint,
  onOpenLab,
}: StudyHistoryTimelineProps) {
  const [modeFilter, setModeFilter] = useState<'all' | TestMode>('all');
  const [showAll, setShowAll] = useState(false);
  const [analyzedSession, setAnalyzedSession] = useState<SessionRecord | null>(null);

  const sessions = [...progress.sessions].sort((a, b) => b.timestamp - a.timestamp);
  const filteredSessions =
    modeFilter === 'all' ? sessions : sessions.filter((s) => s.mode === modeFilter);
  const visibleSessions = showAll
    ? filteredSessions
    : filteredSessions.slice(0, INITIAL_VISIBLE_COUNT);

  const totals = getStudyHistoryTotals(sessions);

  const handleRetakeSession = (session: SessionRecord) => {
    if (session.mode === 'sprint') {
      if (onStartSprint) {
        onStartSprint();
      } else {
        onStartDiagnostic();
      }
      return;
    }
    if (session.mode === 'domain' && session.focusDomain) {
      onStartDomainTest(session.focusDomain);
      return;
    }
    onStartDiagnostic();
  };

  return (
    <section aria-label="Study History timeline" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E5E2D9] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Session Log
            </span>
            {totals.sessionCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {totals.sessionCount} {totals.sessionCount === 1 ? 'session' : 'sessions'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {totals.totalProblemsSolved} problems solved
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{totals.totalTimeLabel} total time</span>
              </>
            )}
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Study History
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Chronological log of recent diagnostics, domain drills, and speed sprints. Select
            Analyze on any session to re-open its full performance summary.
          </p>
        </div>

        {/* Mode Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md min-w-0 max-w-full overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${sessions.length})` },
              { id: 'diagnostic', label: 'Diagnostics' },
              { id: 'domain', label: 'Domain Drills' },
              { id: 'sprint', label: 'Sprints' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setModeFilter(tab.id);
                setShowAll(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                modeFilter === tab.id
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State or Timeline List */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
            {sessions.length === 0
              ? 'No study sessions recorded yet'
              : 'No sessions logged in this category yet'}
          </p>
          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] max-w-md mx-auto">
            {sessions.length === 0
              ? 'Complete a 12-question adaptive diagnostic, domain drill, or 90-second speed sprint to populate your Study History timeline.'
              : 'Try another filter or complete a session in this mode to see it tracked here.'}
          </p>
          <div>
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
            >
              Start Adaptive Diagnostic
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <ol className="relative pl-6 sm:pl-7 space-y-4 before:content-[''] before:absolute before:left-[11px] sm:before:left-[13px] before:top-3 before:bottom-3 before:w-px before:bg-[#DEDAD0] dark:before:bg-[#2C2F29]">
            {visibleSessions.map((session) => {
              const marker = getModeMarker(session.mode);
              const MarkerIcon = marker.icon;
              const { dateLabel, timeLabel } = formatSessionTimestamp(session.timestamp);
              const timeSpentSec = getSessionTimeSpentSeconds(session);
              const timeSpentStr = formatSessionDuration(timeSpentSec);
              const title = getSessionTitle(session);
              const modeLabel = getSessionModeLabel(session.mode);

              const domainEntries = DOMAIN_ORDER.map((dom) => {
                const stats = session.domainBreakdown?.[dom];
                if (!stats || stats.total === 0) return null;
                return { domain: dom, ...stats };
              }).filter((item): item is NonNullable<typeof item> => item !== null);

              return (
                <li key={session.id} className="relative">
                  {/* Timeline Node Marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-6 sm:-left-7 top-5 w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center ${marker.ringClass}`}
                  >
                    <MarkerIcon className="w-3.5 h-3.5" />
                  </span>

                  {/* Session Card */}
                  <article className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#BDB7A9] dark:hover:border-[#3E4239] transition-colors">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                        <span className="font-mono font-medium text-[#3F3E38] dark:text-[#D6D3C8] tabular-nums">
                          {dateLabel} · {timeLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{modeLabel}</span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              session.accuracy >= 75
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : session.accuracy >= 50
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-rose-700 dark:text-rose-400'
                            }`}
                            aria-hidden="true"
                          />
                          <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {session.totalQuestions}
                          </strong>{' '}
                          solved ({session.correctCount}/{session.totalQuestions} · {session.accuracy}%)
                        </span>

                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {timeSpentStr}
                          </strong>{' '}
                          ({session.avgSeconds}s/Q avg)
                        </span>
                      </div>

                      {domainEntries.length > 1 && (
                        <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums pt-0.5">
                          {domainEntries
                            .map(
                              (d) =>
                                `${DOMAIN_META[d.domain].shortName}: ${d.correct}/${d.total}`
                            )
                            .join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setAnalyzedSession(session)}
                        aria-label={`Analyze ${title} from ${dateLabel}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Analyze
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>

          {filteredSessions.length > INITIAL_VISIBLE_COUNT && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="px-4 py-2 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors cursor-pointer"
              >
                {showAll
                  ? 'Show Fewer Sessions'
                  : `Show All ${filteredSessions.length} Recorded Sessions`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Re-opened Session Summary Modal */}
      <AnimatePresence>
        {analyzedSession && (
          <SessionSummaryModal
            key={analyzedSession.id}
            session={analyzedSession}
            progress={progress}
            onClose={() => setAnalyzedSession(null)}
            onRetakeSession={handleRetakeSession}
            onOpenLab={onOpenLab}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
