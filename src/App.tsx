import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TunnelVision } from './components/TunnelVision';
import { BrainDump } from './components/BrainDump';
import { TaskDrawer } from './components/TaskDrawer';
import { BreathingReset } from './components/BreathingReset';
import { ColdStorageModal } from './components/ColdStorageModal';
import { NoiseGenerator } from './components/NoiseGenerator';
import { TaskTemplatesModal } from './components/TaskTemplatesModal';
import { UnstickModal } from './components/UnstickModal';
import { DopamineVaultModal } from './components/DopamineVaultModal';
import { BodyDoubleWidget } from './components/BodyDoubleWidget';
import { FocusPetWidget } from './components/FocusPetWidget';
import { TimeHorizonBanner } from './components/TimeHorizonBanner';
import { AffirmationBanner } from './components/AffirmationBanner';
import { DopamineCanvas } from './components/DopamineCanvas';
import { SensoryStudioModal } from './components/SensoryStudioModal';
import { DailyRoutinesModal } from './components/DailyRoutinesModal';
import { FrictionDiagnosticModal } from './components/FrictionDiagnosticModal';
import { DistractionParkingLotModal } from './components/DistractionParkingLotModal';
import { SensoryAnalyticsModal } from './components/SensoryAnalyticsModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { DataBackupModal } from './components/DataBackupModal';
import { SplashIntro } from './components/SplashIntro';
import { useAppStore } from './store/useAppStore';
import {
  Wind,
  HeartHandshake,
  ShieldAlert,
  CheckCircle2,
  Zap,
  Layers,
  Users,
  Wrench,
  CircleDot,
} from 'lucide-react';
import { useHaptics } from './hooks/useHaptics';
import { audioSynthesizer } from './utils/audioSynthesizer';
import { ExecutiveQuickBar } from './components/ExecutiveQuickBar';
import { FidgetVaultModal } from './components/FidgetVaultModal';
import { motion, AnimatePresence } from 'framer-motion';

export type AppActiveTab = 'focus' | 'queue' | 'partner' | 'fidgets' | 'tools';

export function App() {
  const {
    energyLevel,
    setEnergyLevel,
    tasks,
    activeTaskId,
    completeTask,
    sensoryPreferences,
    isTimerRunning,
    setIsTimerRunning,
  } = useAppStore();

  const [hasCompletedSplash, setHasCompletedSplash] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AppActiveTab>('focus');

  // Dedicated Modals
  const [isGroundingOpen, setIsGroundingOpen] = useState<boolean>(false);
  const [isUnstickOpen, setIsUnstickOpen] = useState<boolean>(false);
  const [isDopamineVaultOpen, setIsDopamineVaultOpen] = useState<boolean>(false);
  const [isFidgetVaultOpen, setIsFidgetVaultOpen] = useState<boolean>(false);
  const [isSensoryStudioOpen, setIsSensoryStudioOpen] = useState<boolean>(false);
  const [isRoutinesModalOpen, setIsRoutinesModalOpen] = useState<boolean>(false);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState<boolean>(false);
  const [isParkingLotOpen, setIsParkingLotOpen] = useState<boolean>(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isBackupOpen, setIsBackupOpen] = useState<boolean>(false);

  const { lightTap, successPattern } = useHaptics();

  // Apply theme to body tag
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.className = `theme-${sensoryPreferences.theme}`;
    }
  }, [sensoryPreferences.theme]);

  // Handle PWA shortcut navigation query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    if (mode === 'ground') {
      setIsGroundingOpen(true);
    }
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when user is actively typing in an input, textarea, or contentEditable
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      if (e.key === 'Escape') {
        setIsGroundingOpen(false);
        setIsUnstickOpen(false);
        setIsDopamineVaultOpen(false);
        setIsFidgetVaultOpen(false);
        setIsSensoryStudioOpen(false);
        setIsRoutinesModalOpen(false);
        setIsDiagnosticOpen(false);
        setIsParkingLotOpen(false);
        setIsAnalyticsOpen(false);
        setIsShortcutsOpen(false);
        setIsBackupOpen(false);
      } else if (e.key === ' ' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsTimerRunning(!isTimerRunning);
      } else if (e.key.toLowerCase() === 'd') {
        setIsParkingLotOpen(true);
      } else if (e.key.toLowerCase() === 'u') {
        setIsUnstickOpen(true);
      } else if (e.key.toLowerCase() === 'b') {
        setIsGroundingOpen(true);
      } else if (e.key.toLowerCase() === 'f') {
        setIsFidgetVaultOpen(true);
      } else if (e.key.toLowerCase() === 'r') {
        setIsRoutinesModalOpen(true);
      } else if (e.key === '1') {
        setActiveTab('focus');
      } else if (e.key === '2') {
        setActiveTab('queue');
      } else if (e.key === '3') {
        setActiveTab('partner');
      } else if (e.key === '4') {
        setActiveTab('tools');
      } else if (e.key === '?') {
        setIsShortcutsOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTimerRunning, setIsTimerRunning]);

  const handleTabChange = (tab: AppActiveTab) => {
    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    if (tab === 'fidgets') {
      setIsFidgetVaultOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const activeTask = tasks.find((t) => t.id === activeTaskId);
  const inboxCount = tasks.filter((t) => t.status === 'inbox').length;
  const isHyperfocusActive = isTimerRunning && sensoryPreferences.hyperfocusGlowEnabled;

  return (
    <div
      className={`min-h-screen flex flex-col justify-between selection:bg-sage-500/30 selection:text-sage-300 relative pb-24 transition-colors duration-500 overflow-x-hidden ${
        isHyperfocusActive ? 'hyperfocus-active-glow' : ''
      }`}
    >
      {/* Brand Opening Splash Animation */}
      {!hasCompletedSplash && (
        <SplashIntro onComplete={() => setHasCompletedSplash(true)} />
      )}

      {/* 60fps Kinetic Dopamine Burst Canvas */}
      <DopamineCanvas />

      {/* Minimal Top Header */}
      <Header
        onOpenGrounding={() => setIsGroundingOpen(true)}
        onOpenUnstick={() => setIsUnstickOpen(true)}
        onOpenDopamineVault={() => setIsDopamineVaultOpen(true)}
        onOpenSensoryStudio={() => setIsSensoryStudioOpen(true)}
        onOpenRoutines={() => setIsRoutinesModalOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenBackup={() => setIsBackupOpen(true)}
      />

      {/* Main Viewport Container */}
      <main className="w-full flex-1 flex flex-col items-center justify-start px-3 py-4 max-w-xl mx-auto">
        {/* Crash / Overwhelm Protection View */}
        {energyLevel === 'crash' ? (
          <div className="w-full max-w-md mx-auto py-6 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300 my-auto">
            <div className="w-16 h-16 rounded-3xl bg-lavender-500/20 border border-lavender-500/30 flex items-center justify-center text-lavender-400 mb-4 shadow-xl">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold text-slate-100 mb-2">Overwhelm Protection Active</h2>
            <p className="text-xs text-slate-400 max-w-sm mb-6 leading-relaxed">
              All task lists and distractions have been removed. Take a breath and focus on only one gentle reset action.
            </p>

            {/* Somatic Breath Button */}
            <button
              onClick={() => {
                lightTap();
                setIsGroundingOpen(true);
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-400 hover:to-sage-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-sage-500/20 transition-all mb-4 active:scale-95"
            >
              <Wind className="w-5 h-5" />
              <span>Start 1-Minute Box Breathing</span>
            </button>

            {/* Single Emergency Micro-Task if exists */}
            {activeTask && (
              <div className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-left mt-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block mb-1">
                  Single Emergency Micro-Step
                </span>
                <h4 className="text-sm font-semibold text-slate-200 mb-3">{activeTask.title}</h4>
                <button
                  onClick={() => {
                    successPattern();
                    completeTask(activeTask.id);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sage-300 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Done with this step</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => {
                  lightTap();
                  setIsUnstickOpen(true);
                }}
                className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Unstick me</span>
              </button>
              <span className="text-slate-700">•</span>
              <button
                onClick={() => {
                  lightTap();
                  setEnergyLevel('low');
                }}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-lavender-400" />
                <span>Switch to Low Bandwidth</span>
              </button>
            </div>
          </div>
        ) : (
          /* =========================================================================
             FOCUSED TAB VIEWS (One Purposeful Screen at a Time)
             ========================================================================= */
          <div className="w-full">
            <AnimatePresence mode="wait">
              {/* TAB 1: 🎯 SINGLE TASK FOCUS SANCTUARY */}
              {activeTab === 'focus' && (
                <motion.div
                  key="tab-focus"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full flex flex-col items-center justify-center my-auto"
                >
                  <TunnelVision
                    onOpenDiagnostic={() => setIsDiagnosticOpen(true)}
                    onOpenParkingLot={() => setIsParkingLotOpen(true)}
                  />
                </motion.div>
              )}

              {/* TAB 2: 📋 TASK QUEUE & BRAIN DUMP */}
              {activeTab === 'queue' && (
                <motion.div
                  key="tab-queue"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full space-y-4"
                >
                  <div className="text-center mb-2">
                    <h2 className="text-base font-bold text-slate-100 flex items-center justify-center gap-1.5">
                      <Layers className="w-4 h-4 text-sage-400" />
                      <span>Task Queue & Audio Brain Dump</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      Speak voice notes, paste messy lists, and isolate next steps
                    </p>
                  </div>

                  <BrainDump />
                  <TaskDrawer />
                </motion.div>
              )}

              {/* TAB 3: 👥 FOCUS PARTNER & TAMAGOTCHI PET */}
              {activeTab === 'partner' && (
                <motion.div
                  key="tab-partner"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full space-y-3"
                >
                  <div className="text-center mb-1">
                    <h2 className="text-base font-bold text-slate-100 flex items-center justify-center gap-1.5">
                      <Users className="w-4 h-4 text-lavender-400" />
                      <span>Virtual Body Double & Companion</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      Focus partner presence, interoceptive care & gentle pet
                    </p>
                  </div>

                  <FocusPetWidget />
                  <BodyDoubleWidget />
                  <TimeHorizonBanner />
                  <AffirmationBanner />
                </motion.div>
              )}

              {/* TAB 4: 🛠️ EXECUTIVE TOOLKIT & ROUTINES */}
              {activeTab === 'tools' && (
                <motion.div
                  key="tab-tools"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full space-y-4"
                >
                  <div className="text-center mb-2">
                    <h2 className="text-base font-bold text-slate-100 flex items-center justify-center gap-1.5">
                      <Wrench className="w-4 h-4 text-amber-400" />
                      <span>Executive Friction Busters</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      ADHD starter routines, unblockers, soundscapes & analytics
                    </p>
                  </div>

                  <ExecutiveQuickBar
                    onOpenUnstick={() => setIsUnstickOpen(true)}
                    onOpenGrounding={() => setIsGroundingOpen(true)}
                    onOpenDopamineVault={() => setIsDopamineVaultOpen(true)}
                    onOpenFidgetVault={() => setIsFidgetVaultOpen(true)}
                    onOpenSensoryStudio={() => setIsSensoryStudioOpen(true)}
                    onOpenParkingLot={() => setIsParkingLotOpen(true)}
                    onOpenDiagnostic={() => setIsDiagnosticOpen(true)}
                    onOpenAnalytics={() => setIsAnalyticsOpen(true)}
                    onOpenRoutines={() => setIsRoutinesModalOpen(true)}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                    <button
                      onClick={() => setIsRoutinesModalOpen(true)}
                      className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
                    >
                      <span className="text-xs font-bold text-amber-300 block mb-1">
                        📅 Day Rhythm & Routines
                      </span>
                      <span className="text-[11px] text-slate-400 leading-snug block">
                        Morning, Midday, Evening and Night routine anchors with reminders
                      </span>
                    </button>

                    <button
                      onClick={() => setIsAnalyticsOpen(true)}
                      className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-teal-500/40 text-left transition-all group"
                    >
                      <span className="text-xs font-bold text-teal-300 block mb-1">
                        📊 Flow Rhythm Analytics
                      </span>
                      <span className="text-[11px] text-slate-400 leading-snug block">
                        Discover your optimal sprint time and soundscape correlations
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* =========================================================================
          SLEEK FLOATING BOTTOM NAVIGATION DOCK
          ========================================================================= */}
      <nav className="fixed bottom-3 left-0 right-0 max-w-lg mx-auto px-4 z-50">
        <div className="bg-slate-950/95 backdrop-blur-xl border border-slate-700/80 rounded-3xl p-1.5 shadow-2xl flex items-center justify-around gap-1">
          {/* 1. Focus */}
          <button
            onClick={() => handleTabChange('focus')}
            className={`flex-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
              activeTab === 'focus'
                ? 'bg-sage-500 text-slate-950 shadow-md shadow-sage-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className={`w-4 h-4 ${activeTab === 'focus' ? 'text-slate-950' : 'text-sage-400'}`} />
            <span>Focus</span>
          </button>

          {/* 2. Task Queue */}
          <button
            onClick={() => handleTabChange('queue')}
            className={`flex-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
              activeTab === 'queue'
                ? 'bg-sage-500 text-slate-950 shadow-md shadow-sage-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className={`w-4 h-4 ${activeTab === 'queue' ? 'text-slate-950' : 'text-sage-400'}`} />
            <span>Queue ({inboxCount})</span>
          </button>

          {/* 3. Partner / Body Double */}
          <button
            onClick={() => handleTabChange('partner')}
            className={`flex-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
              activeTab === 'partner'
                ? 'bg-lavender-500 text-slate-950 shadow-md shadow-lavender-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'partner' ? 'text-slate-950' : 'text-lavender-400'}`} />
            <span>Partner</span>
          </button>

          {/* 4. Fidget Vault */}
          <button
            onClick={() => handleTabChange('fidgets')}
            className="flex-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold text-rose-400 hover:text-rose-300 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95"
          >
            <CircleDot className="w-4 h-4 text-rose-400" />
            <span>Fidgets</span>
          </button>

          {/* 5. Executive Tools */}
          <button
            onClick={() => handleTabChange('tools')}
            className={`flex-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
              activeTab === 'tools'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className={`w-4 h-4 ${activeTab === 'tools' ? 'text-slate-950' : 'text-amber-400'}`} />
            <span>Tools</span>
          </button>
        </div>
      </nav>

      {/* Day Rhythm & Daily Routines Calendar Modal */}
      <DailyRoutinesModal
        isOpen={isRoutinesModalOpen}
        onClose={() => setIsRoutinesModalOpen(false)}
      />

      {/* Task Paralysis Diagnostic & Friction Coach Modal */}
      <FrictionDiagnosticModal
        isOpen={isDiagnosticOpen}
        onClose={() => setIsDiagnosticOpen(false)}
      />

      {/* Distraction Parking Lot Modal */}
      <DistractionParkingLotModal
        isOpen={isParkingLotOpen}
        onClose={() => setIsParkingLotOpen(false)}
      />

      {/* Sensory & Flow Analytics Modal */}
      <SensoryAnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
      />

      {/* Keyboard Shortcuts Guide Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* Data Backup & Export Modal */}
      <DataBackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
      />

      {/* Sensory & Lighting Themes Studio Modal */}
      <SensoryStudioModal
        isOpen={isSensoryStudioOpen}
        onClose={() => setIsSensoryStudioOpen(false)}
      />

      {/* Somatic Sanctuary Modal (Breathwork & Fidget Pad) */}
      {isGroundingOpen && <BreathingReset onClose={() => setIsGroundingOpen(false)} />}

      {/* Decision Paralysis Unblocker Modal */}
      <UnstickModal isOpen={isUnstickOpen} onClose={() => setIsUnstickOpen(false)} />

      {/* The Fidget Vault Modal */}
      <FidgetVaultModal isOpen={isFidgetVaultOpen} onClose={() => setIsFidgetVaultOpen(false)} />

      {/* Dopamine Vault Micro-Wins Modal */}
      <DopamineVaultModal isOpen={isDopamineVaultOpen} onClose={() => setIsDopamineVaultOpen(false)} />

      {/* Shame-Free Cold Storage Drawer */}
      <ColdStorageModal />

      {/* ADHD Starter Packs & Templates Drawer */}
      <TaskTemplatesModal />

      {/* Centered Floating Sound Sanctuary Synthesizer */}
      <NoiseGenerator />
    </div>
  );
}

export default App;
