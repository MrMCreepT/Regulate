import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ParkingSquare,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { useHaptics } from '../hooks/useHaptics';

interface DistractionParkingLotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DistractionParkingLotModal: React.FC<DistractionParkingLotModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [thought, setThought] = useState('');
  const { distractions, addDistraction, toggleDistractionReviewed, deleteDistraction, addTask, sensoryPreferences } = useAppStore();
  const { lightTap, successPattern } = useHaptics();

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!thought.trim()) return;

    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    addDistraction(thought.trim());
    setThought('');
  };

  const handleConvertToTask = (item: { id: string; thought: string }) => {
    successPattern();
    audioSynthesizer.playCompleteSound(sensoryPreferences.soundPack);
    addTask(item.thought, 5, 'Converted from Distraction Parking Lot', true);
    deleteDistraction(item.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center border border-sky-500/30">
              <ParkingSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Distraction Parking Lot
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-sky-400 border border-sky-500/30">
                  {distractions.filter((d) => !d.reviewed).length} Parked
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Park random thoughts so you don't lose flow</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Park Input Form */}
        <form onSubmit={handleAdd} className="flex items-center gap-2 flex-shrink-0">
          <input
            type="text"
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            placeholder="Park a thought (e.g. 'Look up this recipe', 'Text Mom')..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={!thought.trim()}
            className="py-2.5 px-4 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold rounded-2xl text-xs flex items-center gap-1.5 transition-all shadow-md"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Park</span>
          </button>
        </form>

        {/* Parked Thoughts List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {distractions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 space-y-1">
              <Sparkles className="w-6 h-6 mx-auto text-slate-600 mb-2" />
              <p className="text-xs font-semibold">Parking lot is empty</p>
              <p className="text-[11px]">When random urges strike during focus, park them here safely!</p>
            </div>
          ) : (
            distractions.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-all ${
                  item.reviewed
                    ? 'bg-slate-950/40 border-slate-800/60 text-slate-500 line-through'
                    : 'bg-slate-950 border-slate-800 text-slate-200'
                }`}
              >
                <div
                  onClick={() => {
                    lightTap();
                    toggleDistractionReviewed(item.id);
                  }}
                  className="flex items-center gap-2.5 flex-1 cursor-pointer"
                >
                  <button className="text-slate-400 flex-shrink-0">
                    {item.reviewed ? (
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-600" />
                    )}
                  </button>
                  <span className="text-xs leading-snug">{item.thought}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleConvertToTask(item)}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-medium flex items-center gap-1 border border-slate-700"
                    title="Promote to focus queue task"
                  >
                    <span>To Task</span>
                    <ArrowRight className="w-3 h-3 text-sage-400" />
                  </button>

                  <button
                    onClick={() => {
                      lightTap();
                      deleteDistraction(item.id);
                    }}
                    className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
