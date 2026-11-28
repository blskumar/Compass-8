import {
  Award,
  Brain,
  Calculator,
  CalendarCheck2,
  Compass,
  Flame,
  FlaskConical,
  Globe,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { BadgeIconId, BadgeTier } from '../utils/badges';

interface BadgeSealProps {
  icon: BadgeIconId;
  unlocked: boolean;
  tier?: BadgeTier;
  size?: 'md' | 'lg';
}

function getTierPalette(unlocked: boolean, tier: BadgeTier) {
  if (!unlocked) {
    return {
      ring: 'stroke-[#D2CEC2] dark:stroke-[#383B33]',
      innerRing: 'stroke-[#E2DFD5] dark:stroke-[#2D302A]',
      bg: 'bg-[#F0EEE8] dark:bg-[#1E211C]',
      icon: 'text-[#8C8A80] dark:text-[#78756C]',
    };
  }

  switch (tier) {
    case 'Gold':
      return {
        ring: 'stroke-[#B45309] dark:stroke-[#F59E0B]',
        innerRing: 'stroke-[#D97706]/55 dark:stroke-[#FBBF24]/50',
        bg: 'bg-[#FEF3C7]/75 dark:bg-[#78350F]/35',
        icon: 'text-[#92400E] dark:text-[#FBBF24]',
      };
    case 'Silver':
      return {
        ring: 'stroke-[#134E4A] dark:stroke-[#2DD4BF]',
        innerRing: 'stroke-[#0F766E]/45 dark:stroke-[#5EEAD4]/40',
        bg: 'bg-[#CCFBF1]/60 dark:bg-[#134E4A]/35',
        icon: 'text-[#134E4A] dark:text-[#2DD4BF]',
      };
    case 'Bronze':
      return {
        ring: 'stroke-[#9A3412] dark:stroke-[#FB923C]',
        innerRing: 'stroke-[#C2410C]/45 dark:stroke-[#FDBA74]/40',
        bg: 'bg-[#FFEDD5]/75 dark:bg-[#7C2D12]/35',
        icon: 'text-[#9A3412] dark:text-[#FDBA74]',
      };
  }
}

export function BadgeSeal({ icon, unlocked, tier = 'Gold', size = 'md' }: BadgeSealProps) {
  const palette = getTierPalette(unlocked, tier);
  const dimClass = size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const iconSizeClass = size === 'lg' ? 'w-6 h-6' : 'w-[18px] h-[18px]';
  const iconCls = `${iconSizeClass} relative z-10 ${palette.icon}`;

  const renderGlyph = () => {
    switch (icon) {
      case 'compass':
        return <Compass className={iconCls} aria-hidden="true" />;
      case 'flame':
        return <Flame className={iconCls} aria-hidden="true" />;
      case 'calendar':
        return <CalendarCheck2 className={iconCls} aria-hidden="true" />;
      case 'calculator':
        return <Calculator className={iconCls} aria-hidden="true" />;
      case 'brain':
        return <Brain className={iconCls} aria-hidden="true" />;
      case 'flask':
        return <FlaskConical className={iconCls} aria-hidden="true" />;
      case 'globe':
        return <Globe className={iconCls} aria-hidden="true" />;
      case 'zap':
        return <Zap className={iconCls} aria-hidden="true" />;
      case 'target':
        return <Target className={iconCls} aria-hidden="true" />;
      case 'trophy':
        return <Trophy className={iconCls} aria-hidden="true" />;
      case 'award':
        return <Award className={iconCls} aria-hidden="true" />;
    }
  };

  // 12 compass tick marks around the perimeter for an academic seal feel
  const ticks = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx * Math.PI * 2) / 12;
    const x1 = 24 + 21.5 * Math.cos(angle);
    const y1 = 24 + 21.5 * Math.sin(angle);
    const x2 = 24 + 19.2 * Math.cos(angle);
    const y2 = 24 + 19.2 * Math.sin(angle);
    return { x1, y1, x2, y2 };
  });

  return (
    <div
      className={`relative ${dimClass} rounded-full flex items-center justify-center shrink-0 ${palette.bg}`}
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          strokeWidth="1.25"
          className={palette.ring}
        />
        <circle
          cx="24"
          cy="24"
          r="17.5"
          fill="none"
          strokeWidth="0.9"
          strokeDasharray={unlocked ? undefined : '2 2.5'}
          className={palette.innerRing}
        />
        {unlocked &&
          ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1.toFixed(2)}
              y1={t.y1.toFixed(2)}
              x2={t.x2.toFixed(2)}
              y2={t.y2.toFixed(2)}
              strokeWidth="1.1"
              className={palette.innerRing}
            />
          ))}
      </svg>
      {renderGlyph()}
    </div>
  );
}
