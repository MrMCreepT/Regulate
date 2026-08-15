import React from 'react';
import {
  Zap,
  Sparkles,
  Trophy,
  Waves,
  Wind,
  CircleDot,
  Palette,
  ParkingSquare,
  HelpCircle,
  BarChart3,
  Calendar
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAudioStore } from '../store/useAudioStore';
import { useHaptics } from '../hooks/useHaptics';

interface ExecutiveQuickBarProps {
  onOpenUnstick: () => void;
  onOpenGrounding: (initialTab?: 'breathe' | 'fidget') => void;
  onOpenDopamineVault: () => void;
  onOpenFidgetVault: () => void;
  onOpenSensoryStudio: () => void;
  onOpenParkingLot?: () => void;
  onOpenDiagnostic?: () => void;
  onOpenAnalytics?: () => void;
  onOpenRoutines?: () => void;
}

export const ExecutiveQuickBar: React.FC<ExecutiveQuickBarProps> = ({
  onOpenUnstick,
  onOpenGrounding,
  onOpenDopamineVault,
  onOpenFidgetVault,
  onOpenSensoryStudio,
  onOpenParkingLot,
  onOpenDiagnostic,
  onOpenAnalytics,
  onOpenRoutines,
}) => {
  const { setIsTemplateModalOpen, tasks, sensoryPreferences } = useAppStore();
  const { setIsAudioBarExpanded, isAudioBarExpanded, isMusicPlaying, isBrownNoiseActive } = useAudioStore();
  const { lightTap } = useHaptics();

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const isAudioActive = isMusicPlaying || isBrownNoiseActive;

  const tools = [
    {
      id: 'unstick',
      label: 'Unstick Me',
      sub: 'Pick lowest friction',
      icon: Zap,
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20',
      action: () => onOpenUnstick(),
    },
    {
      id: 'templates',
      label: 'ADHD Packs',
      sub: '5 routines (18 tasks)',
      icon: Sparkles,
      color: 'text-sage-400 border-sage-500/30 bg-sage-500/10 hover:bg-sage-500/20',
      action: () => setIsTemplateModalOpen(true),
    },
    {
      id: 'sound',
      label: 'Lo-Fi & Sounds',
      sub: isAudioActive ? 'Playing now ♫' : 'Brown noise & beats',
      icon: Waves,
      color: isAudioActive
        ? 'text-lavender-300 border-lavender-500/40 bg-lavender-500/20 hover:bg-lavender-500/30 shadow-sm'
        : 'text-lavender-400 border-lavender-500/30 bg-lavender-500/10 hover:bg-lavender-500/20',
      action: () => setIsAudioBarExpanded(!isAudioBarExpanded),
    },
    {
      id: 'fidget',
      label: 'Fidget Vault',
      sub: '6 toys & clickers',
      icon: CircleDot,
      color: 'text-rose-400 border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20',
      action: () => onOpenFidgetVault(),
    },
    {
      id: 'diagnostic',
      label: 'Why Am I Stuck?',
      sub: 'Friction Coach',
      icon: HelpCircle,
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20',
      action: () => (onOpenDiagnostic ? onOpenDiagnostic() : onOpenUnstick()),
    },
    {
      id: 'parking',
      label: 'Parking Lot',
      sub: 'Hold random thoughts',
      icon: ParkingSquare,
      color: 'text-sky-300 border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20',
      action: () => (onOpenParkingLot ? onOpenParkingLot() : null),
    },
    {
      id: 'routines',
      label: 'Day Calendar',
      sub: '4 routine anchors',
      icon: Calendar,
      color: 'text-orange-300 border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20',
      action: () => (onOpenRoutines ? onOpenRoutines() : null),
    },
    {
      id: 'analytics',
      label: 'Analytics',
      sub: 'Flow rhythm stats',
      icon: BarChart3,
      color: 'text-teal-300 border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20',
      action: () => (onOpenAnalytics ? onOpenAnalytics() : null),
    },
    {
      id: 'themes',
      label: 'Theme Studio',
      sub: `${sensoryPreferences.theme} / ${sensoryPreferences.soundPack}`,
      icon: Palette,
      color: 'text-purple-300 border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20',
      action: () => onOpenSensoryStudio(),
    },
    {
      id: 'breathe',
      label: 'Box Breathing',
      sub: '4-4-4-4 nervous reset',
      icon: Wind,
      color: 'text-sky-400 border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20',
      action: () => onOpenGrounding('breathe'),
    },
    {
      id: 'vault',
      label: 'Dopamine Vault',
      sub: `${completedCount} wins logged`,
      icon: Trophy,
      color: 'text-amber-300 border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20',
      action: () => onOpenDopamineVault(),
    },
  ];

  return (
    <div className="w-full max-w-xl mx-auto px-4 my-2.5">
      <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 shadow-md backdrop-blur-sm">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold">
            ADHD Executive Toolkit
          </span>
          <span className="text-[10px] text-slate-500">Instant friction busters</span>
        </div>

        <div className="grid grid-cols-3 xs:grid-cols-6 gap-1.5">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  lightTap();
                  t.action();
                }}
                className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all active:scale-95 group ${t.color}`}
              >
                <Icon className="w-4 h-4 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold leading-tight block truncate w-full text-slate-100">
                  {t.label}
                </span>
                <span className="text-[9px] text-slate-400 leading-tight block truncate w-full mt-0.5">
                  {t.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
