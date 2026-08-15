import React from 'react';
import {
  X,
  Palette,
  Play,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { AppTheme, SoundPack } from '../types';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';
import { useHaptics } from '../hooks/useHaptics';

interface SensoryStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const THEMES: { id: AppTheme; name: string; desc: string; previewClass: string }[] = [
  {
    id: 'midnight',
    name: 'Midnight Slate',
    desc: 'Deep low-contrast dark mode. Zero eye fatigue.',
    previewClass: 'bg-slate-900 border-slate-700 text-slate-100',
  },
  {
    id: 'matcha',
    name: 'Matcha Forest',
    desc: 'Calming botanical earth greens. Lowers stress & cortisol.',
    previewClass: 'bg-[#0A1711] border-emerald-900 text-emerald-100',
  },
  {
    id: 'espresso',
    name: 'Warm Espresso',
    desc: 'Cozy amber & roasted clay. Reduces blue-light stimulation.',
    previewClass: 'bg-[#19120C] border-amber-900 text-amber-100',
  },
  {
    id: 'cosmic',
    name: 'Cosmic Lavender',
    desc: 'Dreamy deep violet & indigo focus sanctuary.',
    previewClass: 'bg-[#110D24] border-purple-900 text-purple-100',
  },
  {
    id: 'oatmeal',
    name: 'Soft Oatmeal Paper',
    desc: 'Glare-free soothing daytime paper tone.',
    previewClass: 'bg-[#1E293B] border-slate-600 text-slate-200',
  },
];

const SOUND_PACKS: { id: SoundPack; name: string; desc: string; icon: string }[] = [
  {
    id: 'thock',
    name: 'Mechanical Thock',
    desc: 'Satisfying lubed custom mechanical switches (Cherry MX).',
    icon: '⌨️',
  },
  {
    id: 'marimba',
    name: 'Woodblock Marimba',
    desc: 'Warm resonant acoustic wooden percussion notes.',
    icon: '🪵',
  },
  {
    id: 'crystal',
    name: 'Celestial Crystal',
    desc: 'Pure harmonic bells and shimmering chimes.',
    icon: '🔔',
  },
  {
    id: 'bubble',
    name: 'Soft Bubble Water',
    desc: 'Gentle aquatic pops and water droplet acoustics.',
    icon: '🫧',
  },
  {
    id: 'muted',
    name: 'Silent / Muted',
    desc: 'Zero UI interaction sounds for total silence.',
    icon: '🔇',
  },
];

export const SensoryStudioModal: React.FC<SensoryStudioModalProps> = ({ isOpen, onClose }) => {
  const {
    sensoryPreferences,
    setTheme,
    setSoundPack,
    toggleParticles,
    toggleHyperfocusGlow,
  } = useAppStore();
  const { lightTap, successPattern } = useHaptics();

  if (!isOpen) return null;

  const handlePreviewSound = (pack: SoundPack) => {
    lightTap();
    if (pack === 'muted') return;
    audioSynthesizer.playCompleteSound(pack);
  };

  const handleTestDopamineBurst = () => {
    successPattern();
    audioSynthesizer.playCompleteSound(sensoryPreferences.soundPack);
    triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 60);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-lavender-500/20 to-sky-500/20 text-lavender-300 flex items-center justify-center border border-lavender-500/30">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Sensory & Theme Studio
              </h3>
              <p className="text-[11px] text-slate-400">Customized visual lighting & micro-acoustic feedback</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-3 space-y-5">
          {/* 1. VISUAL THEME SELECTOR */}
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-2 font-semibold">
              🎨 Neurodivergent Lighting Profiles (Themes)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THEMES.map((th) => {
                const isSelected = sensoryPreferences.theme === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => {
                      lightTap();
                      setTheme(th.id);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      th.previewClass
                    } ${
                      isSelected
                        ? 'ring-2 ring-lavender-400 shadow-md shadow-lavender-500/20 scale-[1.02]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-xs font-bold">{th.name}</span>
                      {isSelected && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-lavender-500/30 text-lavender-200">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] opacity-80 leading-relaxed">{th.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. MICRO-ACOUSTIC SOUND PACK SELECTOR */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-semibold">
                🔊 Micro-Acoustics Sound Packs
              </span>
              <span className="text-[10px] text-slate-500">Pure Web Audio synthesis</span>
            </div>

            <div className="space-y-1.5">
              {SOUND_PACKS.map((sp) => {
                const isSelected = sensoryPreferences.soundPack === sp.id;
                return (
                  <div
                    key={sp.id}
                    className={`p-2.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800 border-sage-500/50 shadow-sm'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <button
                      onClick={() => {
                        lightTap();
                        setSoundPack(sp.id);
                        audioSynthesizer.playTapSound(sp.id);
                      }}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                    >
                      <span className="text-base">{sp.icon}</span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-100">{sp.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate">{sp.desc}</p>
                      </div>
                    </button>

                    {sp.id !== 'muted' && (
                      <button
                        onClick={() => handlePreviewSound(sp.id)}
                        className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold border border-slate-700 flex items-center gap-1 flex-shrink-0"
                        title="Listen to chord celebration preview"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Preview</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. TACTILE PARTICLES & HYPERFOCUS GLOW */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-semibold">
              ✨ Kinetic Polish & Dopamine Bursts
            </span>

            {/* Particle Confetti */}
            <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">
                  Kinetic Dopamine Particle Bursts
                </span>
                <span className="text-[10px] text-slate-400">
                  Physics-based confetti & sparkles on completed micro-steps
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTestDopamineBurst}
                  className="px-2 py-1 rounded-xl bg-slate-900 text-amber-300 text-[10px] font-semibold border border-amber-500/30 hover:bg-slate-800"
                >
                  Test Burst ✨
                </button>
                <button
                  onClick={() => {
                    lightTap();
                    toggleParticles();
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
                    sensoryPreferences.particlesEnabled
                      ? 'bg-sage-500 text-slate-950'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {sensoryPreferences.particlesEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Hyperfocus Time Anchor Glow */}
            <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-2xl">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">
                  Hyperfocus Time Anchor Glow
                </span>
                <span className="text-[10px] text-slate-400">
                  Ambient rhythmic edge pulse during deep focus to prevent time blindness
                </span>
              </div>
              <button
                onClick={() => {
                  lightTap();
                  toggleHyperfocusGlow();
                }}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
                  sensoryPreferences.hyperfocusGlowEnabled
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {sensoryPreferences.hyperfocusGlowEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs transition-colors"
          >
            Apply & Return
          </button>
        </div>
      </div>
    </div>
  );
};
