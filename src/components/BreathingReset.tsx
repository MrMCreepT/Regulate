import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Wind, CircleDot } from 'lucide-react';
import { BreathingProtocol, BreathingPhase } from '../types';
import { useHaptics } from '../hooks/useHaptics';
import { FidgetGroundingPad } from './FidgetGroundingPad';

interface BreathingResetProps {
  onClose: () => void;
}

const PROTOCOLS: Record<BreathingProtocol, { title: string; desc: string; phases: BreathingPhase[] }> = {
  box: {
    title: 'Box Breathing (4-4-4-4)',
    desc: 'Regulates the nervous system & reduces fight-or-flight panic.',
    phases: [
      { name: 'Inhale', durationSeconds: 4, instruction: 'Breathe in slowly through the nose' },
      { name: 'Hold', durationSeconds: 4, instruction: 'Gently hold your breath at the top' },
      { name: 'Exhale', durationSeconds: 4, instruction: 'Smoothly release through the mouth' },
      { name: 'Rest', durationSeconds: 4, instruction: 'Stay empty and relaxed' },
    ],
  },
  '478': {
    title: '4-7-8 Deep Grounding',
    desc: 'Deep vagus nerve stimulation for acute overwhelm.',
    phases: [
      { name: 'Inhale', durationSeconds: 4, instruction: 'Inhale deeply' },
      { name: 'Hold', durationSeconds: 7, instruction: 'Hold calmly with relaxed shoulders' },
      { name: 'Exhale', durationSeconds: 8, instruction: 'Slow whoosh exhale out' },
    ],
  },
  calm55: {
    title: '5-5 Heart Coherence',
    desc: 'Balances heart rate variability and mental focus.',
    phases: [
      { name: 'Inhale', durationSeconds: 5, instruction: 'Slow expanding inhale' },
      { name: 'Exhale', durationSeconds: 5, instruction: 'Slow releasing exhale' },
    ],
  },
};

export const BreathingReset: React.FC<BreathingResetProps> = ({ onClose }) => {
  const [mode, setMode] = useState<'breathe' | 'fidget'>('breathe');
  const [protocol, setProtocol] = useState<BreathingProtocol>('box');
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState<number>(0);
  const [secondsLeftInPhase, setSecondsLeftInPhase] = useState<number>(PROTOCOLS.box.phases[0].durationSeconds);
  const [completedCycles, setCompletedCycles] = useState<number>(0);

  const { phasePulse, lightTap } = useHaptics();

  const currentProtocol = PROTOCOLS[protocol];
  const currentPhase = currentProtocol.phases[currentPhaseIndex];

  // Phase cycle timer
  useEffect(() => {
    if (mode !== 'breathe') return;

    const timer = setInterval(() => {
      setSecondsLeftInPhase((prev) => {
        if (prev <= 1) {
          const nextIndex = (currentPhaseIndex + 1) % currentProtocol.phases.length;
          setCurrentPhaseIndex(nextIndex);
          phasePulse();

          if (nextIndex === 0) {
            setCompletedCycles((c) => c + 1);
          }

          return currentProtocol.phases[nextIndex].durationSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mode, currentPhaseIndex, currentProtocol, phasePulse]);

  const handleProtocolChange = (p: BreathingProtocol) => {
    lightTap();
    setProtocol(p);
    setCurrentPhaseIndex(0);
    setSecondsLeftInPhase(PROTOCOLS[p].phases[0].durationSeconds);
    setCompletedCycles(0);
  };

  const getOrbScale = () => {
    if (currentPhase.name === 'Inhale') return 1.45;
    if (currentPhase.name === 'Hold') return 1.45;
    if (currentPhase.name === 'Exhale') return 1.0;
    return 1.0;
  };

  const getPhaseColor = () => {
    switch (currentPhase.name) {
      case 'Inhale':
        return 'from-sage-500/40 via-sage-400/20 to-transparent text-sage-300';
      case 'Hold':
        return 'from-amber-500/40 via-amber-400/20 to-transparent text-amber-300';
      case 'Exhale':
        return 'from-lavender-500/40 via-lavender-400/20 to-transparent text-lavender-300';
      default:
        return 'from-slate-700/40 via-slate-600/20 to-transparent text-slate-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-between p-6 sm:p-8 animate-in fade-in duration-300 overflow-y-auto">
      {/* Top Header */}
      <div className="w-full max-w-xl flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-sage-500/20 text-sage-400 flex items-center justify-center border border-sage-500/30">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Somatic Sanctuary</h3>
            <p className="text-[11px] text-slate-400">Nervous system down-regulation & sensory grounding</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800 flex items-center justify-center transition-colors"
          aria-label="Close somatic reset"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800 max-w-sm w-full z-10 my-3 flex-shrink-0">
        <button
          onClick={() => {
            lightTap();
            setMode('breathe');
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            mode === 'breathe'
              ? 'bg-slate-800 text-sage-400 border border-sage-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wind className="w-3.5 h-3.5" />
          <span>Breathwork</span>
        </button>
        <button
          onClick={() => {
            lightTap();
            setMode('fidget');
          }}
          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            mode === 'fidget'
              ? 'bg-slate-800 text-lavender-300 border border-lavender-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CircleDot className="w-3.5 h-3.5" />
          <span>Sensory Fidget & Bells</span>
        </button>
      </div>

      {/* Main Content Area */}
      {mode === 'breathe' ? (
        <div className="relative flex flex-col items-center justify-center my-auto w-full max-w-sm">
          {/* Protocol Selector Chips */}
          <div className="flex items-center gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800 mb-6 w-full z-10">
            {(Object.keys(PROTOCOLS) as BreathingProtocol[]).map((key) => {
              const isSelected = protocol === key;
              return (
                <button
                  key={key}
                  onClick={() => handleProtocolChange(key)}
                  className={`flex-1 py-1 px-1.5 rounded-lg text-[11px] font-medium transition-all ${
                    isSelected
                      ? 'bg-slate-800 text-sage-300 border border-sage-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {key === 'box' ? 'Box (4-4-4-4)' : key === '478' ? '4-7-8' : '5-5'}
                </button>
              );
            })}
          </div>

          {/* Ambient Outer Glow Orb */}
          <motion.div
            animate={{
              scale: getOrbScale(),
            }}
            transition={{
              duration: currentPhase.durationSeconds,
              ease: currentPhase.name === 'Hold' ? 'linear' : 'easeInOut',
            }}
            className={`w-60 h-60 sm:w-68 sm:h-68 rounded-full bg-gradient-radial ${getPhaseColor()} blur-2xl absolute opacity-60 pointer-events-none`}
          />

          {/* Central Pulsing Kinetic Orb */}
          <motion.div
            animate={{
              scale: getOrbScale(),
            }}
            transition={{
              duration: currentPhase.durationSeconds,
              ease: currentPhase.name === 'Hold' ? 'linear' : 'easeInOut',
            }}
            className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-slate-700/60 bg-gradient-to-b from-slate-850 to-slate-950 flex flex-col items-center justify-center p-4 shadow-2xl relative z-10"
          >
            <span className="text-xs uppercase font-mono tracking-widest text-slate-400 mb-1">
              {currentPhase.name}
            </span>
            <span className="text-4xl sm:text-5xl font-extralight text-slate-100 font-mono">
              {secondsLeftInPhase}
            </span>
            <span className="text-[11px] text-slate-500 mt-2 font-mono">
              Cycle {completedCycles + 1}
            </span>
          </motion.div>

          {/* Dynamic Phase Instruction Text */}
          <div className="mt-6 text-center min-h-[48px] px-4">
            <motion.p
              key={currentPhase.name}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium text-slate-200"
            >
              {currentPhase.instruction}
            </motion.p>
            <p className="text-xs text-slate-500 mt-1">{currentProtocol.desc}</p>
          </div>
        </div>
      ) : (
        <div className="my-auto w-full max-w-md">
          <FidgetGroundingPad />
        </div>
      )}

      {/* Bottom Finished Button */}
      <div className="w-full max-w-md flex flex-col items-center gap-3 z-10 mt-4 flex-shrink-0">
        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors border border-slate-700/60 shadow-lg"
        >
          Return to Focus Space
        </button>
      </div>
    </div>
  );
};
