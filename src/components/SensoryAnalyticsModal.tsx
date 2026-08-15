import React from 'react';
import {
  X,
  BarChart3,
  Clock,
  Droplets,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface SensoryAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SensoryAnalyticsModal: React.FC<SensoryAnalyticsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { tasks, focusLogs, bodilyCare, dayShutdownReviews } = useAppStore();

  if (!isOpen) return null;

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const totalFocusMinutes = focusLogs.reduce((acc, log) => acc + log.durationMinutes, 0);

  // Time of Day distribution
  const phaseCounts = {
    morning: focusLogs.filter((l) => l.timeOfDay === 'morning').length,
    afternoon: focusLogs.filter((l) => l.timeOfDay === 'afternoon').length,
    evening: focusLogs.filter((l) => l.timeOfDay === 'evening').length,
    night: focusLogs.filter((l) => l.timeOfDay === 'night').length,
  };

  const bestPhase = Object.entries(phaseCounts).sort((a, b) => b[1] - a[1])[0][0] || 'morning';

  const phaseLabels: Record<string, string> = {
    morning: '🌅 Morning (Peak Ignition)',
    afternoon: '☀️ Afternoon (Deep Sprints)',
    evening: '🌙 Evening (Wind-down Flow)',
    night: '🌌 Night (Quiet Focus)',
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-sage-500/20 to-teal-500/20 text-sage-300 flex items-center justify-center border border-sage-500/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Sensory & Flow Analytics
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-sage-400 border border-sage-500/30">
                  Neurodivergent Insights
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Discover your natural energy patterns without judgment</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-sage-400 mb-1" />
            <span className="text-lg font-extrabold text-slate-100 font-mono">{completedTasks.length}</span>
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Micro-Wins</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-center flex flex-col items-center justify-center">
            <Clock className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-lg font-extrabold text-slate-100 font-mono">{totalFocusMinutes}m</span>
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Sprint Time</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-center flex flex-col items-center justify-center">
            <Droplets className="w-4 h-4 text-sky-400 mb-1" />
            <span className="text-lg font-extrabold text-slate-100 font-mono">{bodilyCare.waterGlasses}/8</span>
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Hydration</span>
          </div>
        </div>

        {/* Optimal Energy Window Insight */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-sage-950/60 to-slate-950 border border-sage-500/30 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sage-300">
            <TrendingUp className="w-4 h-4 text-sage-400" />
            <span>Optimal Flow Window Detected:</span>
          </div>
          <p className="text-sm font-semibold text-slate-100">{phaseLabels[bestPhase]}</p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Your sprint momentum is highest during this window. Schedule higher friction tasks here for easiest initiation!
          </p>
        </div>

        {/* Recent Focus Sprint History */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Recent Completed Sprints ({focusLogs.length})</span>
          </h4>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {focusLogs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
              >
                <div className="truncate pr-2">
                  <span className="font-semibold text-slate-200 block truncate">{log.taskTitle}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Sound: {log.soundPack}
                  </span>
                </div>
                <span className="text-[11px] font-mono font-bold text-sage-400 flex-shrink-0 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800">
                  +{log.durationMinutes}m
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Day Shutdown Reviews History */}
        {dayShutdownReviews.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300">Recent Day Reflections</h4>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {dayShutdownReviews.map((rev) => (
                <div key={rev.date} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>{rev.date}</span>
                    <span>Bandwidth: {rev.moodRating}/5 ⭐</span>
                  </div>
                  {rev.reflectionNote && <p className="text-[11px] text-slate-300 italic">"{rev.reflectionNote}"</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
