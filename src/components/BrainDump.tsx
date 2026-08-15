import React, { useState, useEffect, useRef } from 'react';
import { Plus, Zap, Clock, Layers, Mic, MicOff } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useHaptics } from '../hooks/useHaptics';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { triggerDopamineBurst } from './DopamineCanvas';

export const BrainDump: React.FC = () => {
  const [input, setInput] = useState('');
  const [selectedDuration, setSelectedDuration] = useState<number>(5);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  const { addTask, setActiveTaskId, sensoryPreferences } = useAppStore();
  const { lightTap, successPattern } = useHaptics();

  // Initialize Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!recognitionRef.current) return;
    lightTap();

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        audioSynthesizer.playHarmonicBell(880);
      } catch (err) {
        setIsRecording(false);
      }
    }
  };

  // Detect if user pasted, typed, or spoke multiple items
  const lines = input
    .split(/\n|;|\. /)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 2);

  const hasMultipleLines = lines.length > 1;

  const handleAdd = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    addTask(input.trim(), selectedDuration, '', selectedDuration <= 5);
    setInput('');
  };

  const handleQuickIsolate = () => {
    if (!input.trim()) return;
    lightTap();
    audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
    const id = addTask(input.trim(), selectedDuration, '', selectedDuration <= 5);
    setActiveTaskId(id);
    setInput('');
  };

  const handleAutoSplit = () => {
    if (lines.length === 0) return;
    successPattern();
    audioSynthesizer.playCompleteSound(sensoryPreferences.soundPack);
    triggerDopamineBurst(window.innerWidth / 2, window.innerHeight / 2, 40);

    let firstId: string | null = null;
    lines.forEach((line, idx) => {
      const id = addTask(line, Math.max(1, Math.min(10, selectedDuration)), '', true, ['Voice / Dump', 'Micro']);
      if (idx === 0) firstId = id;
    });

    if (firstId) {
      setActiveTaskId(firstId);
    }
    setInput('');
  };

  const durations = [
    { label: '1m (Micro)', value: 1 },
    { label: '3m (Bite)', value: 3 },
    { label: '5m (Sprint)', value: 5 },
    { label: '15m (Focus)', value: 15 },
  ];

  return (
    <div className="w-full max-w-xl mx-auto px-4 my-2">
      <form
        onSubmit={handleAdd}
        className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3 shadow-lg backdrop-blur-sm flex flex-col gap-2.5 transition-all"
      >
        <div className="flex items-center gap-2">
          {/* Speech-to-Text Voice Recording Button */}
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={`p-2 rounded-xl border transition-all ${
                isRecording
                  ? 'bg-rose-500 text-slate-950 border-rose-400 animate-pulse shadow-lg shadow-rose-500/25'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
              }`}
              title={isRecording ? 'Listening... Speak thoughts (tap to stop)' : 'Voice Note: Speak to brainstorm without typing'}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-rose-400" />}
            </button>
          )}

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isRecording
                ? 'Listening to your voice... speak freely!'
                : 'Dump a thought, speak voice note, or paste a list...'
            }
            className="flex-1 bg-transparent border-0 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 px-1 py-1"
          />

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {hasMultipleLines && (
              <button
                type="button"
                onClick={handleAutoSplit}
                className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-lavender-500/20 to-sage-500/20 text-lavender-200 hover:from-lavender-500/30 hover:to-sage-500/30 border border-lavender-500/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                title="Split speech / lines into separate micro-tasks"
              >
                <Layers className="w-3.5 h-3.5 text-lavender-400" />
                <span>Split {lines.length} Tasks ✨</span>
              </button>
            )}

            {!hasMultipleLines && input.trim() && (
              <button
                type="button"
                onClick={handleQuickIsolate}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 text-xs font-medium flex items-center gap-1 transition-colors"
                title="Isolate in Tunnel Vision immediately"
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Isolate</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-sage-500 hover:bg-sage-600 disabled:opacity-40 disabled:hover:bg-sage-500 text-slate-950 transition-colors"
              aria-label="Add task"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Quick Duration Selector Chips */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-900 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500 flex items-center gap-1 flex-shrink-0 pl-1 mr-1">
              <Clock className="w-3 h-3" /> Duration:
            </span>
            {durations.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => {
                  lightTap();
                  audioSynthesizer.playTapSound(sensoryPreferences.soundPack);
                  setSelectedDuration(d.value);
                }}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors flex-shrink-0 ${
                  selectedDuration === d.value
                    ? 'bg-slate-800 text-sage-300 border border-sage-500/30'
                    : 'text-slate-400 hover:text-slate-300 bg-slate-900/40 border border-transparent'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <span className="text-[10px] text-slate-500 hidden sm:inline">
            {isRecording ? '🎙️ Recording live...' : 'Tap Mic to speak voice notes'}
          </span>
        </div>
      </form>
    </div>
  );
};
