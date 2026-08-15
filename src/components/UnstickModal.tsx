import React, { useState } from 'react';
import { X, Sparkles, Zap, Play, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Task } from '../types';
import { useHaptics } from '../hooks/useHaptics';

interface UnstickModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UnstickModal: React.FC<UnstickModalProps> = ({ isOpen, onClose }) => {
  const { tasks, setActiveTaskId, setIsTimerRunning, setTimerDuration, setTimerRemaining } = useAppStore();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const { lightTap, successPattern } = useHaptics();

  if (!isOpen) return null;

  const inboxTasks = tasks.filter((t) => t.status === 'inbox');

  const handlePickForMe = () => {
    lightTap();
    if (inboxTasks.length === 0) return;

    setIsSpinning(true);
    setTimeout(() => {
      // Prioritize micro tasks (<5m) or smallest duration
      const microTasks = inboxTasks.filter(t => t.isMicro);
      const candidates = microTasks.length > 0 ? microTasks : inboxTasks;
      const random = candidates[Math.floor(Math.random() * candidates.length)];
      setSelectedTask(random);
      setIsSpinning(false);
      successPattern();
    }, 450);
  };

  const handleStartGentleSprint = () => {
    if (!selectedTask) return;
    lightTap();
    setActiveTaskId(selectedTask.id);
    // 2-minute gentle unfreeze timer
    setTimerDuration(120);
    setTimerRemaining(120);
    setIsTimerRunning(true);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Paralysis Unblocker</h3>
              <p className="text-[11px] text-slate-400">Zero-guilt decision bypass</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 text-center">
          {!selectedTask ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <ShieldCheck className="w-5 h-5 text-sage-400 mx-auto mb-2" />
                <strong>Decision fatigue is real.</strong> You don't have to deliberate or find the "optimal" task. Let the algorithm pick the lowest-friction step for you.
              </div>

              <button
                onClick={handlePickForMe}
                disabled={inboxTasks.length === 0 || isSpinning}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all active:scale-[0.98]"
              >
                <Sparkles className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>{isSpinning ? 'Finding Easiest Step...' : 'Pick For Me (Zero Pressure)'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-in zoom-in-95 duration-200">
              <div className="p-4 rounded-2xl bg-slate-950 border border-sage-500/40 text-left space-y-2 shadow-md">
                <span className="text-[10px] font-mono uppercase tracking-wider text-sage-400 block">
                  Chosen Micro-Step:
                </span>
                <h4 className="text-sm font-bold text-slate-100">{selectedTask.title}</h4>
                <p className="text-[11px] text-slate-400">
                  Est. time: {selectedTask.durationMinutes} min • We'll set a <strong>2-minute gentle unfreeze timer</strong>. If you want to stop after 2 minutes, you have 100% permission to quit.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handlePickForMe}
                  className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center border border-slate-700 transition-colors"
                  title="Pick a different task"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  onClick={handleStartGentleSprint}
                  className="flex-1 py-3 px-4 rounded-2xl bg-sage-500 hover:bg-sage-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sage-500/20 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start 2-Min Unfreeze Sprint</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
