import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  CheckCircle2,
  Scissors,
  Plus,
  Eye,
  EyeOff,
  SunMedium,
  CheckSquare,
  Square,
  Sparkles,
  RefreshCw,
  HelpCircle,
  ParkingSquare,
  ChevronRight
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWakeLock } from '../hooks/useWakeLock';
import { useHaptics } from '../hooks/useHaptics';
import { ChunkGranularity } from '../types';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';

interface TunnelVisionProps {
  onOpenDiagnostic?: () => void;
  onOpenParkingLot?: () => void;
}

export const TunnelVision: React.FC<TunnelVisionProps> = ({
  onOpenDiagnostic,
  onOpenParkingLot,
}) => {
  const {
    tasks,
    activeTaskId,
    setActiveTaskId,
    completeTask,
    chunkTask,
    toggleSubTask,
    timerDurationSeconds,
    timerRemainingSeconds,
    isTimerRunning,
    setTimerRemaining,
    setTimerDuration,
    setIsTimerRunning,
  } = useAppStore();

  const { isSupported: isWakeLockSupported, isActive: isWakeLockActive, requestWakeLock, releaseWakeLock } = useWakeLock();
  const { lightTap, successPattern } = useHaptics();

  const [showNumericTime, setShowNumericTime] = useState<boolean>(false);
  const [showSoftLanding, setShowSoftLanding] = useState<boolean>(false);
  const timerIntervalRef = useRef<number | null>(null);

  // Active task object
  const activeTask = useMemo(() => {
    return tasks.find((t) => t.id === activeTaskId) || null;
  }, [tasks, activeTaskId]);

  // Handle timer tick
  useEffect(() => {
    if (isTimerRunning) {
      requestWakeLock();

      timerIntervalRef.current = window.setInterval(() => {
        const { timerRemainingSeconds } = useAppStore.getState();
        if (timerRemainingSeconds <= 1) {
          setTimerRemaining(0);
          setIsTimerRunning(false);
          setShowSoftLanding(true);
          successPattern();
          audioSynthesizer.playHarmonicBell(528);
        } else {
          setTimerRemaining(timerRemainingSeconds - 1);
        }
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      releaseWakeLock();
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isTimerRunning, requestWakeLock, releaseWakeLock, setTimerRemaining, setIsTimerRunning, successPattern]);

  const handleToggleTimer = () => {
    lightTap();
    audioSynthesizer.playTapSound(useAppStore.getState().sensoryPreferences.soundPack);
    setIsTimerRunning(!isTimerRunning);
  };

  const handleComplete = (e?: React.MouseEvent) => {
    if (!activeTask) return;
    successPattern();
    const soundPack = useAppStore.getState().sensoryPreferences.soundPack;
    audioSynthesizer.playCompleteSound(soundPack);
    if (useAppStore.getState().sensoryPreferences.particlesEnabled) {
      const x = e ? e.clientX : window.innerWidth / 2;
      const y = e ? e.clientY : window.innerHeight / 2;
      triggerDopamineBurst(x, y, 60);
    }
    completeTask(activeTask.id);
  };

  const handleToggleSubTaskWithSound = (subtaskId: string, currentCompleted: boolean) => {
    lightTap();
    const soundPack = useAppStore.getState().sensoryPreferences.soundPack;
    audioSynthesizer.playCheckboxSound(soundPack, !currentCompleted);
    if (!currentCompleted && useAppStore.getState().sensoryPreferences.particlesEnabled) {
      triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 25);
    }
    if (activeTask) {
      toggleSubTask(activeTask.id, subtaskId);
    }
  };

  const handleChunkIt = (granularity: ChunkGranularity = 'gentle_3') => {
    if (!activeTask) return;
    lightTap();
    chunkTask(activeTask.id, granularity);
  };

  const handleAddMinutes = (mins: number) => {
    lightTap();
    const addSecs = mins * 60;
    setTimerDuration(timerDurationSeconds + addSecs);
    setTimerRemaining(timerRemainingSeconds + addSecs);
  };

  const handleResetTimer = () => {
    lightTap();
    setIsTimerRunning(false);
    if (activeTask) {
      const defaultSecs = activeTask.durationMinutes * 60;
      setTimerDuration(defaultSecs);
      setTimerRemaining(defaultSecs);
    }
  };

  // Spatial Arc Math (SVG circle)
  const radius = 110;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = timerDurationSeconds > 0 ? timerRemainingSeconds / timerDurationSeconds : 0;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const minutes = Math.floor(timerRemainingSeconds / 60);
  const seconds = timerRemainingSeconds % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  // If no task is selected or inbox is empty
  if (!activeTask) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-950/40 rounded-3xl border border-slate-800/80 max-w-lg mx-auto my-6 shadow-xl backdrop-blur-sm">
        <div className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-4 text-sage-400">
          <Sparkles className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-medium text-slate-100 mb-1.5">No Active Focus Task</h3>
        <p className="text-sm text-slate-400 max-w-sm mb-6">
          Pick a gentle micro-action from your list below, or dump a new thought to isolate and start.
        </p>
        {tasks.filter(t => t.status === 'inbox').length > 0 && (
          <button
            onClick={() => {
              const firstInbox = tasks.find(t => t.status === 'inbox');
              if (firstInbox) setActiveTaskId(firstInbox.id);
            }}
            className="px-4 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-slate-950 font-semibold text-sm transition-colors flex items-center gap-2 shadow-lg shadow-sage-500/20"
          >
            Start Next Step <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  const subtasksCompletedCount = activeTask.subtasks.filter(s => s.completed).length;
  const hasSubtasks = activeTask.subtasks.length > 0;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      {/* Tunnel Vision Card Container */}
      <div className="w-full bg-slate-950/60 border border-slate-800/90 rounded-3xl p-6 sm:p-8 flex flex-col items-center shadow-2xl backdrop-blur-md relative overflow-hidden">
        {/* Subtle background energy aura */}
        <div
          className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-20 transition-all ${
            isTimerRunning ? 'bg-sage-500' : 'bg-lavender-500'
          }`}
        />

        {/* Wake Lock & Session Indicators */}
        <div className="w-full flex items-center justify-between text-xs text-slate-400 mb-4 z-10">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
              {activeTask.isMicro ? '⚡ Micro-Action (<5m)' : '🎯 Sprint Focus'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenParkingLot && (
              <button
                onClick={() => {
                  lightTap();
                  onOpenParkingLot();
                }}
                className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30 hover:bg-sky-500/20 transition-colors"
                title="Distraction Parking Lot: Park intrusive thoughts without losing flow"
              >
                <ParkingSquare className="w-3 h-3 text-sky-400" />
                <span className="hidden xs:inline">Park Idea</span>
              </button>
            )}

            {isWakeLockSupported && (
              <span
                className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                  isWakeLockActive
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                    : 'text-slate-500 border-slate-800'
                }`}
                title={isWakeLockActive ? 'Screen kept awake during sprint' : 'Screen wake lock ready'}
              >
                <SunMedium className="w-3 h-3" />
                <span className="hidden xs:inline">{isWakeLockActive ? 'Awake' : 'Sleep OK'}</span>
              </span>
            )}

            {/* Toggle Spatial vs Numeric */}
            <button
              onClick={() => {
                lightTap();
                setShowNumericTime(!showNumericTime);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors"
              title={showNumericTime ? 'Switch to Spatial Arc Only' : 'Show Numeric Digits'}
            >
              {showNumericTime ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* The Task Title & Isolation Header */}
        <div className="text-center mb-6 z-10 w-full">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight leading-snug break-words">
            {activeTask.title}
          </h2>
          {activeTask.notes && (
            <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
              {activeTask.notes}
            </p>
          )}
        </div>

        {/* Soft Landing Transition Banner (When timer hits 0) */}
        <AnimatePresence>
          {showSoftLanding && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="w-full mb-6 p-4 rounded-3xl bg-gradient-to-br from-lavender-950/90 via-slate-900/90 to-sage-950/90 border border-lavender-500/40 shadow-2xl z-20 text-center space-y-3"
            >
              <div className="flex items-center justify-center gap-2 text-lavender-300 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-lavender-400 animate-spin" style={{ animationDuration: '4s' }} />
                <span>Focus Sprint Complete • Soft Landing</span>
              </div>
              <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                Take a breath. No abrupt pressure—choose what feels right for your nervous system next:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => {
                    setShowSoftLanding(false);
                    handleComplete();
                  }}
                  className="py-2.5 px-3 bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-400 hover:to-sage-500 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Done & Celebrate</span>
                </button>

                <button
                  onClick={() => {
                    setShowSoftLanding(false);
                    handleAddMinutes(5);
                    setIsTimerRunning(true);
                  }}
                  className="py-2.5 px-3 bg-lavender-500/20 hover:bg-lavender-500/30 border border-lavender-500/40 text-lavender-200 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5 text-lavender-400" />
                  <span>Extend (+5m)</span>
                </button>

                <button
                  onClick={() => {
                    setShowSoftLanding(false);
                    useAppStore.getState().logWaterGlass();
                    audioSynthesizer.playBubblePop(520);
                  }}
                  className="py-2.5 px-3 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                >
                  <span>💧 Sip Water & Rest</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spatial Time Arc (Neurodivergent-friendly time representation) */}
        <div className="relative flex items-center justify-center my-2 select-none">
          <svg className="w-60 h-60 transform -rotate-90" viewBox="0 0 260 260">
            <defs>
              <linearGradient id="sageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
              <linearGradient id="amberGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
            </defs>

            {/* Background Track */}
            <circle
              cx="130"
              cy="130"
              r={radius}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-slate-800/80"
              fill="transparent"
            />

            {/* Glowing Active Arc */}
            <circle
              cx="130"
              cy="130"
              r={radius}
              stroke={timerRemainingSeconds < 60 ? 'url(#amberGradient)' : 'url(#sageGradient)'}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
              style={{
                filter: isTimerRunning ? 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.4))' : 'none',
              }}
            />
          </svg>

          {/* Inner Interactive Orbit Center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleTimer}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isTimerRunning
                  ? 'bg-amber-500 text-slate-950 shadow-amber-500/25 hover:bg-amber-400'
                  : 'bg-sage-500 text-slate-950 shadow-sage-500/25 hover:bg-sage-400'
              }`}
              aria-label={isTimerRunning ? 'Pause timer' : 'Start sprint timer'}
            >
              {isTimerRunning ? (
                <Pause className="w-8 h-8 fill-slate-950" />
              ) : (
                <Play className="w-8 h-8 fill-slate-950 ml-1" />
              )}
            </motion.button>

            {/* Time representation: Spatial label or Numeric Display */}
            <div className="mt-3 min-h-[24px]">
              {showNumericTime ? (
                <span className="text-xs font-mono font-medium text-slate-300 tracking-wider">
                  {formattedTime}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">
                  {isTimerRunning ? (progressRatio > 0.5 ? 'Flowing' : 'Closing In') : 'Ready'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Gentle Quick Time Adjusters */}
        <div className="flex items-center gap-2 mt-4 z-10">
          <button
            onClick={() => handleAddMinutes(2)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-1"
            title="Add 2 gentle minutes"
          >
            <Plus className="w-3 h-3 text-sage-400" /> 2m
          </button>
          <button
            onClick={() => handleAddMinutes(5)}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors flex items-center gap-1"
            title="Add 5 gentle minutes"
          >
            <Plus className="w-3 h-3 text-sage-400" /> 5m
          </button>
          <button
            onClick={handleResetTimer}
            className="p-1 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition-colors"
            title="Reset timer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* "Chunk It" Initiation Engine */}
        <div className="w-full mt-6 pt-5 border-t border-slate-800/80 z-10">
          {!hasSubtasks ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Scissors className="w-4 h-4 text-lavender-400" />
                  <span>Magic Subdivider (Chunk It)</span>
                </span>
                {onOpenDiagnostic && (
                  <button
                    onClick={() => {
                      lightTap();
                      onOpenDiagnostic();
                    }}
                    className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Why am I stuck?</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => handleChunkIt('micro_1')}
                  className="py-2.5 px-3 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 text-xs font-medium flex flex-col items-center justify-center text-center transition-all group"
                  title="Just 1 tiny step to start"
                >
                  <span className="font-bold text-[11px]">⚡ Just Step 1</span>
                  <span className="text-[9px] text-amber-300/80">60s initiation</span>
                </button>

                <button
                  onClick={() => handleChunkIt('gentle_3')}
                  className="py-2.5 px-3 rounded-2xl bg-lavender-500/20 hover:bg-lavender-500/30 border border-lavender-500/40 text-lavender-200 text-xs font-medium flex flex-col items-center justify-center text-center transition-all group shadow-sm"
                  title="Gentle 3 micro-steps"
                >
                  <span className="font-bold text-[11px]">🌱 Gentle 3-Steps</span>
                  <span className="text-[9px] text-lavender-300/80">Standard curve</span>
                </button>

                <button
                  onClick={() => handleChunkIt('granular_5')}
                  className="py-2.5 px-3 rounded-2xl bg-sage-500/15 hover:bg-sage-500/25 border border-sage-500/30 text-sage-200 text-xs font-medium flex flex-col items-center justify-center text-center transition-all group"
                  title="Deep 5-step breakdown"
                >
                  <span className="font-bold text-[11px]">🔬 Deep 5-Steps</span>
                  <span className="text-[9px] text-sage-300/80">Full sequence</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span className="font-medium text-slate-300 flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-lavender-400" /> Micro-Chunks ({subtasksCompletedCount}/{activeTask.subtasks.length})
                </span>
                <span className="text-[11px] text-sage-400 font-mono">
                  {Math.round((subtasksCompletedCount / activeTask.subtasks.length) * 100)}%
                </span>
              </div>

              <div className="space-y-1.5">
                <AnimatePresence>
                  {activeTask.subtasks.map((sub, idx) => (
                    <motion.div
                      key={sub.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15, delay: idx * 0.05 }}
                      onClick={() => handleToggleSubTaskWithSound(sub.id, sub.completed)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        sub.completed
                          ? 'bg-slate-900/40 border-slate-800/60 text-slate-500 line-through'
                          : 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <button className="mt-0.5 flex-shrink-0 text-slate-400">
                        {sub.completed ? (
                          <CheckSquare className="w-3.5 h-3.5 text-sage-400" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </button>
                      <span className="flex-1 leading-relaxed">{sub.title}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 flex-shrink-0">
                        {sub.durationMinutes}m
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Primary Action Button: Complete Task */}
        <div className="w-full mt-6 z-10 flex gap-3">
          <button
            onClick={handleComplete}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-400 hover:to-sage-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sage-500/20 transition-all active:scale-[0.98]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Complete & Free Mind</span>
          </button>
        </div>
      </div>
    </div>
  );
};
