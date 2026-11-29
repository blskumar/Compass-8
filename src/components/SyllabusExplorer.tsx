import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  ExternalLink,
  GitBranch,
  Library,
  Search,
  X,
} from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import {
  filterNcertChapters,
  getNcertChapterCountsByGrade,
  NCERT_CHAPTERS,
  NCERT_OFFICIAL_LINKS,
  NCERT_SUBJECT_FILTERS,
  NcertChapterEntry,
  NcertSubjectFilter,
} from '../data/ncertChapters';
import { CLASS_TRACKS, GRADE_LEVELS } from '../data/syllabusCatalog';
import {
  buildSyllabusExplorerModel,
  ExplorerDomainScope,
  ExplorerGradeScope,
  getExplorerProgressionPathways,
  GradeSyllabusSummary,
} from '../utils/syllabusExplorer';
import { ClassTrackId, DOMAIN_META, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';

interface SyllabusExplorerProps {
  progress: StudentProgress;
  selectedSubject?: DomainId | 'all';
  onInspectConcept: (conceptId: string, domain: DomainId) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
}

type ExplorerTabMode = 'ncert' | 'mastery';

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];

const GRADE_OPTIONS: Array<{ value: ExplorerGradeScope; label: string }> = [
  { value: 'all', label: 'All Grades (6–10)' },
  { value: 6, label: 'Class 6' },
  { value: 7, label: 'Class 7' },
  { value: 8, label: 'Class 8' },
  { value: 9, label: 'Class 9' },
  { value: 10, label: 'Class 10' },
];

const DOMAIN_OPTIONS: Array<{ value: ExplorerDomainScope; label: string }> = [
  { value: 'all', label: 'All Pillars' },
  { value: 'math', label: 'Math' },
  { value: 'mental', label: 'Mental Ability' },
  { value: 'science', label: 'Science' },
  { value: 'social', label: 'Social' },
];

function gradeFromTrack(track: ClassTrackId): ExplorerGradeScope {
  const grade = CLASS_TRACKS[track].grade;
  return grade ?? 'all';
}

export function SyllabusExplorer({
  progress,
  selectedSubject = 'all',
  onInspectConcept,
  onStartDomainTest,
  onOpenLab,
}: SyllabusExplorerProps) {
  const { activeClass, setActiveClass } = useClassTrack();
  const [viewMode, setViewMode] = useState<ExplorerTabMode>('ncert');
  const [gradeScope, setGradeScope] = useState<ExplorerGradeScope>(() =>
    gradeFromTrack(activeClass)
  );
  const [domainScope, setDomainScope] = useState<ExplorerDomainScope>(() => selectedSubject);
  const [ncertSubject, setNcertSubject] = useState<NcertSubjectFilter>(() => selectedSubject);
  const [chapterQuery, setChapterQuery] = useState('');

  // Keep grade selector aligned when user switches top ClassTrackBar
  useEffect(() => {
    setGradeScope(gradeFromTrack(activeClass));
  }, [activeClass]);

  // Keep subject filters aligned when user switches Quick Subjects bar
  useEffect(() => {
    setDomainScope(selectedSubject);
    setNcertSubject(selectedSubject);
  }, [selectedSubject]);

  const gradeModels = useMemo(
    () => buildSyllabusExplorerModel(progress, domainScope),
    [progress, domainScope]
  );

  const pathways = useMemo(() => getExplorerProgressionPathways(domainScope), [domainScope]);

  const focusedGradeModel: GradeSyllabusSummary | null = useMemo(() => {
    if (gradeScope === 'all') return null;
    return gradeModels.find((item) => item.grade === gradeScope) ?? null;
  }, [gradeModels, gradeScope]);

  const visibleDomains = useMemo(
    () => (domainScope === 'all' ? DOMAIN_ORDER : [domainScope]),
    [domainScope]
  );

  const filteredNcertChapters = useMemo(
    () => filterNcertChapters(gradeScope, ncertSubject, chapterQuery),
    [gradeScope, ncertSubject, chapterQuery]
  );

  // Group filtered NCERT chapters by Grade -> Textbook Title for clean editorial reading
  const ncertGroupedByGrade = useMemo(() => {
    const gradesToShow: GradeLevel[] =
      gradeScope === 'all' ? [...GRADE_LEVELS] : [gradeScope];

    return gradesToShow
      .map((grade) => {
        const chapters = filteredNcertChapters.filter((ch) => ch.grade === grade);
        const booksMap = new Map<string, NcertChapterEntry[]>();
        for (const ch of chapters) {
          const existing = booksMap.get(ch.bookTitle) ?? [];
          existing.push(ch);
          booksMap.set(ch.bookTitle, existing);
        }
        return {
          grade,
          label: `Class ${grade}`,
          totalCount: chapters.length,
          books: Array.from(booksMap.entries()).map(([bookTitle, items]) => ({
            bookTitle,
            domain: items[0].domain,
            items,
          })),
        };
      })
      .filter((group) => group.totalCount > 0);
  }, [filteredNcertChapters, gradeScope]);

  const gradeNcertCounts = useMemo(() => {
    const map = new Map<GradeLevel, ReturnType<typeof getNcertChapterCountsByGrade>>();
    for (const g of GRADE_LEVELS) {
      map.set(g, getNcertChapterCountsByGrade(g));
    }
    return map;
  }, []);

  const handleActivateGradeAndPractice = (grade: GradeLevel, domain: DomainId) => {
    setActiveClass(`class${grade}` as ClassTrackId);
    onStartDomainTest(domain);
  };

  const handleActivateGradeAndOpenLab = (grade: GradeLevel, domain: DomainId) => {
    setActiveClass(`class${grade}` as ClassTrackId);
    onOpenLab(domain);
  };

  const totalCurriculumTopics = useMemo(
    () => gradeModels.reduce((sum, g) => sum + g.topicsTotal, 0),
    [gradeModels]
  );

  const totalPracticedTopics = useMemo(
    () => gradeModels.reduce((sum, g) => sum + g.topicsPracticed, 0),
    [gradeModels]
  );

  return (
    <section
      id="syllabus-explorer"
      aria-label="NCERT Syllabus Explorer for Grades 6 to 10"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-5 sm:p-8 space-y-6 scroll-mt-24"
    >
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 pb-6 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              NCERT Syllabus Explorer · Grades 6–10
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {NCERT_CHAPTERS.length} official chapters
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {totalPracticedTopics}/{totalCurriculumTopics} practice topics explored
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Complete NCERT Syllabus Across Classes 6, 7, 8, 9 &amp; 10
          </h2>

          <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] max-w-2xl leading-relaxed">
            Browse every official NCERT chapter for Mathematics, Science (tagged by Physics,
            Chemistry, and Biology), Social Studies (History, Geography, Civics, Economics), and
            Mental Ability—with direct links to cheat sheets, diagnostics, and labs.
          </p>
        </div>

        {/* Mode Switcher + Grade Tabs */}
        <div className="flex flex-col sm:items-end gap-2.5 min-w-0 max-w-full shrink-0">
          {/* Primary Explorer Mode Toggle */}
          <div
            role="tablist"
            aria-label="Choose syllabus explorer view"
            className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27] max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ncert'}
              onClick={() => setViewMode('ncert')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'ncert'
                  ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                  : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              <Library className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Official NCERT Chapters ({NCERT_CHAPTERS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'mastery'}
              onClick={() => setViewMode('mastery')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'mastery'
                  ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                  : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Practice &amp; Mastery Map ({totalCurriculumTopics})
            </button>
          </div>

          {/* Grade Selector */}
          <div
            role="tablist"
            aria-label="Filter syllabus explorer by class grade"
            className="flex items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27] overflow-x-auto min-w-0 max-w-full"
          >
            {GRADE_OPTIONS.map((option) => {
              const isSelected = gradeScope === option.value;
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setGradeScope(option.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-[#232620] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5-Stage Progression Stepper (Classes 6 -> 10) */}
      <nav
        aria-label="Grade progression ladder for Classes 6 to 10"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      >
        {gradeModels.map((item, idx) => {
          const isFocused = gradeScope === item.grade;
          const isActiveClassTrack = activeClass === item.classTrackId;
          const counts = gradeNcertCounts.get(item.grade);
          return (
            <button
              key={item.grade}
              type="button"
              onClick={() => setGradeScope(isFocused ? 'all' : item.grade)}
              className={`text-left px-3.5 py-3 rounded-md border transition-colors cursor-pointer min-w-0 ${
                isFocused
                  ? 'bg-[#F0FDF9] dark:bg-[#132926] border-[#134E4A] dark:border-[#2DD4BF]'
                  : 'bg-[#FAF9F6] dark:bg-[#131512] border-[#E5E2D9] dark:border-[#282B25] hover:border-[#C4BFB2] dark:hover:border-[#3D4238]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                  0{idx + 1} · {item.label}
                </span>
                <span className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  {viewMode === 'ncert'
                    ? `${counts?.total ?? 0} ch.`
                    : `${item.topicsPracticed}/${item.topicsTotal}`}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] truncate">
                {item.stageSubtitle}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
                {viewMode === 'ncert' && counts
                  ? `${counts.math}M · ${counts.science}S · ${counts.social}SS · ${counts.mental}MA`
                  : isActiveClassTrack
                    ? 'Active workspace'
                    : item.accuracy !== null
                      ? `${item.accuracy}% accuracy`
                      : 'Click to inspect grade'}
              </p>
            </button>
          );
        })}
      </nav>

      {/* ==================================================================== */}
      {/* MODE 1: OFFICIAL NCERT CHAPTERS DIRECTORY (CLASSES 6–10)             */}
      {/* ==================================================================== */}
      {viewMode === 'ncert' ? (
        <div className="space-y-6">
          {/* Subject & Discipline Filter Bar + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter NCERT chapters by subject or science discipline"
              className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27] max-w-full"
            >
              {NCERT_SUBJECT_FILTERS.map((opt) => {
                const isSelected = ncertSubject === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setNcertSubject(opt.value)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                        : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#75736A] dark:text-[#8D8A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="ncert-chapter-search" className="sr-only">
                Filter NCERT chapters by title, textbook, or discipline
              </label>
              <input
                id="ncert-chapter-search"
                type="text"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Search chapter, book, or discipline..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#FAF9F6] dark:bg-[#131512] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] transition-colors"
              />
              {chapterQuery && (
                <button
                  type="button"
                  onClick={() => setChapterQuery('')}
                  aria-label="Clear chapter search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75736A] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Official NCERT Integrated Science Notice + Resource Links */}
          <div className="p-4 rounded-md bg-[#FAF9F6] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#282B25] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
              <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                NCERT Textbook Structure (Classes 6–10):
              </strong>{' '}
              Science is published as one integrated NCERT book per grade combining Physics,
              Chemistry, and Biology (separate textbooks start in Class 11). Use the{' '}
              <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                Physics / Biology / Chemistry
              </span>{' '}
              filters above to view discipline-specific chapters instantly.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 shrink-0">
              {NCERT_OFFICIAL_LINKS.slice(0, 3).map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  {link.label.replace(' (Classes 6–10)', '')}
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="font-mono tabular-nums">
              Showing {filteredNcertChapters.length}{' '}
              {filteredNcertChapters.length === 1 ? 'chapter' : 'chapters'}
              {gradeScope === 'all' ? ' across Classes 6–10' : ` in Class ${gradeScope}`}
              {ncertSubject !== 'all'
                ? ` · ${NCERT_SUBJECT_FILTERS.find((f) => f.value === ncertSubject)?.label}`
                : ''}
            </span>
            {(gradeScope !== 'all' || ncertSubject !== 'all' || chapterQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setGradeScope('all');
                  setNcertSubject('all');
                  setChapterQuery('');
                }}
                className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Grouped NCERT Chapters by Class -> Textbook */}
          {ncertGroupedByGrade.length === 0 ? (
            <div className="p-8 rounded-lg border border-[#E5E2D9] dark:border-[#282B25] bg-[#FCFBF8] dark:bg-[#151714] text-center space-y-2">
              <p className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                No NCERT chapters matched your filter
              </p>
              <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                Try switching to All Subjects or clearing your search keyword.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {ncertGroupedByGrade.map((gradeGroup) => {
                const isActiveTrack = activeClass === (`class${gradeGroup.grade}` as ClassTrackId);
                return (
                  <div
                    key={gradeGroup.grade}
                    className="border border-[#E5E2D9] dark:border-[#282B25] rounded-lg overflow-hidden bg-[#FCFBF8] dark:bg-[#161814]"
                  >
                    {/* Class Header */}
                    <div className="px-5 py-3.5 bg-[#F4F1EA] dark:bg-[#131512] border-b border-[#E5E2D9] dark:border-[#282B25] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                          {gradeGroup.label} NCERT Chapters
                        </h3>
                        <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
                          {gradeGroup.totalCount}{' '}
                          {gradeGroup.totalCount === 1 ? 'chapter' : 'chapters'} across{' '}
                          {gradeGroup.books.length}{' '}
                          {gradeGroup.books.length === 1 ? 'book' : 'books'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveClass(`class${gradeGroup.grade}` as ClassTrackId)
                          }
                          className={`px-3 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                            isActiveTrack
                              ? 'bg-[#134E4A]/12 dark:bg-[#2DD4BF]/15 text-[#134E4A] dark:text-[#2DD4BF]'
                              : 'bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] text-[#18181B] dark:text-[#F3F1EA] hover:border-[#134E4A] dark:hover:border-[#2DD4BF]'
                          }`}
                        >
                          {isActiveTrack
                            ? `Active: ${gradeGroup.label}`
                            : `Switch to ${gradeGroup.label}`}
                        </button>
                      </div>
                    </div>

                    {/* Books Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E2D9] dark:divide-[#282B25]">
                      {gradeGroup.books.map((book, bookIdx) => {
                        const topBorder =
                          bookIdx >= 2
                            ? 'md:border-t md:border-[#E5E2D9] dark:md:border-[#282B25]'
                            : '';
                        return (
                          <div
                            key={`${gradeGroup.grade}-${book.bookTitle}`}
                            className={`p-5 flex flex-col justify-between gap-4 ${topBorder}`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-baseline justify-between gap-3 pb-2 border-b border-[#ECE9E0] dark:border-[#252822]">
                                <div className="min-w-0">
                                  <p className="text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                                    {DOMAIN_META[book.domain].name}
                                  </p>
                                  <h4 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] truncate">
                                    {book.bookTitle}
                                  </h4>
                                </div>
                                <span className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums shrink-0">
                                  {book.items.length} ch.
                                </span>
                              </div>

                              <ol className="divide-y divide-[#EFECE5] dark:divide-[#232620]">
                                {book.items.map((chapter) => (
                                  <li
                                    key={chapter.id}
                                    className="py-2 flex items-start justify-between gap-3 text-xs sm:text-[13px]"
                                  >
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <span className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums shrink-0 pt-0.5 w-8">
                                        {String(chapter.chapterNumber).padStart(2, '0')}.
                                      </span>
                                      <div className="min-w-0">
                                        <p className="font-medium text-[#18181B] dark:text-[#EAE7DF] leading-snug">
                                          {chapter.title}
                                        </p>
                                        <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                                          {chapter.discipline}
                                        </p>
                                      </div>
                                    </div>

                                    {chapter.conceptId && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onInspectConcept(chapter.conceptId!, chapter.domain)
                                        }
                                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-2 whitespace-nowrap shrink-0 pt-0.5 cursor-pointer"
                                      >
                                        <BookOpen className="w-3 h-3" aria-hidden="true" />
                                        Sheet
                                      </button>
                                    )}
                                  </li>
                                ))}
                              </ol>
                            </div>

                            <div className="pt-3 border-t border-[#ECE9E0] dark:border-[#252822] flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleActivateGradeAndPractice(gradeGroup.grade, book.domain)
                                }
                                className="px-3 py-1.5 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                              >
                                Practice {gradeGroup.label} {DOMAIN_META[book.domain].shortName}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleActivateGradeAndOpenLab(gradeGroup.grade, book.domain)
                                }
                                className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                              >
                                Open {DOMAIN_META[book.domain].labTitle} →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ================================================================== */
        /* MODE 2: PRACTICE & MASTERY MATRIX (CLASSES 6–10)                   */
        /* ================================================================== */
        <div className="space-y-6">
          {/* Domain Filter for Mastery View */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter practice matrix by subject pillar"
              className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27] max-w-full"
            >
              {DOMAIN_OPTIONS.map((option) => {
                const isSelected = domainScope === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setDomainScope(option.value)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                        : 'text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
              5-year vertical curriculum map across Classes 6–10
            </span>
          </div>

          {gradeScope === 'all' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {gradeModels.map((gradeItem) => {
                const isActiveWorkspace = activeClass === gradeItem.classTrackId;
                return (
                  <div
                    key={gradeItem.grade}
                    className="p-5 rounded-lg border border-[#E5E2D9] dark:border-[#282B25] flex flex-col justify-between gap-5 bg-[#FCFBF8] dark:bg-[#161814]"
                  >
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                            {gradeItem.label}
                          </h3>
                          <span className="font-mono text-xs text-[#57564F] dark:text-[#A3A095] tabular-nums">
                            {gradeItem.accuracy !== null
                              ? `${gradeItem.accuracy}%`
                              : `${gradeItem.topicsTotal} topics`}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                          {gradeItem.stageSubtitle}
                        </p>
                        <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
                          {gradeItem.outcomeSummary}
                        </p>
                      </div>

                      <div className="space-y-3.5 pt-2 border-t border-[#ECE9E0] dark:border-[#252822]">
                        {visibleDomains.map((domainId) => {
                          const items = gradeItem.domains[domainId];
                          if (items.length === 0) return null;
                          return (
                            <div key={domainId} className="space-y-1.5">
                              <p className="text-[11px] font-semibold text-[#57564F] dark:text-[#A3A095]">
                                {DOMAIN_META[domainId].shortName}
                              </p>
                              <ul className="space-y-1">
                                {items.map((topicItem) => (
                                  <li
                                    key={topicItem.topic}
                                    className="flex items-start justify-between gap-2 text-xs leading-snug"
                                  >
                                    {topicItem.conceptId ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onInspectConcept(topicItem.conceptId!, topicItem.domain)
                                        }
                                        className="text-left text-[#18181B] dark:text-[#EAE7DF] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] hover:underline underline-offset-2 transition-colors cursor-pointer"
                                      >
                                        {topicItem.topic}
                                      </button>
                                    ) : (
                                      <span className="text-[#3F3F46] dark:text-[#D4D1C7]">
                                        {topicItem.topic}
                                      </span>
                                    )}
                                    {topicItem.accuracy !== null && (
                                      <span className="font-mono text-[11px] text-[#134E4A] dark:text-[#2DD4BF] tabular-nums shrink-0">
                                        {topicItem.accuracy}%
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#ECE9E0] dark:border-[#252822] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveClass(gradeItem.classTrackId)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActiveWorkspace
                            ? 'bg-[#134E4A]/10 dark:bg-[#2DD4BF]/15 text-[#134E4A] dark:text-[#2DD4BF]'
                            : 'bg-[#18181B] dark:bg-[#EDEAE2] text-[#FAF9F6] dark:text-[#111210] hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF]'
                        }`}
                      >
                        {isActiveWorkspace ? 'Active Class' : `Switch to ${gradeItem.label}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGradeScope(gradeItem.grade)}
                        className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            focusedGradeModel && (
              <div className="space-y-6">
                {/* Single-Grade Context Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-lg bg-[#FAF9F6] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#282B25]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57564F] dark:text-[#A3A095]">
                      <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                        {focusedGradeModel.label} · {focusedGradeModel.stageSubtitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {focusedGradeModel.topicsPracticed}/{focusedGradeModel.topicsTotal} topics
                        practiced
                      </span>
                      {focusedGradeModel.accuracy !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {focusedGradeModel.accuracy}% accuracy
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#18181B] dark:text-[#F3F1EA]">
                      {focusedGradeModel.outcomeSummary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {focusedGradeModel.grade > 6 && (
                      <button
                        type="button"
                        onClick={() => setGradeScope((focusedGradeModel.grade - 1) as GradeLevel)}
                        className="px-3 py-1.5 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        ← Class {focusedGradeModel.grade - 1}
                      </button>
                    )}
                    {focusedGradeModel.grade < 10 && (
                      <button
                        type="button"
                        onClick={() => setGradeScope((focusedGradeModel.grade + 1) as GradeLevel)}
                        className="px-3 py-1.5 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Class {focusedGradeModel.grade + 1} →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveClass(focusedGradeModel.classTrackId)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {activeClass === focusedGradeModel.classTrackId
                        ? `Active: ${focusedGradeModel.label}`
                        : `Set Active Class`}
                    </button>
                  </div>
                </div>

                {/* Domain Topic Grid for Selected Grade */}
                <div className="border border-[#E5E2D9] dark:border-[#282B25] rounded-lg grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E2D9] dark:divide-[#282B25] overflow-hidden">
                  {visibleDomains.map((domainId, idx) => {
                    const items = focusedGradeModel.domains[domainId];
                    const meta = DOMAIN_META[domainId];
                    const topBorder =
                      idx >= 2 ? 'md:border-t md:border-[#E5E2D9] dark:md:border-[#282B25]' : '';
                    return (
                      <div
                        key={domainId}
                        className={`p-6 flex flex-col justify-between gap-5 bg-[#FCFBF8] dark:bg-[#161814] ${topBorder}`}
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                              {meta.name}
                            </h3>
                            <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                              {items.length} {items.length === 1 ? 'topic' : 'topics'}
                            </span>
                          </div>

                          <ul className="divide-y divide-[#ECE9E0] dark:divide-[#252822]">
                            {items.map((topicItem) => (
                              <li
                                key={topicItem.topic}
                                className="py-2.5 flex items-center justify-between gap-3 text-sm"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {topicItem.status === 'mastered' ? (
                                    <CheckCircle2
                                      className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] shrink-0"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Circle
                                      className="w-3.5 h-3.5 text-[#A3A095] dark:text-[#57564F] shrink-0"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="text-[#18181B] dark:text-[#EAE7DF] truncate">
                                    {topicItem.topic}
                                  </span>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="font-mono text-xs text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                                    {topicItem.accuracy !== null
                                      ? `${topicItem.accuracy}%`
                                      : 'Unstarted'}
                                  </span>
                                  {topicItem.conceptId && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onInspectConcept(topicItem.conceptId!, topicItem.domain)
                                      }
                                      className="inline-flex items-center gap-1 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-2 whitespace-nowrap cursor-pointer"
                                    >
                                      <BookOpen className="w-3 h-3" aria-hidden="true" />
                                      Sheet
                                    </button>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-[#ECE9E0] dark:border-[#252822] flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleActivateGradeAndPractice(focusedGradeModel.grade, domainId)
                            }
                            className="px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Practice {meta.shortName}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleActivateGradeAndOpenLab(focusedGradeModel.grade, domainId)
                            }
                            className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                          >
                            Open {meta.labTitle} →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Vertical Subject Progression Arcs (Grades 6 -> 10) */}
      <div className="pt-6 border-t border-[#EFECE5] dark:border-[#262924] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              How Topics Connect from Class 6 to Class 10
            </h3>
          </div>
          <span className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            Click any milestone to open its cheat sheet
          </span>
        </div>

        <div className="space-y-3">
          {pathways.map((pathway) => (
            <div
              key={pathway.id}
              className="p-4 rounded-md bg-[#FAF9F6] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#282B25] space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    {pathway.title}
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span className="text-[#57564F] dark:text-[#A3A095]">
                    {DOMAIN_META[pathway.domain].shortName}
                  </span>
                </div>
                <span className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                  {pathway.outcomeSummary}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {pathway.stages.map((stage, stageIdx) => {
                  const isGradeHighlighted = gradeScope === stage.grade;
                  return (
                    <button
                      key={`${pathway.id}-${stage.grade}`}
                      type="button"
                      onClick={() => onInspectConcept(stage.conceptId, pathway.domain)}
                      className={`text-left px-3 py-2 rounded border transition-colors cursor-pointer min-w-0 ${
                        isGradeHighlighted
                          ? 'bg-[#F0FDF9] dark:bg-[#132926] border-[#134E4A] dark:border-[#2DD4BF]'
                          : 'bg-white dark:bg-[#191B17] border-[#E8E5DC] dark:border-[#2A2D27] hover:border-[#134E4A] dark:hover:border-[#2DD4BF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                        <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                          Class {stage.grade}
                        </span>
                        {stageIdx < GRADE_LEVELS.length - 1 && (
                          <ArrowRight className="w-3 h-3 opacity-60 hidden lg:inline" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] truncate">
                        {stage.topic}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] line-clamp-1">
                        {stage.coreIdea}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
