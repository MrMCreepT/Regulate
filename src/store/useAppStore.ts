import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { get, set as idbSet, del } from 'idb-keyval';
import {
  EnergyLevel,
  Task,
  SubTask,
  ChunkGranularity,
  BodyDoubleState,
  BodilyCareState,
  AppTheme,
  SoundPack,
  SensoryPreferences,
  DailyRoutineBlock,
  DayShutdownReview,
  DistractionItem,
  FocusPetState,
  FocusSessionLog,
} from '../types';
import { ADHD_TASK_PACKS, TaskTemplate } from '../utils/taskTemplates';

// Custom IndexedDB storage adapter for Zustand
const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await idbSet(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
};

interface AppState {
  energyLevel: EnergyLevel;
  tasks: Task[];
  activeTaskId: string | null;
  isColdStorageOpen: boolean;
  isTemplateModalOpen: boolean;
  lastAffirmation: string | null;
  timerDurationSeconds: number;
  timerRemainingSeconds: number;
  isTimerRunning: boolean;

  // Body Double & Bodily Care State
  bodyDouble: BodyDoubleState;
  bodilyCare: BodilyCareState;
  sensoryPreferences: SensoryPreferences;

  // Daily Routines & Day Rhythm Calendar
  dailyRoutines: DailyRoutineBlock[];
  dayShutdownReviews: DayShutdownReview[];

  // Distraction Parking Lot
  distractions: DistractionItem[];

  // Focus Companion Pet (Tamagotchi)
  focusPet: FocusPetState;

  // Analytics Logs
  focusLogs: FocusSessionLog[];

  // Actions
  setEnergyLevel: (level: EnergyLevel) => void;
  setActiveTaskId: (id: string | null) => void;
  setIsColdStorageOpen: (open: boolean) => void;
  setIsTemplateModalOpen: (open: boolean) => void;
  setLastAffirmation: (msg: string | null) => void;

  // Sensory & Theme Actions
  setTheme: (theme: AppTheme) => void;
  setSoundPack: (pack: SoundPack) => void;
  toggleParticles: () => void;
  toggleHyperfocusGlow: () => void;
  toggleZenMode: () => void;

  // Body Double & Bodily Care Actions
  setBodyDoubleName: (name: string) => void;
  setBodyDoubleActivity: (activity: string) => void;
  incrementBodyDoubleStreak: () => void;
  logWaterGlass: () => void;
  logBioBreak: () => void;
  logStretch: () => void;
  setReminderInterval: (mins: number) => void;
  toggleReminders: () => void;

  // Daily Routine Actions
  toggleRoutineTask: (routineId: string, taskId: string) => void;
  activateRoutineToFocus: (routineId: string) => void;
  updateRoutineTargetTime: (routineId: string, targetTime: string) => void;
  toggleRoutineReminder: (routineId: string) => void;
  completeDayShutdown: (moodRating: number, note: string) => void;

  // Distraction Parking Lot Actions
  addDistraction: (thought: string) => void;
  toggleDistractionReviewed: (id: string) => void;
  deleteDistraction: (id: string) => void;

  // Focus Pet Actions
  awardPetXp: (amount: number) => void;
  feedPetWater: () => void;
  setPetSpecies: (species: 'sprout' | 'fox' | 'owl' | 'blob') => void;

  // Analytics Actions
  logFocusSession: (taskTitle: string, durationMinutes: number) => void;

  // Task Actions
  addTask: (title: string, durationMinutes?: number, notes?: string, isMicro?: boolean, tags?: string[], subtasks?: SubTask[]) => string;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  chunkTask: (id: string, granularity?: ChunkGranularity) => void;
  toggleSubTask: (taskId: string, subtaskId: string) => void;
  addSubTask: (taskId: string, title: string, durationMinutes?: number) => void;

  // Template / Starter Pack Importers
  importTaskPack: (categoryName: string) => void;
  importSingleTemplate: (template: TaskTemplate) => string;
  resetStarterTasks: () => void;
  
  // Auto Decay & Shame-Free Operations
  checkAndApplyAutoDecay: () => number; // Returns count of decayed tasks
  restoreTask: (id: string) => void;
  forgiveAndClear: (scope?: 'all' | 'inbox' | 'cold_storage') => void;

  // Timer Actions
  setTimerRemaining: (secs: number) => void;
  setTimerDuration: (secs: number) => void;
  setIsTimerRunning: (running: boolean) => void;
}

const DEFAULT_AFFIRMATIONS = [
  "You are doing enough. It's okay to start small.",
  "Decaying tasks isn't failure—it's clearing cognitive overwhelm.",
  "One tiny step creates forward momentum.",
  "Your worth is not defined by your productivity.",
  "Rest is a requirement, not a reward."
];

// Heuristic helper to generate thoughtful ADHD micro-chunks from any task with customizable granularity
const generateMicroChunks = (title: string, totalMinutes: number, granularity: ChunkGranularity = 'gentle_3'): SubTask[] => {
  const cleanTitle = title.trim();
  const stepMinutes = Math.max(1, Math.round(totalMinutes / (granularity === 'granular_5' ? 5 : 3)));

  if (granularity === 'micro_1') {
    return [
      {
        id: crypto.randomUUID(),
        title: `Ultra-Low-Barrier Step 1: Open materials & do just 60 seconds of "${cleanTitle}"`,
        durationMinutes: 1,
        completed: false,
      },
    ];
  }

  if (granularity === 'granular_5') {
    return [
      { id: crypto.randomUUID(), title: `Step 1 (Setup): Open tools & workspace for "${cleanTitle}"`, durationMinutes: Math.min(2, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Step 2 (Frictionless Start): Jot down 3 rough words/bullets`, durationMinutes: Math.min(3, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Step 3 (Core Action): Work on the simplest piece for 5 mins`, durationMinutes: Math.max(4, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Step 4 (Refine): Quick review and tidy up main part`, durationMinutes: Math.max(3, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Step 5 (Soft Landing): Save work & note next starting point`, durationMinutes: 1, completed: false },
    ];
  }

  // Gentle 3-step default
  const lower = cleanTitle.toLowerCase();
  
  if (lower.includes('email') || lower.includes('message') || lower.includes('reply') || lower.includes('write')) {
    return [
      { id: crypto.randomUUID(), title: `Open draft & jot down 3 bullet points for "${cleanTitle}"`, durationMinutes: Math.min(3, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Turn bullets into 2-3 friendly sentences`, durationMinutes: Math.min(5, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Proofread once and hit send`, durationMinutes: 1, completed: false },
    ];
  }
  
  if (lower.includes('clean') || lower.includes('tidy') || lower.includes('room') || lower.includes('desk') || lower.includes('dishes')) {
    return [
      { id: crypto.randomUUID(), title: `Clear just 1 visible flat surface or 3 items`, durationMinutes: Math.min(3, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Put away items that belong in another room`, durationMinutes: Math.min(5, stepMinutes), completed: false },
      { id: crypto.randomUUID(), title: `Wipe down or reset the space`, durationMinutes: Math.min(3, stepMinutes), completed: false },
    ];
  }

  return [
    { id: crypto.randomUUID(), title: `Phase 1: Open the tools/materials needed for "${cleanTitle}"`, durationMinutes: Math.max(2, Math.floor(stepMinutes * 0.5)), completed: false },
    { id: crypto.randomUUID(), title: `Phase 2: Work on the simplest piece for 5 minutes without judging`, durationMinutes: Math.max(5, stepMinutes), completed: false },
    { id: crypto.randomUUID(), title: `Phase 3: Wrap up or pause cleanly at a good stopping point`, durationMinutes: Math.max(2, Math.floor(stepMinutes * 0.5)), completed: false },
  ];
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      energyLevel: 'high',
      tasks: [
        {
          id: 'starter-1',
          title: 'Drink 1 full glass of cold water',
          durationMinutes: 1,
          isMicro: true,
          notes: 'Rehydrates brain and signals morning awakening.',
          subtasks: [],
          tags: ['Morning Ignition', 'Micro'],
          createdAt: Date.now() - 3600000,
          updatedAt: Date.now() - 3600000,
          lastTouchedAt: Date.now() - 3600000,
          status: 'inbox',
        },
        {
          id: 'starter-2',
          title: 'Open window & take 3 deep belly breaths',
          durationMinutes: 2,
          isMicro: true,
          notes: 'Resets nervous system oxygenation.',
          subtasks: [],
          tags: ['Grounding', 'Micro'],
          createdAt: Date.now() - 7200000,
          updatedAt: Date.now() - 7200000,
          lastTouchedAt: Date.now() - 7200000,
          status: 'inbox',
        },
        {
          id: 'starter-3',
          title: 'Put on Brown Noise / 40Hz Gamma sound cocoon',
          durationMinutes: 1,
          isMicro: true,
          notes: 'Dampens auditory distractions for cognitive focus.',
          subtasks: [],
          tags: ['Focus Warmup', 'Micro'],
          createdAt: Date.now() - 9000000,
          updatedAt: Date.now() - 9000000,
          lastTouchedAt: Date.now() - 9000000,
          status: 'inbox',
        },
        {
          id: 'starter-4',
          title: 'Clear 1 single flat surface (desk or table)',
          durationMinutes: 3,
          isMicro: true,
          notes: 'Do not clean the whole room—just 1 flat space.',
          subtasks: [],
          tags: ['Low-Friction Reset', 'Micro'],
          createdAt: Date.now() - 10000000,
          updatedAt: Date.now() - 10000000,
          lastTouchedAt: Date.now() - 10000000,
          status: 'inbox',
        },
        {
          id: 'starter-5',
          title: '5-Minute "Permitted to Quit" Focus Sprint',
          durationMinutes: 5,
          isMicro: true,
          notes: 'Work on your main priority for just 5 minutes without pressure to finish.',
          subtasks: [
            { id: 'sub-s1', title: 'Open the necessary tab/app', durationMinutes: 1, completed: false },
            { id: 'sub-s2', title: 'Type or draft whatever comes to mind', durationMinutes: 3, completed: false },
            { id: 'sub-s3', title: 'Decide if you want to keep rolling or rest', durationMinutes: 1, completed: false }
          ],
          tags: ['Focus Warmup'],
          createdAt: Date.now() - 12000000,
          updatedAt: Date.now() - 12000000,
          lastTouchedAt: Date.now() - 12000000,
          status: 'inbox',
        },
        {
          id: 'starter-6',
          title: 'Reply to 1 overdue message with 1 sentence',
          durationMinutes: 3,
          isMicro: true,
          notes: 'Short, direct replies are completely acceptable.',
          subtasks: [],
          tags: ['Admin Buster', 'Micro'],
          createdAt: Date.now() - 14000000,
          updatedAt: Date.now() - 14000000,
          lastTouchedAt: Date.now() - 14000000,
          status: 'inbox',
        },
        {
          id: 'starter-7',
          title: 'Review weekly priorities and choose 1 gentle focus',
          durationMinutes: 15,
          isMicro: false,
          notes: 'Standard high-bandwidth planning sprint.',
          subtasks: [
            { id: 'sub-1', title: 'Look at calendar for upcoming deadlines', durationMinutes: 3, completed: false },
            { id: 'sub-2', title: 'Pick the single most impactful task', durationMinutes: 5, completed: false },
            { id: 'sub-3', title: 'Close all irrelevant browser tabs', durationMinutes: 2, completed: false }
          ],
          tags: ['Planning'],
          createdAt: Date.now() - 18000000,
          updatedAt: Date.now() - 18000000,
          lastTouchedAt: Date.now() - 18000000,
          status: 'inbox',
        }
      ],
      activeTaskId: 'starter-1',
      isColdStorageOpen: false,
      isTemplateModalOpen: false,
      lastAffirmation: DEFAULT_AFFIRMATIONS[0],
      timerDurationSeconds: 60,
      timerRemainingSeconds: 60,
      isTimerRunning: false,

      // Sensory Preferences Initial State
      sensoryPreferences: {
        theme: 'midnight',
        soundPack: 'thock',
        particlesEnabled: true,
        hapticsEnabled: true,
        hyperfocusGlowEnabled: true,
        zenMode: true,
      },

      setTheme: (theme) => {
        set((state) => ({
          sensoryPreferences: { ...state.sensoryPreferences, theme },
        }));
        if (typeof document !== 'undefined') {
          document.body.className = `theme-${theme}`;
        }
      },

      setSoundPack: (soundPack) =>
        set((state) => ({
          sensoryPreferences: { ...state.sensoryPreferences, soundPack },
        })),

      toggleParticles: () =>
        set((state) => ({
          sensoryPreferences: {
            ...state.sensoryPreferences,
            particlesEnabled: !state.sensoryPreferences.particlesEnabled,
          },
        })),

      toggleHyperfocusGlow: () =>
        set((state) => ({
          sensoryPreferences: {
            ...state.sensoryPreferences,
            hyperfocusGlowEnabled: !state.sensoryPreferences.hyperfocusGlowEnabled,
          },
        })),

      toggleZenMode: () =>
        set((state) => ({
          sensoryPreferences: {
            ...state.sensoryPreferences,
            zenMode: !state.sensoryPreferences.zenMode,
          },
          lastAffirmation: !state.sensoryPreferences.zenMode
            ? 'Zen Mode Active. All visual clutter collapsed into peace.'
            : 'Studio View Restored.',
        })),

      // Body Double & Interoceptive Bodily Care Initial State
      bodyDouble: {
        isActive: true,
        name: 'Alex',
        avatarMood: 'focused',
        streakMinutes: 14,
        activityText: 'Reviewing notes quietly beside you',
      },
      bodilyCare: {
        waterGlasses: 3,
        lastWaterTimestamp: Date.now() - 35 * 60 * 1000,
        lastBioBreakTimestamp: Date.now() - 55 * 60 * 1000,
        lastStretchTimestamp: Date.now() - 40 * 60 * 1000,
        reminderIntervalMinutes: 45,
        remindersEnabled: true,
      },

      // Daily Routine Blocks & Day Rhythm Initial State
      dailyRoutines: [
        {
          id: 'routine-morning',
          name: 'Morning Ignition',
          timeOfDay: 'morning',
          targetTime: '08:30',
          description: 'Gentle activation to wake executive function without cortisol spike',
          color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30',
          reminderEnabled: true,
          completedDays: [],
          tasks: [
            { id: 'rt-m-1', title: 'Drink 1 full glass of cold water', durationMinutes: 1, completed: false },
            { id: 'rt-m-2', title: 'Take morning medication / vitamins', durationMinutes: 1, completed: false },
            { id: 'rt-m-3', title: 'Look at morning sunlight or step outside for 2 mins', durationMinutes: 2, completed: false },
            { id: 'rt-m-4', title: 'Pick just 1 gentle starter micro-task in Tunnel Vision', durationMinutes: 3, completed: false },
          ],
        },
        {
          id: 'routine-afternoon',
          name: 'Midday Reset & Deep Focus',
          timeOfDay: 'afternoon',
          targetTime: '13:30',
          description: 'Break afternoon slump and anchor high-bandwidth focus block',
          color: 'from-sage-500/20 to-teal-500/20 text-sage-300 border-sage-500/30',
          reminderEnabled: true,
          completedDays: [],
          tasks: [
            { id: 'rt-a-1', title: '1-minute Box Breathing to drop nervous tension', durationMinutes: 1, completed: false },
            { id: 'rt-a-2', title: 'Hydrate & quick bio-break', durationMinutes: 2, completed: false },
            { id: 'rt-a-3', title: 'Roll shoulders & unclench jaw', durationMinutes: 1, completed: false },
            { id: 'rt-a-4', title: 'Start 25-minute deep focus sprint block', durationMinutes: 25, completed: false },
          ],
        },
        {
          id: 'routine-evening',
          name: 'Evening Mental Cache Shutdown',
          timeOfDay: 'evening',
          targetTime: '18:00',
          description: 'Clear open cognitive loops & establish shame-free boundary',
          color: 'from-lavender-500/20 to-purple-500/20 text-lavender-300 border-lavender-500/30',
          reminderEnabled: true,
          completedDays: [],
          tasks: [
            { id: 'rt-e-1', title: 'Dump all lingering thoughts into Brain Dump', durationMinutes: 3, completed: false },
            { id: 'rt-e-2', title: 'Close unused browser tabs & save work', durationMinutes: 2, completed: false },
            { id: 'rt-e-3', title: 'Check off micro-wins in Dopamine Vault', durationMinutes: 2, completed: false },
            { id: 'rt-e-4', title: 'Declare work complete: "I am done for today"', durationMinutes: 1, completed: false },
          ],
        },
        {
          id: 'routine-night',
          name: 'Bedtime Sensory Decompression',
          timeOfDay: 'night',
          targetTime: '22:00',
          description: 'Down-regulate sensory input for restorative sleep',
          color: 'from-indigo-500/20 to-sky-500/20 text-sky-300 border-indigo-500/30',
          reminderEnabled: false,
          completedDays: [],
          tasks: [
            { id: 'rt-n-1', title: 'Dim overhead lighting & switch to Warm Espresso theme', durationMinutes: 1, completed: false },
            { id: 'rt-n-2', title: 'Turn on 6Hz Theta binaural waves & rain crackle', durationMinutes: 5, completed: false },
            { id: 'rt-n-3', title: 'Put devices on Do-Not-Disturb', durationMinutes: 1, completed: false },
          ],
        },
      ],
      dayShutdownReviews: [],

      // Distraction Parking Lot Initial State
      distractions: [
        {
          id: 'dist-1',
          thought: 'Check out the new ambient synth playlist later',
          createdAt: Date.now() - 1200000,
          reviewed: false,
        },
      ],

      // Focus Companion Tamagotchi Pet Initial State
      focusPet: {
        name: 'Sprout',
        level: 2,
        xp: 45,
        happiness: 85,
        species: 'sprout',
        lastInteractedAt: Date.now(),
      },

      // Analytics Session Logs Initial State
      focusLogs: [
        {
          id: 'log-1',
          taskId: 'starter-1',
          taskTitle: 'Drink 1 full glass of cold water',
          durationMinutes: 1,
          timestamp: Date.now() - 3600000,
          timeOfDay: 'morning',
          soundPack: 'thock',
          binauralMode: 'off',
        },
        {
          id: 'log-2',
          taskId: 'starter-2',
          taskTitle: 'Take morning medication & supplements',
          durationMinutes: 1,
          timestamp: Date.now() - 3400000,
          timeOfDay: 'morning',
          soundPack: 'thock',
          binauralMode: 'off',
        },
      ],

      // Distraction Parking Lot Actions
      addDistraction: (thought) => {
        const item: DistractionItem = {
          id: crypto.randomUUID(),
          thought: thought.trim(),
          createdAt: Date.now(),
          reviewed: false,
        };
        set((state) => ({
          distractions: [item, ...state.distractions],
          lastAffirmation: 'Distraction parked safely! Keep riding your focus flow.',
        }));
      },

      toggleDistractionReviewed: (id) =>
        set((state) => ({
          distractions: state.distractions.map((d) =>
            d.id === id ? { ...d, reviewed: !d.reviewed } : d
          ),
        })),

      deleteDistraction: (id) =>
        set((state) => ({
          distractions: state.distractions.filter((d) => d.id !== id),
        })),

      // Focus Pet Actions
      awardPetXp: (amount) =>
        set((state) => {
          const currentXp = state.focusPet.xp + amount;
          const currentLevel = state.focusPet.level;
          const xpNeeded = currentLevel * 50;

          let newLevel = currentLevel;
          let remainingXp = currentXp;

          if (currentXp >= xpNeeded) {
            newLevel = currentLevel + 1;
            remainingXp = currentXp - xpNeeded;
          }

          return {
            focusPet: {
              ...state.focusPet,
              level: newLevel,
              xp: remainingXp,
              happiness: Math.min(100, state.focusPet.happiness + 10),
              lastInteractedAt: Date.now(),
            },
            lastAffirmation: `${state.focusPet.name} is happy! (+${amount} XP)`,
          };
        }),

      feedPetWater: () =>
        set((state) => ({
          focusPet: {
            ...state.focusPet,
            happiness: Math.min(100, state.focusPet.happiness + 15),
            xp: state.focusPet.xp + 10,
            lastInteractedAt: Date.now(),
          },
          bodilyCare: {
            ...state.bodilyCare,
            waterGlasses: state.bodilyCare.waterGlasses + 1,
            lastWaterTimestamp: Date.now(),
          },
          lastAffirmation: `${state.focusPet.name} drank water with you! 💧`,
        })),

      setPetSpecies: (species) =>
        set((state) => ({
          focusPet: { ...state.focusPet, species },
        })),

      logFocusSession: (taskTitle, durationMinutes) => {
        const hour = new Date().getHours();
        let phase: 'morning' | 'afternoon' | 'evening' | 'night' = 'morning';
        if (hour >= 12 && hour < 17) phase = 'afternoon';
        else if (hour >= 17 && hour < 21) phase = 'evening';
        else if (hour >= 21 || hour < 5) phase = 'night';

        const newLog: FocusSessionLog = {
          id: crypto.randomUUID(),
          taskId: get().activeTaskId || 'focus-session',
          taskTitle,
          durationMinutes,
          timestamp: Date.now(),
          timeOfDay: phase,
          soundPack: get().sensoryPreferences.soundPack,
          binauralMode: 'off',
        };

        set((state) => ({
          focusLogs: [newLog, ...state.focusLogs],
        }));

        // Also award pet XP!
        get().awardPetXp(Math.max(15, durationMinutes * 5));
      },

      // Routine Handlers
      toggleRoutineTask: (routineId, taskId) =>
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          const updatedRoutines = state.dailyRoutines.map((routine) => {
            if (routine.id !== routineId) return routine;
            const updatedTasks = routine.tasks.map((t) =>
              t.id === taskId ? { ...t, completed: !t.completed } : t
            );
            const allDone = updatedTasks.every((t) => t.completed);
            const completedDays = allDone
              ? Array.from(new Set([...routine.completedDays, today]))
              : routine.completedDays.filter((d) => d !== today);

            return {
              ...routine,
              tasks: updatedTasks,
              completedDays,
            };
          });

          return { dailyRoutines: updatedRoutines };
        }),

      activateRoutineToFocus: (routineId) => {
        const { dailyRoutines, addTask, setActiveTaskId } = get();
        const routine = dailyRoutines.find((r) => r.id === routineId);
        if (!routine) return;

        let firstTaskId: string | null = null;
        routine.tasks.forEach((t, idx) => {
          const id = addTask(
            `[${routine.name}] ${t.title}`,
            t.durationMinutes,
            `From ${routine.name} routine`,
            t.durationMinutes <= 5,
            ['Routine', routine.timeOfDay]
          );
          if (idx === 0) firstTaskId = id;
        });

        if (firstTaskId) {
          setActiveTaskId(firstTaskId);
        }

        set({ lastAffirmation: `"${routine.name}" routine loaded into your focus sanctuary!` });
      },

      updateRoutineTargetTime: (routineId, targetTime) =>
        set((state) => ({
          dailyRoutines: state.dailyRoutines.map((r) =>
            r.id === routineId ? { ...r, targetTime } : r
          ),
        })),

      toggleRoutineReminder: (routineId) =>
        set((state) => ({
          dailyRoutines: state.dailyRoutines.map((r) =>
            r.id === routineId ? { ...r, reminderEnabled: !r.reminderEnabled } : r
          ),
        })),

      completeDayShutdown: (moodRating, note) => {
        const today = new Date().toISOString().split('T')[0];
        const completedCount = get().tasks.filter((t) => t.status === 'completed').length;

        const review: DayShutdownReview = {
          date: today,
          moodRating,
          reflectionNote: note,
          winsCount: completedCount,
          shutdownCompleted: true,
        };

        set((state) => ({
          dayShutdownReviews: [
            ...state.dayShutdownReviews.filter((r) => r.date !== today),
            review,
          ],
          lastAffirmation: "Day shutdown complete. Rest deeply tonight—you did wonderfully.",
        }));
      },

      setBodyDoubleName: (name) =>
        set((state) => ({
          bodyDouble: { ...state.bodyDouble, name },
        })),

      setBodyDoubleActivity: (activityText) =>
        set((state) => ({
          bodyDouble: { ...state.bodyDouble, activityText },
        })),

      incrementBodyDoubleStreak: () =>
        set((state) => ({
          bodyDouble: { ...state.bodyDouble, streakMinutes: state.bodyDouble.streakMinutes + 1 },
        })),

      logWaterGlass: () => {
        const now = Date.now();
        set((state) => ({
          bodilyCare: {
            ...state.bodilyCare,
            waterGlasses: state.bodilyCare.waterGlasses + 1,
            lastWaterTimestamp: now,
          },
          lastAffirmation: 'Hydration logged! Your brain thanks you for the water.',
        }));
      },

      logBioBreak: () => {
        const now = Date.now();
        set((state) => ({
          bodilyCare: {
            ...state.bodilyCare,
            lastBioBreakTimestamp: now,
          },
          lastAffirmation: 'Bio-break reset complete. Bodily comfort restored.',
        }));
      },

      logStretch: () => {
        const now = Date.now();
        set((state) => ({
          bodilyCare: {
            ...state.bodilyCare,
            lastStretchTimestamp: now,
          },
          lastAffirmation: 'Shoulders dropped, jaw un-clenched. Tension released.',
        }));
      },

      setReminderInterval: (mins) =>
        set((state) => ({
          bodilyCare: { ...state.bodilyCare, reminderIntervalMinutes: mins },
        })),

      toggleReminders: () =>
        set((state) => ({
          bodilyCare: { ...state.bodilyCare, remindersEnabled: !state.bodilyCare.remindersEnabled },
        })),

      setEnergyLevel: (level) => {
        set({ energyLevel: level });
        if (level === 'crash') {
          const { tasks } = get();
          const emergencyMicro = tasks.find(t => t.status === 'inbox' && t.isMicro);
          if (emergencyMicro) {
            set({ activeTaskId: emergencyMicro.id });
          }
        }
      },

      setActiveTaskId: (id) => {
        if (!id) {
          set({ activeTaskId: null, isTimerRunning: false });
          return;
        }
        const { tasks } = get();
        const task = tasks.find(t => t.id === id);
        if (task) {
          const secs = task.durationMinutes * 60;
          set({
            activeTaskId: id,
            timerDurationSeconds: secs,
            timerRemainingSeconds: secs,
            isTimerRunning: false,
          });
          get().updateTask(task.id, { lastTouchedAt: Date.now() });
        } else {
          set({ activeTaskId: null, isTimerRunning: false });
        }
      },

      setIsColdStorageOpen: (open) => set({ isColdStorageOpen: open }),
      setIsTemplateModalOpen: (open) => set({ isTemplateModalOpen: open }),
      setLastAffirmation: (msg) => set({ lastAffirmation: msg }),

      addTask: (title, durationMinutes = 5, notes = '', isMicro = false, tags = [], initialSubtasks = []) => {
        const id = crypto.randomUUID();
        const actualIsMicro = isMicro || durationMinutes <= 5;
        const newTask: Task = {
          id,
          title: title.trim(),
          notes: notes.trim(),
          durationMinutes: Math.max(1, durationMinutes),
          isMicro: actualIsMicro,
          subtasks: initialSubtasks,
          tags,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          lastTouchedAt: Date.now(),
          status: 'inbox',
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
          activeTaskId: state.activeTaskId || id,
          timerDurationSeconds: state.activeTaskId ? state.timerDurationSeconds : newTask.durationMinutes * 60,
          timerRemainingSeconds: state.activeTaskId ? state.timerRemainingSeconds : newTask.durationMinutes * 60,
        }));

        return id;
      },

      importSingleTemplate: (template: TaskTemplate) => {
        const subtasks: SubTask[] = (template.subtasks || []).map(st => ({
          id: crypto.randomUUID(),
          title: st.title,
          durationMinutes: st.durationMinutes,
          completed: false,
        }));

        return get().addTask(
          template.title,
          template.durationMinutes,
          template.notes || '',
          template.isMicro,
          [template.category],
          subtasks
        );
      },

      importTaskPack: (categoryName: string) => {
        const pack = ADHD_TASK_PACKS.find(p => p.category === categoryName);
        if (!pack) return;

        pack.tasks.forEach(t => {
          get().importSingleTemplate(t);
        });

        get().setLastAffirmation(`Imported "${pack.category}" starter pack with ${pack.tasks.length} gentle steps.`);
      },

      resetStarterTasks: () => {
        const defaultStarters: Task[] = [
          {
            id: 'starter-1',
            title: 'Drink 1 full glass of cold water',
            durationMinutes: 1,
            isMicro: true,
            notes: 'Rehydrates brain and signals morning awakening.',
            subtasks: [],
            tags: ['Morning Ignition', 'Micro'],
            createdAt: Date.now() - 3600000,
            updatedAt: Date.now() - 3600000,
            lastTouchedAt: Date.now() - 3600000,
            status: 'inbox',
          },
          {
            id: 'starter-2',
            title: 'Open window & take 3 deep belly breaths',
            durationMinutes: 2,
            isMicro: true,
            notes: 'Resets nervous system oxygenation.',
            subtasks: [],
            tags: ['Grounding', 'Micro'],
            createdAt: Date.now() - 7200000,
            updatedAt: Date.now() - 7200000,
            lastTouchedAt: Date.now() - 7200000,
            status: 'inbox',
          },
          {
            id: 'starter-3',
            title: 'Put on Brown Noise / 40Hz Gamma sound cocoon',
            durationMinutes: 1,
            isMicro: true,
            notes: 'Dampens auditory distractions for cognitive focus.',
            subtasks: [],
            tags: ['Focus Warmup', 'Micro'],
            createdAt: Date.now() - 9000000,
            updatedAt: Date.now() - 9000000,
            lastTouchedAt: Date.now() - 9000000,
            status: 'inbox',
          },
          {
            id: 'starter-4',
            title: 'Clear 1 single flat surface (desk or table)',
            durationMinutes: 3,
            isMicro: true,
            notes: 'Do not clean the whole room—just 1 flat space.',
            subtasks: [],
            tags: ['Low-Friction Reset', 'Micro'],
            createdAt: Date.now() - 10000000,
            updatedAt: Date.now() - 10000000,
            lastTouchedAt: Date.now() - 10000000,
            status: 'inbox',
          },
          {
            id: 'starter-5',
            title: '5-Minute "Permitted to Quit" Focus Sprint',
            durationMinutes: 5,
            isMicro: true,
            notes: 'Work on your main priority for just 5 minutes without pressure to finish.',
            subtasks: [
              { id: 'sub-s1', title: 'Open the necessary tab/app', durationMinutes: 1, completed: false },
              { id: 'sub-s2', title: 'Type or draft whatever comes to mind', durationMinutes: 3, completed: false },
              { id: 'sub-s3', title: 'Decide if you want to keep rolling or rest', durationMinutes: 1, completed: false }
            ],
            tags: ['Focus Warmup'],
            createdAt: Date.now() - 12000000,
            updatedAt: Date.now() - 12000000,
            lastTouchedAt: Date.now() - 12000000,
            status: 'inbox',
          },
          {
            id: 'starter-6',
            title: 'Reply to 1 overdue message with 1 sentence',
            durationMinutes: 3,
            isMicro: true,
            notes: 'Short, direct replies are completely acceptable.',
            subtasks: [],
            tags: ['Admin Buster', 'Micro'],
            createdAt: Date.now() - 14000000,
            updatedAt: Date.now() - 14000000,
            lastTouchedAt: Date.now() - 14000000,
            status: 'inbox',
          },
          {
            id: 'starter-7',
            title: 'Review weekly priorities and choose 1 gentle focus',
            durationMinutes: 15,
            isMicro: false,
            notes: 'Standard high-bandwidth planning sprint.',
            subtasks: [
              { id: 'sub-1', title: 'Look at calendar for upcoming deadlines', durationMinutes: 3, completed: false },
              { id: 'sub-2', title: 'Pick the single most impactful task', durationMinutes: 5, completed: false },
              { id: 'sub-3', title: 'Close all irrelevant browser tabs', durationMinutes: 2, completed: false }
            ],
            tags: ['Planning'],
            createdAt: Date.now() - 18000000,
            updatedAt: Date.now() - 18000000,
            lastTouchedAt: Date.now() - 18000000,
            status: 'inbox',
          }
        ];

        set({
          tasks: defaultStarters,
          activeTaskId: 'starter-1',
          lastAffirmation: 'Full ADHD Starter Library loaded successfully!',
        });
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  ...updates,
                  updatedAt: Date.now(),
                  lastTouchedAt: updates.lastTouchedAt ?? Date.now(),
                  isMicro: updates.durationMinutes !== undefined ? updates.durationMinutes <= 5 : task.isMicro,
                }
              : task
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => {
          const newTasks = state.tasks.filter((t) => t.id !== id);
          return {
            tasks: newTasks,
            activeTaskId: state.activeTaskId === id ? (newTasks.find(t => t.status === 'inbox')?.id || null) : state.activeTaskId,
          };
        });
      },

      completeTask: (id) => {
        const now = Date.now();
        set((state) => {
          const newTasks = state.tasks.map((task) =>
            task.id === id
              ? { ...task, status: 'completed' as const, completedAt: now, lastTouchedAt: now }
              : task
          );
          const nextActive = newTasks.find((t) => t.status === 'inbox');
          return {
            tasks: newTasks,
            activeTaskId: state.activeTaskId === id ? (nextActive ? nextActive.id : null) : state.activeTaskId,
            isTimerRunning: false,
            lastAffirmation: DEFAULT_AFFIRMATIONS[Math.floor(Math.random() * DEFAULT_AFFIRMATIONS.length)],
          };
        });
      },

      chunkTask: (id, granularity = 'gentle_3') => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;

        const chunks = generateMicroChunks(task.title, task.durationMinutes, granularity);
        get().updateTask(id, { subtasks: chunks, lastTouchedAt: Date.now() });
      },

      toggleSubTask: (taskId, subtaskId) => {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== taskId) return task;
            const updatedSubtasks = task.subtasks.map((st) =>
              st.id === subtaskId ? { ...st, completed: !st.completed } : st
            );
            return {
              ...task,
              subtasks: updatedSubtasks,
              lastTouchedAt: Date.now(),
            };
          }),
        }));
      },

      addSubTask: (taskId, title, durationMinutes = 2) => {
        const newSubtask: SubTask = {
          id: crypto.randomUUID(),
          title: title.trim(),
          durationMinutes,
          completed: false,
        };
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  subtasks: [...task.subtasks, newSubtask],
                  lastTouchedAt: Date.now(),
                }
              : task
          ),
        }));
      },

      checkAndApplyAutoDecay: () => {
        const FORTY_EIGHT_HOURS = 48 * 60 * 60 * 1000;
        const now = Date.now();
        let decayedCount = 0;

        set((state) => {
          const updatedTasks = state.tasks.map((task) => {
            if (task.status === 'inbox' && now - task.lastTouchedAt > FORTY_EIGHT_HOURS) {
              decayedCount++;
              return { ...task, status: 'cold_storage' as const };
            }
            return task;
          });

          const activeTaskInList = state.activeTaskId ? updatedTasks.find(t => t.id === state.activeTaskId) : null;
          const nextActiveId = activeTaskInList?.status === 'cold_storage'
            ? (updatedTasks.find(t => t.status === 'inbox')?.id || null)
            : state.activeTaskId;

          return {
            tasks: updatedTasks,
            activeTaskId: nextActiveId,
          };
        });

        return decayedCount;
      },

      restoreTask: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, status: 'inbox' as const, lastTouchedAt: Date.now() }
              : task
          ),
          activeTaskId: state.activeTaskId || id,
        }));
      },

      forgiveAndClear: (scope = 'cold_storage') => {
        set((state) => {
          let updatedTasks = state.tasks;
          if (scope === 'cold_storage') {
            updatedTasks = state.tasks.filter((t) => t.status !== 'cold_storage');
          } else if (scope === 'inbox') {
            updatedTasks = state.tasks.filter((t) => t.status !== 'inbox');
          } else if (scope === 'all') {
            updatedTasks = state.tasks.filter((t) => t.status === 'completed');
          }

          return {
            tasks: updatedTasks,
            activeTaskId: updatedTasks.find((t) => t.status === 'inbox')?.id || null,
            lastAffirmation: "Slate wiped clean. Give yourself grace to begin fresh.",
          };
        });
      },

      setTimerRemaining: (secs) => set({ timerRemainingSeconds: secs }),
      setTimerDuration: (secs) => set({ timerDurationSeconds: secs }),
      setIsTimerRunning: (running) => set({ isTimerRunning: running }),
    }),
    {
      name: 'regulate_app_store_v2',
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        energyLevel: state.energyLevel,
        tasks: state.tasks,
        activeTaskId: state.activeTaskId,
        dailyRoutines: state.dailyRoutines,
        dayShutdownReviews: state.dayShutdownReviews,
        distractions: state.distractions,
        focusPet: state.focusPet,
        focusLogs: state.focusLogs,
        sensoryPreferences: state.sensoryPreferences,
        bodilyCare: state.bodilyCare,
      }),
    }
  )
);
