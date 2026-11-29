import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  NotebookPen,
  Pencil,
  Trash2,
} from 'lucide-react';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  countSentences,
  deleteJournalEntry,
  formatJournalDateLabel,
  getDomainScopeLabel,
  getRecentStudyDateKeys,
  getReflectionPlaceholder,
  getSessionContextForDate,
  JournalDomainScope,
  JournalPromptType,
  LearningJournalEntry,
  loadJournalEntries,
  MAX_REFLECTION_CHARS,
  summarizeJournal,
  upsertJournalEntry,
} from '../utils/learningJournal';
import { formatDateKey } from '../utils/streakHeatmap';

interface LearningJournalModuleProps {
  progress: StudentProgress;
  userId?: string | null;
}

const DOMAIN_OPTIONS: { id: JournalDomainScope; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'math', label: 'Math' },
  { id: 'mental', label: 'Mental Ability' },
  { id: 'science', label: 'Science' },
  { id: 'social', label: 'Social Studies' },
];

export function LearningJournalModule({ progress, userId }: LearningJournalModuleProps) {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const [entries, setEntries] = useState<LearningJournalEntry[]>(() => loadJournalEntries(userId));

  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [promptType, setPromptType] = useState<JournalPromptType>('challenging');
  const [domainScope, setDomainScope] = useState<JournalDomainScope>('general');
  const [draftText, setDraftText] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | JournalPromptType>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadJournalEntries(userId);
    setEntries(loaded);
    const todayEntry = loaded.find((e) => e.dateKey === todayKey);
    if (todayEntry) {
      setPromptType(todayEntry.promptType);
      setDomainScope(todayEntry.domain);
      setDraftText(todayEntry.reflection);
    } else {
      setDraftText('');
    }
    setSelectedDateKey(todayKey);
    setConfirmDeleteId(null);
    setSaveFeedback(null);
  }, [userId, todayKey]);

  const summary = useMemo(() => summarizeJournal(entries), [entries]);
  const recentStudyDates = useMemo(() => getRecentStudyDateKeys(progress, new Date(), 5), [progress]);
  const selectedDayContext = useMemo(
    () => getSessionContextForDate(progress, selectedDateKey),
    [progress, selectedDateKey]
  );

  const existingEntryForSelectedDate = useMemo(
    () => entries.find((e) => e.dateKey === selectedDateKey) ?? null,
    [entries, selectedDateKey]
  );

  const filteredEntries = useMemo(() => {
    if (filterType === 'all') return entries;
    return entries.filter((entry) => entry.promptType === filterType);
  }, [entries, filterType]);

  const sentenceCount = useMemo(() => countSentences(draftText), [draftText]);
  const charCount = draftText.length;

  const handleSelectDate = (nextDateKey: string) => {
    if (!nextDateKey || nextDateKey > todayKey) return;
    setSelectedDateKey(nextDateKey);
    setSaveFeedback(null);

    const existing = entries.find((e) => e.dateKey === nextDateKey);
    if (existing) {
      setPromptType(existing.promptType);
      setDomainScope(existing.domain);
      setDraftText(existing.reflection);
    } else {
      const ctx = getSessionContextForDate(progress, nextDateKey);
      const suggestedDomain: JournalDomainScope =
        ctx.domainsPracticed.length === 1 ? ctx.domainsPracticed[0] : 'general';
      setDomainScope(suggestedDomain);
      setDraftText('');
    }
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) return;

    const result = upsertJournalEntry(
      entries,
      {
        dateKey: selectedDateKey,
        promptType,
        domain: domainScope,
        reflection: trimmed,
      },
      userId
    );

    if (result.savedEntry) {
      setEntries(result.entries);
      setDraftText(result.savedEntry.reflection);
      setSaveFeedback(
        existingEntryForSelectedDate
          ? `Updated reflection for ${formatJournalDateLabel(selectedDateKey)}`
          : `Saved reflection for ${formatJournalDateLabel(selectedDateKey)}`
      );
    }
  };

  const handleEditEntry = (entry: LearningJournalEntry) => {
    setSelectedDateKey(entry.dateKey);
    setPromptType(entry.promptType);
    setDomainScope(entry.domain);
    setDraftText(entry.reflection);
    setSaveFeedback(null);
    setConfirmDeleteId(null);
  };

  const handleDeleteEntry = (entryId: string) => {
    const next = deleteJournalEntry(entries, entryId, userId);
    setEntries(next);
    setConfirmDeleteId(null);
    if (existingEntryForSelectedDate?.id === entryId) {
      setDraftText('');
    }
  };

  const inferDefaultDomain = (domains: DomainId[]): JournalDomainScope =>
    domains.length === 1 ? domains[0] : 'general';

  return (
    <section
      aria-label="Daily Learning Journal"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              <NotebookPen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Learning Journal
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.totalEntries}{' '}
              {summary.totalEntries === 1 ? 'reflection' : 'reflections'} logged
            </span>
            {summary.totalEntries > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {summary.challengingCount} challenging / {summary.interestingCount} interesting
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Daily Study Reflections
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Capture 1–2 sentences each day on what challenged you or sparked a clear insight so key
            problem-solving patterns stick.
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md min-w-0 max-w-full overflow-x-auto">
            {(
              [
                { id: 'all', label: `All (${entries.length})` },
                { id: 'challenging', label: `Challenging (${summary.challengingCount})` },
                { id: 'interesting', label: `Interesting (${summary.interestingCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Two-Column Split: Composer + Reflection Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 1-2 Sentence Reflection Composer */}
        <form
          onSubmit={handleSaveReflection}
          className="lg:col-span-5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md p-5 space-y-4"
        >
          {/* Date Selection Row */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="learning-journal-date"
                className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] inline-flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
                Study Day
              </label>
              <input
                id="learning-journal-date"
                type="date"
                value={selectedDateKey}
                max={todayKey}
                onChange={(e) => handleSelectDate(e.target.value)}
                className="px-2.5 py-1 text-xs font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded text-[#18181B] dark:text-[#F3F1EA] tabular-nums"
              />
            </div>

            {recentStudyDates.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {recentStudyDates.map((dKey) => {
                  const isActive = dKey === selectedDateKey;
                  const hasNote = entries.some((item) => item.dateKey === dKey);
                  return (
                    <button
                      key={dKey}
                      type="button"
                      onClick={() => handleSelectDate(dKey)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                          : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                      }`}
                    >
                      {formatJournalDateLabel(dKey)}
                      {hasNote ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {selectedDayContext.summaryText}
            </p>
          </div>

          {/* Prompt Focus: Most Challenging vs Most Interesting */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
              Reflection Focus
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPromptType('challenging');
                  setSaveFeedback(null);
                }}
                aria-pressed={promptType === 'challenging'}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  promptType === 'challenging'
                    ? 'bg-white dark:bg-[#191B17] text-[#B45309] dark:text-[#FBBF24] border-[#D97706] dark:border-[#F59E0B] ring-1 ring-[#D97706]/40 dark:ring-[#F59E0B]/40'
                    : 'bg-white/60 dark:bg-[#191B17]/60 text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Most Challenging
              </button>

              <button
                type="button"
                onClick={() => {
                  setPromptType('interesting');
                  setSaveFeedback(null);
                }}
                aria-pressed={promptType === 'interesting'}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  promptType === 'interesting'
                    ? 'bg-white dark:bg-[#191B17] text-[#134E4A] dark:text-[#2DD4BF] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A]/40 dark:ring-[#2DD4BF]/40'
                    : 'bg-white/60 dark:bg-[#191B17]/60 text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Most Interesting
              </button>
            </div>
          </div>

          {/* Subject Context Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                Subject Context
              </span>
              {selectedDayContext.domainsPracticed.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDomainScope(inferDefaultDomain(selectedDayContext.domainsPracticed))}
                  className="text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline cursor-pointer"
                >
                  Match session
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DOMAIN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDomainScope(opt.id);
                    setSaveFeedback(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                    domainScope === opt.id
                      ? 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2]'
                      : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1-2 Sentence Input */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="learning-journal-reflection"
                className="text-xs font-medium text-[#18181B] dark:text-[#F3F1EA]"
              >
                Your 1–2 sentence reflection
              </label>
              <span className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                {charCount} / {MAX_REFLECTION_CHARS}
              </span>
            </div>
            <textarea
              id="learning-journal-reflection"
              rows={3}
              maxLength={MAX_REFLECTION_CHARS}
              value={draftText}
              onChange={(e) => {
                setDraftText(e.target.value);
                setSaveFeedback(null);
              }}
              placeholder={getReflectionPlaceholder(promptType, domainScope)}
              className="w-full px-3 py-2.5 text-sm leading-relaxed bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] resize-none"
            />
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className={
                  sentenceCount > 2
                    ? 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                    : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                }
              >
                {sentenceCount > 2
                  ? `${sentenceCount} sentences detected — keeping reflections to 1–2 crisp sentences makes review faster.`
                  : 'Aim for 1–2 clear sentences for quick future review.'}
              </span>
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="min-h-[18px]">
              {saveFeedback && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {saveFeedback}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={draftText.trim().length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
            >
              {existingEntryForSelectedDate ? 'Update Reflection' : 'Save Reflection'}
            </button>
          </div>
        </form>

        {/* Right: Chronological Journal Entries */}
        <div className="lg:col-span-7">
          {entries.length === 0 ? (
            <div className="p-8 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-dashed border-[#D6D2C7] dark:border-[#32352E] text-center space-y-2.5">
              <NotebookPen
                className="w-6 h-6 text-[#8C8A80] dark:text-[#78756C] mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                No daily reflections recorded yet
              </p>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] max-w-md mx-auto leading-relaxed">
                After finishing a diagnostic, domain drill, or Skill Lab, jot down one tricky step
                you solved or an idea that clicked. Your daily notes will appear here chronologically.
              </p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-8 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-center space-y-1.5">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                No reflections match this filter
              </p>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                Switch back to All to read all {entries.length} logged daily reflections.
              </p>
            </div>
          ) : (
            <div className="border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md divide-y divide-[#EFECE5] dark:divide-[#262924] bg-white dark:bg-[#191B17]">
              {filteredEntries.map((entry) => {
                const isChallenging = entry.promptType === 'challenging';
                const dayCtx = getSessionContextForDate(progress, entry.dateKey);
                const isSelectedInEditor = entry.dateKey === selectedDateKey;

                return (
                  <article
                    key={entry.id}
                    className={`p-4 sm:p-5 space-y-2.5 transition-colors ${
                      isSelectedInEditor
                        ? 'bg-[#FCFBF8] dark:bg-[#1E211C]'
                        : 'hover:bg-[#FAF9F5] dark:hover:bg-[#1B1E19]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                          {formatJournalDateLabel(entry.dateKey)}
                        </span>
                        <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                          ·
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            isChallenging
                              ? 'text-[#B45309] dark:text-[#FBBF24]'
                              : 'text-[#134E4A] dark:text-[#2DD4BF]'
                          }`}
                        >
                          {isChallenging ? (
                            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {isChallenging ? 'Most Challenging' : 'Most Interesting'}
                        </span>
                        <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                          ·
                        </span>
                        <span className="text-[#57564F] dark:text-[#A3A095]">
                          {getDomainScopeLabel(entry.domain)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditEntry(entry)}
                          aria-label={`Edit reflection for ${formatJournalDateLabel(entry.dateKey)}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          Edit
                        </button>

                        {confirmDeleteId === entry.id ? (
                          <span className="inline-flex items-center gap-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="px-2 py-0.5 font-semibold text-white bg-rose-700 rounded hover:bg-rose-800 cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            aria-label={`Remove reflection for ${formatJournalDateLabel(entry.dateKey)}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F] hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#18181B] dark:text-[#F3F1EA] leading-relaxed">
                      {entry.reflection}
                    </p>

                    {dayCtx.sessionCount > 0 && (
                      <p className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                        Session record that day: {dayCtx.summaryText}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
