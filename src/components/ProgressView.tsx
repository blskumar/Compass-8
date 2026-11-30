import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Clock,
  FileDown,
  Lock,
  LogIn,
  LogOut,
  Printer,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { ClassTrackId, DOMAIN_META, DomainId, SkillAxis, StudentProgress } from '../types/aptitude';
import { classifyQuadrant, getAxisScores } from '../utils/storage';
import { getAllTopicCatalog } from '../data/questionEngine';
import { getConceptSheetsForClass } from '../data/multiClassConcepts';
import { CLASS_TRACKS, getGradeReadinessSummaries } from '../data/syllabusCatalog';
import { generateMasteryPdfReport } from '../utils/pdfReport';
import { analyzeKnowledgeGaps } from '../utils/knowledgeGaps';
import {
  BadgeActionTarget,
  BadgeCategory,
  BadgeStatus,
  DOMAIN_EXPERT_MIN_ATTEMPTS,
  evaluateBadges,
  evaluateCoreBadges,
  evaluateDomainExpertBadges,
  getNextClosestBadge,
} from '../utils/badges';
import { useAuth } from '../context/AuthContext';
import { useClassTrack } from '../context/ClassContext';
import {
  AvatarConfig,
  getEvolutionStage,
  loadAvatarConfig,
  sanitizeAvatarConfig,
} from '../utils/avatarCustomizer';
import { AvatarCustomizerModule } from './AvatarCustomizerModule';
import { AvatarPortrait } from './AvatarPortrait';
import { BadgeSeal } from './BadgeSeal';
import { DailyStreakTracker } from './DailyStreakTracker';
import { DomainHeatmap } from './DomainHeatmap';
import { DomainKnowledgeSummary } from './DomainKnowledgeSummary';
import { DomainProficiencyRadar } from './DomainProficiencyRadar';
import { KnowledgeCheckpointHistory } from './KnowledgeCheckpointHistory';
import { LearningJournalModule } from './LearningJournalModule';
import { LearningVelocityModule } from './LearningVelocityModule';
import { Reveal } from './Reveal';
import { StudyConsistencyHeatmap } from './StudyConsistencyHeatmap';
import { StudyHistoryTimeline } from './StudyHistoryTimeline';
import { SubjectMasteryHeatmap } from './SubjectMasteryHeatmap';
import { KnowledgeCheckpointRecord } from '../utils/checkpointHistory';

interface ProgressViewProps {
  progress: StudentProgress;
  checkpointHistory?: KnowledgeCheckpointRecord[];
  userId?: string | null;
  studentName: string;
  syncNotice: string | null;
  onStudentNameChange: (name: string) => void;
  onPersistStudentName: (name: string) => Promise<void>;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
  onStartSprint?: () => void;
  onOpenLab?: (domain: DomainId) => void;
  onRefreshConcept?: (conceptId: string, domain: DomainId) => void;
  onTakeCheckpoint?: (domain?: DomainId) => void;
  onResetProgress: () => void;
  onOpenWeeklyRecap?: () => void;
}

const AXIS_LABELS: { key: SkillAxis; label: string }[] = [
  { key: 'quantitative', label: 'Quant Math' },
  { key: 'geometryAlgebra', label: 'Algebra & Geo' },
  { key: 'logicalPatterns', label: 'Logic Patterns' },
  { key: 'mentalSpeed', label: 'Mental Speed' },
  { key: 'scientificInquiry', label: 'Science Inquiry' },
  { key: 'socialData', label: 'Social & Data' },
];

function AptitudeRadarChart({
  scores,
}: {
  scores: Record<SkillAxis, { score: number; attempts: number }>;
}) {
  const cx = 160;
  const cy = 150;
  const maxR = 96;
  const rings = [25, 50, 75, 100];

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / AXIS_LABELS.length - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPoints = AXIS_LABELS.map((axis, idx) => {
    const val = Math.max(8, scores[axis.key].score);
    return getPoint(idx, val);
  });

  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox="0 0 320 300"
      className="w-full max-w-[340px] mx-auto overflow-visible"
      role="img"
      aria-label="Six-axis aptitude radar chart"
    >
      {rings.map((ring) => {
        const pts = AXIS_LABELS.map((_, idx) => getPoint(idx, ring))
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            className="stroke-[#E5E2D9] dark:stroke-[#2E312B]"
            strokeWidth="1"
          />
        );
      })}

      {AXIS_LABELS.map((axis, idx) => {
        const end = getPoint(idx, 100);
        const labelPt = getPoint(idx, 124);
        const val = scores[axis.key].score;
        return (
          <g key={axis.key}>
            <line
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              className="stroke-[#E5E2D9] dark:stroke-[#2E312B]"
              strokeWidth="1"
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[#3F3E38] dark:fill-[#D6D3C8] text-[10px] font-semibold"
            >
              {axis.label}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 12}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[10px] font-semibold"
            >
              {scores[axis.key].attempts > 0 ? `${val}%` : '—'}
            </text>
          </g>
        );
      })}

      <motion.polygon
        initial={{ opacity: 0, scale: 0.72 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        points={polygonStr}
        className="fill-[#134E4A]/16 dark:fill-[#2DD4BF]/20 stroke-[#134E4A] dark:stroke-[#2DD4BF]"
        strokeWidth="2"
      />
      {dataPoints.map((pt, idx) => (
        <motion.circle
          key={idx}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: 0.25 + idx * 0.04 }}
          cx={pt.x}
          cy={pt.y}
          r="3.5"
          className="fill-[#134E4A] dark:fill-[#2DD4BF]"
        />
      ))}
    </svg>
  );
}

export function ProgressView({
  progress,
  checkpointHistory = [],
  userId,
  studentName,
  syncNotice,
  onStudentNameChange,
  onPersistStudentName,
  onStartDomainTest,
  onStartDiagnostic,
  onStartSprint,
  onOpenLab,
  onRefreshConcept,
  onTakeCheckpoint,
  onResetProgress,
  onOpenWeeklyRecap,
}: ProgressViewProps) {
  const { user, authLoading, authError, signInWithGoogle, signOutUser } = useAuth();
  const { activeClass, combinedGrades } = useClassTrack();
  const [filterDomain, setFilterDomain] = useState<'all' | DomainId>('all');
  const [matrixClassFilter, setMatrixClassFilter] = useState<ClassTrackId>(() => activeClass);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [badgeCategory, setBadgeCategory] = useState<'all' | BadgeCategory>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(() => loadAvatarConfig(userId));

  useEffect(() => {
    setAvatarConfig(loadAvatarConfig(userId));
  }, [userId]);

  useEffect(() => {
    setMatrixClassFilter(activeClass);
  }, [activeClass]);

  const axisScores = getAxisScores(progress);
  const catalog = getAllTopicCatalog(matrixClassFilter);
  const gradeSummaries = getGradeReadinessSummaries(progress);
  const knowledgeGaps = analyzeKnowledgeGaps(progress, 6, {
    classTrack: matrixClassFilter,
    combinedGrades,
  });
  const badges = evaluateBadges(progress);
  const coreBadges = evaluateCoreBadges(progress);
  const domainExpertBadges = evaluateDomainExpertBadges(progress);
  const sortedDomainExpertBadges = [...domainExpertBadges].sort(
    (a, b) => Number(b.unlocked) - Number(a.unlocked)
  );
  const domainExpertUnlockedCount = domainExpertBadges.filter((b) => b.unlocked).length;

  const unlockedBadgeIds = new Set(badges.filter((b) => b.unlocked).map((b) => b.id));
  const unlockedCount = unlockedBadgeIds.size;
  const avatarStage = getEvolutionStage(unlockedCount);
  const activeAvatarConfig = sanitizeAvatarConfig(avatarConfig, unlockedBadgeIds);
  const completionPct = Math.round((unlockedCount / Math.max(1, badges.length)) * 100);
  const closestBadge = getNextClosestBadge(badges);

  const filterByStatus = (list: BadgeStatus[]) =>
    list.filter((b) =>
      badgeFilter === 'all' ? true : badgeFilter === 'unlocked' ? b.unlocked : !b.unlocked
    );

  const filteredPrimaryBadges =
    badgeCategory === 'all'
      ? filterByStatus(coreBadges)
      : badgeCategory === 'Domain Expert'
        ? filterByStatus(sortedDomainExpertBadges)
        : filterByStatus(badges.filter((b) => b.category === badgeCategory));

  const filteredDomainExpertSection =
    badgeCategory === 'all' ? filterByStatus(sortedDomainExpertBadges) : [];

  const filteredBadges =
    badgeCategory === 'all'
      ? [...filteredPrimaryBadges, ...filteredDomainExpertSection]
      : filteredPrimaryBadges;

  const handleBadgeAction = (target: BadgeActionTarget) => {
    if (target.type === 'domain') {
      onStartDomainTest(target.domain);
    } else if (target.type === 'sprint') {
      if (onStartSprint) {
        onStartSprint();
      } else {
        onStartDiagnostic();
      }
    } else {
      onStartDiagnostic();
    }
  };

  const filteredCatalog =
    filterDomain === 'all' ? catalog : catalog.filter((c) => c.domain === filterDomain);

  const handleNameChange = (value: string) => {
    onStudentNameChange(value);
    setExportStatus({ type: 'idle', message: '' });
  };

  const handleDownloadPdf = () => {
    void onPersistStudentName(studentName);
    try {
      const filename = generateMasteryPdfReport(progress, {
        studentName,
        classTrack: matrixClassFilter,
        combinedGrades,
      });
      setExportStatus({
        type: 'success',
        message: `Saved ${filename}`,
      });
    } catch {
      setExportStatus({
        type: 'error',
        message: 'Could not generate the PDF report. Please try again.',
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DEDAD0] dark:border-[#2C2F29]">
        <div className="flex items-start gap-4">
          <AvatarPortrait
            config={activeAvatarConfig}
            stageLevel={avatarStage.level}
            size="sm"
            label={`Profile avatar — Stage ${avatarStage.level} ${avatarStage.name}`}
          />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              Student Record &amp; Milestones · Stage {avatarStage.level}: {avatarStage.name}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Mastery Profile &amp; Growth Tracker
            </h1>
            <p className="text-sm sm:text-base text-[#57564F] dark:text-[#A3A095] max-w-2xl">
              Monitor accuracy, solving pace, earned milestone badges, and syllabus coverage across
              all four {CLASS_TRACKS[activeClass].shortLabel} aptitude domains.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!authLoading &&
            (user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign Out ({user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Account'})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
                Sign In to Save Progress
              </button>
            ))}

          {onOpenWeeklyRecap && (
            <button
              type="button"
              onClick={onOpenWeeklyRecap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#FAF9F5] dark:hover:bg-[#1E211C] transition-colors whitespace-nowrap cursor-pointer"
            >
              <CalendarRange className="w-3.5 h-3.5" aria-hidden="true" />
              Weekly Recap
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowExportPanel((v) => !v);
              setExportStatus({ type: 'idle', message: '' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            {showExportPanel ? 'Close Export' : 'Export Learning Report'}
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 rounded-md px-3 py-1.5">
              <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                Clear all progress?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-700 rounded hover:bg-rose-800 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {(authError || syncNotice) && (
        <div className="p-3.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-950 dark:text-amber-200">
          {authError || syncNotice}
        </div>
      )}

      {/* Shareable Parent / Teacher Learning Report Panel */}
      {showExportPanel && (
        <section
          aria-label="Export learning report summary"
          className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Printable Learning &amp; Mastery Report
              </h2>
              <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                Compiles recent metrics ({progress.totalSolved} solved · {progress.sessions.length}{' '}
                sessions · {progress.streakDays}d streak) and{' '}
                <strong className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  {unlockedCount} of {badges.length} earned badges
                </strong>{' '}
                into a clean A4 PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="pdf-student-name" className="sr-only">
                Student Name (optional)
              </label>
              <input
                id="pdf-student-name"
                type="text"
                value={studentName}
                onChange={(e) => handleNameChange(e.target.value)}
                onBlur={() => void onPersistStudentName(studentName)}
                placeholder="Student name (optional)"
                maxLength={60}
                className="w-52 px-3 py-2 text-sm bg-[#F7F6F2] dark:bg-[#131512] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:bg-white dark:focus:bg-[#191B17] focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
              />
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print View
              </button>
            </div>
          </div>

          {exportStatus.type === 'success' && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {exportStatus.message}
            </p>
          )}
          {exportStatus.type === 'error' && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
              {exportStatus.message}
            </p>
          )}
        </section>
      )}

      {/* Top Row: Radar Chart + Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Six-Dimension Aptitude Radar
            </h2>
            <span className="text-xs font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {progress.totalSolved} solved
            </span>
          </div>
          <AptitudeRadarChart scores={axisScores} />
          {progress.totalSolved === 0 && (
            <div className="text-center pt-2">
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mb-3">
                Complete a diagnostic to plot your live aptitude balance across all 6 axes.
              </p>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] cursor-pointer"
              >
                Take First Diagnostic
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Recent Assessment Sessions
            </h2>
            <span className="text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
              Current Streak:{' '}
              <strong className="font-mono text-[#18181B] dark:text-[#F3F1EA]">
                {progress.streakDays}d
              </strong>
              {' · '}
              Best 90s Sprint:{' '}
              <strong className="font-mono text-[#18181B] dark:text-[#F3F1EA]">
                {progress.bestSprintScore}
              </strong>
            </span>
          </div>

          {progress.sessions.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-dashed border-[#D6D2C7] dark:border-[#32352E] rounded-md bg-[#FAF9F5] dark:bg-[#151714]">
              <TrendingUp className="w-7 h-7 text-[#8C8A80] dark:text-[#78756C] mx-auto" />
              <p className="text-sm font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
                No sessions recorded yet
              </p>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] max-w-sm mx-auto">
                Start a 12-question adaptive diagnostic or a 90-second mental sprint to log your
                baseline speed and accuracy.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EFECE5] dark:divide-[#262924]">
              {progress.sessions.slice(0, 6).map((sess) => {
                const dateLabel = new Date(sess.timestamp).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });
                const title =
                  sess.mode === 'diagnostic'
                    ? 'Full 4-Subject Diagnostic'
                    : sess.mode === 'sprint'
                      ? '90-Second Mental Sprint'
                      : `${sess.focusDomain ? DOMAIN_META[sess.focusDomain].shortName : 'Domain'} Drill`;
                return (
                  <div
                    key={sess.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#18181B] dark:text-[#F3F1EA]">{title}</p>
                      <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                        {dateLabel} · {sess.correctCount}/{sess.totalQuestions} correct ·{' '}
                        {sess.avgSeconds}s avg
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                      {sess.accuracy}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Domain Knowledge Summary (Recent Test Narrative) */}
      <Reveal yOffset={12}>
        <DomainKnowledgeSummary
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
          onRefreshConcept={onRefreshConcept}
        />
      </Reveal>

      {/* Four-Domain Proficiency Radar (Recharts) */}
      <Reveal yOffset={12}>
        <DomainProficiencyRadar
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
        />
      </Reveal>

      {/* Learning Velocity & Domain Mastery Forecast */}
      <Reveal yOffset={12}>
        <LearningVelocityModule
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
        />
      </Reveal>

      {/* Domain Study Intensity Heatmap (Cold Spots Grid) */}
      <Reveal yOffset={12}>
        <DomainHeatmap
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onRefreshConcept={onRefreshConcept}
        />
      </Reveal>

      {/* Subject Mastery Heatmap */}
      <Reveal yOffset={12}>
        <SubjectMasteryHeatmap
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onRefreshConcept={onRefreshConcept}
        />
      </Reveal>

      {/* Knowledge Gaps & Direct Concept Library Refresh */}
      <Reveal yOffset={12}>
        <section aria-label="Knowledge Gaps" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57564F] dark:text-[#A3A095]">
                <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                  Diagnostic Sub-Topic Analysis
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {progress.totalSolved === 0
                    ? 'Awaiting baseline'
                    : knowledgeGaps.length === 0
                      ? '0 sub-topics flagged'
                      : `${knowledgeGaps.length} ${knowledgeGaps.length === 1 ? 'sub-topic' : 'sub-topics'} flagged`}
                </span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                Knowledge Gaps
              </h2>
              <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
                Sub-topics from recent practice where accuracy dipped or solving pace slowed down.
                Refresh the core rule directly in the Concept Library.
              </p>
            </div>
          </div>

          {progress.totalSolved === 0 ? (
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  Complete a diagnostic or domain drill to surface knowledge gaps
                </p>
                <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                  We analyze per-topic accuracy and solving speed after your first session to point
                  you toward the right cheat sheets.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartDiagnostic}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Diagnostic
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : knowledgeGaps.length === 0 ? (
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    No knowledge gaps detected across your practiced sub-topics
                  </p>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                    Every attempted sub-topic meets at least 75% accuracy at a steady pace. You can
                    still browse formulas ahead of your next Olympiad drill.
                  </p>
                </div>
              </div>
              {onRefreshConcept && (
                <button
                  type="button"
                  onClick={() => {
                    const firstSheet = getConceptSheetsForClass(activeClass)[0];
                    onRefreshConcept(
                      firstSheet?.id ?? 'math-ratio-proportion',
                      firstSheet?.domain ?? 'math'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  Browse Concept Library
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg divide-y divide-[#EFECE5] dark:divide-[#262924] overflow-hidden">
              {knowledgeGaps.map((gap) => {
                const isPaceOnly = gap.severity === 'pace';
                const statusLabel = isPaceOnly
                  ? 'Slow Pace · Review Shortcuts'
                  : gap.quadrant === 'Rushed · Check Steps'
                    ? 'Rushed · Check Steps'
                    : 'Needs Concept Review';
                const showsLinkedTheoryName = gap.conceptSheet.topic !== gap.topic;

                return (
                  <div
                    key={gap.key}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C] transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                          {gap.topic}
                        </h3>
                        <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                          ·
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isPaceOnly
                              ? 'text-[#B45309] dark:text-[#FBBF24]'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {isPaceOnly ? (
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {statusLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57564F] dark:text-[#A3A095] font-mono tabular-nums">
                        <span className="font-sans font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
                          {DOMAIN_META[gap.domain].shortName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {gap.correct}/{gap.attempts} correct ({gap.accuracy}%)
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {gap.avgSeconds}s avg (target {gap.targetSeconds}s)
                        </span>
                      </div>

                      <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                        {gap.reasonLabel}
                        {showsLinkedTheoryName && (
                          <>
                            {' · '}
                            <span>
                              Concept sheet:{' '}
                              <strong className="font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
                                {gap.conceptSheet.topic}
                              </strong>
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onRefreshConcept?.(gap.conceptSheet.id, gap.conceptSheet.domain)
                        }
                        aria-label={`Refresh ${gap.topic} in Concept Library`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        Refresh
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </Reveal>

      {/* Knowledge Checkpoint History Log */}
      <Reveal yOffset={12}>
        <KnowledgeCheckpointHistory
          records={checkpointHistory}
          progress={progress}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
          onRefreshConcept={onRefreshConcept}
          onTakeCheckpoint={onTakeCheckpoint}
        />
      </Reveal>

      {/* Daily Learning Streak & Activity Calendar Heatmap */}
      <Reveal yOffset={12}>
        <DailyStreakTracker progress={progress} onStartDiagnostic={onStartDiagnostic} />
      </Reveal>

      {/* Current-Month D3 Study Consistency Heatmap */}
      <Reveal yOffset={12}>
        <StudyConsistencyHeatmap progress={progress} onStartDiagnostic={onStartDiagnostic} />
      </Reveal>

      {/* Daily Learning Journal */}
      <Reveal yOffset={12}>
        <LearningJournalModule progress={progress} userId={userId} />
      </Reveal>

      {/* Study History Timeline */}
      <Reveal yOffset={12}>
        <StudyHistoryTimeline
          progress={progress}
          onStartDiagnostic={onStartDiagnostic}
          onStartDomainTest={onStartDomainTest}
          onStartSprint={onStartSprint}
          onOpenLab={onOpenLab}
        />
      </Reveal>

      {/* Scholar Avatar Customizer */}
      <Reveal yOffset={12}>
        <AvatarCustomizerModule
          progress={progress}
          userId={userId}
          studentName={studentName}
          config={activeAvatarConfig}
          onConfigChange={setAvatarConfig}
          onStartDomainTest={onStartDomainTest}
          onStartDiagnostic={onStartDiagnostic}
          onStartSprint={onStartSprint}
        />
      </Reveal>

      {/* Achievements & Virtual Badges Showcase */}
      <section aria-label="Achievements and virtual badges" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E5E2D9] dark:border-[#262924]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
              <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {unlockedCount} of {badges.length} earned ({completionPct}%)
              </span>
              {closestBadge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Next milestone:{' '}
                    <strong className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                      {closestBadge.title}
                    </strong>{' '}
                    <span className="font-mono tabular-nums">({closestBadge.progressLabel})</span>
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Achievements &amp; Virtual Badges
            </h2>
            <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
              Virtual merit seals unlock automatically as you solve problems, maintain weekly study
              streaks, and master {CLASS_TRACKS[activeClass].shortLabel} domains.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md w-fit">
              {(
                [
                  { id: 'all', label: `All (${badges.length})` },
                  { id: 'unlocked', label: `Earned (${unlockedCount})` },
                  { id: 'locked', label: `In Progress (${badges.length - unlockedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBadgeFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    badgeFilter === tab.id
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Categories' },
              { id: 'Milestone', label: 'Learning Milestones' },
              { id: 'Consistency', label: 'Consistency & Streaks' },
              { id: 'Domain Mastery', label: 'Domain Perfection' },
              {
                id: 'Domain Expert',
                label: `Domain Expert (${domainExpertUnlockedCount}/${domainExpertBadges.length})`,
              },
              { id: 'Speed', label: 'Mental Speed' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setBadgeCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                badgeCategory === cat.id
                  ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                  : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#DEDAD0] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {filteredBadges.length === 0 ? (
          <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
              {badgeFilter === 'unlocked'
                ? 'No badges earned in this category yet'
                : 'Every milestone badge in this filter has been earned'}
            </p>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              {badgeFilter === 'unlocked'
                ? 'Complete a diagnostic, solve 10 domain problems, or reach 100% mastery in any sub-topic to unlock your first virtual seal.'
                : `Switch filters to inspect your earned seals across all four ${CLASS_TRACKS[activeClass].shortLabel} pillars.`}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredPrimaryBadges.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredPrimaryBadges.map((badge, idx) => {
                  const pct = Math.min(
                    100,
                    Math.round((badge.progressCurrent / Math.max(1, badge.progressTarget)) * 100)
                  );
                  return (
                    <Reveal key={badge.id} delay={Math.min(idx * 0.04, 0.24)} yOffset={12}>
                      <article
                        className={`h-full rounded-lg border p-5 flex flex-col justify-between gap-4 transition-colors ${
                      badge.unlocked
                        ? 'bg-white dark:bg-[#1B1D19] border-[#D4B475] dark:border-[#B45309]/70'
                        : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924]'
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <BadgeSeal
                          icon={badge.icon}
                          unlocked={badge.unlocked}
                          tier={badge.tier}
                        />
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            badge.unlocked
                              ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                              : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                          }`}
                        >
                          {badge.unlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          )}
                          {badge.unlocked ? 'Earned' : 'In Progress'}
                        </span>
                      </div>

                      <div>
                        <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                          {badge.category} <span aria-hidden="true">·</span> {badge.tier} Seal
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                          {badge.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                          {badge.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3 border-t border-[#EFECE5] dark:border-[#262924]">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#6B6A62] dark:text-[#8D8A7F]">Progress</span>
                          <span
                            className={`font-mono font-medium tabular-nums ${
                              badge.unlocked
                                ? 'text-[#B45309] dark:text-[#FBBF24]'
                                : 'text-[#57564F] dark:text-[#A3A095]'
                            }`}
                          >
                            {badge.progressLabel}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{
                              width: `${badge.unlocked ? 100 : Math.max(pct, 4)}%`,
                            }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            className={`h-full rounded-full ${
                              badge.unlocked
                                ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                                : 'bg-[#134E4A]/55 dark:bg-[#2DD4BF]/55'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleBadgeAction(badge.actionTarget)}
                          className="text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                        >
                          {badge.unlocked ? 'Practice again →' : `${badge.actionLabel} →`}
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
                  );
                })}
              </div>
            )}

            {filteredDomainExpertSection.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-[#E5E2D9] dark:border-[#262924]">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      Domain Expert · 100% Sub-Topic Mastery
                    </h3>
                    <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                      Awarded automatically when you achieve 100% accuracy across at least{' '}
                      {DOMAIN_EXPERT_MIN_ATTEMPTS} solved questions in a syllabus sub-topic.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums shrink-0">
                    {domainExpertUnlockedCount} / {domainExpertBadges.length} sub-topics mastered
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredDomainExpertSection.map((badge, idx) => {
                    const pct = Math.min(
                      100,
                      Math.round((badge.progressCurrent / Math.max(1, badge.progressTarget)) * 100)
                    );
                    return (
                      <Reveal key={badge.id} delay={Math.min(idx * 0.03, 0.2)} yOffset={10}>
                        <article
                          className={`h-full rounded-lg border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                            badge.unlocked
                              ? 'bg-white dark:bg-[#1B1D19] border-[#D4B475] dark:border-[#B45309]/70'
                              : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924]'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <BadgeSeal
                                icon={badge.icon}
                                unlocked={badge.unlocked}
                                tier={badge.tier}
                              />
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                                  badge.unlocked
                                    ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                                    : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                                }`}
                              >
                                {badge.unlocked ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                ) : (
                                  <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                )}
                                {badge.unlocked ? 'Earned' : 'In Progress'}
                              </span>
                            </div>

                            <div>
                              <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                                {badge.domain ? DOMAIN_META[badge.domain].shortName : badge.category}{' '}
                                <span aria-hidden="true">·</span> Gold Seal
                              </p>
                              <h4 className="mt-0.5 font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                                {badge.subTopic ?? badge.title}
                              </h4>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2.5 border-t border-[#EFECE5] dark:border-[#262924]">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[#6B6A62] dark:text-[#8D8A7F]">Mastery</span>
                              <span
                                className={`font-mono font-medium tabular-nums ${
                                  badge.unlocked
                                    ? 'text-[#B45309] dark:text-[#FBBF24]'
                                    : 'text-[#57564F] dark:text-[#A3A095]'
                                }`}
                              >
                                {badge.progressLabel}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
                              <div
                                style={{
                                  width: `${badge.unlocked ? 100 : Math.max(pct, 4)}%`,
                                }}
                                className={`h-full rounded-full ${
                                  badge.unlocked
                                    ? 'bg-[#B45309] dark:bg-[#F59E0B]'
                                    : 'bg-[#134E4A]/55 dark:bg-[#2DD4BF]/55'
                                }`}
                              />
                            </div>
                            <div className="flex items-center justify-end">
                              <button
                                type="button"
                                onClick={() => handleBadgeAction(badge.actionTarget)}
                                className="text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                              >
                                {badge.unlocked ? 'Practice again →' : `${badge.actionLabel} →`}
                              </button>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Multi-Class Syllabus Readiness (Classes 6-10) */}
      <section aria-label="Classes 6 to 10 readiness overview" className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Classes 6–10 Readiness Breakdown
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095]">
            Track how separate NCERT grade foundations add up inside ScholarQuest&apos;s Combined Prep track.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {gradeSummaries.map((gs) => (
            <div
              key={gs.grade}
              className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  {gs.label}
                </h3>
                <span className="font-mono text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                  {gs.accuracy !== null ? `${gs.accuracy}%` : '—'}
                </span>
              </div>
              <p className="text-xs font-mono text-[#57564F] dark:text-[#A3A095] tabular-nums">
                {gs.topicsPracticed}/{gs.topicsTotal} topics · {gs.attempts}Q solved
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Topic-by-Topic Mastery Matrix */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            {CLASS_TRACKS[matrixClassFilter].shortLabel} Syllabus Topic Matrix
          </h2>

          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto min-w-0 max-w-full">
              {(['combined', 'class6', 'class7', 'class8', 'class9', 'class10'] as const).map((cid) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setMatrixClassFilter(cid)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    matrixClassFilter === cid
                      ? 'bg-white dark:bg-[#2C2F29] text-[#134E4A] dark:text-[#2DD4BF] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {cid === 'combined' ? 'All 6–10' : CLASS_TRACKS[cid].shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto min-w-0 max-w-full">
              {(['all', 'math', 'mental', 'science', 'social'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterDomain(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    filterDomain === tab
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {tab === 'all' ? 'All Subjects' : DOMAIN_META[tab].shortName}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[#E5E2D9] dark:border-[#2C2F29] bg-[#FAF9F5] dark:bg-[#151714] text-xs font-semibold text-[#57564F] dark:text-[#A3A095]">
                <th className="py-3 px-5">Topic</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4 text-right">Solved</th>
                <th className="py-3 px-4 text-right">Accuracy</th>
                <th className="py-3 px-4 text-right">Avg Pace</th>
                <th className="py-3 px-4">Diagnostic Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5] dark:divide-[#262924] text-sm">
              {filteredCatalog.map((entry) => {
                const key = `${entry.domain}::${entry.topic}`;
                const stat = progress.topicStats[key];
                const acc =
                  stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
                const avgSec =
                  stat && stat.attempts > 0 ? Math.round(stat.totalSeconds / stat.attempts) : null;
                const avgTarget =
                  stat && stat.attempts > 0
                    ? Math.round(stat.targetSecondsTotal / stat.attempts)
                    : 25;
                const quadrant =
                  acc !== null && avgSec !== null ? classifyQuadrant(acc, avgSec, avgTarget) : null;

                return (
                  <tr
                    key={key}
                    className="hover:bg-[#FAF9F5] dark:hover:bg-[#1E211C] transition-colors"
                  >
                    <td className="py-3.5 px-5 font-medium text-[#18181B] dark:text-[#F3F1EA]">
                      {entry.topic}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#57564F] dark:text-[#A3A095]">
                      {DOMAIN_META[entry.domain].shortName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#3F3E38] dark:text-[#D6D3C8] tabular-nums">
                      {stat?.attempts ?? 0}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] tabular-nums">
                      {acc !== null ? `${acc}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
                      {avgSec !== null ? `${avgSec}s` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {quadrant === 'Mastered' ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Mastered
                        </span>
                      ) : quadrant === 'Accurate · Build Speed' ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#B45309] dark:text-[#FBBF24]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          Accurate · Build Speed
                        </span>
                      ) : quadrant ? (
                        <span className="font-medium text-rose-700 dark:text-rose-400">
                          {quadrant}
                        </span>
                      ) : (
                        <span className="text-[#8C8A80] dark:text-[#78756C]">Not attempted</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onStartDomainTest(entry.domain)}
                        className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                      >
                        Practice →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
