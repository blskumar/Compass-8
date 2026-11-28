import { Zap } from 'lucide-react';

interface QuickTipBannerProps {
  category: string;
  tip: string;
}

export function QuickTipBanner({ category, tip }: QuickTipBannerProps) {
  return (
    <div
      role="note"
      aria-label={`Quick Tip: ${category}`}
      className="px-3.5 py-2.5 rounded-md bg-[#F2F7F6] dark:bg-[#13211F] border border-[#CFE0DC] dark:border-[#24403C] space-y-1"
    >
      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
        <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Quick Tip</span>
        <span aria-hidden="true" className="opacity-50">
          ·
        </span>
        <span className="font-mono font-medium">{category}</span>
      </p>
      <p className="text-xs text-[#27272A] dark:text-[#E5E2D8] leading-relaxed">{tip}</p>
    </div>
  );
}
