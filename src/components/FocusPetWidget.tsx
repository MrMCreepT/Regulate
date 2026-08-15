import React, { useState } from 'react';
import {
  Sparkles,
  Droplets,
  Heart
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';
import { useHaptics } from '../hooks/useHaptics';

export const FocusPetWidget: React.FC = () => {
  const { focusPet, awardPetXp, feedPetWater, setPetSpecies } = useAppStore();
  const { lightTap, successPattern } = useHaptics();
  const [isSpeciesPickerOpen, setIsSpeciesPickerOpen] = useState(false);

  const xpNeeded = focusPet.level * 50;
  const progressPercent = Math.min(100, Math.round((focusPet.xp / xpNeeded) * 100));

  const handleWaterFeed = (e: React.MouseEvent) => {
    lightTap();
    audioSynthesizer.playBubblePop(600);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerDopamineBurst(rect.left + rect.width / 2, rect.top, 25);
    feedPetWater();
  };

  const handlePetPat = (e: React.MouseEvent) => {
    successPattern();
    audioSynthesizer.playHarmonicBell(880);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerDopamineBurst(rect.left + rect.width / 2, rect.top, 30);
    awardPetXp(10);
  };

  const speciesMap = {
    sprout: { emoji: '🌱', label: 'Sprout', color: 'from-sage-500/20 to-emerald-500/20 text-sage-300' },
    fox: { emoji: '🦊', label: 'Cozy Fox', color: 'from-amber-500/20 to-orange-500/20 text-amber-300' },
    owl: { emoji: '🦉', label: 'Wise Owl', color: 'from-indigo-500/20 to-sky-500/20 text-sky-300' },
    blob: { emoji: '🫧', label: 'Mochi Blob', color: 'from-lavender-500/20 to-rose-500/20 text-lavender-300' },
  };

  const currentSpecies = speciesMap[focusPet.species] || speciesMap.sprout;

  return (
    <div className="w-full max-w-xl mx-auto px-4 my-2">
      <div className="bg-slate-950/80 border border-slate-800 rounded-3xl p-4 shadow-xl backdrop-blur-sm flex flex-col gap-3">
        {/* Top Header with Level & Happiness */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSpeciesPickerOpen(!isSpeciesPickerOpen)}
              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sage-500/20 to-lavender-500/20 border border-sage-500/30 flex items-center justify-center text-xl shadow-md hover:scale-105 transition-transform"
              title="Change companion species"
            >
              {currentSpecies.emoji}
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-slate-100">{focusPet.name}</h4>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Lvl {focusPet.level}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Cozy Focus Companion • Never starves or punishes</p>
            </div>
          </div>

          {/* Happiness Meter */}
          <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
            <span className="text-xs font-mono font-bold text-rose-300">{focusPet.happiness}%</span>
          </div>
        </div>

        {/* Species Switcher Menu */}
        {isSpeciesPickerOpen && (
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-900 rounded-2xl border border-slate-800 animate-in fade-in duration-150">
            {(Object.keys(speciesMap) as Array<keyof typeof speciesMap>).map((spKey) => (
              <button
                key={spKey}
                onClick={() => {
                  lightTap();
                  setPetSpecies(spKey);
                  setIsSpeciesPickerOpen(false);
                }}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                  focusPet.species === spKey
                    ? 'bg-slate-800 border-sage-500/40 text-sage-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-850'
                }`}
              >
                <span className="text-lg">{speciesMap[spKey].emoji}</span>
                <span className="text-[9px] font-semibold">{speciesMap[spKey].label}</span>
              </button>
            ))}
          </div>
        )}

        {/* XP Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Growth XP</span>
            <span>
              {focusPet.xp} / {xpNeeded} XP ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-sage-500 to-lavender-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Interactive Companion Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handlePetPat}
            className="py-2 px-3 rounded-2xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Pet {focusPet.name} (+10 XP)</span>
          </button>

          <button
            onClick={handleWaterFeed}
            className="py-2 px-3 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span>Water & Hydrate Together</span>
          </button>
        </div>
      </div>
    </div>
  );
};
