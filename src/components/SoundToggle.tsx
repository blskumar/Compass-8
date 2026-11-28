import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../context/SoundContext';

interface SoundToggleProps {
  variant?: 'footer' | 'compact';
}

export function SoundToggle({ variant = 'footer' }: SoundToggleProps) {
  const { soundEnabled, toggleSound } = useSound();

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Mute sound notifications' : 'Enable sound notifications'}
        title={soundEnabled ? 'Sound feedback on' : 'Sound feedback muted'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
          soundEnabled
            ? 'bg-white dark:bg-[#191B17] text-[#3F3E38] dark:text-[#D6D3C8] border-[#D6D2C7] dark:border-[#32352E] hover:bg-[#F0EEE8] dark:hover:bg-[#232620]'
            : 'bg-[#FAF9F5] dark:bg-[#151714] text-[#75736A] dark:text-[#8D8A7F] border-[#E5E2D9] dark:border-[#2C2F29] hover:text-[#18181B] dark:hover:text-[#F3F1EA]'
        }`}
      >
        {soundEnabled ? (
          <Volume2 className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
        ) : (
          <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={soundEnabled}
      aria-label={soundEnabled ? 'Mute sound notifications' : 'Enable sound notifications'}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2DED4] dark:border-[#2E312B] bg-[#EDEAE2] dark:bg-[#1E201C] text-[#3F3E38] dark:text-[#D6D3C8] hover:text-[#18181B] dark:hover:text-[#F3F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {soundEnabled ? (
        <Volume2 className="w-3.5 h-3.5 text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
      ) : (
        <VolumeX className="w-3.5 h-3.5 text-[#75736A] dark:text-[#8D8A7F]" aria-hidden="true" />
      )}
      <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
    </button>
  );
}
