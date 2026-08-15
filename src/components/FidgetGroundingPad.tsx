import React, { useState } from 'react';
import { Bell, CircleDot } from 'lucide-react';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { useHaptics } from '../hooks/useHaptics';

export const FidgetGroundingPad: React.FC = () => {
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);
  const { lightTap, phasePulse } = useHaptics();

  const handlePop = (index: number) => {
    lightTap();
    // Pitch varies with bubble index (300Hz to 650Hz)
    const pitch = 320 + (index % 6) * 60;
    audioSynthesizer.playBubblePop(pitch);

    setPoppedBubbles((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleBell = (freq: number) => {
    phasePulse();
    audioSynthesizer.playHarmonicBell(freq);
  };

  const bells = [
    { name: '528 Hz', label: 'Clarity', freq: 528, color: 'text-sage-400 border-sage-500/30' },
    { name: '432 Hz', label: 'Grounding', freq: 432, color: 'text-amber-400 border-amber-500/30' },
    { name: '396 Hz', label: 'Release', freq: 396, color: 'text-lavender-400 border-lavender-500/30' },
    { name: '639 Hz', label: 'Harmonize', freq: 639, color: 'text-sky-400 border-sky-500/30' },
  ];

  return (
    <div className="w-full bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CircleDot className="w-4 h-4 text-lavender-400" />
          <h4 className="text-xs font-bold text-slate-200">Sensory Fidget & Grounding Pad</h4>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">Tactile feedback</span>
      </div>

      {/* Tactile Bubble Grid */}
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 12 }).map((_, i) => {
          const isPopped = poppedBubbles.includes(i);
          return (
            <button
              key={i}
              onClick={() => handlePop(i)}
              className={`aspect-square rounded-2xl border transition-all transform active:scale-90 flex items-center justify-center ${
                isPopped
                  ? 'bg-slate-900 border-slate-800 shadow-inner scale-95 opacity-60'
                  : 'bg-gradient-to-br from-slate-800 to-slate-850 border-slate-700/80 shadow-md hover:border-slate-600'
              }`}
              aria-label={`Fidget bubble ${i + 1}`}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full transition-all ${
                  isPopped
                    ? 'bg-slate-700'
                    : 'bg-gradient-to-br from-sage-400 to-lavender-400 shadow-sm opacity-90'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Harmonic Resonator Bells */}
      <div className="pt-2 border-t border-slate-900">
        <div className="flex items-center gap-1.5 mb-2 text-[11px] text-slate-400">
          <Bell className="w-3 h-3 text-amber-400" />
          <span>Harmonic Resonator Tones (Solfeggio Frequencies):</span>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-4 gap-1.5">
          {bells.map((b) => (
            <button
              key={b.name}
              onClick={() => handleBell(b.freq)}
              className={`p-2 rounded-xl bg-slate-900 hover:bg-slate-850 border ${b.color} text-left transition-all active:scale-95`}
            >
              <div className="text-xs font-bold text-slate-200">{b.name}</div>
              <div className="text-[10px] text-slate-400">{b.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
