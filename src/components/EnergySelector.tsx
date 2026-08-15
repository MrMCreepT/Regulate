import React from 'react';
import { BatteryCharging, BatteryLow, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { EnergyLevel } from '../types';

export const EnergySelector: React.FC = () => {
  const { energyLevel, setEnergyLevel } = useAppStore();

  const options: { level: EnergyLevel; label: string; sub: string; icon: React.FC<{ className?: string }> }[] = [
    {
      level: 'high',
      label: 'High Bandwidth',
      sub: 'Standard flow & planning',
      icon: BatteryCharging,
    },
    {
      level: 'low',
      label: 'Low Bandwidth',
      sub: 'Micro-tasks only (<5m)',
      icon: BatteryLow,
    },
    {
      level: 'crash',
      label: 'Overwhelmed',
      sub: 'Emergency single step',
      icon: AlertCircle,
    },
  ];

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-2">
      <div className="bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 flex items-center gap-1 shadow-inner">
        {options.map((opt) => {
          const isSelected = energyLevel === opt.level;
          const Icon = opt.icon;

          return (
            <button
              key={opt.level}
              onClick={() => setEnergyLevel(opt.level)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                isSelected
                  ? opt.level === 'high'
                    ? 'bg-slate-800 text-sage-400 shadow-md border border-sage-500/30'
                    : opt.level === 'low'
                    ? 'bg-slate-800 text-amber-400 shadow-md border border-amber-500/30'
                    : 'bg-slate-800 text-lavender-400 shadow-md border border-lavender-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <div className="text-left hidden xs:block">
                <div className="leading-tight">{opt.label}</div>
              </div>
              <span className="xs:hidden">{opt.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
