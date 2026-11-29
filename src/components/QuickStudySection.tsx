import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Flame,
  RefreshCw,
} from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { DOMAIN_META, DomainId, StudentProgress } from '../types/aptitude';
import {
  QuickStudySelection,
  QuickStudyTopicCard,
  selectQuickStudyTopics,
} from '../utils/quickStudy';

interface QuickStudySectionProps {
  progress: StudentProgress;
  selectedSubject?: DomainId | 'all';
  onStartDomainTest: (domain: DomainId) => void;
  onInspectConcept: (conceptId: string, domain: DomainId) => void;
}

function getUrgencyVisuals(topic: QuickStudyTopicCard) {
  if (topic.urgency === 'high') {
    return {
      textClass: 'text-rose-700 dark:text-rose-400',
      Icon: AlertTriangle,
    };
  }
  if (topic.urgency === 'medium' || topic.urgency === 'pace') {
    return {
      textClass: 'text-[#B45309] dark:text-[#FBBF24]',
      Icon: Clock,
    };
  }
  return {
    textClass: 'text-[#134E4A] dark:text-[#2DD4BF]',
    Icon: Compass,
  };
}

export function QuickStudySection({
  progress,
  selectedSubject = 'all',
  onStartDomainTest,
  onInspectConcept,
}: QuickStudySectionProps) {
  const prefersReduced = useReducedMotion();
  const { activeClass, combinedGrades } = useClassTrack();
  const [spinCount, setSpinCount] = useState(0);
  const [selection, setSelection] = useState<QuickStudySelection>(() =>
    selectQuickStudyTopics(progress, activeClass, combinedGrades, {
      domainFilter: selectedSubject,
    })
  );

  useEffect(() => {
    setSelection(
      selectQuickStudyTopics(progress, activeClass, combinedGrades, {
        domainFilter: selectedSubject,
      })
    );
  }, [progress, activeClass, combinedGrades, selectedSubject]);

  const handleShuffle = () => {
    const currentKeys = selection.topics.map((t) => t.key);
    setSelection(
      selectQuickStudyTopics(progress, activeClass, combinedGrades, {
        excludeKeys: currentKeys,
        domainFilter: selectedSubject,
      })
    );
    setSpinCount((c) => c + 1);
  };

  const subjectLabel =
    selectedSubject !== 'all' ? DOMAIN_META[selectedSubject].shortName : null;

  return (
    <section
      aria-label="Quick Study urgent weak-area topics"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg overflow-hidden"
    >
      {/* Editorial Header */}
      <div className="p-6 border-b border-[#EFECE5] dark:border-[#262924] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B6A62] dark:text-[#8D8A7F]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Urgent Focus
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
              {subjectLabel ? `${selection.classLabel} · ${subjectLabel}` : selection.classLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {selection.hasWeakAreas
                ? `${selection.weakAreaCount} weak ${selection.weakAreaCount === 1 ? 'area' : 'areas'} detected`
                : `${selection.totalClassTopics} syllabus topics`}
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] [text-wrap:balance]">
            {subjectLabel ? `Quick Study · ${subjectLabel}` : 'Quick Study'}
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            {selection.hasWeakAreas
              ? `Three randomly sampled urgent ${subjectLabel ? `${subjectLabel} ` : ''}topics from your ${selection.classLabel} weak areas to review and drill right now.`
              : `No weak spots logged in ${selection.classLabel}${subjectLabel ? ` ${subjectLabel}` : ''} yet — here are priority syllabus topics to baseline first.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#1F221D] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#282B25] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw
            className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] transition-transform duration-300"
            style={prefersReduced ? undefined : { transform: `rotate(${spinCount * 180}deg)` }}
            aria-hidden="true"
          />
          Shuffle Topics
        </button>
      </div>

      {/* 3-Column Architectural Topic Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E8E5DC] dark:divide-[#282B25]">
        {selection.topics.map((item) => {
          const domainMeta = DOMAIN_META[item.domain];
          const { textClass, Icon } = getUrgencyVisuals(item);

          return (
            <article
              key={item.key}
              className="p-6 flex flex-col justify-between gap-5 hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-mono font-medium text-[#57564F] dark:text-[#A3A095] tabular-nums">
                    Class {item.grade}
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span className="font-medium text-[#134E4A] dark:text-[#2DD4BF]">
                    {domainMeta.shortName}
                  </span>
                  <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                    ·
                  </span>
                  <span className={`inline-flex items-center gap-1 font-medium ${textClass}`}>
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {item.urgencyLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                    {item.topic}
                  </h3>
                  <p className="text-xs text-[#52524E] dark:text-[#B8B5AA] leading-relaxed">
                    {item.diagnosis}
                  </p>
                </div>

                <p className="font-mono text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
                  {item.attempts > 0 && item.accuracy !== null
                    ? `${item.accuracy}% accuracy · ${item.attempts} solved · ${item.avgSeconds}s avg`
                    : `0 attempts · Target ${item.targetSeconds ?? 25}s pace`}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspectConcept(item.conceptSheet.id, item.domain)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Review Rule
                </button>

                <button
                  type="button"
                  onClick={() => onStartDomainTest(item.domain)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] dark:text-[#111210] bg-[#18181B] dark:bg-[#EDEAE2] rounded-md hover:bg-[#2E2E33] dark:hover:bg-[#FFFFFF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Practice Now
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
