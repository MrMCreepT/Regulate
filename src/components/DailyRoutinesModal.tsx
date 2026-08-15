import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Bell,
  BellOff,
  CheckCircle2,
  Circle,
  Play,
  Moon,
  Sparkles,
  Heart,
  Smile,
  Meh,
  Frown,
  ShieldCheck
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';
import { useHaptics } from '../hooks/useHaptics';
import { DailyRoutineBlock } from '../types';

interface DailyRoutinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyRoutinesModal: React.FC<DailyRoutinesModalProps> = ({ isOpen, onClose }) => {
  const {
    dailyRoutines,
    dayShutdownReviews,
    toggleRoutineTask,
    activateRoutineToFocus,
    updateRoutineTargetTime,
    toggleRoutineReminder,
    completeDayShutdown,
    sensoryPreferences,
  } = useAppStore();

  const { lightTap, successPattern } = useHaptics();

  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(dailyRoutines[0]?.id || 'routine-morning');
  const [showShutdownModal, setShowShutdownModal] = useState<boolean>(false);
  const [shutdownMood, setShutdownMood] = useState<number>(4);
  const [shutdownNote, setShutdownNote] = useState<string>('');

  if (!isOpen) return null;

  const today = new Date().toISOString().split('T')[0];
  const activeRoutine = dailyRoutines.find((r) => r.id === selectedRoutineId) || dailyRoutines[0];
  const todayShutdown = dayShutdownReviews.find((r) => r.date === today);

  // Past 7 Days Generator for Calendar Streak
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const handleTaskToggle = (routineId: string, taskId: string, completed: boolean, e: React.MouseEvent) => {
    lightTap();
    audioSynthesizer.playCheckboxSound(sensoryPreferences.soundPack, !completed);
    if (!completed) {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerDopamineBurst(rect.left + rect.width / 2, rect.top, 25);
    }
    toggleRoutineTask(routineId, taskId);
  };

  const handleActivateToFocus = (routine: DailyRoutineBlock) => {
    successPattern();
    audioSynthesizer.playCompleteSound(sensoryPreferences.soundPack);
    activateRoutineToFocus(routine.id);
    onClose();
  };

  const handleDayShutdownSubmit = () => {
    successPattern();
    audioSynthesizer.playHarmonicBell(528);
    triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 60);
    completeDayShutdown(shutdownMood, shutdownNote);
    setShowShutdownModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-500/20 to-lavender-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Day Rhythm & Routines
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-amber-500/30">
                  Daily Calendar
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Gentle time windows to start, anchor, and close your day without guilt
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day Day Rhythm Streak Calendar Bar */}
        <div className="my-3 p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-1.5 pl-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300">7-Day Consistency</span>
          </div>

          <div className="flex items-center gap-1.5">
            {past7Days.map((dayStr) => {
              const isToday = dayStr === today;
              const dateObj = new Date(dayStr);
              const dayLetter = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dateObj.getDay()];
              const completedRoutines = dailyRoutines.filter((r) => r.completedDays.includes(dayStr)).length;
              const isFull = completedRoutines >= 2;

              return (
                <div key={dayStr} className="flex flex-col items-center gap-1">
                  <span className={`text-[9px] font-mono ${isToday ? 'text-amber-400 font-bold' : 'text-slate-500'}`}>
                    {dayLetter}
                  </span>
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono transition-all ${
                      isToday
                        ? 'border border-amber-500 bg-amber-500/20 text-amber-300 font-bold shadow-sm'
                        : isFull
                        ? 'bg-sage-500/20 text-sage-300 border border-sage-500/30'
                        : completedRoutines > 0
                        ? 'bg-slate-800 text-slate-300 border border-slate-700'
                        : 'bg-slate-900/60 text-slate-600 border border-slate-800'
                    }`}
                    title={`${dayStr}: ${completedRoutines} routines done`}
                  >
                    {completedRoutines > 0 ? '✓' : '·'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day Arc Phases Selector (Morning, Afternoon, Evening, Night) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 my-1 flex-shrink-0">
          {dailyRoutines.map((routine) => {
            const isSelected = activeRoutine.id === routine.id;
            const completedCount = routine.tasks.filter((t) => t.completed).length;
            const totalCount = routine.tasks.length;
            const isCompleteToday = routine.completedDays.includes(today);

            return (
              <button
                key={routine.id}
                onClick={() => {
                  lightTap();
                  setSelectedRoutineId(routine.id);
                }}
                className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-slate-800 border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                    : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {routine.targetTime}
                  </span>
                  {isCompleteToday && <CheckCircle2 className="w-3.5 h-3.5 text-sage-400" />}
                </div>

                <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-slate-100' : 'text-slate-300'}`}>
                  {routine.name}
                </h4>

                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{completedCount}/{totalCount} done</span>
                  <span className="font-mono">{routine.tasks.reduce((a, b) => a + b.durationMinutes, 0)}m</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Routine Details & Tasks List (Scrollable Area) */}
        <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-3">
          {activeRoutine && (
            <div className="p-4 rounded-3xl bg-slate-950/80 border border-slate-800 space-y-3">
              {/* Routine Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-900">
                <div>
                  <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <span>{activeRoutine.name}</span>
                    <span className="text-[10px] font-normal text-slate-400">
                      ({activeRoutine.tasks.reduce((a, b) => a + b.durationMinutes, 0)} min sequence)
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{activeRoutine.description}</p>
                </div>

                {/* Target Time & Reminder Controls */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="time"
                      value={activeRoutine.targetTime}
                      onChange={(e) => updateRoutineTargetTime(activeRoutine.id, e.target.value)}
                      className="bg-transparent text-xs text-slate-200 focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    onClick={() => {
                      lightTap();
                      toggleRoutineReminder(activeRoutine.id);
                    }}
                    className={`p-1.5 rounded-xl border transition-colors ${
                      activeRoutine.reminderEnabled
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                    title={activeRoutine.reminderEnabled ? 'Reminder Active' : 'Reminder Disabled'}
                  >
                    {activeRoutine.reminderEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Tasks Checklist */}
              <div className="space-y-2">
                {activeRoutine.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={(e) => handleTaskToggle(activeRoutine.id, task.id, task.completed, e)}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-xs cursor-pointer transition-all active:scale-[0.99] ${
                      task.completed
                        ? 'bg-slate-900/40 border-slate-800/60 text-slate-500 line-through'
                        : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <button className="flex-shrink-0 text-slate-400">
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-sage-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                      <span className="leading-snug">{task.title}</span>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 flex-shrink-0 ml-2">
                      {task.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>

              {/* 1-Tap Load Into Focus Action */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => handleActivateToFocus(activeRoutine)}
                  className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-400 hover:to-sage-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start This Routine in Tunnel Vision</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Footer Actions: Shame-Free End Day Shutdown */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sage-400" />
            <span>Missed a window? No guilt. Soft routines adapt to you.</span>
          </div>

          <button
            onClick={() => {
              lightTap();
              setShowShutdownModal(true);
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              todayShutdown
                ? 'bg-lavender-500/20 text-lavender-300 border border-lavender-500/40'
                : 'bg-gradient-to-r from-lavender-500 to-purple-600 hover:from-lavender-400 hover:to-purple-500 text-slate-950 shadow-md'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{todayShutdown ? 'Day Completed ✓' : 'Finish & Shut Down Day'}</span>
          </button>
        </div>
      </div>

      {/* Day Shutdown & Mental Dump Ceremony Modal */}
      {showShutdownModal && (
        <div className="fixed inset-0 z-[60] bg-slate-950/95 backdrop-blur-2xl flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-3xl bg-lavender-500/20 border border-lavender-500/30 flex items-center justify-center text-lavender-300 mx-auto shadow-lg">
              <Moon className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-100">Evening Shutdown Ceremony</h3>
              <p className="text-xs text-slate-400 mt-1">
                Establish a clear mental boundary between work and rest.
              </p>
            </div>

            {/* Mood / Bandwidth Rating */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">How was your nervous bandwidth today?</span>
              <div className="flex items-center justify-center gap-3">
                {[
                  { rating: 1, icon: Frown, label: 'Drained' },
                  { rating: 3, icon: Meh, label: 'Okay' },
                  { rating: 4, icon: Smile, label: 'Good' },
                  { rating: 5, icon: Heart, label: 'Thriving' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = shutdownMood === item.rating;
                  return (
                    <button
                      key={item.rating}
                      onClick={() => setShutdownMood(item.rating)}
                      className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                        isSelected
                          ? 'bg-lavender-500 text-slate-950 border-lavender-400 font-bold scale-105'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-[10px]">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Reflection Note */}
            <div className="space-y-1.5 text-left">
              <label className="text-[11px] font-semibold text-slate-400">1 Win or Thought to Release:</label>
              <textarea
                value={shutdownNote}
                onChange={(e) => setShutdownNote(e.target.value)}
                placeholder="I gave myself grace, got 3 micro-steps done, and drank enough water..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-lavender-500"
              />
            </div>

            {/* Submit & Release */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowShutdownModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDayShutdownSubmit}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-lavender-500 to-purple-600 text-slate-950 text-xs font-bold shadow-lg shadow-lavender-500/20"
              >
                Declare Done & Rest ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
