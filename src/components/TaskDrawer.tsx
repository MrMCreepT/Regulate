import React, { useState } from 'react';
import { Sparkles, Layers, Zap, CheckCircle2, HeartHandshake, PlusCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { TaskCard } from './TaskCard';
import { useHaptics } from '../hooks/useHaptics';

export const TaskDrawer: React.FC = () => {
  const { tasks, activeTaskId, energyLevel, forgiveAndClear, setIsTemplateModalOpen } = useAppStore();
  const [filter, setFilter] = useState<'inbox' | 'completed'>('inbox');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const { lightTap } = useHaptics();

  const inboxTasks = tasks.filter((t) => t.status === 'inbox');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  // Extract unique tags
  const allTags = Array.from(
    new Set(
      inboxTasks
        .flatMap((t) => t.tags || [])
        .filter(Boolean)
    )
  );

  // Filter based on bandwidth and optional tag
  let visibleInboxTasks = energyLevel === 'low'
    ? inboxTasks.filter((t) => t.isMicro)
    : inboxTasks;

  if (selectedTag) {
    visibleInboxTasks = visibleInboxTasks.filter((t) => t.tags?.includes(selectedTag));
  }

  if (energyLevel === 'crash') {
    return null;
  }

  return (
    <div className="w-full max-w-xl mx-auto px-4 my-4">
      {/* Drawer Header Controls */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-400" />
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            {energyLevel === 'low' ? 'Micro-Actions (<5m)' : 'Gentle Queue'}
          </h3>
          <span className="text-[11px] text-slate-500 font-mono">
            ({filter === 'inbox' ? visibleInboxTasks.length : completedTasks.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* ADHD Starter Packs Button */}
          <button
            onClick={() => {
              lightTap();
              setIsTemplateModalOpen(true);
            }}
            className="px-2.5 py-1 rounded-xl bg-sage-500/15 hover:bg-sage-500/25 border border-sage-500/30 text-sage-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Browse ADHD Starter Packs & Micro-Routines"
          >
            <Sparkles className="w-3.5 h-3.5 text-sage-400" />
            <span className="hidden xs:inline">Starter Packs</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                lightTap();
                setFilter('inbox');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'inbox'
                  ? 'bg-slate-800 text-slate-100 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => {
                lightTap();
                setFilter('completed');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filter === 'completed'
                  ? 'bg-slate-800 text-sage-300 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Done ({completedTasks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Low Bandwidth Banner */}
      {energyLevel === 'low' && (
        <div className="mb-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-xs text-amber-300">
          <Zap className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Low Bandwidth Mode: Heavy backlog hidden. Showing only micro-steps (&le;5 min) for low-friction momentum.</span>
        </div>
      )}

      {/* Tag Filtering Chips (High Bandwidth) */}
      {energyLevel === 'high' && filter === 'inbox' && allTags.length > 0 && (
        <div className="flex items-center gap-1.5 mb-3 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors ${
              selectedTag === null
                ? 'bg-slate-800 text-slate-100 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 bg-slate-950/40'
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                lightTap();
                setSelectedTag(selectedTag === tag ? null : tag);
              }}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors flex-shrink-0 ${
                selectedTag === tag
                  ? 'bg-sage-500/20 text-sage-300 border border-sage-500/40'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-950/40 border border-slate-800/80'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Task List */}
      <div className="space-y-2">
        {filter === 'inbox' ? (
          <>
            {visibleInboxTasks.length > 0 ? (
              visibleInboxTasks.map((task) => (
                <TaskCard key={task.id} task={task} isActive={task.id === activeTaskId} />
              ))
            ) : (
              <div className="text-center py-8 px-4 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                <Sparkles className="w-6 h-6 text-sage-400 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-medium">Queue is clear</p>
                <p className="text-[11px] text-slate-500 mt-1 mb-3">
                  {energyLevel === 'low'
                    ? 'No micro-tasks pending. Rest, or browse starter packs to load gentle actions.'
                    : 'Add a gentle step above or load the ADHD starter library.'}
                </p>
                <button
                  onClick={() => setIsTemplateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-sage-400" /> Browse ADHD Starter Packs
                </button>
              </div>
            )}

            {/* Quick Helper at Bottom of Active Queue */}
            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 px-1">
              <button
                onClick={() => setIsTemplateModalOpen(true)}
                className="hover:text-sage-400 flex items-center gap-1 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-sage-400" /> 5 Starter Packs Available
              </button>

              <button
                onClick={() => {
                  lightTap();
                  useAppStore.getState().resetStarterTasks();
                }}
                className="hover:text-slate-300 transition-colors"
              >
                Reload Starter Tasks
              </button>
            </div>
          </>
        ) : (
          completedTasks.length > 0 ? (
            <div className="space-y-2">
              <div className="flex justify-end px-1">
                <button
                  onClick={() => forgiveAndClear('all')}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
                >
                  <HeartHandshake className="w-3 h-3 text-lavender-400" /> Clear completed history
                </button>
              </div>
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/40 flex items-center justify-between text-xs text-slate-400 opacity-70"
                >
                  <div className="flex items-center gap-2 line-through">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage-500" />
                    <span>{task.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {task.completedAt ? new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-500">
              No completed items yet. Celebrate every tiny win!
            </div>
          )
        )}
      </div>
    </div>
  );
};
