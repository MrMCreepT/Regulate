import React, { useState } from 'react';
import {
  X,
  HelpCircle,
  Sparkles,
  Wind,
  Layers,
  Heart,
  Volume2
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAudioStore } from '../store/useAudioStore';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';
import { useHaptics } from '../hooks/useHaptics';

interface FrictionDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type BarrierType = 'boredom' | 'overwhelm' | 'depletion' | 'perfectionism' | null;

export const FrictionDiagnosticModal: React.FC<FrictionDiagnosticModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedBarrier, setSelectedBarrier] = useState<BarrierType>(null);
  const { tasks, activeTaskId, chunkTask, setTimerDuration, setTimerRemaining, setIsTimerRunning } = useAppStore();
  const { setBinauralMode, setBinauralVolume } = useAudioStore();
  const { lightTap, successPattern } = useHaptics();

  if (!isOpen) return null;

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const handleFixBoredom = () => {
    successPattern();
    audioSynthesizer.playCompleteSound('thock');
    // Enable 40Hz Gamma Focus stimulation
    setBinauralMode('gamma_40hz');
    setBinauralVolume(0.5);
    // Set a fast 2-minute dopamine speed sprint
    setTimerDuration(120);
    setTimerRemaining(120);
    setIsTimerRunning(true);
    triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 40);
    onClose();
  };

  const handleFixOverwhelm = () => {
    successPattern();
    if (activeTaskId) {
      chunkTask(activeTaskId, 'micro_1');
    }
    setTimerDuration(60);
    setTimerRemaining(60);
    setIsTimerRunning(true);
    triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 40);
    onClose();
  };

  const handleFixDepletion = () => {
    lightTap();
    useAppStore.getState().logWaterGlass();
    useAppStore.getState().logStretch();
    audioSynthesizer.playHarmonicBell(528);
    onClose();
  };

  const handleFixPerfectionism = () => {
    successPattern();
    audioSynthesizer.playCompleteSound('marimba');
    if (activeTaskId) {
      const task = tasks.find((t) => t.id === activeTaskId);
      if (task) {
        useAppStore.getState().updateTask(activeTaskId, {
          title: `[Trash / Draft 0] ${task.title.replace(/^\[Trash \/ Draft 0\]\s*/, '')}`,
          notes: 'Zero stakes. Just make an ugly first draft. No one is grading this.',
        });
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Task Paralysis Diagnostic
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-amber-500/30">
                  Friction Coach
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Why does starting this feel difficult right now?</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeTask && (
          <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span className="truncate flex-1 font-medium">Stuck on: {activeTask.title}</span>
          </div>
        )}

        {/* 4 Friction Quadrants */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* 1. Under-stimulated / Boredom */}
          <button
            onClick={() => {
              lightTap();
              setSelectedBarrier('boredom');
            }}
            className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
              selectedBarrier === 'boredom'
                ? 'bg-amber-500/15 border-amber-500 text-amber-200 ring-1 ring-amber-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:bg-slate-950 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">🥱</span>
              <h4 className="text-xs font-bold">Under-stimulated (Bored)</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Brain feels sluggish, no dopamine, task feels mind-numbing.
            </p>
          </button>

          {/* 2. Overwhelmed / Too Big */}
          <button
            onClick={() => {
              lightTap();
              setSelectedBarrier('overwhelm');
            }}
            className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
              selectedBarrier === 'overwhelm'
                ? 'bg-rose-500/15 border-rose-500 text-rose-200 ring-1 ring-rose-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:bg-slate-950 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">🤯</span>
              <h4 className="text-xs font-bold">Overwhelmed (Too Big)</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Too many steps, foggy path, don't know the first move.
            </p>
          </button>

          {/* 3. Physically Depleted / Tension */}
          <button
            onClick={() => {
              lightTap();
              setSelectedBarrier('depletion');
            }}
            className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
              selectedBarrier === 'depletion'
                ? 'bg-sky-500/15 border-sky-500 text-sky-200 ring-1 ring-sky-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:bg-slate-950 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">🔋</span>
              <h4 className="text-xs font-bold">Physically Depleted</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Low hydration, clenched jaw, tired eyes, or sitting too long.
            </p>
          </button>

          {/* 4. Perfectionism Panic */}
          <button
            onClick={() => {
              lightTap();
              setSelectedBarrier('perfectionism');
            }}
            className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
              selectedBarrier === 'perfectionism'
                ? 'bg-lavender-500/15 border-lavender-500 text-lavender-200 ring-1 ring-lavender-500/30'
                : 'bg-slate-950/60 border-slate-800 hover:bg-slate-950 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">😰</span>
              <h4 className="text-xs font-bold">Perfectionism Panic</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Afraid it won't be good enough, pressure to do it flawlessly.
            </p>
          </button>
        </div>

        {/* Dynamic Prescribed Remedy Action */}
        {selectedBarrier && (
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Prescribed Friction Buster:</span>
            </div>

            {selectedBarrier === 'boredom' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300 leading-relaxed">
                  We'll activate **40Hz Gamma Focus stimulation** and launch a gamified **2-minute speed run** to kickstart dopamine.
                </p>
                <button
                  onClick={handleFixBoredom}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Boost 40Hz Audio & Start 2m Sprint</span>
                </button>
              </div>
            )}

            {selectedBarrier === 'overwhelm' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300 leading-relaxed">
                  We'll shrink this task into an absurdly easy **60-second micro-step** (just opening materials).
                </p>
                <button
                  onClick={handleFixOverwhelm}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Layers className="w-4 h-4" />
                  <span>Chop to 60s Step 1 & Start</span>
                </button>
              </div>
            )}

            {selectedBarrier === 'depletion' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your brain lacks fuel or oxygen. Log a cold glass of water, drop your shoulders, and take a 30s pause.
                </p>
                <button
                  onClick={handleFixDepletion}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Wind className="w-4 h-4" />
                  <span>Hydrate, Stretch & Reset</span>
                </button>
              </div>
            )}

            {selectedBarrier === 'perfectionism' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300 leading-relaxed">
                  We'll mark this as **"Trash / Draft 0"** with zero quality expectations. A messy first attempt counts as 100% success.
                </p>
                <button
                  onClick={handleFixPerfectionism}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-lavender-500 to-purple-600 hover:from-lavender-400 hover:to-purple-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Heart className="w-4 h-4" />
                  <span>Activate "Trash Draft" Zero-Stakes Mode</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
