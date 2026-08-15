import React from 'react';
import { X, Trophy, Sparkles, CheckCircle2, HeartHandshake } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface DopamineVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DopamineVaultModal: React.FC<DopamineVaultModalProps> = ({ isOpen, onClose }) => {
  const { tasks, forgiveAndClear } = useAppStore();

  if (!isOpen) return null;

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const totalMinutesSaved = completedTasks.reduce((acc, t) => acc + t.durationMinutes, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                Dopamine Vault
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {completedTasks.length} Wins
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Your log of captured micro-momentum</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 my-3 flex-shrink-0">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 text-center">
            <span className="text-2xl font-bold text-sage-300 font-mono block">
              {completedTasks.length}
            </span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Micro-Steps Done
            </span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 text-center">
            <span className="text-2xl font-bold text-lavender-300 font-mono block">
              ~{totalMinutesSaved}m
            </span>
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Focus Momentum
            </span>
          </div>
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 my-1">
          {completedTasks.length > 0 ? (
            completedTasks.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-2xl bg-slate-950/50 border border-slate-800/60 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-sage-400 flex-shrink-0" />
                  <span className="text-slate-200 truncate">{t.title}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                  {t.completedAt ? new Date(t.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-xs text-slate-500">
              <Sparkles className="w-6 h-6 text-slate-600 mx-auto mb-2" />
              Complete your first step to start filling your Dopamine Vault!
            </div>
          )}
        </div>

        {/* Footer */}
        {completedTasks.length > 0 && (
          <div className="pt-3 border-t border-slate-800 flex justify-between items-center flex-shrink-0">
            <button
              onClick={() => forgiveAndClear('all')}
              className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-lavender-400" /> Reset history
            </button>

            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
