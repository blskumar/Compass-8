import { Headphones, Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { formatVolumePercent } from '../utils/ambientSoundscape';

export function AmbientSoundscapeToggle() {
  const { ambientEnabled, ambientVolume, toggleAmbient, setAmbientVolume } = useSound();
  const volumePct = Math.round(ambientVolume * 100);

  return (
    <div
      role="group"
      aria-label="Ambient lo-fi soundscape controls"
      className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md border border-[#E2DED4] dark:border-[#2E312B] bg-[#EDEAE2] dark:bg-[#1E201C] text-xs text-[#3F3E38] dark:text-[#D6D3C8]"
    >
      <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <Headphones
          className={`w-3.5 h-3.5 shrink-0 ${
            ambientEnabled
              ? 'text-[#134E4A] dark:text-[#2DD4BF]'
              : 'text-[#75736A] dark:text-[#8D8A7F]'
          }`}
          aria-hidden="true"
        />
        <span className="font-medium">Lo-Fi</span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={ambientEnabled}
        aria-label={ambientEnabled ? 'Turn off ambient lo-fi soundscape' : 'Turn on ambient lo-fi soundscape'}
        onClick={toggleAmbient}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
          ambientEnabled
            ? 'bg-[#134E4A] dark:bg-[#0F766E] border-[#134E4A] dark:border-[#0F766E]'
            : 'bg-[#DEDAD0] dark:bg-[#2C2F29] border-[#CFCAC0] dark:border-[#3A3E36]'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform ${
            ambientEnabled ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>

      <div className="inline-flex items-center gap-1.5 pl-2 border-l border-[#D6D2C7] dark:border-[#32352E]">
        {volumePct === 0 ? (
          <VolumeX className="w-3.5 h-3.5 text-[#75736A] dark:text-[#8D8A7F] shrink-0" aria-hidden="true" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-[#57564F] dark:text-[#A3A095] shrink-0" aria-hidden="true" />
        )}
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={volumePct}
          onChange={(e) => setAmbientVolume(Number(e.target.value) / 100)}
          aria-label="Ambient lo-fi volume"
          className="w-14 sm:w-16 h-1 accent-[#134E4A] dark:accent-[#2DD4BF] cursor-pointer"
        />
        <span className="font-mono text-[11px] tabular-nums text-[#57564F] dark:text-[#9D9A8F] w-8 text-right">
          {formatVolumePercent(ambientVolume)}
        </span>
      </div>
    </div>
  );
}
