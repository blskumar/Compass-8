import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Circle, Compass, GitBranch } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { GRADE_LEVELS } from '../data/syllabusCatalog';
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
  onInspectConcept: (conceptId: string, domain: DomainId) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
}

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];

const GRADE_OPTIONS: Array<{ value: ExplorerGradeScope; label: string }> = [
  { value: 'all', label: 'All Grades (7–10)' },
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

export function SyllabusExplorer({
  progress,
  onInspectConcept,
  onStartDomainTest,
  onOpenLab,
}: SyllabusExplorerProps) {
  const { activeClass, setActiveClass } = useClassTrack();
  const [gradeScope, setGradeScope] = useState<ExplorerGradeScope>('all');
  const [domainScope, setDomainScope] = useState<ExplorerDomainScope>('all');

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
      aria-label="Syllabus Explorer for Grades 7 to 10"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-8 space-y-7"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Syllabus Explorer · Grades 7–10
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {totalPracticedTopics}/{totalCurriculumTopics} topics explored
            </span>
            <span aria-hidden="true">·</span>
            <span>4-year vertical curriculum map</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Curriculum Progression Across Classes 7, 8, 9 &amp; 10
          </h2>
          <p className="text-sm text-[#52524E] dark:text-[#B8B5AA] max-w-2xl leading-relaxed">
            Compare key topics grade by grade to see how foundational habits from Class 7 and 8
            build into high-school derivations in Class 9 and board fluency in Class 10.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
          {/* Grade Selector */}
          <div
            role="tablist"
            aria-label="Filter syllabus explorer by class grade"
            className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27]"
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

          {/* Domain Filter */}
          <div
            role="tablist"
            aria-label="Filter syllabus explorer by subject pillar"
            className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#F4F1EA] dark:bg-[#131512] border border-[#E5E2D9] dark:border-[#2A2D27]"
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
        </div>
      </div>

      {/* 4-Stage Progression Stepper */}
      <nav aria-label="Grade progression ladder" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {gradeModels.map((item, idx) => {
          const isFocused = gradeScope === item.grade;
          const isActiveClassTrack = activeClass === item.classTrackId;
          return (
            <button
              key={item.grade}
              type="button"
              onClick={() => setGradeScope(isFocused ? 'all' : item.grade)}
              className={`text-left px-4 py-3 rounded-md border transition-colors cursor-pointer ${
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
                  {item.topicsPracticed}/{item.topicsTotal}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] truncate">
                {item.stageSubtitle}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
                {isActiveClassTrack
                  ? 'Active workspace'
                  : item.accuracy !== null
                  ? `${item.accuracy}% accuracy`
                  : 'Click to inspect grade'}
              </p>
            </button>
          );
        })}
      </nav>

      {/* Main Curriculum Matrix OR Single-Grade Deep Summary */}
      {gradeScope === 'all' ? (
        <div className="border border-[#E5E2D9] dark:border-[#282B25] rounded-lg grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 xl:divide-x divide-[#E5E2D9] dark:divide-[#282B25] overflow-hidden">
          {gradeModels.map((gradeItem, colIdx) => {
            const isActiveWorkspace = activeClass === gradeItem.classTrackId;
            const tabletTopBorder =
              colIdx >= 2 ? 'md:border-t xl:border-t-0 md:border-[#E5E2D9] dark:md:border-[#282B25]' : '';
            const tabletRightBorder =
              colIdx % 2 === 0 ? 'md:border-r xl:border-r-0 md:border-[#E5E2D9] dark:md:border-[#282B25]' : '';

            return (
              <div
                key={gradeItem.grade}
                className={`p-5 flex flex-col justify-between gap-5 bg-[#FCFBF8] dark:bg-[#161814] ${tabletTopBorder} ${tabletRightBorder}`}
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
                {focusedGradeModel.grade > 7 && (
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
                                {topicItem.accuracy !== null ? `${topicItem.accuracy}%` : 'Unstarted'}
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

      {/* Vertical Subject Progression Arcs (Grades 7 -> 10) */}
      <div className="pt-6 border-t border-[#EFECE5] dark:border-[#262924] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              How Topics Connect from Class 7 to Class 10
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {pathway.stages.map((stage, stageIdx) => {
                  const isGradeHighlighted = gradeScope === stage.grade;
                  return (
                    <button
                      key={`${pathway.id}-${stage.grade}`}
                      type="button"
                      onClick={() => onInspectConcept(stage.conceptId, pathway.domain)}
                      className={`text-left px-3 py-2 rounded border transition-colors cursor-pointer ${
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
