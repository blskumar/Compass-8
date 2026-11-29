import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Clock, FlaskConical, Search, X } from 'lucide-react';
import { estimateConceptReadingTime } from '../data/conceptLibrary';
import { getConceptSheetsForClass } from '../data/multiClassConcepts';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { useClassTrack } from '../context/ClassContext';
import { ClassTrackId, DomainId } from '../types/aptitude';
import {
  ConceptSearchResult,
  getQuickConceptSuggestions,
  searchConceptLibrary,
} from '../utils/conceptSearch';

interface QuickConceptSearchBarProps {
  onSelectConcept: (conceptId: string, domain: DomainId) => void;
  onOpenLab?: (domain: DomainId) => void;
}

const PLACEHOLDER_BY_CLASS: Record<ClassTrackId, string> = {
  class6: 'Find a Class 6 cheat sheet or formula (e.g. primes, HCF, fractions, magnets, globe)...',
  class7: 'Find a Class 7 cheat sheet or formula (e.g. integers, equations, heat, atmosphere)...',
  class8: 'Find a Class 8 cheat sheet or formula (e.g. ratio, pressure, IST, mirror)...',
  class9: 'Find a Class 9 cheat sheet or formula (e.g. polynomials, Heron, motion, mole)...',
  class10: 'Find a Class 10 cheat sheet or formula (e.g. quadratic, Ohm, trigonometry, pH)...',
  combined: 'Find a Classes 6–10 cheat sheet or formula (e.g. HCF, equations, circuits, quadratic)...',
};

const KEYWORD_HINTS_BY_CLASS: Record<ClassTrackId, string[]> = {
  class6: ['primes', 'HCF', 'fractions', 'magnets', 'symmetry', 'globe'],
  class7: ['integers', 'equations', 'triangles', 'heat', 'acids', 'atmosphere'],
  class8: ['ratio', 'pressure', 'IST', 'mirror', 'series', 'linear'],
  class9: ['polynomials', 'Heron', 'motion', 'mole', 'monsoon', 'surds'],
  class10: ['quadratic', 'Ohm', 'trigonometry', 'pH', 'lenses', 'federalism'],
  combined: ['HCF', 'ratio', 'quadratic', 'polynomial', 'Ohm', 'longitude'],
};

export function QuickConceptSearchBar({
  onSelectConcept,
  onOpenLab,
}: QuickConceptSearchBarProps) {
  const { activeClass } = useClassTrack();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const classLabel = CLASS_TRACKS[activeClass].shortLabel;
  const classSheetsCount = useMemo(
    () => getConceptSheetsForClass(activeClass).length,
    [activeClass]
  );
  const keywordHints = KEYWORD_HINTS_BY_CLASS[activeClass] ?? KEYWORD_HINTS_BY_CLASS.combined;

  const trimmed = query.trim();
  const results: ConceptSearchResult[] = useMemo(() => {
    if (trimmed.length === 0) {
      return getQuickConceptSuggestions(activeClass);
    }
    return searchConceptLibrary(trimmed, 8, activeClass);
  }, [trimmed, activeClass]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [trimmed, activeClass]);

  // Global "/" keyboard shortcut to jump into Quick Concept search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      setIsOpen(true);
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const handleNavigateConcept = (result: ConceptSearchResult) => {
    onSelectConcept(result.sheet.id, result.sheet.domain);
    setIsOpen(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = results[highlightedIndex] ?? results[0];
      if (chosen) {
        handleNavigateConcept(chosen);
      }
    }
  };

  return (
    <div ref={containerRef} className="w-full min-w-0 flex flex-col gap-2">
      <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 transition-colors focus-within:border-[#134E4A] dark:focus-within:border-[#2DD4BF]">
        {/* Left Label & mobile Browse All */}
        <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <BookOpen
              className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF] shrink-0"
              aria-hidden="true"
            />
            <label
              htmlFor="global-quick-concept-search"
              className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA] whitespace-nowrap"
            >
              Quick Concept
            </label>
            <span className="hidden md:inline text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              |
            </span>
          </div>

          <a
            href="#concept-library"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
              document.getElementById('concept-library')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }}
            className="sm:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Browse All {classSheetsCount}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Search Field */}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <Search
            className="w-4 h-4 text-[#75736A] dark:text-[#8D8A7F] shrink-0 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="global-quick-concept-search"
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls="quick-concept-results-listbox"
            aria-autocomplete="list"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={PLACEHOLDER_BY_CLASS[activeClass]}
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                  setIsOpen(true);
                }}
                aria-label="Clear quick concept search"
                className="p-1 rounded text-[#75736A] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                title="Press / to search concepts"
                className="hidden sm:inline-flex items-center px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F] bg-[#FAF9F5] dark:bg-[#141613] border border-[#DEDAD0] dark:border-[#2C2F29] rounded"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Jump to full library button (sm+) */}
        <a
          href="#concept-library"
          onClick={(e) => {
            e.preventDefault();
            setIsOpen(false);
            document.getElementById('concept-library')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }}
          className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] dark:text-[#2DD4BF] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          Browse All {classSheetsCount}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Results Panel (in-flow so it never overlaps hero controls or nav drawers) */}
      {isOpen && (
        <div
          id="quick-concept-results-listbox"
          role="listbox"
          aria-label="Quick concept search results"
          className="w-full bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg shadow-lg shadow-black/5 dark:shadow-black/35 overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-[#FAF9F5] dark:bg-[#151714] border-b border-[#EFECE5] dark:border-[#262924] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
            <span>
              {trimmed
                ? `${results.length} matching ${results.length === 1 ? 'concept' : 'concepts'} in Concept Library`
                : `${classLabel} Starter Cheat Sheets · Type a keyword to search all ${classSheetsCount} topics`}
            </span>
            <span className="hidden sm:inline font-mono">↑↓ navigate · Enter open · Esc close</span>
          </div>

          {results.length === 0 ? (
            <div className="p-6 text-center space-y-3">
              <p className="text-sm font-medium text-[#18181B] dark:text-[#F3F1EA]">
                No theory modules or cheat sheets matched “{trimmed}”
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] mr-1">Try:</span>
                {keywordHints.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      setQuery(kw);
                      inputRef.current?.focus();
                    }}
                    className="px-2.5 py-1 text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#EFECE5] dark:divide-[#262924] max-h-[380px] overflow-y-auto">
              {results.map((result, idx) => {
                const isHighlighted = idx === highlightedIndex;
                const readingTime = estimateConceptReadingTime(result.sheet);
                return (
                  <div
                    key={result.sheet.id}
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isHighlighted
                        ? 'bg-[#FAF9F5] dark:bg-[#22251F]'
                        : 'hover:bg-[#FCFBF8] dark:hover:bg-[#1E211C]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavigateConcept(result)}
                      className="flex-1 text-left min-w-0 space-y-1 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                        <span className="font-mono font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
                          Class {result.sheet.grade ?? 8}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          {result.domainShortName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{result.matchedIn}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {readingTime.label}
                        </span>
                        {result.relatedLab && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#134E4A] dark:text-[#2DD4BF] font-medium">
                              Lab: {result.relatedLab.label}
                            </span>
                          </>
                        )}
                      </div>

                      <p className="font-display text-sm sm:text-base font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {result.sheet.topic}
                      </p>

                      <p
                        className={`text-xs truncate ${
                          result.matchedIn === 'Formula' || result.matchedIn === 'Topic'
                            ? 'font-mono text-[#134E4A] dark:text-[#2DD4BF]'
                            : 'text-[#57564F] dark:text-[#A3A095]'
                        }`}
                      >
                        {result.snippet}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {result.relatedLab && onOpenLab && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                            onOpenLab(result.sheet.domain);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#3F3E38] dark:text-[#D6D3C8] bg-white dark:bg-[#191B17] border border-[#D6D2C7] dark:border-[#32352E] rounded hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <FlaskConical className="w-3 h-3" aria-hidden="true" />
                          Lab
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleNavigateConcept(result)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Open Sheet
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
