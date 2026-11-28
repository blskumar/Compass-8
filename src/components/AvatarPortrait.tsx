import {
  AVATAR_PALETTES,
  AvatarConfig,
  EvolutionStage,
} from '../utils/avatarCustomizer';

interface AvatarPortraitProps {
  config: AvatarConfig;
  stageLevel: EvolutionStage['level'];
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function AvatarPortrait({
  config,
  stageLevel,
  size = 'lg',
  label = 'Student scholar avatar',
}: AvatarPortraitProps) {
  const palette =
    AVATAR_PALETTES.find((p) => p.id === config.paletteId) ?? AVATAR_PALETTES[0];

  const sizeClass =
    size === 'sm' ? 'w-14 h-14' : size === 'md' ? 'w-28 h-28' : 'w-44 h-44 sm:w-48 sm:h-48';

  const hairColor =
    config.archetype === 'navigator'
      ? '#27272A'
      : config.archetype === 'inventor'
        ? '#3F2E21'
        : config.archetype === 'archivist'
          ? '#1F2937'
          : '#18181B';

  const skinColor =
    config.archetype === 'navigator'
      ? '#F2C9A5'
      : config.archetype === 'inventor'
        ? '#E7B98A'
        : config.archetype === 'archivist'
          ? '#F6D5B8'
          : '#EDC39B';

  const skinShade =
    config.archetype === 'navigator'
      ? '#DDA87F'
      : config.archetype === 'inventor'
        ? '#CE9B6B'
        : config.archetype === 'archivist'
          ? '#E1B793'
          : '#D5A47A';

  return (
    <div
      className={`relative ${sizeClass} rounded-xl border border-[#DEDAD0] dark:border-[#2C2F29] overflow-hidden shrink-0 select-none`}
      style={{ backgroundColor: palette.backdropLight }}
    >
      {/* Dark mode surface veil so canvas adapts smoothly */}
      <div
        className="hidden dark:block absolute inset-0"
        style={{ backgroundColor: palette.backdropDark }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 160 160"
        className="relative z-10 w-full h-full"
        role="img"
        aria-label={label}
      >
        {/* Subtle Drafting Grid Background */}
        <g opacity="0.22" stroke={palette.accentHex} strokeWidth="0.6">
          <line x1="0" y1="32" x2="160" y2="32" />
          <line x1="0" y1="64" x2="160" y2="64" />
          <line x1="0" y1="96" x2="160" y2="96" />
          <line x1="0" y1="128" x2="160" y2="128" />
          <line x1="32" y1="0" x2="32" y2="160" />
          <line x1="64" y1="0" x2="64" y2="160" />
          <line x1="96" y1="0" x2="96" y2="160" />
          <line x1="128" y1="0" x2="128" y2="160" />
        </g>

        {/* Evolution Stage Outer Rings (Stages 2, 3, 4) */}
        {stageLevel >= 2 && (
          <circle
            cx="80"
            cy="78"
            r="60"
            fill="none"
            stroke={palette.accentHex}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.65"
          />
        )}
        {stageLevel >= 3 && (
          <circle
            cx="80"
            cy="78"
            r="66"
            fill="none"
            stroke={palette.tunicHex}
            strokeWidth="1.4"
            opacity="0.55"
          />
        )}
        {stageLevel >= 4 && (
          <g stroke="#D97706" fill="none">
            <circle cx="80" cy="78" r="71" strokeWidth="1.4" opacity="0.85" />
            <circle cx="80" cy="7" r="2.2" fill="#F59E0B" />
            <circle cx="80" cy="149" r="2.2" fill="#F59E0B" />
            <circle cx="9" cy="78" r="2.2" fill="#F59E0B" />
            <circle cx="151" cy="78" r="2.2" fill="#F59E0B" />
          </g>
        )}

        {/* Aura Accessory Layer */}
        {config.auraAccessory === 'streak-lantern' && (
          <g>
            <circle cx="80" cy="76" r="52" fill="#F59E0B" opacity="0.14" />
            <circle
              cx="80"
              cy="76"
              r="52"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="2 3"
            />
          </g>
        )}

        {config.auraAccessory === 'sprint-arcs' && (
          <g stroke={palette.accentHex} strokeWidth="1.6" fill="none" opacity="0.8">
            <path d="M 22 48 Q 14 78 22 108" />
            <path d="M 138 48 Q 146 78 138 108" />
            <path d="M 28 58 Q 22 78 28 98" opacity="0.55" />
            <path d="M 132 58 Q 138 78 132 98" opacity="0.55" />
          </g>
        )}

        {config.auraAccessory === 'celestial-rings' && (
          <g stroke="#F59E0B" fill="none" opacity="0.75">
            <ellipse
              cx="80"
              cy="78"
              rx="64"
              ry="24"
              transform="rotate(-18 80 78)"
              strokeWidth="1.3"
            />
            <ellipse
              cx="80"
              cy="78"
              rx="64"
              ry="24"
              transform="rotate(18 80 78)"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
          </g>
        )}

        {/* Back Hair for Scholar / Archivist */}
        {config.archetype === 'scholar' && (
          <path d="M 48 64 C 46 38, 114 38, 112 64 L 114 88 L 46 88 Z" fill={hairColor} />
        )}
        {config.archetype === 'archivist' && (
          <path d="M 49 62 C 49 36, 111 36, 111 62 L 109 84 L 51 84 Z" fill={hairColor} />
        )}

        {/* Shoulders & Academic Tunic */}
        <path
          d="M 30 160 C 34 126, 52 114, 80 114 C 108 114, 126 126, 130 160 Z"
          fill={palette.tunicHex}
        />

        {/* Collar Detail + Evolution Trim */}
        <path d="M 62 115 L 80 132 L 98 115 Z" fill="#FAF9F5" />
        <path
          d="M 62 115 L 80 132 L 98 115"
          fill="none"
          stroke={stageLevel >= 4 ? '#F59E0B' : palette.accentHex}
          strokeWidth={stageLevel >= 3 ? '2.2' : '1.4'}
        />

        {/* Archetype Jacket / Lapel Twist */}
        {config.archetype === 'inventor' && (
          <g fill="#FAF9F5" opacity="0.92">
            <polygon points="56,118 68,144 50,148" />
            <polygon points="104,118 92,144 110,148" />
          </g>
        )}
        {config.archetype === 'archivist' && (
          <g stroke={palette.accentHex} strokeWidth="1.5" opacity="0.8">
            <line x1="60" y1="126" x2="60" y2="160" />
            <line x1="100" y1="126" x2="100" y2="160" />
          </g>
        )}

        {/* Stage 2+ Scholar Lapel Pin */}
        {stageLevel >= 2 && (
          <g>
            <circle
              cx="102"
              cy="135"
              r="5"
              fill={stageLevel >= 4 ? '#F59E0B' : palette.accentHex}
              stroke="#FAF9F5"
              strokeWidth="1.2"
            />
            <circle cx="102" cy="135" r="1.7" fill="#18181B" />
          </g>
        )}

        {/* Neck */}
        <rect x="70" y="98" width="20" height="20" rx="8" fill={skinShade} />

        {/* Ears */}
        <circle cx="49" cy="76" r="6.5" fill={skinShade} />
        <circle cx="111" cy="76" r="6.5" fill={skinShade} />

        {/* Head */}
        <rect x="50" y="42" width="60" height="64" rx="28" fill={skinColor} />

        {/* Facial Features */}
        <g fill="#18181B">
          <circle cx="67" cy="74" r="3.1" />
          <circle cx="93" cy="74" r="3.1" />
          {/* Eye highlights */}
          <circle cx="68.1" cy="72.9" r="1" fill="#FFFFFF" />
          <circle cx="94.1" cy="72.9" r="1" fill="#FFFFFF" />
        </g>

        {/* Brows */}
        <path
          d="M 61 65 Q 67 62 73 65"
          fill="none"
          stroke={hairColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 87 65 Q 93 62 99 65"
          fill="none"
          stroke={hairColor}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Warm Smile */}
        <path
          d="M 71 88 Q 80 94 89 88"
          fill="none"
          stroke="#7C2D12"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Eyewear */}
        {config.glasses && (
          <g fill="none" stroke="#18181B" strokeWidth="2">
            <circle cx="67" cy="74" r="9.5" fill="#FFFFFF" fillOpacity="0.15" />
            <circle cx="93" cy="74" r="9.5" fill="#FFFFFF" fillOpacity="0.15" />
            <line x1="76.5" y1="74" x2="83.5" y2="74" />
            <line x1="50" y1="72" x2="57.5" y2="73" />
            <line x1="102.5" y1="73" x2="110" y2="72" />
          </g>
        )}

        {/* Front Hair Silhouette by Archetype */}
        {config.archetype === 'scholar' && (
          <path
            d="M 48 64 C 48 34, 112 34, 112 64 C 102 52, 86 50, 74 56 C 64 52, 54 55, 48 64 Z"
            fill={hairColor}
          />
        )}
        {config.archetype === 'navigator' && (
          <path
            d="M 48 62 C 47 34, 108 30, 114 58 C 102 47, 82 46, 66 56 L 56 46 L 48 62 Z"
            fill={hairColor}
          />
        )}
        {config.archetype === 'inventor' && (
          <path
            d="M 48 63 C 50 32, 110 32, 112 63 L 103 52 L 94 59 L 82 48 L 70 59 L 58 51 Z"
            fill={hairColor}
          />
        )}
        {config.archetype === 'archivist' && (
          <path
            d="M 49 62 C 50 35, 110 35, 111 62 C 98 50, 72 47, 49 62 Z"
            fill={hairColor}
          />
        )}

        {/* Head Accessories */}
        {config.headAccessory === 'compass-pin' && (
          <g transform="translate(80, 41)">
            <circle cx="0" cy="0" r="8" fill="#F59E0B" stroke="#78350F" strokeWidth="1.3" />
            <polygon points="0,-5.5 2.2,0 0,5.5 -2.2,0" fill="#FAF9F5" />
          </g>
        )}

        {config.headAccessory === 'laurel-band' && (
          <g fill="none" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round">
            <path d="M 46 58 Q 48 34 80 34 Q 112 34 114 58" stroke="#D97706" strokeWidth="1.8" />
            <ellipse cx="52" cy="46" rx="4" ry="2.2" transform="rotate(-35 52 46)" fill="#34D399" stroke="none" />
            <ellipse cx="62" cy="38" rx="4" ry="2.2" transform="rotate(-15 62 38)" fill="#34D399" stroke="none" />
            <ellipse cx="98" cy="38" rx="4" ry="2.2" transform="rotate(15 98 38)" fill="#34D399" stroke="none" />
            <ellipse cx="108" cy="46" rx="4" ry="2.2" transform="rotate(35 108 46)" fill="#34D399" stroke="none" />
          </g>
        )}

        {config.headAccessory === 'astrolabe-crown' && (
          <g transform="translate(80, 31)">
            <path d="M -22 10 L -14 -2 L -5 6 L 0 -6 L 5 6 L 14 -2 L 22 10 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.3" />
            <circle cx="0" cy="-6" r="2.8" fill="#FEF3C7" stroke="#78350F" strokeWidth="1" />
          </g>
        )}

        {/* Handheld / Studio Props (Bottom Right Corner) */}
        {config.propAccessory === 'drafting-compass' && (
          <g transform="translate(124, 128) rotate(-14)">
            <circle cx="0" cy="-14" r="3.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
            <line x1="0" y1="-11" x2="-9" y2="14" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="0" y1="-11" x2="9" y2="14" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M -5 2 Q 0 5 5 2" fill="none" stroke="#78350F" strokeWidth="1.3" />
          </g>
        )}

        {config.propAccessory === 'logic-polyhedron' && (
          <g transform="translate(126, 130)">
            <polygon
              points="0,-16 14,-7 11,11 -11,11 -14,-7"
              fill="#3B82F6"
              stroke="#1E3A8A"
              strokeWidth="1.3"
            />
            <polygon points="0,-16 8,2 -8,2" fill="#93C5FD" opacity="0.8" />
            <line x1="0" y1="-16" x2="0" y2="11" stroke="#EFF6FF" strokeWidth="1" opacity="0.8" />
          </g>
        )}

        {config.propAccessory === 'optical-prism' && (
          <g transform="translate(125, 132)">
            <polygon
              points="0,-16 15,10 -15,10"
              fill="#CCFBF1"
              fillOpacity="0.85"
              stroke="#0F766E"
              strokeWidth="1.5"
            />
            <line x1="-18" y1="-2" x2="-5" y2="-2" stroke="#F59E0B" strokeWidth="1.6" />
            <line x1="6" y1="-1" x2="18" y2="-5" stroke="#EF4444" strokeWidth="1.3" />
            <line x1="7" y1="2" x2="19" y2="3" stroke="#10B981" strokeWidth="1.3" />
            <line x1="8" y1="5" x2="18" y2="10" stroke="#3B82F6" strokeWidth="1.3" />
          </g>
        )}

        {config.propAccessory === 'meridian-globe' && (
          <g transform="translate(125, 130)">
            <circle cx="0" cy="-2" r="12" fill="#2DD4BF" stroke="#134E4A" strokeWidth="1.4" />
            <ellipse cx="0" cy="-2" rx="5.5" ry="12" fill="none" stroke="#134E4A" strokeWidth="1.1" />
            <line x1="-12" y1="-2" x2="12" y2="-2" stroke="#134E4A" strokeWidth="1.1" />
            <path d="M -8 12 L 8 12 M 0 10 L 0 12" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
}
