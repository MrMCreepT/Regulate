export interface TaskTemplate {
  id: string;
  title: string;
  category: 'Morning Ignition' | 'Focus Warmup' | 'Low-Friction Reset' | 'Admin Buster' | 'Decompression';
  durationMinutes: number;
  isMicro: boolean;
  notes?: string;
  subtasks?: { title: string; durationMinutes: number }[];
}

export const ADHD_TASK_PACKS: {
  category: 'Morning Ignition' | 'Focus Warmup' | 'Low-Friction Reset' | 'Admin Buster' | 'Decompression';
  icon: string;
  description: string;
  color: string;
  tasks: TaskTemplate[];
}[] = [
  {
    category: 'Morning Ignition',
    icon: 'Sun',
    description: 'Gentle low-demand steps to jumpstart dopamine without overwhelm',
    color: 'amber',
    tasks: [
      {
        id: 'tpl-ignite-1',
        title: 'Drink 1 full glass of cold water',
        category: 'Morning Ignition',
        durationMinutes: 1,
        isMicro: true,
        notes: 'Rehydrates brain tissue and signals waking to the nervous system.',
      },
      {
        id: 'tpl-ignite-2',
        title: 'Step outside or open window for 2 mins of daylight',
        category: 'Morning Ignition',
        durationMinutes: 2,
        isMicro: true,
        notes: 'Resets circadian cortisol timing naturally.',
      },
      {
        id: 'tpl-ignite-3',
        title: 'Take daily medication or vitamins',
        category: 'Morning Ignition',
        durationMinutes: 1,
        isMicro: true,
        notes: 'Pair with your glass of water for habit stacking.',
      },
      {
        id: 'tpl-ignite-4',
        title: 'Identify the ONE gentle priority for today',
        category: 'Morning Ignition',
        durationMinutes: 3,
        isMicro: true,
        notes: 'Just one target. Ignore the rest for now.',
      },
    ],
  },
  {
    category: 'Focus Warmup',
    icon: 'Zap',
    description: 'Break task-initiation paralysis and lower cognitive friction',
    color: 'sage',
    tasks: [
      {
        id: 'tpl-focus-1',
        title: 'Put on Brown Noise / 40Hz Gamma sound cocoon',
        category: 'Focus Warmup',
        durationMinutes: 1,
        isMicro: true,
        notes: 'Blocks auditory distractions and stimulates working memory.',
      },
      {
        id: 'tpl-focus-2',
        title: 'Close all irrelevant browser tabs & apps',
        category: 'Focus Warmup',
        durationMinutes: 2,
        isMicro: true,
        notes: 'Reduces visual working memory load.',
      },
      {
        id: 'tpl-focus-3',
        title: 'Write down 3 bullet points without filtering',
        category: 'Focus Warmup',
        durationMinutes: 3,
        isMicro: true,
        notes: 'Lower standards to 0. A messy start is still a start.',
      },
      {
        id: 'tpl-focus-4',
        title: '5-minute "Permitted to Quit" sprint',
        category: 'Focus Warmup',
        durationMinutes: 5,
        isMicro: true,
        subtasks: [
          { title: 'Open the document/tool', durationMinutes: 1 },
          { title: 'Type or work for 3 minutes', durationMinutes: 3 },
          { title: 'Decide whether to continue or pause', durationMinutes: 1 },
        ],
      },
    ],
  },
  {
    category: 'Low-Friction Reset',
    icon: 'Sparkles',
    description: 'Micro-cleaning actions that restore physical environment calm',
    color: 'lavender',
    tasks: [
      {
        id: 'tpl-reset-1',
        title: 'Clear 1 single flat surface (desk or kitchen counter)',
        category: 'Low-Friction Reset',
        durationMinutes: 3,
        isMicro: true,
        notes: 'Do not clean the whole room. Just clear one surface.',
      },
      {
        id: 'tpl-reset-2',
        title: 'Move 3 cups or dishes to the sink',
        category: 'Low-Friction Reset',
        durationMinutes: 2,
        isMicro: true,
      },
      {
        id: 'tpl-reset-3',
        title: 'Throw away 3 visible pieces of trash',
        category: 'Low-Friction Reset',
        durationMinutes: 1,
        isMicro: true,
      },
      {
        id: 'tpl-reset-4',
        title: 'Reset chair & wipe keyboard/phone screen',
        category: 'Low-Friction Reset',
        durationMinutes: 2,
        isMicro: true,
      },
    ],
  },
  {
    category: 'Admin Buster',
    icon: 'CheckSquare',
    description: 'Overcome bureaucratic inertia and email paralysis',
    color: 'calm.sky',
    tasks: [
      {
        id: 'tpl-admin-1',
        title: 'Reply to 1 overdue message with a 1-sentence answer',
        category: 'Admin Buster',
        durationMinutes: 3,
        isMicro: true,
        notes: 'Remember: short replies are polite and effective.',
      },
      {
        id: 'tpl-admin-2',
        title: 'Open 1 pending bill or mail item',
        category: 'Admin Buster',
        durationMinutes: 2,
        isMicro: true,
      },
      {
        id: 'tpl-admin-3',
        title: 'Check calendar for tomorrow\'s appointments',
        category: 'Admin Buster',
        durationMinutes: 2,
        isMicro: true,
      },
    ],
  },
  {
    category: 'Decompression',
    icon: 'Wind',
    description: 'Somatic grounding to down-regulate nervous system before sleep',
    color: 'lavender',
    tasks: [
      {
        id: 'tpl-decompress-1',
        title: 'Dump all lingering thoughts into Brain Dump',
        category: 'Decompression',
        durationMinutes: 3,
        isMicro: true,
        notes: 'Offload brain memory onto paper/screen so you can rest.',
      },
      {
        id: 'tpl-decompress-2',
        title: '4-7-8 Breathing Reset (4 cycles)',
        category: 'Decompression',
        durationMinutes: 2,
        isMicro: true,
      },
      {
        id: 'tpl-decompress-3',
        title: 'Plug in phone away from bedside',
        category: 'Decompression',
        durationMinutes: 1,
        isMicro: true,
      },
    ],
  },
];
