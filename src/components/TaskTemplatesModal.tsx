import React, { useState } from 'react';
import { X, Sparkles, Plus, Check, Layers, Sun, Zap, CheckSquare, Wind } from 'lucide-react';
import { ADHD_TASK_PACKS, TaskTemplate } from '../utils/taskTemplates';
import { useAppStore } from '../store/useAppStore';
import { useHaptics } from '../hooks/useHaptics';

export const TaskTemplatesModal: React.FC = () => {
  const { isTemplateModalOpen, setIsTemplateModalOpen, importTaskPack, importSingleTemplate } = useAppStore();
  const [importedPacks, setImportedPacks] = useState<string[]>([]);
  const [importedTaskIds, setImportedTaskIds] = useState<string[]>([]);
  const { lightTap, successPattern } = useHaptics();

  if (!isTemplateModalOpen) return null;

  const handleImportPack = (category: string) => {
    successPattern();
    importTaskPack(category);
    setImportedPacks((prev) => [...prev, category]);
  };

  const handleImportSingle = (template: TaskTemplate) => {
    lightTap();
    importSingleTemplate(template);
    setImportedTaskIds((prev) => [...prev, template.id]);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Morning Ignition':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'Focus Warmup':
        return <Zap className="w-4 h-4 text-sage-400" />;
      case 'Low-Friction Reset':
        return <Sparkles className="w-4 h-4 text-lavender-400" />;
      case 'Admin Buster':
        return <CheckSquare className="w-4 h-4 text-sky-400" />;
      case 'Decompression':
        return <Wind className="w-4 h-4 text-rose-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sage-500/20 text-sage-300 flex items-center justify-center border border-sage-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                ADHD Starter Packs & Micro-Routines
              </h3>
              <p className="text-[11px] text-slate-400">
                Low-demand, low-friction templates designed for neurodivergent momentum
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsTemplateModalOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Pack List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 my-3">
          {ADHD_TASK_PACKS.map((pack) => {
            const isPackImported = importedPacks.includes(pack.category);

            return (
              <div
                key={pack.category}
                className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3"
              >
                {/* Pack Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                      {getCategoryIcon(pack.category)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-100">{pack.category}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{pack.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleImportPack(pack.category)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all flex-shrink-0 ${
                      isPackImported
                        ? 'bg-sage-500/20 text-sage-300 border border-sage-500/40'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {isPackImported ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Added Pack
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Add All ({pack.tasks.length})
                      </>
                    )}
                  </button>
                </div>

                {/* Individual Tasks inside Pack */}
                <div className="space-y-1.5 pt-1 border-t border-slate-900">
                  {pack.tasks.map((task) => {
                    const isTaskImported = importedTaskIds.includes(task.id);

                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800/50 text-xs"
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <span className="font-medium text-slate-200 block truncate">{task.title}</span>
                          {task.notes && (
                            <span className="text-[10px] text-slate-500 block truncate">{task.notes}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            {task.durationMinutes}m
                          </span>

                          <button
                            onClick={() => handleImportSingle(task)}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isTaskImported
                                ? 'bg-sage-500/20 text-sage-400 border-sage-500/40'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                            }`}
                            title="Add single task"
                          >
                            {isTaskImported ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end flex-shrink-0">
          <button
            onClick={() => setIsTemplateModalOpen(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
          >
            Done & Return to Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
