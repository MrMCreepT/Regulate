import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Space / K', label: 'Toggle Focus Sprint Timer', group: 'Focus' },
    { key: 'D', label: 'Park Intrusive Thought (Parking Lot)', group: 'Focus' },
    { key: 'U', label: 'Unstick Me (Paralysis Unblocker)', group: 'Action' },
    { key: 'B', label: 'Box Breathing Somatic Reset', group: 'Somatic' },
    { key: 'F', label: 'Open Sensory Fidget Vault', group: 'Sensory' },
    { key: 'R', label: 'Open Day Rhythm Routines Calendar', group: 'Planning' },
    { key: '1 - 4', label: 'Switch Main Sanctuary Tabs', group: 'Navigation' },
    { key: 'Esc', label: 'Close Active Modal', group: 'Navigation' },
    { key: '?', label: 'Open This Shortcuts Guide', group: 'Help' },
  ];

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Keyboard Shortcuts
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-amber-500/30">
                  Power-User
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Navigate with zero mouse friction</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {shortcuts.map((sc, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 text-xs"
            >
              <span className="text-slate-300 font-medium">{sc.label}</span>
              <kbd className="px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-xl text-[11px] font-mono font-bold text-amber-300 shadow-sm">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 text-center text-[10px] text-slate-500">
          Tip: Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-slate-400">?</kbd> anytime to open this guide
        </div>
      </div>
    </div>
  );
};
