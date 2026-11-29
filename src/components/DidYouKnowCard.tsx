import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BookOpen, RefreshCw } from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { CLASS_TRACKS, GRADE_LEVELS } from '../data/syllabusCatalog';
import { DOMAIN_META, DomainId, GradeLevel } from '../types/aptitude';
import {
  DID_YOU_KNOW_ENTRIES,
  DidYouKnowEntry,
  pickRandomDidYouKnow,
} from '../data/didYouKnow';

interface DidYouKnowCardProps {
  selectedSubject?: DomainId | 'all';
  onStartDomainTest: (domain: DomainId) => void;
  onOpenLab: (domain: DomainId) => void;
}

const FILTER_OPTIONS: { id: DomainId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'math', label: 'Math' },
  { id: 'mental', label: 'Logic' },
  { id: 'science', label: 'Science' },
  { id: 'social', label: 'Social' },
];

export function DidYouKnowCard({
  selectedSubject = 'all',
  onStartDomainTest,
  onOpenLab,
}: DidYouKnowCardProps) {
  const prefersReduced = useReducedMotion();
  const { activeClass, combinedGrades } = useClassTrack();
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>(() => selectedSubject);
  const [entry, setEntry] = useState<DidYouKnowEntry>(() =>
    pickRandomDidYouKnow(undefined, selectedSubject, activeClass, combinedGrades)
  );
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    setDomainFilter(selectedSubject);
    setEntry((current) =>
      selectedSubject !== 'all' && current.domain === selectedSubject
        ? current
        : pickRandomDidYouKnow(current.id, selectedSubject, activeClass, combinedGrades)
    );
  }, [selectedSubject, activeClass, combinedGrades]);

  const allowedGrades: GradeLevel[] =
    activeClass === 'combined'
      ? combinedGrades.length > 0
        ? combinedGrades
        : [...GRADE_LEVELS]
      : [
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

  useEffect(() => {
    const entryGrade = entry.grade ?? 8;
    if (!allowedGrades.includes(entryGrade)) {
      setEntry((current) =>
        pickRandomDidYouKnow(current.id, domainFilter, activeClass, combinedGrades)
      );
      setSpinCount((c) => c + 1);
    }
  }, [activeClass, combinedGrades, domainFilter, entry.grade, allowedGrades]);

  const entryNumber =
    DID_YOU_KNOW_ENTRIES.findIndex((item) => item.id === entry.id) + 1;
  const domainMeta = DOMAIN_META[entry.domain];

  const handleNextFact = () => {
    setEntry((current) =>
      pickRandomDidYouKnow(current.id, domainFilter, activeClass, combinedGrades)
    );
    setSpinCount((c) => c + 1);
  };

  const handleFilterChange = (nextFilter: DomainId | 'all') => {
    setDomainFilter(nextFilter);
    setEntry((current) =>
      pickRandomDidYouKnow(current.id, nextFilter, activeClass, combinedGrades)
    );
    setSpinCount((c) => c + 1);
  };

  return (
    <section aria-label="Did you know study note">
      <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-8 space-y-6">
        {/* Top Row: Editorial Kicker + Subject Filter + Shuffle Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Did you know?
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#57564F] dark:text-[#A3A095]">
              {entry.kind}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
              Class {entry.grade ?? 8}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              Note {String(entryNumber).padStart(2, '0')} / {DID_YOU_KNOW_ENTRIES.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter study notes by subject"
              className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-[#EDEAE2] dark:bg-[#1E201C]"
            >
              {FILTER_OPTIONS.map((opt) => {
                const isActive = domainFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleFilterChange(opt.id)}
                    aria-pressed={isActive}
                    className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                        : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNextFact}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#1F221D] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#282B25] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF] transition-transform duration-300"
                style={prefersReduced ? undefined : { transform: `rotate(${spinCount * 180}deg)` }}
                aria-hidden="true"
              />
              Another note
            </button>
          </div>
        </div>

        {/* Main Animated Study Note Body */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={entry.id}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-8 space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug [text-wrap:balance]">
                {entry.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#52524E] dark:text-[#B8B5AA] leading-relaxed max-w-2xl">
                {entry.body}
              </p>
            </div>

            <div className="lg:col-span-4 bg-[#FAF9F5] dark:bg-[#151714] rounded-md p-4 space-y-1.5">
              <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                Quick Mental Anchor · {domainMeta.shortName}
              </p>
              <p className="font-mono text-xs sm:text-[13px] font-medium text-[#134E4A] dark:text-[#2DD4BF] leading-relaxed tabular-nums">
                {entry.takeaway}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Quiet Contextual Footer Links */}
        <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#6B6A62] dark:text-[#8D8A7F]">
            Linked {CLASS_TRACKS[activeClass].shortLabel} pillar:{' '}
            <strong className="font-medium text-[#3F3E38] dark:text-[#D6D3C8]">
              {domainMeta.name}
            </strong>
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLab(entry.domain)}
              className="font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Explore {domainMeta.labTitle}
            </button>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => onStartDomainTest(entry.domain)}
              className="inline-flex items-center gap-1 font-semibold text-[#18181B] dark:text-[#F3F1EA] hover:text-[#134E4A] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap cursor-pointer"
            >
              Practice {domainMeta.shortName}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
