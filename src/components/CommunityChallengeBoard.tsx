import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LogIn,
  Plus,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { useAuth } from '../context/AuthContext';
import {
  createCommunityChallenge,
  fetchCommunityChallenges,
  joinCommunityChallenge,
  leaveCommunityChallenge,
} from '../services/apiClient';
import {
  applyGuestProgressToBoard,
  buildDefaultGuestBoard,
  ChallengeKind,
  CommunityBoardResponse,
  CommunityChallenge,
  getChallengeProgressPercent,
  getCurrentMonthKey,
  getDomainDisplayName,
  loadGuestJoinedSlugs,
  saveGuestJoinedSlugs,
} from '../utils/communityChallenges';
import { StudyBuddySection } from './StudyBuddySection';
import { filterChallengesBySubject, OverviewSubjectFilter } from '../utils/quickSubjects';

interface CommunityChallengeBoardProps {
  progress: StudentProgress;
  selectedSubject?: OverviewSubjectFilter;
  onStartDomainTest: (domain: DomainId) => void;
}

export function CommunityChallengeBoard({
  progress,
  selectedSubject = 'all',
  onStartDomainTest,
}: CommunityChallengeBoardProps) {
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const monthKey = useMemo(() => getCurrentMonthKey(), []);

  const [rawBoard, setRawBoard] = useState<CommunityBoardResponse>(() =>
    buildDefaultGuestBoard(monthKey)
  );
  const [guestJoinedSlugs, setGuestJoinedSlugs] = useState<string[]>(() =>
    loadGuestJoinedSlugs(monthKey)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [busyChallengeId, setBusyChallengeId] = useState<number | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);

  const [kindFilter, setKindFilter] = useState<'all' | ChallengeKind>('all');
  const [selectedSlug, setSelectedSlug] = useState<string>('');

  // New Challenge inline form state
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');
  const [newKind, setNewKind] = useState<ChallengeKind>('collaborative');
  const [newDomain, setNewDomain] = useState<DomainId>('math');
  const [newTarget, setNewTarget] = useState<number>(100);
  const [creating, setCreating] = useState<boolean>(false);

  const loadBoard = useCallback(async () => {
    setBoardError(null);
    try {
      const token = user ? await getIdToken() : null;
      const fetched = await fetchCommunityChallenges(token, monthKey);
      setRawBoard(fetched);
    } catch {
      // Keep default curated board gracefully when API is unreachable
      setRawBoard((prev) => (prev.challenges.length > 0 ? prev : buildDefaultGuestBoard(monthKey)));
    } finally {
      setLoading(false);
    }
  }, [user, getIdToken, monthKey]);

  // Reload whenever auth state changes or student completes new questions
  useEffect(() => {
    void loadBoard();
  }, [loadBoard, progress.totalSolved]);

  const displayBoard = useMemo(() => {
    if (user) return rawBoard;
    return applyGuestProgressToBoard(rawBoard, progress, guestJoinedSlugs);
  }, [user, rawBoard, progress, guestJoinedSlugs]);

  // Sync new challenge default domain when Quick Subjects filter changes
  useEffect(() => {
    if (selectedSubject !== 'all') {
      setNewDomain(selectedSubject);
    }
  }, [selectedSubject]);

  const subjectChallenges = useMemo(
    () => filterChallengesBySubject(displayBoard.challenges, selectedSubject),
    [displayBoard.challenges, selectedSubject]
  );

  const filteredChallenges = useMemo(() => {
    if (kindFilter === 'all') return subjectChallenges;
    return subjectChallenges.filter((c) => c.kind === kindFilter);
  }, [subjectChallenges, kindFilter]);

  const activeChallenge: CommunityChallenge | null = useMemo(() => {
    if (filteredChallenges.length === 0) return null;
    return (
      filteredChallenges.find((c) => c.slug === selectedSlug) ??
      filteredChallenges[0]
    );
  }, [filteredChallenges, selectedSlug]);

  const boardTotals = useMemo(() => {
    const participants = subjectChallenges.reduce((sum, c) => sum + c.memberCount, 0);
    const totalSolved = subjectChallenges.reduce((sum, c) => sum + c.communitySolved, 0);
    const joinedCount = subjectChallenges.filter((c) => c.joinedByMe).length;
    return { participants, totalSolved, joinedCount };
  }, [subjectChallenges]);

  const handleToggleJoin = async (challenge: CommunityChallenge) => {
    setBoardError(null);

    if (!user || challenge.id < 0) {
      const exists = guestJoinedSlugs.includes(challenge.slug);
      const next = exists
        ? guestJoinedSlugs.filter((s) => s !== challenge.slug)
        : [...guestJoinedSlugs, challenge.slug];
      const saved = saveGuestJoinedSlugs(next, monthKey);
      setGuestJoinedSlugs(saved);
      setSelectedSlug(challenge.slug);
      return;
    }

    setBusyChallengeId(challenge.id);
    try {
      const token = await getIdToken();
      if (!token) {
        setBoardError('Please sign in again to update your challenge membership.');
        return;
      }
      const updated = challenge.joinedByMe
        ? await leaveCommunityChallenge(token, challenge.id)
        : await joinCommunityChallenge(token, challenge.id);
      setRawBoard(updated);
      setSelectedSlug(challenge.slug);
    } catch (err) {
      setBoardError(err instanceof Error ? err.message : 'Could not update challenge membership.');
    } finally {
      setBusyChallengeId(null);
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setBoardError(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    const trimmedTitle = newTitle.trim();
    const trimmedDesc = newDescription.trim();
    if (trimmedTitle.length < 3 || trimmedDesc.length < 8) {
      setBoardError('Please enter a short title (3+ chars) and description (8+ chars).');
      return;
    }

    setCreating(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setBoardError('Please sign in to publish a monthly community challenge.');
        return;
      }
      const res = await createCommunityChallenge(token, {
        title: trimmedTitle,
        description: trimmedDesc,
        kind: newKind,
        domain: newDomain,
        targetQuestions: Math.min(5000, Math.max(10, Math.round(newTarget))),
      });
      setShowCreateForm(false);
      setNewTitle('');
      setNewDescription('');
      setSelectedSlug(res.challenge.slug);
      await loadBoard();
    } catch (err) {
      setBoardError(err instanceof Error ? err.message : 'Could not create challenge.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <section
      aria-label="Community Challenge Board"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {selectedSubject !== 'all'
                ? `${DOMAIN_META[selectedSubject].shortName} Community Challenges`
                : 'Community Challenge'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{displayBoard.monthLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {subjectChallenges.length} active · {boardTotals.joinedCount} joined ·{' '}
              {boardTotals.totalSolved} Qs solved together
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            {selectedSubject !== 'all'
              ? `${DOMAIN_META[selectedSubject].shortName} Goals & Leaderboards`
              : 'Monthly Goals & Subject Leaderboards'}
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Join a collaborative ScholarQuest question target or compete on a monthly subject leaderboard.
            Every completed drill automatically adds to your joined challenges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'collaborative', label: 'Collaborative' },
                { id: 'leaderboard', label: 'Leaderboards' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  kindFilter === tab.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowCreateForm((v) => !v);
              setBoardError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
          >
            {showCreateForm ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Close
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                New Challenge
              </>
            )}
          </button>
        </div>
      </div>

      {/* Guest Sync Prompt */}
      {!user && (
        <div className="p-3.5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p className="text-[#57564F] dark:text-[#A3A095]">
            Browsing community challenges in local mode — join goals now and sign in with Google
            anytime to publish your score onto the shared ScholarQuest leaderboard.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            Sign In to Sync Rank
          </button>
        </div>
      )}

      {boardError && (
        <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs font-medium text-rose-800 dark:text-rose-200">
          {boardError}
        </div>
      )}

      {/* Inline Create Challenge Form */}
      {showCreateForm && (
        <form
          onSubmit={(e) => void handleCreateChallenge(e)}
          className="p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Launch a {displayBoard.monthLabel} Challenge
            </h3>
            {!user && (
              <span className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                Google sign-in required to publish to shared board
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="community-challenge-title"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Challenge Title
              </label>
              <input
                id="community-challenge-title"
                type="text"
                maxLength={60}
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Algebra 150 Club"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="community-challenge-domain"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Subject
              </label>
              <select
                id="community-challenge-domain"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as DomainId)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA]"
              >
                {(['math', 'mental', 'science', 'social'] as DomainId[]).map((dom) => (
                  <option key={dom} value={dom}>
                    {DOMAIN_META[dom].shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="community-challenge-target"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Question Target
              </label>
              <input
                id="community-challenge-target"
                type="number"
                min={10}
                max={5000}
                required
                value={newTarget}
                onChange={(e) => setNewTarget(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-6 space-y-1">
              <label
                htmlFor="community-challenge-desc"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Goal Description
              </label>
              <input
                id="community-challenge-desc"
                type="text"
                maxLength={180}
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Describe the shared goal or monthly ranking target."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
              />
            </div>

            <div className="lg:col-span-4 space-y-1">
              <span className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
                Challenge Format
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewKind('collaborative')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                    newKind === 'collaborative'
                      ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                      : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29]'
                  }`}
                >
                  Collaborative Goal
                </button>
                <button
                  type="button"
                  onClick={() => setNewKind('leaderboard')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                    newKind === 'leaderboard'
                      ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                      : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29]'
                  }`}
                >
                  Leaderboard
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={creating}
                className="w-full px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {user ? (creating ? 'Creating...' : 'Publish Goal') : 'Sign In & Publish'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Split: Challenge List + Live Standings */}
      {loading ? (
        <div className="py-10 text-center text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
          Loading monthly community challenges...
        </div>
      ) : filteredChallenges.length === 0 ? (
        <div className="p-6 rounded-md border border-[#E5E2D9] dark:border-[#2C2F29] bg-[#FAF9F5] dark:bg-[#151714] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
              No{' '}
              {kindFilter !== 'all' ? `${kindFilter} ` : ''}
              challenges match{' '}
              {selectedSubject !== 'all'
                ? DOMAIN_META[selectedSubject].shortName
                : 'this filter'}{' '}
              right now.
            </p>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              Switch back to All formats or start a new monthly challenge for this subject.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {kindFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setKindFilter('all')}
                className="px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                Show All Formats
              </button>
            )}
            {selectedSubject !== 'all' && (
              <button
                type="button"
                onClick={() => onStartDomainTest(selectedSubject)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                Practice {DOMAIN_META[selectedSubject].shortName}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Selectable Monthly Challenge Cards */}
          <div className="lg:col-span-6 space-y-3">
            {filteredChallenges.map((challenge) => {
              const isSelected = activeChallenge?.slug === challenge.slug;
              const pct = getChallengeProgressPercent(challenge);
              const isCollaborative = challenge.kind === 'collaborative';
              const numerator = isCollaborative ? challenge.communitySolved : challenge.mySolved;
              const isBusy = busyChallengeId === challenge.id;

              return (
                <article
                  key={challenge.slug}
                  onClick={() => setSelectedSlug(challenge.slug)}
                  className={`p-4 rounded-md border transition-colors cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                      : 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#57564F] dark:text-[#A3A095]">
                        <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                          {getDomainDisplayName(challenge.domain)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {isCollaborative ? 'Collaborative Goal' : 'Monthly Leaderboard'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {challenge.memberCount}{' '}
                          {challenge.memberCount === 1 ? 'member' : 'members'}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {challenge.title}
                      </h3>
                      <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                        {challenge.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleToggleJoin(challenge);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        challenge.joinedByMe
                          ? 'bg-[#CCFBF1]/70 dark:bg-[#115E59]/60 text-[#134E4A] dark:text-[#CCFBF1] border-[#5EEAD4] dark:border-[#0F766E]'
                          : 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E] hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488]'
                      }`}
                    >
                      {isBusy
                        ? 'Updating...'
                        : challenge.joinedByMe
                          ? 'Joined · Leave'
                          : 'Join Challenge'}
                    </button>
                  </div>

                  {/* Progress Meter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                      <span className="text-[#57564F] dark:text-[#A3A095]">
                        {isCollaborative ? 'Group total:' : 'Your monthly target:'}{' '}
                        <strong className="text-[#18181B] dark:text-[#F3F1EA]">
                          {numerator} / {challenge.targetQuestions} Qs
                        </strong>
                      </span>
                      <span className="text-[#134E4A] dark:text-[#2DD4BF] font-semibold">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct >= 100
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                        }`}
                        style={{ width: `${Math.max(pct, numerator > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Column: Active Challenge Standings & Action Panel */}
          {activeChallenge && (
            <div className="lg:col-span-6 p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E5E2D9] dark:border-[#262924]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#57564F] dark:text-[#A3A095]">
                    {activeChallenge.kind === 'collaborative' ? (
                      <Users className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
                    ) : (
                      <Trophy className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
                    )}
                    <span className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                      {activeChallenge.kind === 'collaborative'
                        ? 'Collaborative Contributor Standings'
                        : 'Monthly Subject Leaderboard'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getDomainDisplayName(activeChallenge.domain)}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    {activeChallenge.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onStartDomainTest(activeChallenge.domain)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
                >
                  Practice {getDomainDisplayName(activeChallenge.domain)}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Leaderboard / Contributors Table */}
              {activeChallenge.leaderboard.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2 border border-dashed border-[#D6D2C7] dark:border-[#32352E] rounded-md bg-white dark:bg-[#191B17]">
                  <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                    No members have joined this challenge yet
                  </p>
                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] max-w-sm mx-auto">
                    Click Join Challenge to claim the #1 spot on the {displayBoard.monthLabel}{' '}
                    {getDomainDisplayName(activeChallenge.domain)} board.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-[#191B17] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] text-[11px] font-semibold text-[#57564F] dark:text-[#A3A095]">
                        <th className="py-2.5 px-3.5">Rank</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3 text-right">Solved</th>
                        <th className="py-2.5 px-3.5 text-right">Accuracy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE5] dark:divide-[#262924] text-xs">
                      {activeChallenge.leaderboard.map((entry) => {
                        const hitTarget =
                          activeChallenge.kind === 'leaderboard' &&
                          entry.questionsSolved >= activeChallenge.targetQuestions;

                        return (
                          <tr
                            key={entry.memberKey}
                            className={
                              entry.isCurrentUser
                                ? 'bg-[#CCFBF1]/35 dark:bg-[#115E59]/30'
                                : 'hover:bg-[#FAF9F5] dark:hover:bg-[#1E211C]'
                            }
                          >
                            <td className="py-2.5 px-3.5 font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                              #{entry.rank}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-[#18181B] dark:text-[#F3F1EA]">
                              <span className="inline-flex items-center gap-1.5">
                                {entry.displayName}
                                {entry.isCurrentUser && (
                                  <span className="text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                                    (You)
                                  </span>
                                )}
                                {hitTarget && (
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                                    aria-label="Target reached"
                                  />
                                )}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                              {entry.questionsSolved} Qs
                            </td>
                            <td className="py-2.5 px-3.5 text-right font-mono text-[#57564F] dark:text-[#A3A095] tabular-nums">
                              {entry.accuracy !== null ? `${entry.accuracy}%` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                {activeChallenge.kind === 'collaborative'
                  ? `Collective target: ${activeChallenge.communitySolved} of ${activeChallenge.targetQuestions} ${getDomainDisplayName(activeChallenge.domain)} questions solved by ${activeChallenge.memberCount} ${activeChallenge.memberCount === 1 ? 'participant' : 'participants'} in ${displayBoard.monthLabel}.`
                  : `Personal monthly target: ${activeChallenge.targetQuestions} ${getDomainDisplayName(activeChallenge.domain)} questions in ${displayBoard.monthLabel}. Rankings sort by total questions solved, then accuracy.`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Study Buddy Goal-Matched Pairing System */}
      <StudyBuddySection progress={progress} onStartDomainTest={onStartDomainTest} />
    </section>
  );
}
