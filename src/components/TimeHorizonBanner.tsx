import React, { useMemo } from 'react';
import { Hourglass } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const TimeHorizonBanner: React.FC = () => {
  const { tasks, energyLevel } = useAppStore();

  const inboxTasks = tasks.filter((t) => t.status === 'inbox');
  const visibleTasks = energyLevel === 'low'
    ? inboxTasks.filter((t) => t.isMicro)
    : inboxTasks;

  const totalMinutes = useMemo(() => {
    return visibleTasks.reduce((acc, t) => acc + t.durationMinutes, 0);
  }, [visibleTasks]);

  const finishTimeString = useMemo(() => {
    if (totalMinutes === 0) return null;
    const now = new Date();
    // Add 10% gentle ADHD buffer
    const bufferedMinutes = Math.round(totalMinutes * 1.15);
    const finishDate = new Date(now.getTime() + bufferedMinutes * 60000);
    return finishDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [totalMinutes]);

  if (visibleTasks.length === 0 || !finishTimeString) return null;

  return (
    <div className="w-full max-w-xl mx-auto px-4 mt-2">
      <div className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-2 px-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5 min-w-0">
          <Hourglass className="w-3.5 h-3.5 text-sage-400 flex-shrink-0" />
          <span className="truncate">
            Total Queue: <strong>{totalMinutes} mins</strong> ({visibleTasks.length} {visibleTasks.length === 1 ? 'step' : 'steps'})
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0 font-mono text-[11px] text-sage-300">
          <span>Est. Finish: <strong>~{finishTimeString}</strong></span>
        </div>
      </div>
    </div>
  );
};
