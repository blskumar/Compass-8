import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, Sparkles, X } from 'lucide-react';
import { DOMAIN_META } from '../types/aptitude';
import { BadgeStatus } from '../utils/badges';
import { useSound } from '../context/SoundContext';
import { BadgeSeal } from './BadgeSeal';

interface AchievementCelebrationPopupProps {
  badges: BadgeStatus[];
  onViewProgress: () => void;
  onDismiss: () => void;
}

const CELEBRATION_SPARKS = [
  { x: -46, y: -24, rotate: -18, color: 'bg-[#B45309] dark:bg-[#F59E0B]', size: 'w-2 h-1' },
  { x: 48, y: -22, rotate: 22, color: 'bg-[#134E4A] dark:bg-[#2DD4BF]', size: 'w-2 h-1' },
  { x: -34, y: 18, rotate: 34, color: 'bg-[#D97706] dark:bg-[#FBBF24]', size: 'w-1.5 h-1.5' },
  { x: 38, y: 16, rotate: -28, color: 'bg-[#0F766E] dark:bg-[#5EEAD4]', size: 'w-1.5 h-1.5' },
  { x: -16, y: -34, rotate: 12, color: 'bg-[#B45309] dark:bg-[#FBBF24]', size: 'w-1.5 h-1' },
  { x: 20, y: -32, rotate: -14, color: 'bg-[#134E4A] dark:bg-[#2DD4BF]', size: 'w-1.5 h-1' },
];

export function AchievementCelebrationPopup({
  badges,
  onViewProgress,
  onDismiss,
}: AchievementCelebrationPopupProps) {
  const { playBadgeUnlockedSound } = useSound();
  const prefersReducedMotion = useReducedMotion();

  const signature = badges.map((b) => b.id).join('|');

  useEffect(() => {
    if (badges.length === 0) return;
    playBadgeUnlockedSound();
  }, [signature, badges.length, playBadgeUnlockedSound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onDismiss]);

  if (badges.length === 0) return null;

  const domainExpertBadges = badges.filter((b) => b.category === 'Domain Expert');
  const hasDomainExpert = domainExpertBadges.length > 0;
  const primaryBadge = domainExpertBadges[0] ?? badges[0];

  const headline =
    badges.length === 1
      ? hasDomainExpert
        ? 'Domain Expert Mastery Unlocked'
        : 'Achievement Unlocked'
      : hasDomainExpert
        ? `${badges.length} New Achievements Unlocked`
        : `${badges.length} Badges Earned`;

  const eyebrowLabel =
    hasDomainExpert && domainExpertBadges.length === badges.length
      ? '100% Sub-Topic Mastery'
      : 'Milestone Celebration';

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="achievement-celebration-title"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[440px] z-50 bg-white dark:bg-[#191B17] border border-[#D4B475] dark:border-[#B45309]/80 rounded-lg shadow-xl shadow-black/12 dark:shadow-black/50 overflow-hidden"
    >
      {/* Top Celebration Banner */}
      <div className="relative px-5 pt-4 pb-3.5 bg-[#FAF6EC] dark:bg-[#221D14] border-b border-[#EAD9B0] dark:border-[#4D391A] flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#92400E] dark:text-[#FBBF24]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {eyebrowLabel}
            </span>
            {primaryBadge.domain && (
              <>
                <span aria-hidden="true" className="text-[#C7B385] dark:text-[#6B5430]">
                  ·
                </span>
                <span className="font-medium text-[#57564F] dark:text-[#C5BEAD]">
                  {DOMAIN_META[primaryBadge.domain].shortName}
                </span>
              </>
            )}
          </div>
          <h2
            id="achievement-celebration-title"
            className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug"
          >
            {headline}
          </h2>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss achievement notification"
          className="p-1.5 -m-1 rounded-md text-[#6B6A62] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#EFE7D1] dark:hover:bg-[#31291B] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Earned Badge Showcase */}
      <div className="p-5 space-y-4">
        {badges.length === 1 ? (
          <div className="flex items-start gap-4">
            <div className="relative shrink-0 pt-0.5">
              {!prefersReducedMotion &&
                CELEBRATION_SPARKS.map((spark, index) => (
                  <motion.span
                    key={index}
                    aria-hidden="true"
                    initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.6, rotate: 0 }}
                    animate={{
                      opacity: 0,
                      x: spark.x,
                      y: spark.y,
                      scale: 1,
                      rotate: spark.rotate,
                    }}
                    transition={{
                      duration: 0.85,
                      delay: 0.08 + index * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[1px] ${spark.size} ${spark.color}`}
                  />
                ))}
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 0.78, rotate: -10 }}
                animate={prefersReducedMotion ? undefined : { scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              >
                <BadgeSeal
                  icon={primaryBadge.icon}
                  unlocked={true}
                  tier={primaryBadge.tier}
                  size="lg"
                />
              </motion.div>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#6B6A62] dark:text-[#9D9A8F]">
                <span className="text-[#92400E] dark:text-[#FBBF24] font-semibold">
                  {primaryBadge.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{primaryBadge.tier} Seal</span>
              </div>
              <h3 className="font-display text-base font-semibold text-[#18181B] dark:text-[#F3F1EA] leading-snug">
                {primaryBadge.title}
              </h3>
              <p className="text-xs text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
                {primaryBadge.description}
              </p>
              <p className="pt-0.5 font-mono text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF] tabular-nums">
                {primaryBadge.progressLabel}
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {badges.map((badge, idx) => (
              <motion.li
                key={badge.id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.06 }}
                className="flex items-center gap-3 p-3 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29]"
              >
                <BadgeSeal icon={badge.icon} unlocked={true} tier={badge.tier} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6B6A62] dark:text-[#9D9A8F]">
                    <span className="font-semibold text-[#92400E] dark:text-[#FBBF24]">
                      {badge.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{badge.progressLabel}</span>
                  </div>
                  <p className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA] truncate">
                    {badge.title}
                  </p>
                </div>
                <Award
                  className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0"
                  aria-hidden="true"
                />
              </motion.li>
            ))}
          </ul>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EFECE5] dark:border-[#262924]">
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs font-medium text-[#57564F] dark:text-[#A3A095] hover:text-[#18181B] dark:hover:text-[#F3F1EA] underline-offset-4 hover:underline whitespace-nowrap cursor-pointer"
          >
            Keep Learning
          </button>
          <button
            type="button"
            onClick={onViewProgress}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Achievements
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
