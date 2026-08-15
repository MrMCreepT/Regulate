import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Heart,
  Bell,
  Smile,
  ChevronDown,
  Sparkles,
  Timer
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { useHaptics } from '../hooks/useHaptics';
import { audioSynthesizer } from '../utils/audioSynthesizer';

const COMPANIONS = [
  { name: 'Alex', role: 'Researching & Drafting', avatar: '🧑‍💻', bg: 'from-lavender-500 to-indigo-500' },
  { name: 'Sam', role: 'Sipping Tea & Coding', avatar: '☕', bg: 'from-amber-500 to-orange-500' },
  { name: 'Maya', role: 'Listening to Brown Noise', avatar: '🎧', bg: 'from-sage-500 to-emerald-500' },
  { name: 'Kai', role: 'Organizing Tabs & Deep Focus', avatar: '🌿', bg: 'from-teal-500 to-cyan-500' },
  { name: 'Jordan', role: 'Sketching & Designing', avatar: '🎨', bg: 'from-rose-500 to-pink-500' },
];

export const BodyDoubleWidget: React.FC = () => {
  const {
    isTimerRunning,
    bodyDouble,
    bodilyCare,
    setBodyDoubleName,
    setBodyDoubleActivity,
    incrementBodyDoubleStreak,
    logWaterGlass,
    logBioBreak,
    logStretch,
    setReminderInterval,
    toggleReminders,
  } = useAppStore();

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showCareToast, setShowCareToast] = useState<boolean>(false);
  const [carePromptMessage, setCarePromptMessage] = useState<string>('');
  const { lightTap, successPattern } = useHaptics();

  const currentCompanion =
    COMPANIONS.find((c) => c.name === bodyDouble.name) || COMPANIONS[0];

  // Co-working focus streak incrementor
  useEffect(() => {
    let interval: number;
    if (isTimerRunning) {
      interval = window.setInterval(() => {
        incrementBodyDoubleStreak();
      }, 60000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, incrementBodyDoubleStreak]);

  // Bodily Care & Interoceptive Periodic Check-In
  useEffect(() => {
    if (!bodilyCare.remindersEnabled) return;

    const checkInterval = window.setInterval(() => {
      const now = Date.now();
      const minutesSinceWater = (now - bodilyCare.lastWaterTimestamp) / (1000 * 60);
      const minutesSinceBioBreak = (now - bodilyCare.lastBioBreakTimestamp) / (1000 * 60);

      if (minutesSinceWater >= bodilyCare.reminderIntervalMinutes) {
        setCarePromptMessage('💧 Gentle Hydration Check: Have a quick sip of water!');
        setShowCareToast(true);
        audioSynthesizer.playHarmonicBell(528);
      } else if (minutesSinceBioBreak >= bodilyCare.reminderIntervalMinutes * 1.5) {
        setCarePromptMessage('🚽 Bio-Break Check: Listen to your body and visit the restroom if needed.');
        setShowCareToast(true);
        audioSynthesizer.playHarmonicBell(432);
      }
    }, 30000); // check every 30s

    return () => clearInterval(checkInterval);
  }, [bodilyCare]);

  const handleDrinkWater = () => {
    lightTap();
    audioSynthesizer.playBubblePop(520);
    logWaterGlass();
    setShowCareToast(false);
  };

  const handleBioBreak = () => {
    successPattern();
    logBioBreak();
    setShowCareToast(false);
  };

  const handleStretch = () => {
    lightTap();
    audioSynthesizer.playHarmonicBell(432);
    logStretch();
  };

  const formatMinutesAgo = (timestamp: number) => {
    const mins = Math.max(0, Math.floor((Date.now() - timestamp) / (1000 * 60)));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ${mins % 60}m ago`;
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 my-2.5">
      {/* Floating Interoceptive Bodily Care Alert Toast */}
      <AnimatePresence>
        {showCareToast && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="mb-2 p-3 bg-gradient-to-r from-sky-900/90 via-indigo-900/90 to-slate-900/90 border border-sky-500/40 rounded-2xl shadow-xl flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-2 text-sky-200">
              <Droplets className="w-4 h-4 text-sky-400 animate-bounce flex-shrink-0" />
              <span>{carePromptMessage}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={handleDrinkWater}
                className="px-2.5 py-1 bg-sky-500 text-slate-950 font-bold rounded-xl text-[11px] hover:bg-sky-400 transition-colors"
              >
                +1 Glass
              </button>
              <button
                onClick={() => setShowCareToast(false)}
                className="px-2 py-1 bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-[11px]"
              >
                Later
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Body Double & Care Card */}
      <div className="bg-slate-950/80 border border-slate-800/90 rounded-3xl p-3.5 shadow-md backdrop-blur-md transition-all">
        {/* Top Header: Companion Presence */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Animated Avatar with Aura */}
            <div className="relative flex-shrink-0">
              <div
                className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${currentCompanion.bg} flex items-center justify-center text-lg shadow-md select-none border border-slate-700/50`}
              >
                {currentCompanion.avatar}
              </div>
              {isTimerRunning && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-sage-400 border-2 border-slate-950 animate-pulse" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                  {bodyDouble.name}
                  <span className="text-[10px] font-normal text-slate-400 hidden xs:inline">
                    (Body Double Partner)
                  </span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-sage-300">
                  {isTimerRunning ? '🔥 Co-Working' : '🌿 Ready'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                {bodyDouble.activityText || currentCompanion.role} • Streak: {bodyDouble.streakMinutes}m
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => {
                lightTap();
                setIsExpanded(!isExpanded);
              }}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-colors flex items-center gap-1 text-[11px]"
              title="Bodily Care & Companion Settings"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden xs:inline">Bodily Care</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* Quick Bodily Care Action Bar (Always Visible) */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80">
          {/* 1. Drink Water */}
          <button
            onClick={handleDrinkWater}
            className="p-2 rounded-2xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-200 flex flex-col items-center justify-center text-center transition-all active:scale-95 group"
            title="Log 1 Glass of Water"
          >
            <div className="flex items-center gap-1 text-sky-400 font-bold text-xs">
              <Droplets className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>{bodilyCare.waterGlasses}/8 Cups</span>
            </div>
            <span className="text-[9px] text-sky-300/80 mt-0.5">
              +1 Glass ({formatMinutesAgo(bodilyCare.lastWaterTimestamp)})
            </span>
          </button>

          {/* 2. Bio Break / Toilet */}
          <button
            onClick={handleBioBreak}
            className="p-2 rounded-2xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-200 flex flex-col items-center justify-center text-center transition-all active:scale-95 group"
            title="Log Bio-Break"
          >
            <div className="flex items-center gap-1 text-indigo-300 font-bold text-xs">
              <Smile className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Bio-Break</span>
            </div>
            <span className="text-[9px] text-indigo-300/80 mt-0.5">
              Last: {formatMinutesAgo(bodilyCare.lastBioBreakTimestamp)}
            </span>
          </button>

          {/* 3. Drop Shoulders & Stretch */}
          <button
            onClick={handleStretch}
            className="p-2 rounded-2xl bg-sage-500/10 hover:bg-sage-500/20 border border-sage-500/30 text-sage-200 flex flex-col items-center justify-center text-center transition-all active:scale-95 group"
            title="Drop shoulders, unclench jaw"
          >
            <div className="flex items-center gap-1 text-sage-300 font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Drop Shoulders</span>
            </div>
            <span className="text-[9px] text-sage-300/80 mt-0.5">
              Unclench jaw ({formatMinutesAgo(bodilyCare.lastStretchTimestamp)})
            </span>
          </button>
        </div>

        {/* Expandable Companion Switcher & Reminder Settings */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 pt-3 border-t border-slate-800 space-y-3 overflow-hidden"
            >
              {/* Pick Your Virtual Companion */}
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1.5">
                  Choose Focus Partner
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {COMPANIONS.map((comp) => {
                    const isSelected = bodyDouble.name === comp.name;
                    return (
                      <button
                        key={comp.name}
                        onClick={() => {
                          lightTap();
                          setBodyDoubleName(comp.name);
                          setBodyDoubleActivity(comp.role);
                        }}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                          isSelected
                            ? 'bg-slate-800 border-lavender-500/50 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-base">{comp.avatar}</span>
                        <span className="text-[10px] font-bold text-slate-200">{comp.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interoception Reminders Configuration */}
              <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-200 font-semibold">
                    <Bell className="w-3.5 h-3.5 text-amber-400" />
                    <span>Bodily Care Nudges</span>
                  </div>
                  <button
                    onClick={() => {
                      lightTap();
                      toggleReminders();
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                      bodilyCare.remindersEnabled
                        ? 'bg-sage-500/20 text-sage-300 border border-sage-500/40'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {bodilyCare.remindersEnabled ? 'ENABLED' : 'MUTED'}
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  ADHD brains often miss biological thirst and bio-break signals during hyperfocus. We gently chime every {bodilyCare.reminderIntervalMinutes} minutes with harmonic Solfeggio bells.
                </p>

                <div className="flex items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Timer className="w-3 h-3 text-slate-500" /> Interval:
                  </span>
                  {[30, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => {
                        lightTap();
                        setReminderInterval(mins);
                      }}
                      className={`px-2 py-1 rounded-xl text-[10px] font-mono font-semibold transition-all ${
                        bodilyCare.reminderIntervalMinutes === mins
                          ? 'bg-slate-800 text-sage-300 border border-sage-500/40'
                          : 'bg-slate-950 text-slate-500 border border-slate-800 hover:text-slate-300'
                      }`}
                    >
                      {mins} mins
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
