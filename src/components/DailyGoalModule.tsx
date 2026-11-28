import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, Target } from 'lucide-react';
import { StudentProgress } from '../types/aptitude';
import {
  clampDailyGoal,
  computeDailyGoalSummary,
  DAILY_GOAL_PRESETS,
  loadDailyGoal,
  MAX_DAILY_GOAL,
  MIN_DAILY_GOAL,
  saveDailyGoal,
} from '../utils/dailyGoal';

interface DailyGoalModuleProps {
  progress: StudentProgress;
  userId?: string | null;
  onStartDiagnostic: () => void;
  onStartSprint: () => void;
}

export function DailyGoalModule({
  progress,
  userId,
  onStartDiagnostic,
  onStartSprint,
}: DailyGoalModuleProps) {
  const [targetQuestions, setTargetQuestions] = useState<number>(() => loadDailyGoal(userId));

  useEffect(() => {
    setTargetQuestions(loadDailyGoal(userId));
  }, [userId]);

  const summary = useMemo(
    () => computeDailyGoalSummary(progress, targetQuestions),
    [progress, targetQuestions]
  );

  const updateTarget = (nextValue: number) => {
    const saved = saveDailyGoal(clampDailyGoal(nextValue), userId);
    setTargetQuestions(saved);
  };

  return (
    <section
      aria-label="Daily Question Goal"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-5"
    >
      {/* Top Row: Heading + Target Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Daily Goal
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.sessionsToday}{' '}
              {summary.sessionsToday === 1 ? 'session' : 'sessions'} today
            </span>
            {summary.accuracyToday !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.accuracyToday}% accuracy today
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Today’s Practice Target
          </h2>
          <p className="text-sm text-[#57564F] dark:text-[#A3A095]">{summary.statusMessage}</p>
        </div>

        {/* Target Selector: Presets + Fine Stepper */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Daily target presets"
            className="inline-flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
          >
            {DAILY_GOAL_PRESETS.map((preset) => {
              const isSelected = targetQuestions === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateTarget(preset)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {preset}Q
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md p-1">
            <button
              type="button"
              onClick={() => updateTarget(targetQuestions - 1)}
              disabled={targetQuestions <= MIN_DAILY_GOAL}
              aria-label="Decrease daily question target"
              className="p-1.5 rounded text-[#57564F] dark:text-[#A3A095] hover:bg-[#EDEAE2] dark:hover:bg-[#232620] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-2 font-mono text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums whitespace-nowrap">
              {targetQuestions} / day
            </span>
            <button
              type="button"
              onClick={() => updateTarget(targetQuestions + 1)}
              disabled={targetQuestions >= MAX_DAILY_GOAL}
              aria-label="Increase daily question target"
              className="p-1.5 rounded text-[#57564F] dark:text-[#A3A095] hover:bg-[#EDEAE2] dark:hover:bg-[#232620] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress Readout & Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums leading-none">
              {summary.solvedToday}
            </span>
            <span className="font-mono text-sm text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              / {summary.targetQuestions} questions
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            {summary.goalMet ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                100% · Target met
              </span>
            ) : (
              <span className="font-mono text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {summary.progressPct}% complete
              </span>
            )}
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Daily question goal progress"
          aria-valuemin={0}
          aria-valuemax={summary.targetQuestions}
          aria-valuenow={Math.min(summary.solvedToday, summary.targetQuestions)}
          className="h-2.5 w-full rounded-full bg-[#EFECE5] dark:bg-[#262924] overflow-hidden"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              summary.goalMet
                ? 'bg-emerald-600 dark:bg-emerald-400'
                : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
            }`}
            style={{ width: `${summary.progressPct}%` }}
          />
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
          Updates automatically after every completed diagnostic, domain practice, or 90s sprint.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartSprint}
            className="px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
          >
            90s Quick Sprint
          </button>
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            {summary.goalMet ? 'Practice More' : 'Solve Questions Now'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
