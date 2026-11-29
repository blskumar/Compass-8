import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CalendarRange, Compass, Timer } from 'lucide-react';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import { useMentor } from '../context/MentorContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { getDomainMetrics, getWeakestDomain } from '../utils/storage';
import { evaluateBadges } from '../utils/badges';
import { CombinedClassStudio } from './CombinedClassStudio';
import { ConceptFocusRequest, ConceptLibrary } from './ConceptLibrary';
import { CommunityChallengeBoard } from './CommunityChallengeBoard';
import { CommunityTipsSection } from './CommunityTipsSection';
import { DailyGoalModule } from './DailyGoalModule';
import { DailyStreakCounter } from './DailyStreakCounter';
import { DailyWisdomWidget } from './DailyWisdomWidget';
import { DidYouKnowCard } from './DidYouKnowCard';
import { FocusStreaksCard } from './FocusStreaksCard';
import { InspirationalMilestonesCard } from './InspirationalMilestonesCard';
import { DraftingRule, Reveal } from './Reveal';
import { QuickConceptSearchBar } from './QuickConceptSearchBar';
import { QuickStudySection } from './QuickStudySection';
import { QuickSubjectsNav } from './QuickSubjectsNav';
import { SpacedRepetitionModule } from './SpacedRepetitionModule';
import { SyllabusExplorer } from './SyllabusExplorer';
import { WeeklyGoalsWidget } from './WeeklyGoalsWidget';
import { WeeklyRoadmapModule } from './WeeklyRoadmapModule';
import { OverviewSubjectFilter } from '../utils/quickSubjects';

interface OverviewViewProps {
  progress: StudentProgress;
  userId?: string | null;
  conceptFocusRequest?: ConceptFocusRequest | null;
  onStartDiagnostic: () => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartSprint: () => void;
  onOpenLab: (domain?: DomainId) => void;
  onOpenWeeklyRecap?: () => void;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];
const HERO_IMAGE_PATH = '/src/assets/images/hero_aptitude_studio_1795332271669.jpg';

export function OverviewView({
  progress,
  userId,
  conceptFocusRequest,
  onStartDiagnostic,
  onStartDomainTest,
  onStartSprint,
  onOpenLab,
  onOpenWeeklyRecap,
}: OverviewViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [localConceptFocus, setLocalConceptFocus] = useState<ConceptFocusRequest | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<OverviewSubjectFilter>('all');
  const { activeClass } = useClassTrack();
  const classMeta = CLASS_TRACKS[activeClass];
  const { mentorMode, toggleMentorMode } = useMentor();

  const isSubjectFiltered = selectedSubject !== 'all';
  const visibleDomains: DomainId[] = isSubjectFiltered ? [selectedSubject] : DOMAIN_ORDER;

  const handleInspectConcept = (conceptId: string, domain: DomainId) => {
    if (selectedSubject !== 'all' && selectedSubject !== domain) {
      setSelectedSubject(domain);
    }
    setLocalConceptFocus({ conceptId, domain, nonce: Date.now() });
  };

  const activeConceptFocus =
    localConceptFocus &&
    (!conceptFocusRequest || localConceptFocus.nonce >= conceptFocusRequest.nonce)
      ? localConceptFocus
      : conceptFocusRequest;

  const overallAccuracy =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : null;

  const weakestDomain = getWeakestDomain(progress);
  const allBadges = evaluateBadges(progress);
  const unlockedBadgesCount = allBadges.filter((b) => b.unlocked).length;

  const renderAptitudePillarsSection = () => (
    <section className="space-y-6">
      <Reveal immediate={isSubjectFiltered} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            {isSubjectFiltered
              ? `${classMeta.shortLabel} · ${DOMAIN_META[selectedSubject].name}`
              : `Four ${classMeta.shortLabel} Aptitude Pillars`}
          </h2>
          <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            {isSubjectFiltered
              ? DOMAIN_META[selectedSubject].tagline
              : classMeta.targetOutcome}
          </p>
        </div>
        {(!isSubjectFiltered || selectedSubject === 'mental') && (
          <button
            type="button"
            onClick={onStartSprint}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Timer className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
            Try 90s Mental Sprint
          </button>
        )}
      </Reveal>

      <Reveal immediate={isSubjectFiltered} delay={0.04}>
        <div
          className={`bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg grid grid-cols-1 ${
            isSubjectFiltered
              ? ''
              : 'md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E8E5DC] dark:divide-[#282B25]'
          } overflow-hidden`}
        >
          {visibleDomains.map((domainId, index) => {
            const meta = DOMAIN_META[domainId];
            const stats = getDomainMetrics(progress, domainId);
            const classTopics = classMeta.domainSyllabus[domainId];
            const pillarIndex = DOMAIN_ORDER.indexOf(domainId);
            const hasBorderTop =
              !isSubjectFiltered && index >= 2
                ? 'md:border-t md:border-[#E8E5DC] dark:md:border-[#282B25]'
                : '';

            return (
              <div
                key={domainId}
                className={`p-7 flex flex-col justify-between gap-6 transition-colors hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C] ${hasBorderTop}`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-2xl font-medium text-[#134E4A]/45 dark:text-[#2DD4BF]/45 tabular-nums">
                      0{pillarIndex + 1}
                    </span>
                    <span className="font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
                      {stats.accuracy !== null
                        ? `${stats.accuracy}% accuracy · ${stats.avgSeconds}s avg`
                        : 'Ready for baseline'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      {meta.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                      {meta.tagline}
                    </p>
                  </div>

                  {stats.accuracy !== null && (
                    <div className="w-full h-1 bg-[#EFECE5] dark:bg-[#2A2D27] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.max(6, stats.accuracy)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full bg-[#134E4A] dark:bg-[#2DD4BF] rounded-full"
                      />
                    </div>
                  )}

                  <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                    {classTopics.join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onStartDomainTest(domainId)}
                    className="px-4 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Practice {meta.shortName}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLab(domainId)}
                    className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Open {meta.labTitle} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-16 sm:space-y-20">
      <div className="space-y-6">
        {/* Global Quick Concept Search Bar */}
        <QuickConceptSearchBar
          onSelectConcept={handleInspectConcept}
          onOpenLab={onOpenLab}
        />

        {/* Quick Subjects Instant Dashboard Filter Bar */}
        <QuickSubjectsNav
          progress={progress}
          selectedSubject={selectedSubject}
          onSelectSubject={setSelectedSubject}
          onStartDomainTest={onStartDomainTest}
          onOpenLab={(domain) => onOpenLab(domain)}
        />

        {/* Hero Section: Editorial Monograph 2-Column Split (shown in All Subjects overview) */}
        {!isSubjectFiltered && (
          <section className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <Reveal immediate yOffset={12} className="lg:col-span-6 flex flex-col justify-between py-1">
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
              <span className="text-[#134E4A] dark:text-[#2DD4BF] font-semibold">
                {classMeta.badgeText}
              </span>
              <span aria-hidden="true">·</span>
              <span>Aptitude, Logic &amp; Quantitative Practice</span>
            </div>

            <h1 className="font-display text-4xl sm:text-[3.25rem] font-semibold tracking-tight text-[#18181B] dark:text-[#F3F1EA] leading-[1.08] [text-wrap:balance]">
              {classMeta.heroTitle}
            </h1>

            <p className="text-base text-[#52524E] dark:text-[#B8B5AA] leading-relaxed max-w-lg">
              {classMeta.heroSubtitle}
            </p>
          </div>

          <div className="pt-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                Start Adaptive Diagnostic
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLab()}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                Open Concept Labs
              </button>
            </div>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              12 adaptive questions · ~5 minutes · instant mental shortcuts &amp; parent PDF summary
            </p>

            <div className="pt-4 border-t border-[#E5E2D9] dark:border-[#262924] flex items-center justify-between gap-4">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Mentor Mode
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span
                    className={`font-medium ${
                      mentorMode
                        ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                        : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                    }`}
                  >
                    {mentorMode ? 'Active in Skill Lab' : 'Off'}
                  </span>
                </div>
                <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                  Subtle hints and step-by-step logic for challenging Skill Lab questions.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={mentorMode}
                aria-label="Toggle Mentor Mode"
                onClick={toggleMentorMode}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  mentorMode
                    ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#134E4A] dark:border-[#0F766E]'
                    : 'bg-[#E5E2D9] dark:bg-[#2C2F29] border-[#D6D2C7] dark:border-[#3A3E36]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    mentorMode ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </Reveal>

        {/* Right Editorial Plate */}
        <Reveal immediate delay={0.08} yOffset={14} className="lg:col-span-6 flex flex-col">
          <figure className="flex-1 flex flex-col">
            <div className="flex-1 min-h-[280px] sm:min-h-[350px] rounded-lg overflow-hidden border border-[#DEDAD0] dark:border-[#2C2F29] bg-white dark:bg-[#191B17]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Drafting compass, optical glass prism, cobalt icosahedron, and brass meridian instrument resting on gridded paper"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover transition-transform duration-700 hover:scale-[1.015] dark:brightness-[0.86] dark:contrast-[1.06]"
                />
              ) : (
                <div className="w-full h-full min-h-[300px] paper-grid bg-[#F2F0E9] dark:bg-[#191B17] flex flex-col items-center justify-center p-8 text-center">
                  <Compass className="w-11 h-11 text-[#134E4A] dark:text-[#2DD4BF] mb-3" />
                  <p className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    ScholarQuest Study Studio
                  </p>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095] mt-1">
                    Classes 6–10 · Mathematics · Mental Ability · Science · Social Analysis
                  </p>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
              <span>Plate 01 — Quantitative, optical &amp; geographic instruments</span>
              <span className="font-mono tabular-nums">Classes 6–10 · 4 Pillars</span>
            </figcaption>
          </figure>
        </Reveal>
          </section>
        )}
      </div>

      {/* Focused Subject Pillar surfaced immediately when filtering by a specific subject */}
      {isSubjectFiltered && renderAptitudePillarsSection()}

      {/* Full-Width Progress Summary & Daily Streak Strip (All Subjects view) */}
      {!isSubjectFiltered && (
        <section aria-label="Student progress snapshot and daily streak" className="space-y-6">
        <DraftingRule />
        {onOpenWeeklyRecap && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
              Progress Snapshot <span aria-hidden="true">·</span> Cumulative mastery &amp; 7-day
              rhythm
            </p>
            <button
              type="button"
              onClick={onOpenWeeklyRecap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#FAF9F5] dark:hover:bg-[#1E211C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarRange className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Weekly Activity Recap
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Progress Summary Metrics */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            <Reveal delay={0}>
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Questions Solved</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {progress.totalSolved}
              </p>
              <p className="mt-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                {progress.sessions.length} {progress.sessions.length === 1 ? 'session' : 'sessions'} logged
              </p>
            </Reveal>

            <Reveal delay={0.05}>
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Overall Accuracy</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {overallAccuracy !== null ? `${overallAccuracy}%` : '—'}
              </p>
              <p className="mt-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                {overallAccuracy !== null
                  ? 'Across tested syllabus topics'
                  : 'Take diagnostic to measure'}
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Badges Earned</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                {unlockedBadgesCount}/{allBadges.length}
              </p>
              <p className="mt-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                {progress.bestSprintScore > 0
                  ? `Best 90s sprint: ${progress.bestSprintScore} solved`
                  : 'Earn badges by mastering domains'}
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <p className="text-xs font-medium text-[#6B6A62] dark:text-[#8D8A7F]">Recommended Focus</p>
              <p className="mt-1.5 font-display text-xl font-semibold text-[#134E4A] dark:text-[#2DD4BF] truncate">
                {weakestDomain ? DOMAIN_META[weakestDomain].shortName : 'Full Diagnostic'}
              </p>
              <p className="mt-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                {weakestDomain ? 'Priority domain for revision' : 'Establish your baseline first'}
              </p>
            </Reveal>
          </div>

          {/* Daily Streak Counter Alongside Progress Summary */}
          <Reveal
            delay={0.18}
            className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E5E2D9] dark:border-[#262924] pt-6 lg:pt-0 lg:pl-7"
          >
            <DailyStreakCounter
              progress={progress}
              onStartDiagnostic={onStartDiagnostic}
              onStartSprint={onStartSprint}
            />
          </Reveal>
        </div>
        <DraftingRule />
      </section>
      )}

      {/* Interactive Combined Class Studio (featured at top when Combined Prep is selected) */}
      {!isSubjectFiltered && activeClass === 'combined' && (
        <Reveal yOffset={14}>
          <CombinedClassStudio
            progress={progress}
            onStartCombinedDiagnostic={onStartDiagnostic}
            onStartDomainTest={onStartDomainTest}
            onOpenLab={onOpenLab}
            onInspectConcept={handleInspectConcept}
          />
        </Reveal>
      )}

      {/* Quick Study — Urgent Weak-Area Topics (filtered by active subject) */}
      <Reveal immediate={isSubjectFiltered} yOffset={14}>
        <QuickStudySection
          progress={progress}
          selectedSubject={selectedSubject}
          onStartDomainTest={onStartDomainTest}
          onInspectConcept={handleInspectConcept}
        />
      </Reveal>

      {/* General Cross-Subject Rhythm & Habit Widgets (shown in All Subjects overview) */}
      {!isSubjectFiltered && (
        <>
          {/* Daily Wisdom — 24-Hour Rotating Learning & Growth Quote */}
          <Reveal yOffset={14}>
            <DailyWisdomWidget />
          </Reveal>

          {/* Daily Question Target & Progress Tracker */}
          <Reveal yOffset={14}>
            <DailyGoalModule
              progress={progress}
              userId={userId}
              onStartDiagnostic={onStartDiagnostic}
              onStartSprint={onStartSprint}
            />
          </Reveal>

          {/* Weekly Goals — Session Target Progress Circle */}
          <Reveal yOffset={14}>
            <WeeklyGoalsWidget
              progress={progress}
              userId={userId}
              onStartDiagnostic={onStartDiagnostic}
              onStartSprint={onStartSprint}
              onOpenWeeklyRecap={onOpenWeeklyRecap}
            />
          </Reveal>

          {/* Focus Streaks — Consecutive Daily Session Tracker */}
          <Reveal yOffset={14}>
            <FocusStreaksCard
              progress={progress}
              onStartDiagnostic={onStartDiagnostic}
              onStartSprint={onStartSprint}
            />
          </Reveal>

          {/* Inspirational Milestones — Proficiency Goal Circular Tracker */}
          <Reveal yOffset={14}>
            <InspirationalMilestonesCard
              progress={progress}
              onStartDiagnostic={onStartDiagnostic}
              onOpenLab={() => onOpenLab()}
            />
          </Reveal>

          {/* Personalized Weekly Study Roadmap */}
          <Reveal yOffset={14}>
            <WeeklyRoadmapModule
              progress={progress}
              userId={userId}
              onReviewConcept={handleInspectConcept}
              onStartDomainTest={onStartDomainTest}
              onStartDiagnostic={onStartDiagnostic}
              onStartSprint={onStartSprint}
              onOpenLab={onOpenLab}
            />
          </Reveal>
        </>
      )}

      {/* Spaced Repetition Review Queue (filtered by active subject) */}
      <Reveal yOffset={14}>
        <SpacedRepetitionModule
          progress={progress}
          selectedSubject={selectedSubject}
          onReviewConcept={handleInspectConcept}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
        />
      </Reveal>

      {/* Community Challenge Board (filtered by active subject) */}
      <Reveal yOffset={14}>
        <CommunityChallengeBoard
          progress={progress}
          selectedSubject={selectedSubject}
          onStartDomainTest={onStartDomainTest}
        />
      </Reveal>

      {/* Community Tips & Quick Tricks (Math & Science Hacks — hidden when Social/Mental filter is active) */}
      {(selectedSubject === 'all' ||
        selectedSubject === 'math' ||
        selectedSubject === 'science') && (
        <Reveal yOffset={14}>
          <CommunityTipsSection
            selectedSubject={selectedSubject}
            onOpenConcept={handleInspectConcept}
          />
        </Reveal>
      )}

      {/* Curated "Did you know?" Editorial Note (filtered by active subject) */}
      <Reveal yOffset={14}>
        <DidYouKnowCard
          selectedSubject={selectedSubject}
          onStartDomainTest={onStartDomainTest}
          onOpenLab={onOpenLab}
        />
      </Reveal>

      {/* Four Aptitude Pillars — Architectural 2x2 Ledger Grid (All Subjects view) */}
      {!isSubjectFiltered && renderAptitudePillarsSection()}

      {/* Combined Interactive Studio accessible when inspecting individual classes */}
      {!isSubjectFiltered && activeClass !== 'combined' && (
        <Reveal yOffset={14}>
          <CombinedClassStudio
            progress={progress}
            onStartCombinedDiagnostic={onStartDiagnostic}
            onStartDomainTest={onStartDomainTest}
            onOpenLab={onOpenLab}
            onInspectConcept={handleInspectConcept}
          />
        </Reveal>
      )}

      {/* Syllabus Explorer — Grades 6 to 10 Curriculum Progression (filtered by active subject) */}
      <Reveal yOffset={14}>
        <SyllabusExplorer
          progress={progress}
          selectedSubject={selectedSubject}
          onInspectConcept={handleInspectConcept}
          onStartDomainTest={onStartDomainTest}
          onOpenLab={onOpenLab}
        />
      </Reveal>

      {/* Concept Library — Quick-Reference Cheat Sheets (filtered by active subject) */}
      <Reveal yOffset={14}>
        <ConceptLibrary
          progress={progress}
          selectedSubject={selectedSubject}
          focusRequest={activeConceptFocus}
          onStartDomainTest={onStartDomainTest}
          onOpenLab={onOpenLab}
        />
      </Reveal>

      {/* Editorial 3-Step Method with Staggered Scroll Reveals (All Subjects view) */}
      {!isSubjectFiltered && (
        <section className="space-y-8">
          <DraftingRule />
          <Reveal className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              How ScholarQuest Builds Quantitative Fluency
            </h2>
            <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
              Every diagnostic connects directly to interactive visual exploration and timed mental
              speed drills across NCERT Classes 6, 7, 8, 9, and 10.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <Reveal delay={0} className="space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#B45309] dark:text-[#F59E0B]">
                01 · Adaptive Diagnosis
              </p>
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Speed &amp; Accuracy Mapping
              </h3>
              <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                Questions adapt across Foundation, Grade Core, and Olympiad levels while measuring
                both accuracy and seconds per problem to pinpoint whether a topic needs concept review
                or faster mental execution.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#B45309] dark:text-[#F59E0B]">
                02 · Visual Concept Labs
              </p>
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Manipulate Formulas Directly
              </h3>
              <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                Adjust alloy ratios, inspect first and second sequence differences, compress contact
                area under force to observe Pascal pressure, and sweep longitude across Greenwich and
                Indian Standard Time.
              </p>
            </Reveal>

            <Reveal delay={0.16} className="space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#B45309] dark:text-[#F59E0B]">
                03 · Shortcuts &amp; Mastery
              </p>
              <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Track Growth &amp; Share Reports
              </h3>
              <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                Unlock milestone badges for perfect domain scores and 5-day study streaks, reinforce
                mental tricks in 90-second sprints, and export a clean A4 mastery PDF for parents or
                teachers.
              </p>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
}
