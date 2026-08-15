import React from 'react';
import { CheckCircle, Trash2, Clock, Scissors, ListOrdered } from 'lucide-react';
import { motion } from 'framer-motion';
import { Task } from '../types';
import { useAppStore } from '../store/useAppStore';
import { useHaptics } from '../hooks/useHaptics';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';

interface TaskCardProps {
  task: Task;
  isActive: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, isActive }) => {
  const { setActiveTaskId, completeTask, deleteTask, chunkTask, sensoryPreferences } = useAppStore();
  const { lightTap, successPattern } = useHaptics();

  const handleSelect = () => {
    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    setActiveTaskId(task.id);
  };

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    successPattern();
    audioSynthesizer.playCompleteSound(sensoryPreferences.soundPack);
    if (sensoryPreferences.particlesEnabled) {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerDopamineBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 45);
    }
    completeTask(task.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    deleteTask(task.id);
  };

  const handleChunk = (e: React.MouseEvent) => {
    e.stopPropagation();
    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    chunkTask(task.id);
  };

  const subtasksCompleted = task.subtasks.filter((s) => s.completed).length;

  return (
    <motion.div
      onClick={handleSelect}
      whileHover={{ scale: 1.012, y: -1 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 relative group select-none ${
        isActive
          ? 'bg-slate-850 border-sage-500/50 shadow-md shadow-sage-500/10 ring-1 ring-sage-500/30'
          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <button
            onClick={handleComplete}
            className="mt-0.5 text-slate-500 hover:text-sage-400 hover:scale-110 active:scale-95 transition-all flex-shrink-0"
            title="Mark Complete"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <h4
              className={`text-xs font-semibold leading-tight truncate ${
                isActive ? 'text-sage-300' : 'text-slate-200'
              }`}
            >
              {task.title}
            </h4>
            {task.notes && (
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{task.notes}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 ${
              task.isMicro
                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                : 'bg-slate-800 text-slate-400 border border-slate-700/60'
            }`}
          >
            <Clock className="w-2.5 h-2.5" />
            {task.durationMinutes}m
          </span>

          <button
            onClick={handleDelete}
            className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors opacity-60 group-hover:opacity-100"
            title="Remove quietly"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Subtasks Summary if chunked */}
      {task.subtasks.length > 0 && (
        <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/80 px-2 py-1 rounded-lg border border-slate-800/60">
          <span className="flex items-center gap-1">
            <ListOrdered className="w-3 h-3 text-lavender-400" /> Micro-steps:
          </span>
          <span className="font-mono text-sage-300">
            {subtasksCompleted}/{task.subtasks.length} done
          </span>
        </div>
      )}

      {/* Quick chunk trigger if unchunked */}
      {task.subtasks.length === 0 && !task.isMicro && (
        <div className="flex justify-end pt-1">
          <button
            onClick={handleChunk}
            className="text-[10px] text-lavender-400 hover:text-lavender-300 flex items-center gap-1 hover:underline opacity-80 group-hover:opacity-100"
          >
            <Scissors className="w-2.5 h-2.5" /> Chunk into 3 steps
          </button>
        </div>
      )}
    </motion.div>
  );
};
