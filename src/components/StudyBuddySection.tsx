import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Handshake,
  LogIn,
  MessageSquare,
  SlidersHorizontal,
  UserCheck,
  Users,
} from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { useAuth } from '../context/AuthContext';
import {
  endStudyBuddyPair,
  fetchStudyBuddyBoard,
  pairStudyBuddy,
  postStudyBuddyCheckin,
  saveStudyBuddyGoal,
} from '../services/apiClient';
import {
  GOAL_FOCUS_LABELS,
  loadGuestBuddyGoal,
  saveGuestBuddyGoal,
  STUDY_WINDOW_LABELS,
  StudyBuddyBoardData,
  StudyBuddyGoalProfile,
  StudyGoalFocus,
  StudyWindow,
  suggestDefaultBuddyGoal,
} from '../utils/studyBuddies';

interface StudyBuddySectionProps {
  progress: StudentProgress;
  onStartDomainTest: (domain: DomainId) => void;
}

export function StudyBuddySection({
  progress,
  onStartDomainTest,
}: StudyBuddySectionProps) {
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const suggestedGoal = useMemo(() => suggestDefaultBuddyGoal(progress), [progress]);

  const [board, setBoard] = useState<StudyBuddyBoardData>({
    myProfile: null,
    activePairs: [],
    candidates: [],
    totalOptedInCount: 0,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [goalForm, setGoalForm] = useState<StudyBuddyGoalProfile>(() =>
    loadGuestBuddyGoal(suggestedGoal)
  );
  const [editingGoal, setEditingGoal] = useState<boolean>(false);
  const [savingGoal, setSavingGoal] = useState<boolean>(false);
  const [busyProfileId, setBusyProfileId] = useState<number | null>(null);
  const [busyPairId, setBusyPairId] = useState<number | null>(null);
  const [checkinDrafts, setCheckinDrafts] = useState<Record<number, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [inviteCopied, setInviteCopied] = useState<boolean>(false);

  const loadBuddyBoard = useCallback(async () => {
    setErrorMessage(null);
    try {
      const token = user ? await getIdToken() : null;
      const fetched = await fetchStudyBuddyBoard(token);
      setBoard(fetched);
      if (fetched.myProfile) {
        setGoalForm(fetched.myProfile);
      } else {
        setGoalForm((prev) => loadGuestBuddyGoal(prev));
      }
    } catch {
      // Keep current local state gracefully if API is unreachable
    } finally {
      setLoading(false);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    void loadBuddyBoard();
  }, [loadBuddyBoard, progress.totalSolved]);

  const hasSavedCloudProfile = Boolean(user && board.myProfile);
  const showGoalEditor = editingGoal || !hasSavedCloudProfile;

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const normalized: StudyBuddyGoalProfile = {
      ...goalForm,
      weeklyTarget: Math.min(300, Math.max(10, Math.round(goalForm.weeklyTarget || 40))),
      studyNote: goalForm.studyNote.trim().slice(0, 160),
    };
    saveGuestBuddyGoal(normalized);

    if (!user) {
      setStatusMessage(
        'Study goal draft saved locally. Sign in with Google to match and pair with classmates.'
      );
      return;
    }

    setSavingGoal(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setErrorMessage('Please sign in again to save your Study Buddy goal.');
        return;
      }
      const updated = await saveStudyBuddyGoal(token, normalized);
      setBoard(updated);
      setEditingGoal(false);
      setStatusMessage(
        normalized.isLooking
          ? 'Your Study Buddy goal is live — matching classmates are ranked below.'
          : 'Your Study Buddy goal is saved and currently paused from new matches.'
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save Study Buddy goal.');
    } finally {
      setSavingGoal(false);
    }
  };

  const handlePairWithCandidate = async (profileId: number, weeklyTarget: number) => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!user) {
      await signInWithGoogle();
      return;
    }

    setBusyProfileId(profileId);
    try {
      const token = await getIdToken();
      if (!token) {
        setErrorMessage('Please sign in again to pair with a Study Buddy.');
        return;
      }
      const sharedTarget = Math.min(100, Math.max(20, Math.round(weeklyTarget / 2)));
      const updated = await pairStudyBuddy(token, profileId, sharedTarget);
      setBoard(updated);
      setStatusMessage('Study Buddy session paired! Practice together to fill your shared goal.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not create Study Buddy pair.');
    } finally {
      setBusyProfileId(null);
    }
  };

  const handleEndPair = async (pairId: number) => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!user) return;

    setBusyPairId(pairId);
    try {
      const token = await getIdToken();
      if (!token) return;
      const updated = await endStudyBuddyPair(token, pairId);
      setBoard(updated);
      setStatusMessage('Study Buddy session completed.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not end Study Buddy pairing.');
    } finally {
      setBusyPairId(null);
    }
  };

  const handlePostCheckin = async (pairId: number, e: React.FormEvent) => {
    e.preventDefault();
    const draft = (checkinDrafts[pairId] ?? '').trim();
    if (!draft || !user) return;

    setErrorMessage(null);
    setBusyPairId(pairId);
    try {
      const token = await getIdToken();
      if (!token) return;
      const updated = await postStudyBuddyCheckin(token, pairId, draft);
      setBoard(updated);
      setCheckinDrafts((prev) => ({ ...prev, [pairId]: '' }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not post check-in note.');
    } finally {
      setBusyPairId(null);
    }
  };

  const handleCopyInviteLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('buddySubject', goalForm.focusDomain);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.toString());
        setInviteCopied(true);
        window.setTimeout(() => setInviteCopied(false), 2000);
      }
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      id="study-buddy-pairing"
      className="pt-6 border-t border-[#EFECE5] dark:border-[#262924] space-y-5"
    >
      {/* Sub-Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Handshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Study Buddy Pairing
            </span>
            <span aria-hidden="true">·</span>
            <span>Goal-Matched Collaborative Sessions</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {board.activePairs.length} active {board.activePairs.length === 1 ? 'pair' : 'pairs'} ·{' '}
              {board.totalOptedInCount} classmates opted in
            </span>
          </div>

          <h3 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Match with a ScholarQuest Study Buddy
          </h3>
          <p className="text-xs text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Set your target subject, study pace, and preferred study window to pair with students
            working on similar goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyInviteLink()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
          >
            {inviteCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                Invite Link Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#57564F] dark:text-[#A3A095]" aria-hidden="true" />
                Copy Invite Link
              </>
            )}
          </button>

          {hasSavedCloudProfile && (
            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              {editingGoal ? 'Hide Goal Editor' : 'Edit Study Goal'}
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs font-medium text-rose-800 dark:text-rose-200">
          {errorMessage}
        </div>
      )}

      {/* Compact Summary Bar When Saved Profile Is Collapsed */}
      {hasSavedCloudProfile && !showGoalEditor && board.myProfile && (
        <div className="px-4 py-3 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#3F3E38] dark:text-[#D6D3C8]">
            <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              Your Goal: {DOMAIN_META[board.myProfile.focusDomain].shortName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{GOAL_FOCUS_LABELS[board.myProfile.goalFocus]}</span>
            <span aria-hidden="true">·</span>
            <span>{STUDY_WINDOW_LABELS[board.myProfile.studyWindow]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{board.myProfile.weeklyTarget} Qs/week</span>
          </div>
          <span className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
            {board.myProfile.isLooking ? 'Visible to matching classmates' : 'Matching paused'}
          </span>
        </div>
      )}

      {/* Goal Editor Form */}
      {showGoalEditor && (
        <form
          onSubmit={(e) => void handleSaveGoal(e)}
          className="p-4 sm:p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="buddy-focus-domain"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Focus Subject
              </label>
              <select
                id="buddy-focus-domain"
                value={goalForm.focusDomain}
                onChange={(e) =>
                  setGoalForm((prev) => ({
                    ...prev,
                    focusDomain: e.target.value as DomainId,
                  }))
                }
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
                htmlFor="buddy-goal-focus"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Primary Goal
              </label>
              <select
                id="buddy-goal-focus"
                value={goalForm.goalFocus}
                onChange={(e) =>
                  setGoalForm((prev) => ({
                    ...prev,
                    goalFocus: e.target.value as StudyGoalFocus,
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA]"
              >
                {(Object.keys(GOAL_FOCUS_LABELS) as StudyGoalFocus[]).map((key) => (
                  <option key={key} value={key}>
                    {GOAL_FOCUS_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="buddy-study-window"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Preferred Session Time
              </label>
              <select
                id="buddy-study-window"
                value={goalForm.studyWindow}
                onChange={(e) =>
                  setGoalForm((prev) => ({
                    ...prev,
                    studyWindow: e.target.value as StudyWindow,
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA]"
              >
                {(Object.keys(STUDY_WINDOW_LABELS) as StudyWindow[]).map((key) => (
                  <option key={key} value={key}>
                    {STUDY_WINDOW_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="buddy-weekly-target"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Weekly Pace (Qs)
              </label>
              <input
                id="buddy-weekly-target"
                type="number"
                min={10}
                max={300}
                step={5}
                value={goalForm.weeklyTarget}
                onChange={(e) =>
                  setGoalForm((prev) => ({
                    ...prev,
                    weeklyTarget: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-6 space-y-1">
              <label
                htmlFor="buddy-study-note"
                className="block text-xs font-medium text-[#57564F] dark:text-[#A3A095]"
              >
                Study Focus Note (shown to potential partners)
              </label>
              <input
                id="buddy-study-note"
                type="text"
                maxLength={160}
                value={goalForm.studyNote}
                onChange={(e) =>
                  setGoalForm((prev) => ({ ...prev, studyNote: e.target.value }))
                }
                placeholder="e.g., Practicing Markup & Discount and Ratios this week."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80]"
              />
            </div>

            <div className="lg:col-span-3 flex items-center gap-2 py-2">
              <input
                id="buddy-looking-toggle"
                type="checkbox"
                checked={goalForm.isLooking}
                onChange={(e) =>
                  setGoalForm((prev) => ({ ...prev, isLooking: e.target.checked }))
                }
                className="w-4 h-4 accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
              />
              <label
                htmlFor="buddy-looking-toggle"
                className="text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] cursor-pointer"
              >
                Open to Study Buddy matches
              </label>
            </div>

            <div className="lg:col-span-3 flex flex-wrap justify-end gap-2">
              {!user && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign In
                </button>
              )}
              <button
                type="submit"
                disabled={savingGoal}
                className="px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {user
                  ? savingGoal
                    ? 'Saving...'
                    : 'Save & Match'
                  : 'Save Draft'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Pairing Split: Active Collaborative Sessions + Compatible Matches */}
      {loading ? (
        <div className="py-6 text-center text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
          Loading Study Buddy matches...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Study Pairs */}
          <div className="lg:col-span-6 space-y-3">
            <h4 className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Active Study Buddy Sessions ({board.activePairs.length})
            </h4>

            {board.activePairs.length === 0 ? (
              <div className="p-5 rounded-md border border-dashed border-[#D6D2C7] dark:border-[#32352E] bg-[#FAF9F5] dark:bg-[#151714] space-y-2">
                <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  No active Study Buddy session yet
                </p>
                <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                  {user
                    ? 'Select a compatible student from the matches list to start a shared question goal and exchange study check-ins.'
                    : 'Sign in with Google and save your learning goal to pair with a classmate for collaborative practice.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {board.activePairs.map((pair) => {
                  const combinedSolved = pair.mySessionSolved + pair.partnerSessionSolved;
                  const pct = Math.min(
                    100,
                    Math.round((combinedSolved / Math.max(1, pair.sharedTargetQuestions)) * 100)
                  );
                  const isBusy = busyPairId === pair.pairId;

                  return (
                    <article
                      key={pair.pairId}
                      className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#57564F] dark:text-[#A3A095]">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              Paired with {pair.partnerName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{DOMAIN_META[pair.focusDomain].shortName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{STUDY_WINDOW_LABELS[pair.studyWindow]}</span>
                          </div>
                          <h5 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {pair.sessionTitle}
                          </h5>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onStartDomainTest(pair.focusDomain)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Practice
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleEndPair(pair.pairId)}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:text-rose-700 dark:hover:text-rose-400 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            End
                          </button>
                        </div>
                      </div>

                      {/* Collaborative Progress */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <span className="text-[#57564F] dark:text-[#A3A095]">
                            Shared session:{' '}
                            <strong className="text-[#18181B] dark:text-[#F3F1EA]">
                              {combinedSolved} / {pair.sharedTargetQuestions} Qs
                            </strong>{' '}
                            (You {pair.mySessionSolved} · {pair.partnerName} {pair.partnerSessionSolved})
                          </span>
                          <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#134E4A] dark:bg-[#2DD4BF] rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(pct, combinedSolved > 0 ? 4 : 0)}%` }}
                          />
                        </div>
                      </div>

                      {/* Collaborative Check-In Notes */}
                      <div className="pt-3 border-t border-[#E5E2D9] dark:border-[#262924] space-y-2.5">
                        <form
                          onSubmit={(e) => void handlePostCheckin(pair.pairId, e)}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            maxLength={200}
                            value={checkinDrafts[pair.pairId] ?? ''}
                            onChange={(e) =>
                              setCheckinDrafts((prev) => ({
                                ...prev,
                                [pair.pairId]: e.target.value,
                              }))
                            }
                            placeholder="Share a quick goal check-in or topic tip..."
                            className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80]"
                          />
                          <button
                            type="submit"
                            disabled={isBusy || !(checkinDrafts[pair.pairId] ?? '').trim()}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" aria-hidden="true" />
                            Post
                          </button>
                        </form>

                        {pair.notes.length > 0 && (
                          <ul className="divide-y divide-[#EAE7DF] dark:divide-[#262924]">
                            {pair.notes.slice(0, 3).map((note) => (
                              <li key={note.id} className="py-1.5 text-xs flex items-baseline gap-2">
                                <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF] shrink-0">
                                  {note.isMine ? 'You' : note.authorName}:
                                </span>
                                <span className="text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
                                  {note.message}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Goal-Matched Study Buddy Candidates */}
          <div className="lg:col-span-6 space-y-3">
            <h4 className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">
              Compatible Study Buddies ({board.candidates.length})
            </h4>

            {board.candidates.length === 0 ? (
              <div className="p-5 rounded-md border border-dashed border-[#D6D2C7] dark:border-[#32352E] bg-[#FAF9F5] dark:bg-[#151714] space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  <Users className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>No other opted-in classmates available yet</span>
                </div>
                <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                  Your study goal is ready. Share your invite link above with a classmate or study
                  group so they can set their goal and appear here ranked by match percentage.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE5] dark:divide-[#262924] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md bg-white dark:bg-[#191B17]">
                {board.candidates.map((candidate) => {
                  const isBusy = busyProfileId === candidate.profileId;
                  return (
                    <div
                      key={candidate.profileId}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {candidate.displayName}
                          </span>
                          <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                            ·
                          </span>
                          <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                            {candidate.matchScore}% goal match
                          </span>
                          <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                            ·
                          </span>
                          <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                            {candidate.weeklySolved} Qs this week
                          </span>
                        </div>

                        <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                          {candidate.matchReasons.join(' · ')}
                        </p>

                        {candidate.studyNote && (
                          <p className="text-xs text-[#3F3E38] dark:text-[#D6D3C8] italic">
                            “{candidate.studyNote}”
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isBusy || candidate.pairStatus === 'paired'}
                        onClick={() =>
                          void handlePairWithCandidate(
                            candidate.profileId,
                            candidate.weeklyTarget
                          )
                        }
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          candidate.pairStatus === 'paired'
                            ? 'bg-[#CCFBF1]/70 dark:bg-[#115E59]/60 text-[#134E4A] dark:text-[#CCFBF1] border-[#5EEAD4] dark:border-[#0F766E] cursor-default'
                            : 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] border-[#18181B] dark:border-[#EDEAE2] hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF]'
                        }`}
                      >
                        {isBusy
                          ? 'Pairing...'
                          : candidate.pairStatus === 'paired'
                            ? 'Paired'
                            : user
                              ? 'Pair for Session'
                              : 'Sign In to Pair'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
