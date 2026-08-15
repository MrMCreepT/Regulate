import React, { useEffect, useState } from 'react';
import { Sparkles, Archive, Wind, Waves, ShieldCheck, Zap, Trophy, Palette, Calendar, Keyboard, Database } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAudioStore } from '../store/useAudioStore';

interface HeaderProps {
  onOpenGrounding: () => void;
  onOpenUnstick: () => void;
  onOpenDopamineVault: () => void;
  onOpenSensoryStudio: () => void;
  onOpenRoutines: () => void;
  onOpenShortcuts?: () => void;
  onOpenBackup?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenGrounding,
  onOpenUnstick,
  onOpenDopamineVault,
  onOpenSensoryStudio,
  onOpenRoutines,
  onOpenShortcuts,
  onOpenBackup,
}) => {
  const { tasks, setIsColdStorageOpen, checkAndApplyAutoDecay } = useAppStore();
  const { isBrownNoiseActive, binauralMode, isMusicPlaying, isVinylActive, isRainActive, setIsAudioBarExpanded, isAudioBarExpanded } = useAudioStore();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    checkAndApplyAutoDecay();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkAndApplyAutoDecay]);

  const coldStorageCount = tasks.filter((t) => t.status === 'cold_storage').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const isAudioPlaying = isBrownNoiseActive || binauralMode !== 'off' || isMusicPlaying || isVinylActive || isRainActive;

  return (
    <header className="w-full max-w-4xl mx-auto px-4 py-3 flex items-center justify-between border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sage-500 to-lavender-500 flex items-center justify-center shadow-lg shadow-sage-500/10">
          <Sparkles className="w-4 h-4 text-slate-950 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-slate-100 flex items-center gap-1.5">
            Regulate
            {!isOnline && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-sage-400" /> Offline Ready
              </span>
            )}
          </h1>
          <p className="text-[11px] text-slate-400 hidden sm:block">Shame-free executive function companion</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Zen Mode / Minimalist Isolation Toggle */}
        <button
          onClick={() => {
            useAppStore.getState().toggleZenMode();
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
            useAppStore.getState().sensoryPreferences.zenMode
              ? 'bg-sage-500 text-slate-950 shadow-md shadow-sage-500/25 ring-1 ring-sage-400'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
          }`}
          title="Toggle Zen Minimalist Mode (Collapse visual noise)"
        >
          <Sparkles className={`w-3.5 h-3.5 ${useAppStore.getState().sensoryPreferences.zenMode ? 'text-slate-950' : 'text-sage-400'}`} />
          <span className="hidden xs:inline">
            {useAppStore.getState().sensoryPreferences.zenMode ? 'Zen Mode' : 'Studio'}
          </span>
        </button>

        {/* Decision Paralysis Unblocker */}
        <button
          onClick={onOpenUnstick}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30 transition-colors"
          title="Paralysis Unblocker (Pick For Me)"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden xs:inline">Unstick</span>
        </button>

        {/* Sound & Lo-Fi Sanctuary Toggle */}
        <button
          onClick={() => setIsAudioBarExpanded(!isAudioBarExpanded)}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            isAudioPlaying
              ? 'bg-lavender-500/20 text-lavender-300 border border-lavender-500/40 shadow-sm shadow-lavender-500/20'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
          }`}
          title="Sound Sanctuary (Lo-Fi Music, Brown Noise & Binaural Beats)"
        >
          <Waves className={`w-3.5 h-3.5 ${isAudioPlaying ? 'animate-pulse text-lavender-400' : 'text-slate-400'}`} />
          <span className="hidden xs:inline">{isMusicPlaying ? 'Lo-Fi' : 'Sound'}</span>
          {isAudioPlaying && <span className="w-1.5 h-1.5 rounded-full bg-lavender-400" />}
        </button>

        {/* Somatic Reset / Grounding */}
        <button
          onClick={onOpenGrounding}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium bg-sage-500/15 text-sage-300 hover:bg-sage-500/25 border border-sage-500/30 transition-colors"
          title="Somatic Reset & Box Breathing"
        >
          <Wind className="w-3.5 h-3.5 text-sage-400" />
          <span className="hidden xs:inline">Breathe</span>
        </button>

        {/* Dopamine Vault Modal */}
        {completedCount > 0 && (
          <button
            onClick={onOpenDopamineVault}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-amber-300 hover:bg-slate-800 border border-amber-500/30 transition-colors"
            title="Dopamine Vault (Completed Micro-Wins)"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] font-mono">({completedCount})</span>
          </button>
        )}

        {/* Day Rhythm & Routines Calendar Button */}
        <button
          onClick={onOpenRoutines}
          className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-amber-300 hover:bg-slate-800 border border-amber-500/30 transition-colors flex items-center gap-1.5"
          title="Day Rhythm & Routines Calendar"
        >
          <Calendar className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Routines</span>
        </button>

        {/* Sensory & Theme Studio Button */}
        <button
          onClick={onOpenSensoryStudio}
          className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-lavender-300 hover:bg-slate-800 border border-lavender-500/30 transition-colors flex items-center gap-1.5"
          title="Sensory Lighting & Micro-Acoustics Studio"
        >
          <Palette className="w-3.5 h-3.5 text-lavender-400" />
          <span className="hidden sm:inline">Themes</span>
        </button>

        {/* Keyboard Shortcuts Button */}
        {onOpenShortcuts && (
          <button
            onClick={onOpenShortcuts}
            className="p-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-amber-300 hover:bg-slate-800 border border-amber-500/30 transition-colors hidden md:flex items-center justify-center"
            title="Keyboard Shortcuts Guide (Press ?)"
          >
            <Keyboard className="w-3.5 h-3.5 text-amber-400" />
          </button>
        )}

        {/* Data Backup Button */}
        {onOpenBackup && (
          <button
            onClick={onOpenBackup}
            className="p-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-teal-300 hover:bg-slate-800 border border-teal-500/30 transition-colors hidden md:flex items-center justify-center"
            title="Data Backup & Export"
          >
            <Database className="w-3.5 h-3.5 text-teal-400" />
          </button>
        )}

        {/* Cold Storage Drawer Button */}
        {coldStorageCount > 0 && (
          <button
            onClick={() => setIsColdStorageOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60 transition-colors"
            title="Cold Storage (Decayed Tasks)"
          >
            <Archive className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] text-slate-400">({coldStorageCount})</span>
          </button>
        )}
      </div>
    </header>
  );
};
