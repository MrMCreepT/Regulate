import React from 'react';
import { X, Archive, RefreshCw, HeartHandshake, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useHaptics } from '../hooks/useHaptics';

export const ColdStorageModal: React.FC = () => {
  const { isColdStorageOpen, setIsColdStorageOpen, tasks, restoreTask, forgiveAndClear } = useAppStore();
  const { lightTap, successPattern } = useHaptics();

  if (!isColdStorageOpen) return null;

  const coldTasks = tasks.filter((t) => t.status === 'cold_storage');

  const handleRestore = (id: string) => {
    lightTap();
    restoreTask(id);
  };

  const handleForgiveAll = () => {
    successPattern();
    forgiveAndClear('cold_storage');
    setIsColdStorageOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300 border border-slate-700">
              <Archive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                Cold Storage
                <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  {coldTasks.length} items
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Silent resting space for untouched tasks</p>
            </div>
          </div>

          <button
            onClick={() => setIsColdStorageOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shame-Free Explainer Banner */}
        <div className="my-3 p-3 rounded-2xl bg-lavender-500/10 border border-lavender-500/20 text-xs text-lavender-200 leading-relaxed flex items-start gap-2.5 flex-shrink-0">
          <ShieldCheck className="w-4 h-4 text-lavender-400 mt-0.5 flex-shrink-0" />
          <div>
            <strong>Zero Shame Policy:</strong> Tasks untouched for 48+ hours are placed here so your daily queue stays peaceful and uncluttered. You can restore them anytime or wipe the slate clean.
          </div>
        </div>

        {/* Cold Task List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 my-2">
          {coldTasks.length > 0 ? (
            coldTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-200 truncate">{task.title}</h4>
                  <span className="text-[10px] text-slate-500">
                    Added {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRestore(task.id)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sage-300 font-medium text-[11px] flex items-center gap-1 border border-slate-700 transition-colors"
                    title="Restore to active queue"
                  >
                    <RefreshCw className="w-3 h-3" /> Restore
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-xs text-slate-500">
              Cold storage is completely clear.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {coldTasks.length > 0 && (
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-shrink-0">
            <button
              onClick={handleForgiveAll}
              className="flex-1 py-2.5 px-4 rounded-xl bg-lavender-500/20 hover:bg-lavender-500/30 text-lavender-200 text-xs font-semibold flex items-center justify-center gap-2 border border-lavender-500/30 transition-colors shadow-sm"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Forgive & Clear Cold Storage</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
