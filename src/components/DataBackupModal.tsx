import React, { useState } from 'react';
import {
  X,
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { useHaptics } from '../hooks/useHaptics';

interface DataBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataBackupModal: React.FC<DataBackupModalProps> = ({ isOpen, onClose }) => {
  const store = useAppStore();
  const { lightTap, successPattern } = useHaptics();
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleExport = () => {
    lightTap();
    audioSynthesizer.playCompleteSound('crystal');

    const backupData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      tasks: store.tasks,
      dailyRoutines: store.dailyRoutines,
      dayShutdownReviews: store.dayShutdownReviews,
      distractions: store.distractions,
      focusPet: store.focusPet,
      focusLogs: store.focusLogs,
      bodilyCare: store.bodilyCare,
      sensoryPreferences: store.sensoryPreferences,
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(backupData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute(
      'download',
      `regulate_sanctuary_backup_${new Date().toISOString().split('T')[0]}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.tasks) {
            useAppStore.setState({
              tasks: parsed.tasks || store.tasks,
              dailyRoutines: parsed.dailyRoutines || store.dailyRoutines,
              dayShutdownReviews: parsed.dayShutdownReviews || store.dayShutdownReviews,
              distractions: parsed.distractions || store.distractions,
              focusPet: parsed.focusPet || store.focusPet,
              focusLogs: parsed.focusLogs || store.focusLogs,
              bodilyCare: parsed.bodilyCare || store.bodilyCare,
              sensoryPreferences: parsed.sensoryPreferences || store.sensoryPreferences,
            });
            successPattern();
            audioSynthesizer.playHarmonicBell(528);
            setImportStatus('success');
            setTimeout(() => setImportStatus('idle'), 3000);
          } else {
            setImportStatus('error');
          }
        } catch (err) {
          setImportStatus('error');
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center border border-teal-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Data Privacy & Backup
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 border border-teal-500/30">
                  Local First
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">100% offline & local data ownership</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info Box */}
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
          <span className="font-semibold flex items-center gap-1.5 text-teal-300">
            <Sparkles className="w-3.5 h-3.5" /> Zero Cloud Tracking
          </span>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            All tasks, routines, and focus pet data stay encrypted in your local browser storage. Export a JSON backup file to migrate devices or keep a safe copy.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            onClick={handleExport}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download Full JSON Backup</span>
          </button>

          <label className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95">
            <Upload className="w-4 h-4 text-teal-400" />
            <span>Restore from Backup File</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>

        {/* Status Message */}
        {importStatus === 'success' && (
          <div className="p-2.5 rounded-xl bg-sage-500/20 border border-sage-500/40 text-sage-300 text-xs flex items-center gap-2 justify-center font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>Sanctuary restored successfully! ✨</span>
          </div>
        )}

        {importStatus === 'error' && (
          <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 justify-center font-semibold animate-in fade-in">
            <AlertTriangle className="w-4 h-4" />
            <span>Invalid backup file format.</span>
          </div>
        )}
      </div>
    </div>
  );
};
