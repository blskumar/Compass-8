import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Clock, Search, X } from 'lucide-react';
import { ClassTrackId, DOMAIN_META, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';
import { useClassTrack } from '../context/ClassContext';
import {
  ConceptCheatSheet,
  estimateConceptReadingTime,
} from '../data/conceptLibrary';
import { ALL_CONCEPT_SHEETS } from '../data/multiClassConcepts';

export interface ConceptFocusRequest {
  conceptId: string;
  domain: DomainId;
  nonce: number;
}

interface ConceptLibraryProps {
  progress: StudentProgress;
  selectedSubject?: DomainId | 'all';
  focusRequest?: ConceptFocusRequest | null;
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
}

const DOMAIN_TABS: DomainId[] = ['math', 'mental', 'science', 'social'];

export function ConceptLibrary({
  progress,
  selectedSubject = 'all',
  focusRequest,
  onStartDomainTest,
  onOpenLab,
}: ConceptLibraryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { activeClass } = useClassTrack();
  const [classFilter, setClassFilter] = useState<ClassTrackId>(() => activeClass);
  const [selectedDomain, setSelectedDomain] = useState<DomainId>(
    () => focusRequest?.domain ?? (selectedSubject !== 'all' ? selectedSubject : 'math')
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(
    () => focusRequest?.conceptId ?? ALL_CONCEPT_SHEETS[0].id
  );

  // Sync default class filter when global activeClass changes
  useEffect(() => {
    setClassFilter(activeClass);
  }, [activeClass]);

  // Sync domain tab when Quick Subjects selects a specific subject
  useEffect(() => {
    if (selectedSubject === 'all') return;
    setSearchQuery('');
    setSelectedDomain(selectedSubject);
    const firstMatch = ALL_CONCEPT_SHEETS.find((item) => item.domain === selectedSubject);
    if (firstMatch) {
      setSelectedId(firstMatch.id);
    }
  }, [selectedSubject]);

  useEffect(() => {
    if (!focusRequest) return;
    setSearchQuery('');
    const targetSheet = ALL_CONCEPT_SHEETS.find((s) => s.id === focusRequest.conceptId);
    if (targetSheet) {
      const targetGrade = targetSheet.grade ?? 8;
      setClassFilter(`class${targetGrade}` as ClassTrackId);
    }
    setSelectedDomain(focusRequest.domain);
    setSelectedId(focusRequest.conceptId);

    const frame = window.requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusRequest]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const classScopedSheets = useMemo(() => {
    if (classFilter === 'combined') return ALL_CONCEPT_SHEETS;
    const g: GradeLevel =
      classFilter === 'class6'
        ? 6
        : classFilter === 'class7'
          ? 7
          : classFilter === 'class9'
            ? 9
            : classFilter === 'class10'
              ? 10
              : 8;
    return ALL_CONCEPT_SHEETS.filter((item) => (item.grade ?? 8) === g);
  }, [classFilter]);

  const visibleSheets = useMemo(() => {
    if (normalizedQuery.length > 0) {
      return ALL_CONCEPT_SHEETS.filter((item) => {
        const gradeNum = item.grade ?? 8;
        const haystack = [
          item.topic,
          item.summary,
          item.keyRule,
          `class ${gradeNum}`,
          ...item.takeaways,
          DOMAIN_META[item.domain].shortName,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      });
    }
    const inDomain = classScopedSheets.filter((item) => item.domain === selectedDomain);
    return inDomain.length > 0 ? inDomain : classScopedSheets;
  }, [normalizedQuery, selectedDomain, classScopedSheets]);

  const activeSheet: ConceptCheatSheet | null = useMemo(() => {
    if (visibleSheets.length === 0) return null;
    return visibleSheets.find((s) => s.id === selectedId) ?? visibleSheets[0];
  }, [visibleSheets, selectedId]);

  const handleDomainSelect = (domain: DomainId) => {
    setSelectedDomain(domain);
    setSearchQuery('');
    const firstInDomain = classScopedSheets.find((item) => item.domain === domain);
    if (firstInDomain) {
      setSelectedId(firstInDomain.id);
    }
  };

  const activeStat = activeSheet
    ? progress.topicStats[`${activeSheet.domain}::${activeSheet.topic}`]
    : undefined;
  const activeAcc =
    activeStat && activeStat.attempts > 0
      ? Math.round((activeStat.correct / activeStat.attempts) * 100)
      : null;
  const activeReadingTime = activeSheet ? estimateConceptReadingTime(activeSheet) : null;

  return (
    <section
      ref={sectionRef}
      id="concept-library"
      aria-label="ScholarQuest Concept Library"
      className="space-y-6 scroll-mt-20"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095]">
            <BookOpen className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span>Quick-Reference Cheat Sheets</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {ALL_CONCEPT_SHEETS.length} Topics (Classes 6–10)
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Concept Library
          </h2>
          <p className="text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Review core formulas, invariants, and worked shortcuts before jumping into an adaptive
            diagnostic or domain practice drill.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-[#75736A] dark:text-[#8D8A7F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="concept-library-search" className="sr-only">
            Search ScholarQuest concepts and formulas
          </label>
          <input
            id="concept-library-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search formulas or topics..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear concept search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75736A] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Domain & Class Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto max-w-full">
            {DOMAIN_TABS.map((dom) => {
              const isActive = !normalizedQuery && selectedDomain === dom;
              return (
                <button
                  key={dom}
                  type="button"
                  onClick={() => handleDomainSelect(dom)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {DOMAIN_META[dom].shortName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md overflow-x-auto max-w-full">
            {(
              [
                { id: 'combined', label: 'All 6–10' },
                { id: 'class6', label: 'Class 6' },
                { id: 'class7', label: 'Class 7' },
                { id: 'class8', label: 'Class 8' },
                { id: 'class9', label: 'Class 9' },
                { id: 'class10', label: 'Class 10' },
              ] as const
            ).map((cf) => {
              const active = !normalizedQuery && classFilter === cf.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setClassFilter(cf.id);
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#2C2F29] text-[#134E4A] dark:text-[#2DD4BF] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {cf.label}
                </button>
              );
            })}
          </div>
        </div>

        {normalizedQuery && (
          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] font-mono tabular-nums">
            {visibleSheets.length} {visibleSheets.length === 1 ? 'topic' : 'topics'} matching “
            {searchQuery.trim()}”
          </p>
        )}
      </div>

      {/* Two-Column Workbook Reader */}
      {!activeSheet ? (
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
            No concepts matched “{searchQuery.trim()}”
          </p>
          <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            Try searching for keywords like ratio, pressure, longitude, series, or mirror.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#FAF9F5] dark:hover:bg-[#232620] cursor-pointer"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E8E5DC] dark:divide-[#282B25]">
          {/* Left Topic Index */}
          <nav
            aria-label="ScholarQuest concept topics"
            className="lg:col-span-4 divide-y divide-[#EFECE5] dark:divide-[#242721]"
          >
            {visibleSheets.map((item) => {
              const isSelected = item.id === activeSheet.id;
              const stat = progress.topicStats[`${item.domain}::${item.topic}`];
              const acc =
                stat && stat.attempts > 0
                  ? Math.round((stat.correct / stat.attempts) * 100)
                  : null;
              const itemReadingTime = estimateConceptReadingTime(item);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full px-5 py-4 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FAF9F5] dark:bg-[#22251F] text-[#134E4A] dark:text-[#2DD4BF]'
                      : 'text-[#18181B] dark:text-[#F3F1EA] hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C]'
                  }`}
                >
                  <div className="min-w-0">
                    {(normalizedQuery || classFilter === 'combined') && (
                      <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] mb-0.5">
                        Class {item.grade ?? 8} · {DOMAIN_META[item.domain].shortName}
                      </p>
                    )}
                    <p
                      className={`text-sm truncate ${
                        isSelected ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {item.topic}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[11px] text-[#75736A] dark:text-[#8D8A7F] tabular-nums">
                      {itemReadingTime.minutes}m
                    </span>
                    {acc !== null && (
                      <span className="font-mono text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                        {acc}%
                      </span>
                    )}
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected
                          ? 'text-[#134E4A] dark:text-[#2DD4BF] translate-x-0.5'
                          : 'text-[#9D9A8F] dark:text-[#6B6A62]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Right Cheat Sheet Detail */}
          <article className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
                  <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                    Class {activeSheet.grade ?? 8}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#B45309] dark:text-[#FBBF24]">
                    {DOMAIN_META[activeSheet.domain].shortName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Cheat Sheet</span>
                  {activeReadingTime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className="inline-flex items-center gap-1 font-mono tabular-nums text-[#57564F] dark:text-[#A3A095]"
                        aria-label={`Estimated reading time: ${activeReadingTime.label}`}
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {activeReadingTime.label}
                      </span>
                    </>
                  )}
                  {activeAcc !== null && activeStat && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-[#134E4A] dark:text-[#2DD4BF]">
                        Your mastery: {activeAcc}% ({activeStat.attempts} solved)
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  {activeSheet.topic}
                </h3>

                <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                  {activeSheet.summary}
                </p>
              </div>

              {/* Key Formula / Core Rule */}
              <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] space-y-1">
                <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                  Key Formula &amp; Invariant Rule
                </p>
                <p className="font-mono text-xs sm:text-sm font-semibold text-[#134E4A] dark:text-[#2DD4BF] leading-relaxed break-words">
                  {activeSheet.keyRule}
                </p>
              </div>

              {/* Numbered Takeaways */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Essential Study Notes
                </p>
                <ol className="space-y-2 text-sm text-[#3F3E38] dark:text-[#D6D3C8]">
                  {activeSheet.takeaways.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] mt-0.5 shrink-0 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Worked Quick Example */}
              <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] space-y-1.5 text-xs sm:text-sm">
                <p className="font-medium text-[#18181B] dark:text-[#F3F1EA]">
                  Quick Example:{' '}
                  <span className="font-normal text-[#52524E] dark:text-[#B8B5AA]">
                    {activeSheet.workedExample.prompt}
                  </span>
                </p>
                <p className="text-[#134E4A] dark:text-[#2DD4BF] font-medium">
                  Solution:{' '}
                  <span className="font-normal text-[#3F3E38] dark:text-[#D6D3C8]">
                    {activeSheet.workedExample.solution}
                  </span>
                </p>
              </div>
            </div>

            {/* Action Footer */}
            <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onStartDomainTest(activeSheet.domain)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
              >
                Practice {DOMAIN_META[activeSheet.domain].shortName}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenLab(activeSheet.domain)}
                className="text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Explore {DOMAIN_META[activeSheet.domain].labTitle} →
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
