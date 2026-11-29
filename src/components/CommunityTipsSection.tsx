import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Lightbulb,
  LogIn,
  Plus,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS, GRADE_LEVELS } from '../data/syllabusCatalog';
import {
  deleteCommunityTip,
  fetchCommunityTips,
  submitCommunityTip,
  toggleCommunityTipVote,
} from '../services/apiClient';
import { DomainId, GradeLevel } from '../types/aptitude';
import {
  addGuestCommunityTip,
  applyGuestStateToTipsResponse,
  buildDefaultGuestTipsResponse,
  CommunityTipDomain,
  CommunityTipItem,
  CommunityTipSort,
  CommunityTipsResponse,
  findCommunityTipConcept,
  getCommunityTipConcepts,
  removeGuestCommunityTip,
  sortCommunityTips,
  toggleGuestTipVote,
  validateOneSentenceTip,
} from '../utils/communityTips';

interface CommunityTipsSectionProps {
  selectedSubject?: DomainId | 'all';
  onOpenConcept?: (conceptId: string, domain: DomainId) => void;
}

export function CommunityTipsSection({
  selectedSubject = 'all',
  onOpenConcept,
}: CommunityTipsSectionProps) {
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const { activeClass, combinedGrades } = useClassTrack();

  const [rawBoard, setRawBoard] = useState<CommunityTipsResponse>(() =>
    buildDefaultGuestTipsResponse()
  );
  const [guestRevision, setGuestRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyTipId, setBusyTipId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [classScope, setClassScope] = useState<'active' | 'all'>('active');
  const [domainFilter, setDomainFilter] = useState<'all' | CommunityTipDomain>(() =>
    selectedSubject === 'math' || selectedSubject === 'science' ? selectedSubject : 'all'
  );
  const [conceptFilter, setConceptFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<CommunityTipSort>('helpful');

  useEffect(() => {
    if (selectedSubject === 'math' || selectedSubject === 'science') {
      setDomainFilter(selectedSubject);
    } else if (selectedSubject === 'all') {
      setDomainFilter('all');
    }
  }, [selectedSubject]);

  const classTrackForScope = classScope === 'all' ? 'combined' : activeClass;
  const activeClassConcepts = useMemo(
    () => getCommunityTipConcepts('all', classTrackForScope, combinedGrades),
    [classTrackForScope, combinedGrades]
  );

  // Inline composer state
  const [showComposer, setShowComposer] = useState(false);
  const [selectedConceptId, setSelectedConceptId] = useState<string>(
    () => getCommunityTipConcepts('all', activeClass, combinedGrades)[0]?.id ?? 'math-ratio-proportion'
  );
  const [draftText, setDraftText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const classConcepts = getCommunityTipConcepts('all', activeClass, combinedGrades);
    if (classConcepts.length > 0 && !classConcepts.some((c) => c.id === selectedConceptId)) {
      setSelectedConceptId(classConcepts[0].id);
    }
  }, [activeClass, combinedGrades, selectedConceptId]);

  const loadTips = useCallback(async () => {
    setErrorMsg(null);
    try {
      const token = user ? await getIdToken() : null;
      const fetched = await fetchCommunityTips(token);
      setRawBoard(fetched);
    } catch {
      setRawBoard((prev) =>
        prev.tips.length > 0 ? prev : buildDefaultGuestTipsResponse()
      );
    } finally {
      setLoading(false);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    void loadTips();
  }, [loadTips]);

  const displayBoard = useMemo(() => {
    // Merge curated multi-class seeds with signed-in board if server hasn't seeded Classes 7/9/10 yet
    if (user) {
      const existingSlugsOrIds = new Set(rawBoard.tips.map((t) => `${t.conceptId}::${t.tipText}`));
      const curatedMultiClass = buildDefaultGuestTipsResponse().tips.filter(
        (seed) =>
          (seed.grade ?? 8) !== 8 && !existingSlugsOrIds.has(`${seed.conceptId}::${seed.tipText}`)
      );
      if (curatedMultiClass.length === 0) return rawBoard;
      const merged = [...rawBoard.tips, ...curatedMultiClass];
      return {
        tips: merged,
        totalTips: merged.length,
        totalVotes: merged.reduce((s, t) => s + t.helpfulCount, 0),
      };
    }
    void guestRevision;
    return applyGuestStateToTipsResponse(rawBoard);
  }, [user, rawBoard, guestRevision]);

  const filterConceptOptions = useMemo(
    () => getCommunityTipConcepts(domainFilter, classTrackForScope, combinedGrades),
    [domainFilter, classTrackForScope, combinedGrades]
  );

  useEffect(() => {
    if (
      conceptFilter !== 'all' &&
      !filterConceptOptions.some((c) => c.id === conceptFilter)
    ) {
      setConceptFilter('all');
    }
  }, [conceptFilter, filterConceptOptions]);

  const allowedGrades: GradeLevel[] = useMemo(() => {
    if (classScope === 'all') return [...GRADE_LEVELS];
    if (activeClass === 'combined') {
      return combinedGrades.length > 0 ? combinedGrades : [...GRADE_LEVELS];
    }
    return [
      activeClass === 'class6'
        ? 6
        : activeClass === 'class7'
          ? 7
          : activeClass === 'class9'
            ? 9
            : activeClass === 'class10'
              ? 10
              : 8,
    ];
  }, [classScope, activeClass, combinedGrades]);

  const visibleTips = useMemo(() => {
    const filtered = displayBoard.tips.filter((tip) => {
      const tipGrade = tip.grade ?? findCommunityTipConcept(tip.conceptId)?.grade ?? 8;
      if (!allowedGrades.includes(tipGrade)) return false;
      if (domainFilter !== 'all' && tip.domain !== domainFilter) return false;
      if (conceptFilter !== 'all' && tip.conceptId !== conceptFilter) return false;
      return true;
    });
    return sortCommunityTips(filtered, sortBy);
  }, [displayBoard.tips, allowedGrades, domainFilter, conceptFilter, sortBy]);

  const liveValidation = useMemo(() => {
    if (!draftText.trim()) return null;
    return validateOneSentenceTip(draftText);
  }, [draftText]);

  const handleVote = async (tip: CommunityTipItem) => {
    setErrorMsg(null);
    if (!user || tip.id < 0) {
      toggleGuestTipVote(tip.id);
      setGuestRevision((r) => r + 1);
      return;
    }

    setBusyTipId(tip.id);
    try {
      const token = await getIdToken();
      if (!token) {
        toggleGuestTipVote(tip.id);
        setGuestRevision((r) => r + 1);
        return;
      }
      const updated = await toggleCommunityTipVote(token, tip.id);
      setRawBoard(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update your vote.');
    } finally {
      setBusyTipId(null);
    }
  };

  const handleDeleteTip = async (tip: CommunityTipItem) => {
    setErrorMsg(null);
    if (!user || tip.id < 0) {
      removeGuestCommunityTip(tip.id);
      setGuestRevision((r) => r + 1);
      return;
    }

    setBusyTipId(tip.id);
    try {
      const token = await getIdToken();
      if (!token) return;
      const updated = await deleteCommunityTip(token, tip.id);
      setRawBoard(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not remove this tip.');
    } finally {
      setBusyTipId(null);
    }
  };

  const handleSubmitTip = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const check = validateOneSentenceTip(draftText);
    if (!check.ok) {
      setErrorMsg(check.error ?? 'Please enter a valid 1-sentence tip.');
      return;
    }

    if (!user) {
      const added = addGuestCommunityTip(selectedConceptId, check.normalized);
      if (!added) {
        setErrorMsg('Please select a valid Math or Science concept.');
        return;
      }
      setGuestRevision((r) => r + 1);
      setDraftText('');
      setShowComposer(false);
      return;
    }

    setSubmitting(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setErrorMsg('Please sign in again to publish to the class board.');
        return;
      }
      const updated = await submitCommunityTip(token, {
        conceptId: selectedConceptId,
        tipText: check.normalized,
      });
      setRawBoard(updated);
      setDraftText('');
      setShowComposer(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not submit your tip.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Community Tips and Memory Hacks"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 sm:p-7 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Peer Memory Hacks
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {displayBoard.totalTips} {displayBoard.totalTips === 1 ? 'trick' : 'tricks'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {displayBoard.totalVotes} helpful votes
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Community Tips &amp; Quick Tricks
          </h2>
          <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Share 1-sentence mental shortcuts or memory hacks for Math and Science concepts and vote
            for the ones that stick fastest.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              Sign in to sync
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setShowComposer((prev) => !prev);
            }}
            aria-expanded={showComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            {showComposer ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Close Form
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Share Quick Trick
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline 1-Sentence Submission Form */}
      {showComposer && (
        <form
          onSubmit={(e) => void handleSubmitTip(e)}
          className="p-6 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
            <div className="md:col-span-4 space-y-1">
              <label
                htmlFor="community-tip-concept"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#57564F] dark:text-[#A3A095]"
              >
                Math or Science Concept
              </label>
              <select
                id="community-tip-concept"
                value={selectedConceptId}
                onChange={(e) => setSelectedConceptId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
              >
                <optgroup label={`Mathematics (${CLASS_TRACKS[activeClass].shortLabel})`}>
                  {(getCommunityTipConcepts('math', activeClass, combinedGrades).length > 0
                    ? getCommunityTipConcepts('math', activeClass, combinedGrades)
                    : activeClassConcepts.filter((c) => c.domain === 'math')
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      Class {c.grade ?? 8} · Math · {c.topic}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Science (${CLASS_TRACKS[activeClass].shortLabel})`}>
                  {(getCommunityTipConcepts('science', activeClass, combinedGrades).length > 0
                    ? getCommunityTipConcepts('science', activeClass, combinedGrades)
                    : activeClassConcepts.filter((c) => c.domain === 'science')
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      Class {c.grade ?? 8} · Science · {c.topic}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="md:col-span-8 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="community-tip-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[#57564F] dark:text-[#A3A095]"
                >
                  1-Sentence Trick or Memory Hack
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[#6B6A62] dark:text-[#8D8A7F]">
                  {draftText.trim().length}/180
                </span>
              </div>
              <input
                id="community-tip-input"
                type="text"
                maxLength={180}
                value={draftText}
                onChange={(e) => {
                  setDraftText(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g. Slide the decimal 4 places left to turn cm² into m² before calculating Pascal pressure."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
              />
              {liveValidation && !liveValidation.ok && (
                <p className="text-[11px] text-[#B45309] dark:text-[#FBBF24]">
                  {liveValidation.error}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              {user
                ? 'Published tips appear on the shared ScholarQuest board.'
                : 'Saved locally in your browser while browsing as a guest.'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !draftText.trim()}
                className="px-4 py-1.5 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Posting...' : 'Post Tip'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Sort Bar */}
      <div className="px-6 py-3.5 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter tips by class"
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
          >
            <button
              type="button"
              onClick={() => setClassScope('active')}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                classScope === 'active'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#134E4A] dark:text-[#2DD4BF] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {CLASS_TRACKS[activeClass].shortLabel}
            </button>
            <button
              type="button"
              onClick={() => setClassScope('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                classScope === 'all'
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              All 6–10
            </button>
          </div>

          <div
            role="group"
            aria-label="Filter tips by subject"
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'math', label: 'Mathematics' },
                { id: 'science', label: 'Science' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDomainFilter(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  domainFilter === opt.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter tips by concept"
            value={conceptFilter}
            onChange={(e) => setConceptFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA]"
          >
            <option value="all">All Concepts ({filterConceptOptions.length})</option>
            {filterConceptOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.topic}
              </option>
            ))}
          </select>
        </div>

        <div
          role="group"
          aria-label="Sort community tips"
          className="inline-flex items-center gap-0.5 p-0.5 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md"
        >
          {(
            [
              { id: 'helpful', label: 'Most Helpful' },
              { id: 'newest', label: 'Newest' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                sortBy === opt.id
                  ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                  : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="px-6 py-2.5 bg-rose-50 dark:bg-rose-950/30 border-b border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Tips Grid */}
      <div className="p-6">
        {loading && displayBoard.tips.length === 0 ? (
          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            Loading community tips...
          </p>
        ) : visibleTips.length === 0 ? (
          <div className="p-6 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-center space-y-2">
            <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
              No tricks posted for this concept yet.
            </p>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Be the first to share a 1-sentence memory hack above!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleTips.map((tip) => {
              const isBusy = busyTipId === tip.id;
              return (
                <article
                  key={tip.id}
                  className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono min-w-0">
                        <span className="font-semibold text-[#57564F] dark:text-[#A3A095] shrink-0">
                          C{tip.grade ?? findCommunityTipConcept(tip.conceptId)?.grade ?? 8}
                        </span>
                        <span aria-hidden="true" className="text-[#9D9A8F]">
                          ·
                        </span>
                        <span
                          className={`font-semibold uppercase shrink-0 ${
                            tip.domain === 'math'
                              ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                          }`}
                        >
                          {tip.domain === 'math' ? 'Math' : 'Science'}
                        </span>
                        <span aria-hidden="true" className="text-[#9D9A8F]">
                          ·
                        </span>
                        {onOpenConcept ? (
                          <button
                            type="button"
                            onClick={() => onOpenConcept(tip.conceptId, tip.domain)}
                            className="inline-flex items-center gap-0.5 text-[#57564F] dark:text-[#A3A095] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] truncate cursor-pointer"
                            title={`Open ${tip.conceptTopic} in Concept Library`}
                          >
                            <span className="truncate">{tip.conceptTopic}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </button>
                        ) : (
                          <span className="text-[#57564F] dark:text-[#A3A095] truncate">
                            {tip.conceptTopic}
                          </span>
                        )}
                      </div>

                      {tip.isOwnTip && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteTip(tip)}
                          aria-label="Remove your tip"
                          title="Remove tip"
                          className="p-1 text-[#6B6A62] dark:text-[#8D8A7F] hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-[#18181B] dark:text-[#F3F1EA] leading-relaxed">
                      {tip.tipText}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#ECE8DE] dark:border-[#242721] flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
                      Shared by <strong className="font-medium text-[#3F3E38] dark:text-[#D6D3C8]">{tip.authorName}</strong>
                    </span>

                    <button
                      type="button"
                      disabled={isBusy}
                      aria-pressed={tip.votedByMe}
                      aria-label={`Vote helpful (${tip.helpfulCount})`}
                      onClick={() => void handleVote(tip)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                        tip.votedByMe
                          ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                          : 'bg-white dark:bg-[#191B17] text-[#3F3E38] dark:text-[#D6D3C8] border-[#D6D2C7] dark:border-[#32352E] hover:border-[#134E4A] dark:hover:border-[#2DD4BF]'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Helpful</span>
                      <span className="font-mono text-[11px] tabular-nums opacity-90">
                        {tip.helpfulCount}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
