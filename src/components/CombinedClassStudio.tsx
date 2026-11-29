import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, Layers, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import {
  COMBINED_PATHWAYS,
  CombinedPathway,
  FULL_SYLLABUS_TOPICS,
  getGradeReadinessSummaries,
  GRADE_LEVELS,
} from '../data/syllabusCatalog';
import { DOMAIN_META, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';

interface CombinedClassStudioProps {
  progress: StudentProgress;
  onStartCombinedDiagnostic: () => void;
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
  onInspectConcept: (conceptId: string, domain: DomainId) => void;
}

export function CombinedClassStudio({
  progress,
  onStartCombinedDiagnostic,
  onStartDomainTest,
  onOpenLab,
  onInspectConcept,
}: CombinedClassStudioProps) {
  const { activeClass, setActiveClass, combinedGrades, toggleCombinedGrade } = useClassTrack();
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(COMBINED_PATHWAYS[0].id);
  const [selectedStageGrade, setSelectedStageGrade] = useState<GradeLevel>(8);
  const [targetReadinessPct, setTargetReadinessPct] = useState<number>(80);

  const readinessSummaries = useMemo(() => getGradeReadinessSummaries(progress), [progress]);

  const activePathway: CombinedPathway = useMemo(
    () => COMBINED_PATHWAYS.find((p) => p.id === selectedPathwayId) ?? COMBINED_PATHWAYS[0],
    [selectedPathwayId]
  );

  const selectedStage = useMemo(
    () =>
      activePathway.stages.find((s) => s.grade === selectedStageGrade) ??
      activePathway.stages[1],
    [activePathway, selectedStageGrade]
  );

  const activeTopicsCount = useMemo(
    () => FULL_SYLLABUS_TOPICS.filter((t) => combinedGrades.includes(t.grade)).length,
    [combinedGrades]
  );

  // Compute live stage-by-stage stats along the selected pathway
  const stageStats = useMemo(() => {
    return activePathway.stages.map((stage) => {
      const stat = progress.topicStats[`${activePathway.domain}::${stage.topic}`];
      const acc =
        stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
      return {
        ...stage,
        attempts: stat?.attempts ?? 0,
        accuracy: acc,
        isIncluded: combinedGrades.includes(stage.grade),
      };
    });
  }, [activePathway, progress.topicStats, combinedGrades]);

  // Identify highest-leverage bridge recommendation for the target outcome slider
  const recommendedBridgeStage = useMemo(() => {
    const included = stageStats.filter((s) => s.isIncluded);
    const unattempted = included.find((s) => s.attempts === 0);
    if (unattempted) return unattempted;
    const belowTarget = included
      .filter((s) => (s.accuracy ?? 0) < targetReadinessPct)
      .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
    return belowTarget[0] ?? included[included.length - 1] ?? stageStats[0];
  }, [stageStats, targetReadinessPct]);

  // Blended readiness score across active selected grades
  const blendedReadiness = useMemo(() => {
    const relevant = readinessSummaries.filter((r) => combinedGrades.includes(r.grade));
    const practiced = relevant.filter((r) => r.accuracy !== null);
    if (practiced.length === 0) return null;
    const sum = practiced.reduce((acc, r) => acc + (r.accuracy ?? 0), 0);
    return Math.round(sum / practiced.length);
  }, [readinessSummaries, combinedGrades]);

  const launchCombinedClass = () => {
    setActiveClass('combined');
    onStartCombinedDiagnostic();
  };

  return (
    <section
      aria-label="Combined Interactive Class across Classes 6 to 10"
      className={`rounded-lg border transition-colors p-6 sm:p-8 space-y-6 ${
        activeClass === 'combined'
          ? 'bg-white dark:bg-[#191B17] border-[#134E4A] dark:border-[#2DD4BF]/70'
          : 'bg-white dark:bg-[#191B17] border-[#DEDAD0] dark:border-[#2C2F29]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Interactive Combined Class · Classes 6–10
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {combinedGrades.length} {combinedGrades.length === 1 ? 'class' : 'classes'} active (
              {activeTopicsCount} topics)
            </span>
            {blendedReadiness !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24] font-medium">
                  {blendedReadiness}% blended readiness
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Cross-Class Mastery Bridge Studio
          </h2>

          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Combine Classes 6, 7, 8, 9, and 10 in one interactive workspace—trace how NCERT
            foundation ideas evolve into board-level problems and strengthen weak prerequisite links
            before taking mixed-class diagnostics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {activeClass !== 'combined' && (
            <button
              type="button"
              onClick={() => setActiveClass('combined')}
              className="px-4 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              Switch to Combined Class
            </button>
          )}
          <button
            type="button"
            onClick={launchCombinedClass}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
          >
            Start Combined 6–10 Diagnostic
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Grade Blend Selector + Target Outcome Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 p-4 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              1. Configure Classes in Combined Blend
            </p>
            <span className="text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              Active: Classes {combinedGrades.join(' + ')}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {GRADE_LEVELS.map((grade) => {
              const included = combinedGrades.includes(grade);
              const stat = readinessSummaries.find((r) => r.grade === grade);
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => toggleCombinedGrade(grade)}
                  aria-pressed={included}
                  className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                    included
                      ? 'bg-white dark:bg-[#1E211C] border-[#134E4A] dark:border-[#2DD4BF]'
                      : 'bg-[#F1EFE9] dark:bg-[#121411] border-[#E4E0D6] dark:border-[#262924] opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                      Class {grade}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-sm flex items-center justify-center border ${
                        included
                          ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#134E4A] dark:border-[#0F766E] text-white'
                          : 'border-[#C4BFB2] dark:border-[#4A4E45]'
                      }`}
                    >
                      {included && <Check className="w-3 h-3" aria-hidden="true" />}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#57564F] dark:text-[#A3A095] tabular-nums">
                    {stat?.accuracy !== null
                      ? `${stat?.accuracy}% acc · ${stat?.attempts}Q`
                      : `${stat?.topicsTotal ?? 0} syllabus topics`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-4 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="combined-target-slider"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
              2. Target Outcome Threshold
            </label>
            <span className="font-mono text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
              {targetReadinessPct}% ({targetReadinessPct >= 85 ? 'Olympiad' : targetReadinessPct >= 75 ? 'Honours' : 'Proficient'})
            </span>
          </div>

          <input
            id="combined-target-slider"
            type="range"
            min={60}
            max={95}
            step={5}
            value={targetReadinessPct}
            onChange={(e) => setTargetReadinessPct(Number(e.target.value))}
            className="w-full accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
          />

          <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
            Recommended next bridge:{' '}
            <strong className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              Class {recommendedBridgeStage.grade} · {recommendedBridgeStage.topic}
            </strong>{' '}
            {recommendedBridgeStage.accuracy !== null
              ? `(${recommendedBridgeStage.accuracy}% vs ${targetReadinessPct}% goal)`
              : '(untested prerequisite)'}
          </p>
        </div>
      </div>

      {/* Interactive Concept Progression Pathways (Class 7 -> 8 -> 9 -> 10) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            3. Interactive Cross-Class Progression Pathway
          </p>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md max-w-full">
            {COMBINED_PATHWAYS.map((pathway) => {
              const isSel = pathway.id === activePathway.id;
              return (
                <button
                  key={pathway.id}
                  type="button"
                  onClick={() => setSelectedPathwayId(pathway.id)}
                  className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                      : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                  }`}
                >
                  {DOMAIN_META[pathway.domain].shortName}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Connected Grade Stages (Class 6 -> 10) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {stageStats.map((stage, stageIdx) => {
            const isActiveStage = stage.grade === selectedStage.grade;
            return (
              <button
                key={stage.grade}
                type="button"
                onClick={() => setSelectedStageGrade(stage.grade)}
                className={`p-4 rounded-md border text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                  isActiveStage
                    ? 'bg-[#FCFBF8] dark:bg-[#1E211C] border-[#134E4A] dark:border-[#2DD4BF]'
                    : 'bg-[#FAF9F5] dark:bg-[#151714] border-[#E5E2D9] dark:border-[#262924] hover:border-[#C9C4B6] dark:hover:border-[#3A3E36]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                      Step {stageIdx + 1} · Class {stage.grade}
                    </span>
                    <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                      {stage.accuracy !== null ? `${stage.accuracy}%` : 'Ready'}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    {stage.topic}
                  </h3>
                  <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                    {stage.coreIdea}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EFECE5] dark:border-[#262924] flex items-center justify-between text-[11px] font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  <span>{stage.isIncluded ? 'In blend' : 'Excluded'}</span>
                  <span>{stage.attempts} solved</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Action Bar + Cross-Grade Bridge Insight */}
        <div className="p-4 sm:p-5 bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#262924] rounded-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {activePathway.title} · Class {selectedStage.grade} Focus
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#6B6A62] dark:text-[#8D8A7F]">
                {activePathway.outcomeSummary}
              </span>
            </div>
            <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
              {activePathway.bridgeInsight}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onInspectConcept(selectedStage.conceptId, activePathway.domain)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Read Class {selectedStage.grade} Sheet
            </button>
            <button
              type="button"
              onClick={() => onOpenLab(activePathway.domain)}
              className="px-3 py-1.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
            >
              Open Skill Lab
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveClass(`class${selectedStage.grade}` as `class${GradeLevel}`);
                onStartDomainTest(activePathway.domain);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#FAF9F6] bg-[#18181B] dark:bg-[#EDEAE2] dark:text-[#111210] rounded-md hover:bg-[#2E2E33] dark:hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Drill Class {selectedStage.grade} {DOMAIN_META[activePathway.domain].shortName}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
