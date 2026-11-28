import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Calendar, Clock, RotateCcw, TrendingUp, X } from 'lucide-react';
import { DOMAIN_META, DomainId, SessionRecord, StudentProgress } from '../types/aptitude';
import { buildSessionAnalysis, formatSessionTimestamp } from '../utils/studyHistory';

interface SessionSummaryModalProps {
  session: SessionRecord;
  progress: StudentProgress;
  onClose: () => void;
  onRetakeSession: (session: SessionRecord) => void;
  onOpenLab?: (domain: DomainId) => void;
}

export function SessionSummaryModal({
  session,
  progress,
  onClose,
  onRetakeSession,
  onOpenLab,
}: SessionSummaryModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const analysis = buildSessionAnalysis(session, progress);
  const { dateLabel, timeLabel } = formatSessionTimestamp(session.timestamp);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const retakeLabel =
    session.mode === 'sprint'
      ? 'Retry 90s Sprint'
      : session.mode === 'domain' && session.focusDomain
        ? `Practice ${DOMAIN_META[session.focusDomain].shortName}`
        : 'Retake Diagnostic';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 dark:bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-summary-modal-title"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#F7F6F2] dark:bg-[#141613] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-[#191B17] border-b border-[#DEDAD0] dark:border-[#2C2F29] px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
              <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                {analysis.reportLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {dateLabel} at {timeLabel}
              </span>
            </div>
            <h2
              id="session-summary-modal-title"
              className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]"
            >
              Aptitude Profile Summary
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close session summary"
            className="p-2 -m-1 rounded-md text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Top 4 KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-4">
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Score</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {session.correctCount} / {session.totalQuestions}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                problems solved
              </p>
            </div>

            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-4">
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {session.accuracy}%
              </p>
              {analysis.vsOverallDelta !== null && (
                <p
                  className={`mt-0.5 text-[11px] font-mono tabular-nums ${
                    analysis.vsOverallDelta >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {analysis.vsOverallDelta >= 0 ? `+${analysis.vsOverallDelta}%` : `${analysis.vsOverallDelta}%`} vs avg
                </p>
              )}
            </div>

            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-4">
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Time Spent</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {analysis.timeSpentLabel}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {session.avgSeconds}s / Q avg
              </p>
            </div>

            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-4">
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                Speed-Accuracy
              </p>
              <p className="mt-1 font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                {analysis.overallQuadrant}
              </p>
            </div>
          </div>

          {/* Domain Performance Breakdown */}
          {analysis.domainSummaries.length > 0 && (
            <section className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Domain Performance Breakdown
              </h3>
              <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg divide-y divide-[#EFECE5] dark:divide-[#262924]">
                {analysis.domainSummaries.map((item) => (
                  <div
                    key={item.domain}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-semibold text-sm text-[#18181B] dark:text-[#F3F1EA]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
                        {item.correct} of {item.total} correct · {item.avgSeconds}s avg ·{' '}
                        <span className="font-sans">{item.quadrant}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3.5 sm:min-w-[200px]">
                      <div className="flex-1 h-2 bg-[#EFECE5] dark:bg-[#262924] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.accuracy >= 75
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : item.accuracy >= 50
                                ? 'bg-amber-500 dark:bg-amber-400'
                                : 'bg-rose-600 dark:bg-rose-500'
                          }`}
                          style={{ width: `${Math.max(6, item.accuracy)}%` }}
                        />
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums w-11 text-right">
                        {item.accuracy}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Session Takeaway */}
          <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              Session Analysis &amp; Next Step
            </div>
            <p className="text-sm text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
              {analysis.coachingTakeaway}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              {analysis.strongestDomain && (
                <span>
                  Strongest:{' '}
                  <strong className="text-[#18181B] dark:text-[#F3F1EA] font-medium">
                    {DOMAIN_META[analysis.strongestDomain].shortName}
                  </strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Focus next: {DOMAIN_META[analysis.weakestDomain].shortName}
              </span>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DEDAD0] dark:border-[#2C2F29]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
            >
              Back to Study History
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRetakeSession(session);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {retakeLabel}
              </button>

              {onOpenLab && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLab(analysis.weakestDomain);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open {DOMAIN_META[analysis.weakestDomain].shortName} Lab
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
