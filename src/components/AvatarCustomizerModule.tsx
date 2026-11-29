import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { DomainId, StudentProgress } from '../types/aptitude';
import {
  AURA_ACCESSORIES,
  AVATAR_ARCHETYPES,
  AVATAR_PALETTES,
  AvatarConfig,
  DEFAULT_AVATAR_CONFIG,
  getAvatarUnlocksSummary,
  getUnlockTargetForAccessory,
  HEAD_ACCESSORIES,
  isAccessoryUnlocked,
  loadAvatarConfig,
  PROP_ACCESSORIES,
  sanitizeAvatarConfig,
  saveAvatarConfig,
} from '../utils/avatarCustomizer';
import { AvatarPortrait } from './AvatarPortrait';

interface AvatarCustomizerModuleProps {
  progress: StudentProgress;
  userId?: string | null;
  studentName?: string;
  config?: AvatarConfig;
  onConfigChange?: (next: AvatarConfig) => void;
  onStartDomainTest: (domain: DomainId) => void;
  onStartDiagnostic: () => void;
  onStartSprint?: () => void;
}

type CustomizerTab = 'character' | 'head' | 'prop' | 'aura';

export function AvatarCustomizerModule({
  progress,
  userId,
  studentName,
  config: controlledConfig,
  onConfigChange,
  onStartDomainTest,
  onStartDiagnostic,
  onStartSprint,
}: AvatarCustomizerModuleProps) {
  const unlockSummary = useMemo(() => getAvatarUnlocksSummary(progress), [progress]);
  const [internalConfig, setInternalConfig] = useState<AvatarConfig>(() => loadAvatarConfig(userId));
  const [activeTab, setActiveTab] = useState<CustomizerTab>('character');
  const [lockedInspectHint, setLockedInspectHint] = useState<{
    label: string;
    unlockHint: string;
    actionLabel: string;
    onAction: () => void;
  } | null>(null);

  useEffect(() => {
    setInternalConfig(loadAvatarConfig(userId));
    setLockedInspectHint(null);
  }, [userId]);

  const rawConfig = controlledConfig ?? internalConfig;

  const activeConfig = useMemo(
    () => sanitizeAvatarConfig(rawConfig, unlockSummary.unlockedBadgeIds),
    [rawConfig, unlockSummary.unlockedBadgeIds]
  );

  const updateConfig = (patch: Partial<AvatarConfig>) => {
    const next = sanitizeAvatarConfig(
      { ...activeConfig, ...patch },
      unlockSummary.unlockedBadgeIds
    );
    setInternalConfig(next);
    saveAvatarConfig(next, userId);
    onConfigChange?.(next);
    setLockedInspectHint(null);
  };

  const triggerUnlockTarget = (requiredBadgeIds: string[], label: string, unlockHint: string) => {
    const targetInfo = getUnlockTargetForAccessory(requiredBadgeIds, unlockSummary.badges);
    const onAction = () => {
      if (!targetInfo) {
        onStartDiagnostic();
      } else if (targetInfo.target.type === 'domain') {
        onStartDomainTest(targetInfo.target.domain);
      } else if (targetInfo.target.type === 'sprint') {
        if (onStartSprint) onStartSprint();
        else onStartDiagnostic();
      } else {
        onStartDiagnostic();
      }
    };

    setLockedInspectHint({
      label,
      unlockHint,
      actionLabel: targetInfo?.label ?? 'Start Diagnostic',
      onAction,
    });
  };

  const handleResetAvatar = () => {
    setInternalConfig(DEFAULT_AVATAR_CONFIG);
    saveAvatarConfig(DEFAULT_AVATAR_CONFIG, userId);
    onConfigChange?.(DEFAULT_AVATAR_CONFIG);
    setLockedInspectHint(null);
  };

  const evolutionProgressPct =
    unlockSummary.stage.nextStageName === null
      ? 100
      : Math.min(
          100,
          Math.round(
            (unlockSummary.unlockedBadgeCount /
              (unlockSummary.unlockedBadgeCount + unlockSummary.stage.badgesNeededForNext)) *
              100
          )
        );

  return (
    <section
      aria-label="Scholar Avatar Customizer"
      className="bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg p-6 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#EFECE5] dark:border-[#262924]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57564F] dark:text-[#A3A095]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#134E4A] dark:text-[#2DD4BF]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Avatar Customizer
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Stage {unlockSummary.stage.level}: {unlockSummary.stage.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {unlockSummary.unlockedAccessoryCount}/{unlockSummary.totalUnlockableAccessories}{' '}
              badge accessories unlocked
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#18181B] dark:text-[#F3F1EA]">
            Evolving Scholar Profile
          </h2>
          <p className="text-xs sm:text-sm text-[#57564F] dark:text-[#A3A095] max-w-2xl">
            Customize your ScholarQuest study character. Earning achievement seals automatically evolves
            your portrait stage and unlocks specialized headwear, studio props, and backdrop auras.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetAvatar}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#57564F] dark:text-[#A3A095] bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md hover:bg-[#F0EEE8] dark:hover:bg-[#232620] transition-colors whitespace-nowrap self-start lg:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Look
        </button>
      </div>

      {/* Main Two-Column Customizer Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Portrait Preview & Evolution Meter */}
        <div className="lg:col-span-5 p-5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex flex-col items-center text-center space-y-4">
          <AvatarPortrait
            config={activeConfig}
            stageLevel={unlockSummary.stage.level}
            size="lg"
            label={`${studentName?.trim() || 'Student'} avatar — Stage ${unlockSummary.stage.level} ${unlockSummary.stage.name}`}
          />

          <div className="w-full space-y-1">
            <p className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F3F1EA]">
              {studentName?.trim() || 'ScholarQuest Scholar'}
            </p>
            <p className="text-xs font-medium text-[#134E4A] dark:text-[#2DD4BF]">
              Stage {unlockSummary.stage.level} · {unlockSummary.stage.name}
            </p>
            <p className="text-xs text-[#6B6A62] dark:text-[#8D8A7F] leading-relaxed">
              {unlockSummary.stage.summary}
            </p>
          </div>

          <div className="w-full pt-3 border-t border-[#E5E2D9] dark:border-[#262924] space-y-2 text-left">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-[#57564F] dark:text-[#A3A095]">
                {unlockSummary.stage.nextStageName
                  ? `Next evolution: ${unlockSummary.stage.nextStageName}`
                  : 'Final evolution reached'}
              </span>
              <span className="font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                {unlockSummary.unlockedBadgeCount} / {unlockSummary.badges.length} badges
              </span>
            </div>

            <div className="w-full h-1.5 bg-[#EAE7DF] dark:bg-[#262924] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#134E4A] dark:bg-[#2DD4BF] transition-all duration-300"
                style={{ width: `${Math.max(evolutionProgressPct, 6)}%` }}
              />
            </div>

            {unlockSummary.stage.nextStageName && (
              <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                Earn {unlockSummary.stage.badgesNeededForNext} more{' '}
                {unlockSummary.stage.badgesNeededForNext === 1 ? 'badge' : 'badges'} below to evolve.
              </p>
            )}
          </div>
        </div>

        {/* Right: Category Tabs & Accessory Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Category Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDEAE2] dark:bg-[#1E201C] rounded-md max-w-full">
            {(
              [
                { id: 'character', label: 'Character & Style' },
                { id: 'head', label: 'Headwear' },
                { id: 'prop', label: 'Studio Props' },
                { id: 'aura', label: 'Aura Rings' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA] shadow-xs'
                    : 'text-[#57564F] dark:text-[#9D9A8F] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'character' && (
            <div className="space-y-5">
              {/* Scholar Archetype */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Scholar Archetype
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {AVATAR_ARCHETYPES.map((arch) => {
                    const selected = activeConfig.archetype === arch.id;
                    return (
                      <button
                        key={arch.id}
                        type="button"
                        onClick={() => updateConfig({ archetype: arch.id })}
                        aria-pressed={selected}
                        className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                            : 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                          {arch.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                          {arch.trait}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Studio Tunic Palette */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Studio Palette
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {AVATAR_PALETTES.map((pal) => {
                    const selected = activeConfig.paletteId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => updateConfig({ paletteId: pal.id })}
                        aria-pressed={selected}
                        className={`p-3 rounded-md border text-left transition-colors cursor-pointer space-y-2 ${
                          selected
                            ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                            : 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-4 h-4 rounded-full border border-black/10"
                            style={{ backgroundColor: pal.tunicHex }}
                            aria-hidden="true"
                          />
                          <span
                            className="w-3 h-3 rounded-full border border-black/10"
                            style={{ backgroundColor: pal.accentHex }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-xs font-medium text-[#18181B] dark:text-[#F3F1EA]">
                          {pal.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eyewear Toggle */}
              <div className="p-3.5 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                    Reading Glasses
                  </p>
                  <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                    Toggle classic wire-frame lenses on your scholar portrait.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={activeConfig.glasses}
                  onClick={() => updateConfig({ glasses: !activeConfig.glasses })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    activeConfig.glasses
                      ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border-[#134E4A] dark:border-[#0F766E]'
                      : 'bg-white dark:bg-[#191B17] text-[#57564F] dark:text-[#A3A095] border-[#D6D2C7] dark:border-[#32352E]'
                  }`}
                >
                  {activeConfig.glasses ? 'Glasses On' : 'Glasses Off'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'head' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HEAD_ACCESSORIES.map((item) => {
                const unlocked = isAccessoryUnlocked(
                  item.requiredBadgeIds,
                  unlockSummary.unlockedBadgeIds
                );
                const selected = activeConfig.headAccessory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      unlocked
                        ? updateConfig({ headAccessory: item.id })
                        : triggerUnlockTarget(item.requiredBadgeIds, item.label, item.unlockHint)
                    }
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-md border transition-colors cursor-pointer space-y-2 ${
                      selected
                        ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                        : unlocked
                          ? 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                          : 'bg-[#FAF9F5]/70 dark:bg-[#151714]/70 border-[#E5E2D9] dark:border-[#262924] opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {item.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          selected
                            ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                            : unlocked
                              ? 'text-[#57564F] dark:text-[#A3A095]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}
                      >
                        {unlocked ? (
                          selected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Equipped
                            </>
                          ) : (
                            'Unlocked'
                          )
                        ) : (
                          <>
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            Locked
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                      {item.unlockHint}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'prop' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROP_ACCESSORIES.map((item) => {
                const unlocked = isAccessoryUnlocked(
                  item.requiredBadgeIds,
                  unlockSummary.unlockedBadgeIds
                );
                const selected = activeConfig.propAccessory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      unlocked
                        ? updateConfig({ propAccessory: item.id })
                        : triggerUnlockTarget(item.requiredBadgeIds, item.label, item.unlockHint)
                    }
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-md border transition-colors cursor-pointer space-y-2 ${
                      selected
                        ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                        : unlocked
                          ? 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                          : 'bg-[#FAF9F5]/70 dark:bg-[#151714]/70 border-[#E5E2D9] dark:border-[#262924] opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {item.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          selected
                            ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                            : unlocked
                              ? 'text-[#57564F] dark:text-[#A3A095]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}
                      >
                        {unlocked ? (
                          selected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Equipped
                            </>
                          ) : (
                            'Unlocked'
                          )
                        ) : (
                          <>
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            Locked
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                      {item.unlockHint}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'aura' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AURA_ACCESSORIES.map((item) => {
                const unlocked = isAccessoryUnlocked(
                  item.requiredBadgeIds,
                  unlockSummary.unlockedBadgeIds
                );
                const selected = activeConfig.auraAccessory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      unlocked
                        ? updateConfig({ auraAccessory: item.id })
                        : triggerUnlockTarget(item.requiredBadgeIds, item.label, item.unlockHint)
                    }
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-md border transition-colors cursor-pointer space-y-2 ${
                      selected
                        ? 'bg-[#FAF9F5] dark:bg-[#151714] border-[#134E4A] dark:border-[#2DD4BF] ring-1 ring-[#134E4A] dark:ring-[#2DD4BF]'
                        : unlocked
                          ? 'bg-white dark:bg-[#191B17] border-[#E5E2D9] dark:border-[#2C2F29] hover:border-[#B8B2A4] dark:hover:border-[#43473E]'
                          : 'bg-[#FAF9F5]/70 dark:bg-[#151714]/70 border-[#E5E2D9] dark:border-[#262924] opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                        {item.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          selected
                            ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                            : unlocked
                              ? 'text-[#57564F] dark:text-[#A3A095]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}
                      >
                        {unlocked ? (
                          selected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Equipped
                            </>
                          ) : (
                            'Unlocked'
                          )
                        ) : (
                          <>
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            Locked
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#57564F] dark:text-[#A3A095] leading-relaxed">
                      {item.description}
                    </p>
                    <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F]">
                      {item.unlockHint}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Locked Accessory Prompt Bar */}
          {lockedInspectHint && (
            <div className="p-4 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#D4B475] dark:border-[#B45309]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Unlock {lockedInspectHint.label}
                </p>
                <p className="text-xs text-[#57564F] dark:text-[#A3A095]">
                  {lockedInspectHint.unlockHint}
                </p>
              </div>
              <button
                type="button"
                onClick={lockedInspectHint.onAction}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lockedInspectHint.actionLabel}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
