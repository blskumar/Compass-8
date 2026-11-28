import { useEffect, useState } from 'react';
import { Check, Copy, Quote } from 'lucide-react';
import { DailyWisdomSnapshot, getDailyWisdomSnapshot } from '../data/dailyWisdom';

export function DailyWisdomWidget() {
  const [snapshot, setSnapshot] = useState<DailyWisdomSnapshot>(() =>
    getDailyWisdomSnapshot()
  );
  const [copied, setCopied] = useState(false);

  // Keep the 24-hour quote and countdown synced every minute across midnight transitions
  useEffect(() => {
    const sync = () => {
      setSnapshot(getDailyWisdomSnapshot());
    };
    const intervalId = window.setInterval(sync, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleCopyQuote = async () => {
    const text = `"${snapshot.quote.quote}" — ${snapshot.quote.author}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard write unavailable in this context
    }
  };

  return (
    <section aria-label="Daily Wisdom motivational quote">
      <div className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 sm:p-8 space-y-5">
        {/* Top Metadata Strip (Unboxed Editorial Typography) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Quote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Daily Wisdom
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-[#57564F] dark:text-[#A3A095]">
              {snapshot.quote.theme}
            </span>
            <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {snapshot.dateLabel} · Edition {String(snapshot.dayNumber).padStart(2, '0')}/
              {snapshot.totalQuotes}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] tabular-nums">
              {snapshot.nextChangeLabel}
            </span>
            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#18181B] dark:text-[#F3F1EA] bg-[#FAF9F5] dark:bg-[#1F221D] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#EFECE5] dark:hover:bg-[#282B25] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check
                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy
                    className="w-3.5 h-3.5 text-[#57564F] dark:text-[#A3A095] shrink-0"
                    aria-hidden="true"
                  />
                  Copy Quote
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quote & Study Connection Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <blockquote className="lg:col-span-8 space-y-3">
            <p className="font-display text-xl sm:text-2xl font-medium text-[#18181B] dark:text-[#F3F1EA] leading-snug [text-wrap:balance]">
              “{snapshot.quote.quote}”
            </p>
            <footer className="flex flex-wrap items-center gap-2 text-xs text-[#57564F] dark:text-[#A3A095]">
              <cite className="not-italic font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                — {snapshot.quote.author}
              </cite>
              <span className="text-[#C4BFB2] dark:text-[#4A4E45]" aria-hidden="true">
                ·
              </span>
              <span>{snapshot.quote.role}</span>
            </footer>
          </blockquote>

          <div className="lg:col-span-4 bg-[#FAF9F5] dark:bg-[#151714] rounded-md p-4 space-y-1.5">
            <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
              Today’s Study Takeaway · Refreshes Every 24h
            </p>
            <p className="text-xs sm:text-[13px] text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
              {snapshot.quote.studyNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
