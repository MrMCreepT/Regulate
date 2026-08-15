export type EnergyLevel = 'high' | 'low' | 'crash';

export type TaskStatus = 'inbox' | 'active' | 'completed' | 'cold_storage';

export interface SubTask {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  durationMinutes: number; // estimated or default
  isMicro: boolean; // <5 mins
  subtasks: SubTask[];
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  lastTouchedAt: number; // for 48h auto-decay
  status: TaskStatus;
  completedAt?: number;
  tags?: string[];
}

export type BinauralMode = 'off' | 'gamma_40hz' | 'alpha_10hz' | 'theta_6hz';

export interface LofiTrack {
  id: string;
  title: string;
  artist: string;
  genre: 'Lofi Hip Hop' | 'Trip Hop' | 'Downtempo' | 'Jazzhop' | 'Generative Lofi (Offline)';
  url: string;
  isGenerative?: boolean;
}

export type BreathingProtocol = 'box' | '478' | 'calm55';

export interface BreathingPhase {
  name: 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
  durationSeconds: number;
  instruction: string;
}

export type ChunkGranularity = 'micro_1' | 'gentle_3' | 'granular_5';

export interface BodyDoubleState {
  isActive: boolean;
  name: string;
  avatarMood: 'calm' | 'focused' | 'proud' | 'resting';
  streakMinutes: number;
  activityText: string;
}

export interface BodilyCareState {
  waterGlasses: number; // Daily glass count (target: 8)
  lastWaterTimestamp: number;
  lastBioBreakTimestamp: number;
  lastStretchTimestamp: number;
  reminderIntervalMinutes: number; // 30, 45, 60
  remindersEnabled: boolean;
}

export type AppTheme = 'midnight' | 'matcha' | 'espresso' | 'cosmic' | 'oatmeal';

export type SoundPack = 'thock' | 'marimba' | 'crystal' | 'bubble' | 'muted';

export interface SensoryPreferences {
  theme: AppTheme;
  soundPack: SoundPack;
  particlesEnabled: boolean;
  hapticsEnabled: boolean;
  hyperfocusGlowEnabled: boolean;
  zenMode: boolean; // Low-stimulation minimal isolation mode
}

export interface DailyRoutineTask {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
}

export type TimeOfDayPhase = 'morning' | 'afternoon' | 'evening' | 'night';

export interface DailyRoutineBlock {
  id: string;
  name: string;
  timeOfDay: TimeOfDayPhase;
  targetTime: string; // "08:30", "13:30", "18:00", "22:00"
  description: string;
  color: string;
  reminderEnabled: boolean;
  tasks: DailyRoutineTask[];
  completedDays: string[]; // ISO date strings e.g. "2026-08-15"
}

export interface DayShutdownReview {
  date: string;
  moodRating: number; // 1 to 5
  reflectionNote: string;
  winsCount: number;
  shutdownCompleted: boolean;
}

export interface DistractionItem {
  id: string;
  thought: string;
  createdAt: number;
  reviewed: boolean;
}

export interface FocusPetState {
  name: string;
  level: number;
  xp: number;
  happiness: number; // 0 to 100
  species: 'sprout' | 'fox' | 'owl' | 'blob';
  lastInteractedAt: number;
}

export interface FocusSessionLog {
  id: string;
  taskId: string;
  taskTitle: string;
  durationMinutes: number;
  timestamp: number;
  timeOfDay: TimeOfDayPhase;
  soundPack: SoundPack;
  binauralMode: BinauralMode;
}

export type FrictionType = 'bored' | 'overwhelmed' | 'tired' | 'perfectionism';
