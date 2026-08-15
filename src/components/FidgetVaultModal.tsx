import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Sparkles,
  Disc,
  RefreshCw
} from 'lucide-react';
import { audioSynthesizer } from '../utils/audioSynthesizer';
import { useHaptics } from '../hooks/useHaptics';

interface FidgetVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FidgetToyType =
  | 'butter'
  | 'bubble'
  | 'keyboard'
  | 'popit'
  | 'magnetic'
  | 'spinner'
  | 'switches'
  | 'bowl'
  | 'water';

export const FidgetVaultModal: React.FC<FidgetVaultModalProps> = ({ isOpen, onClose }) => {
  const [activeToy, setActiveToy] = useState<FidgetToyType>('butter');
  const { lightTap, phasePulse, successPattern } = useHaptics();

  // --- 1. Butter Squishy State ---
  const [butterColor, setButterColor] = useState<'butter' | 'matcha' | 'cosmic' | 'sakura'>('butter');
  const [butterDents, setButterDents] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const [butterScale, setButterScale] = useState({ scaleX: 1, scaleY: 1, skewX: 0 });
  const butterContainerRef = useRef<HTMLDivElement>(null);

  // --- 2. Bubble Wrap State ---
  const [bubbleType, setBubbleType] = useState<'classic' | 'jumbo' | 'micro'>('classic');
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);

  // --- 3. Mechanical Keyboard State ---
  const [keyType, setKeyType] = useState<'yellow' | 'blue' | 'panda' | 'jade' | 'alpaca'>('yellow');
  const [clickCount, setClickCount] = useState<number>(0);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  // --- 4. Silicone Pop-It State ---
  const [popItStates, setPopItStates] = useState<boolean[]>(new Array(16).fill(false));

  // --- 5. Magnetic Slider State ---
  const [sliderPosition, setSliderPosition] = useState<number>(0); // 0, 1, 2, 3, 4 steps

  // --- 6. Gyro Spinner State ---
  const [spinnerRotation, setSpinnerRotation] = useState<number>(0);
  const [spinnerRpm, setSpinnerRpm] = useState<number>(0);
  const isDraggingSpinner = useRef(false);
  const spinnerVelocity = useRef(0);
  const lastTouchX = useRef<number | null>(null);

  // --- 7. Cyber Switches State ---
  const [safetyCoverOpen, setSafetyCoverOpen] = useState(false);
  const [rocketSwitchOn, setRocketSwitchOn] = useState(false);
  const [switches, setSwitches] = useState<boolean[]>([true, false, true, false, false, true]);

  // --- 8. Tibetan Singing Bowl State ---
  const [isBowlActive, setIsBowlActive] = useState(false);
  const [bowlFrequency, setBowlFrequency] = useState<432 | 528 | 639>(528);

  // --- 9. Zen Water Pond State ---
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  // Gyro spinner animation loop
  useEffect(() => {
    let animId: number;
    const updateSpinner = () => {
      if (!isDraggingSpinner.current && Math.abs(spinnerVelocity.current) > 0.1) {
        setSpinnerRotation((r) => r + spinnerVelocity.current);
        spinnerVelocity.current *= 0.988; // Low friction bearing

        const calculatedRpm = Math.round(Math.abs(spinnerVelocity.current) * 12);
        setSpinnerRpm(calculatedRpm);

        if (Math.random() < 0.15 && calculatedRpm > 10) {
          audioSynthesizer.playGearTick(Math.min(2, calculatedRpm / 50));
        }
      } else if (!isDraggingSpinner.current) {
        setSpinnerRpm(0);
      }
      animId = requestAnimationFrame(updateSpinner);
    };
    animId = requestAnimationFrame(updateSpinner);
    return () => cancelAnimationFrame(animId);
  }, []);

  if (!isOpen) return null;

  // --- 1. Butter Squishy Handlers ---
  const handleButterPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!butterContainerRef.current) return;
    const rect = butterContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    lightTap();
    audioSynthesizer.playButterSquish(1.0 + Math.random() * 0.4);

    // Add squish dent
    const newDent = { id: Date.now(), x, y, size: Math.random() * 20 + 35 };
    setButterDents((prev) => [...prev.slice(-12), newDent]);

    // Deform squish body
    setButterScale({
      scaleX: 1.15 + (Math.random() - 0.5) * 0.2,
      scaleY: 0.85 + (Math.random() - 0.5) * 0.15,
      skewX: (Math.random() - 0.5) * 12,
    });

    setTimeout(() => {
      setButterScale({ scaleX: 1, scaleY: 1, skewX: 0 });
    }, 280);
  };

  const handleResetButter = () => {
    lightTap();
    audioSynthesizer.playHarmonicBell(600);
    setButterDents([]);
  };

  // --- 2. Bubble Wrap Handlers ---
  const handleBubblePop = (index: number) => {
    lightTap();
    const pitch = bubbleType === 'jumbo' ? 220 + (index % 6) * 40 : 360 + (index % 16) * 35;
    audioSynthesizer.playBubblePop(pitch);

    setPoppedBubbles((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleResetBubbles = () => {
    lightTap();
    audioSynthesizer.playHarmonicBell(528);
    setPoppedBubbles([]);
  };

  // --- 3. Keyboard Click Handlers ---
  const handleKeyboardClick = (keyName: string) => {
    lightTap();
    setActiveKey(keyName);

    if (keyType === 'yellow') audioSynthesizer.playMechanicalClick('brown'); // Deep Thock
    else if (keyType === 'blue') audioSynthesizer.playMechanicalClick('blue'); // Clicky
    else if (keyType === 'panda') audioSynthesizer.playMechanicalClick('brown'); // Tactile bump
    else if (keyType === 'jade') audioSynthesizer.playMechanicalClick('blue'); // Snappy click
    else audioSynthesizer.playMechanicalClick('red'); // Silent alpaca

    setClickCount((c) => c + 1);
    setTimeout(() => setActiveKey(null), 100);
  };

  // --- 4. Pop-It Handlers ---
  const handlePopItToggle = (index: number) => {
    lightTap();
    audioSynthesizer.playPopIt(0.8 + (index % 4) * 0.15);
    setPopItStates((prev) => {
      const copy = [...prev];
      copy[index] = !copy[index];
      return copy;
    });
  };

  // --- 5. Magnetic Slider Handlers ---
  const handleMagneticStep = (newStep: number) => {
    if (newStep === sliderPosition) return;
    lightTap();
    audioSynthesizer.playMagnetSnap(1.0 + newStep * 0.15);
    setSliderPosition(newStep);
  };

  // --- 6. Gyro Spinner Handlers ---
  const handleSpinnerPointerDown = (e: React.PointerEvent) => {
    isDraggingSpinner.current = true;
    lastTouchX.current = e.clientX;
    spinnerVelocity.current = 0;
  };

  const handleSpinnerPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingSpinner.current || lastTouchX.current === null) return;
    const deltaX = e.clientX - lastTouchX.current;
    lastTouchX.current = e.clientX;

    setSpinnerRotation((r) => r + deltaX * 1.8);
    spinnerVelocity.current = deltaX * 1.5;
  };

  const handleSpinnerPointerUp = () => {
    isDraggingSpinner.current = false;
    lastTouchX.current = null;
    if (Math.abs(spinnerVelocity.current) > 5) {
      phasePulse();
    }
  };

  const handleFlickSpinner = () => {
    successPattern();
    spinnerVelocity.current = (Math.random() > 0.5 ? 1 : -1) * (35 + Math.random() * 25);
    audioSynthesizer.playGearTick(2);
  };

  // --- 7. Switchboard Handlers ---
  const handleSwitchToggle = (index: number) => {
    lightTap();
    setSwitches((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      audioSynthesizer.playMechanicalClick(updated[index] ? 'blue' : 'red');
      return updated;
    });
  };

  const handleRocketToggle = () => {
    if (!safetyCoverOpen) return;
    lightTap();
    const next = !rocketSwitchOn;
    setRocketSwitchOn(next);
    if (next) {
      successPattern();
      audioSynthesizer.playHarmonicBell(880);
    } else {
      audioSynthesizer.playMechanicalClick('red');
    }
  };

  // --- 8. Singing Bowl Handlers ---
  const handleStrikeBowl = () => {
    successPattern();
    setIsBowlActive(true);
    audioSynthesizer.playHarmonicBell(bowlFrequency);
    setTimeout(() => setIsBowlActive(false), 2500);
  };

  // --- 9. Zen Water Pond Handlers ---
  const handleWaterTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    lightTap();
    audioSynthesizer.playWaterDrop(0.8 + Math.random() * 0.5);

    const newRipple = { id: Date.now(), x, y };
    setRipples((prev) => [...prev.slice(-8), newRipple]);
  };

  // 9 Fidget Toys Registry
  const TOYS = [
    { id: 'butter' as const, label: 'Butter Squish', emoji: '🧈', desc: 'ASMR Velvet Dough' },
    { id: 'bubble' as const, label: 'Bubble Wrap', emoji: '🫧', desc: 'Infinite Multi-Pop' },
    { id: 'keyboard' as const, label: 'Macropad', emoji: '⌨️', desc: '5 Switch Testers' },
    { id: 'popit' as const, label: 'Pop-It Mat', emoji: '🟣', desc: 'Silicone Snap-Back' },
    { id: 'magnetic' as const, label: 'Mag Slider', emoji: '🥢', desc: 'Haptic Clicker' },
    { id: 'spinner' as const, label: 'Gyro Spinner', emoji: '🔄', desc: 'High Inertia RPM' },
    { id: 'switches' as const, label: 'Switchboard', emoji: '🎚️', desc: 'Rocket Relays' },
    { id: 'bowl' as const, label: 'Singing Bowl', emoji: '🪷', desc: 'Solfeggio Resonance' },
    { id: 'water' as const, label: 'Zen Pond', emoji: '🌧️', desc: 'Fluid Rain Ripples' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-300 flex items-center justify-center border border-rose-500/30 shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                The Fidget Vault
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-rose-400 border border-rose-500/30">
                  9 Sensory Toys
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Tactile ASMR & nervous system grounding fidgets</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 9-Toy Responsive Grid Selector */}
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-1 my-3 flex-shrink-0">
          {TOYS.map((toy) => (
            <button
              key={toy.id}
              onClick={() => {
                lightTap();
                setActiveToy(toy.id);
              }}
              className={`p-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-center transition-all ${
                activeToy === toy.id
                  ? 'bg-slate-800 border-rose-500/50 text-rose-300 shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={toy.desc}
            >
              <span className="text-base">{toy.emoji}</span>
              <span className="text-[9px] font-semibold truncate w-full">{toy.label}</span>
            </button>
          ))}
        </div>

        {/* Active Toy Interactive Canvas */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-[300px] p-3 rounded-3xl bg-slate-950/80 border border-slate-800/90 relative overflow-hidden select-none">
          {/* =========================================================================
              1. BUTTER SQUISHY / VELVET DOUGH
             ========================================================================= */}
          {activeToy === 'butter' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <span className="font-semibold text-slate-300">🧈 ASMR Velvet Butter Squish</span>
                <div className="flex items-center gap-1">
                  {(['butter', 'matcha', 'cosmic', 'sakura'] as const).map((col) => (
                    <button
                      key={col}
                      onClick={() => setButterColor(col)}
                      className={`w-4 h-4 rounded-full border ${
                        col === 'butter'
                          ? 'bg-amber-300 border-amber-400'
                          : col === 'matcha'
                          ? 'bg-emerald-400 border-emerald-500'
                          : col === 'cosmic'
                          ? 'bg-indigo-400 border-indigo-500'
                          : 'bg-pink-300 border-pink-400'
                      } ${butterColor === col ? 'ring-2 ring-white scale-110' : 'opacity-70'}`}
                    />
                  ))}
                  <button
                    onClick={handleResetButter}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-200 ml-2"
                    title="Smooth out butter"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Interactive Butter Block */}
              <div
                ref={butterContainerRef}
                onPointerDown={handleButterPointerDown}
                className="relative w-64 h-48 rounded-[40px] cursor-pointer flex items-center justify-center shadow-2xl transition-transform duration-200 active:scale-95 touch-none overflow-hidden"
                style={{
                  background:
                    butterColor === 'butter'
                      ? 'radial-gradient(circle at 35% 35%, #fef08a, #eab308, #ca8a04)'
                      : butterColor === 'matcha'
                      ? 'radial-gradient(circle at 35% 35%, #a7f3d0, #10b981, #047857)'
                      : butterColor === 'cosmic'
                      ? 'radial-gradient(circle at 35% 35%, #c084fc, #7c3aed, #4c1d95)'
                      : 'radial-gradient(circle at 35% 35%, #fbcfe8, #f43f5e, #be123c)',
                  transform: `scale(${butterScale.scaleX}, ${butterScale.scaleY}) skewX(${butterScale.skewX}deg)`,
                  boxShadow: 'inset 0 10px 20px rgba(255,255,255,0.4), 0 20px 40px rgba(0,0,0,0.5)',
                }}
              >
                {/* Visual Thumbprint & Knife Dents */}
                {butterDents.map((dent) => (
                  <div
                    key={dent.id}
                    className="absolute rounded-full pointer-events-none animate-in zoom-in-50 duration-150"
                    style={{
                      left: dent.x - dent.size / 2,
                      top: dent.y - dent.size / 2,
                      width: dent.size,
                      height: dent.size,
                      background: 'radial-gradient(circle, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.05) 70%, transparent 100%)',
                      boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.3)',
                    }}
                  />
                ))}

                <span className="text-slate-950/60 text-xs font-bold pointer-events-none uppercase tracking-wider">
                  Tap / Squish Butter
                </span>
              </div>

              <span className="text-[11px] text-slate-400">
                {butterDents.length} thumb-squishes pressed • Pure sensory release
              </span>
            </div>
          )}

          {/* =========================================================================
              2. BUBBLE WRAP
             ========================================================================= */}
          {activeToy === 'bubble' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <div className="flex items-center gap-2">
                  <span>Sheet Style:</span>
                  {(['classic', 'jumbo', 'micro'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setBubbleType(t)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold uppercase ${
                        bubbleType === t ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-slate-500'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button onClick={handleResetBubbles} className="p-1 rounded-lg text-slate-400 hover:text-slate-200">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className={`grid gap-2 p-3 bg-slate-900/60 rounded-3xl border border-slate-800 shadow-inner ${
                  bubbleType === 'jumbo'
                    ? 'grid-cols-4'
                    : bubbleType === 'micro'
                    ? 'grid-cols-8'
                    : 'grid-cols-6'
                }`}
              >
                {Array.from({ length: bubbleType === 'jumbo' ? 12 : bubbleType === 'micro' ? 32 : 24 }, (_, i) => {
                  const isPopped = poppedBubbles.includes(i);
                  return (
                    <button
                      key={i}
                      onClick={() => handleBubblePop(i)}
                      className={`rounded-full transition-all active:scale-90 flex items-center justify-center ${
                        bubbleType === 'jumbo' ? 'w-12 h-12' : bubbleType === 'micro' ? 'w-6 h-6' : 'w-9 h-9'
                      } ${
                        isPopped
                          ? 'bg-slate-900 border border-slate-800/80 shadow-inner opacity-40 scale-95'
                          : 'bg-gradient-to-br from-sky-400/30 to-rose-400/20 border border-white/30 shadow-md hover:brightness-110'
                      }`}
                    >
                      <div className={`rounded-full ${isPopped ? 'w-1 h-1 bg-slate-700' : 'w-2 h-2 bg-white/40'}`} />
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] text-slate-400">
                {poppedBubbles.length} popped • Infinite pop & un-pop
              </span>
            </div>
          )}

          {/* =========================================================================
              3. MECHANICAL MACROPAD & SWITCH TESTER
             ========================================================================= */}
          {activeToy === 'keyboard' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'yellow', label: 'Milky Yellow (Thock)', color: 'text-amber-300' },
                    { id: 'blue', label: 'Cherry Blue (Clicky)', color: 'text-sky-300' },
                    { id: 'panda', label: 'Holy Panda (Tactile)', color: 'text-orange-300' },
                    { id: 'jade', label: 'Box Jade (Snappy)', color: 'text-emerald-300' },
                    { id: 'alpaca', label: 'Silent Alpaca (Muted)', color: 'text-pink-300' },
                  ].map((sw) => (
                    <button
                      key={sw.id}
                      onClick={() => setKeyType(sw.id as any)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold whitespace-nowrap ${
                        keyType === sw.id ? 'bg-slate-800 border border-slate-700 ' + sw.color : 'text-slate-500'
                      }`}
                    >
                      {sw.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8-Key Mechanical Macropad Layout */}
              <div className="grid grid-cols-4 gap-2.5 p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl">
                {['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F'].map((k) => (
                  <button
                    key={k}
                    onPointerDown={() => handleKeyboardClick(k)}
                    className={`w-12 h-12 rounded-2xl font-mono font-bold text-sm flex items-center justify-center border transition-all ${
                      activeKey === k
                        ? 'translate-y-1 bg-slate-800 border-amber-500 text-amber-300 shadow-inner'
                        : 'bg-gradient-to-b from-slate-800 to-slate-900 border-slate-700 text-slate-200 shadow-lg shadow-black/50 hover:border-slate-600'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <span className="text-[11px] text-slate-400 font-mono">
                {clickCount} mechanical clicks registered
              </span>
            </div>
          )}

          {/* =========================================================================
              4. SILICONE POP-IT SENSORY MAT
             ========================================================================= */}
          {activeToy === 'popit' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <span className="font-semibold text-slate-300">🟣 Silicone Pop-It Dimple Mat</span>
                <button
                  onClick={() => setPopItStates(new Array(16).fill(false))}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4x4 Silicone Mat */}
              <div className="grid grid-cols-4 gap-3 p-4 rounded-3xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 shadow-2xl">
                {popItStates.map((isPushed, idx) => {
                  const row = Math.floor(idx / 4);
                  const rowColors = [
                    'from-rose-500 to-pink-500',
                    'from-amber-500 to-orange-500',
                    'from-emerald-500 to-teal-500',
                    'from-sky-500 to-indigo-500',
                  ];
                  return (
                    <button
                      key={idx}
                      onClick={() => handlePopItToggle(idx)}
                      className={`w-11 h-11 rounded-full bg-gradient-to-br ${rowColors[row]} transition-all flex items-center justify-center shadow-lg active:scale-95 ${
                        isPushed
                          ? 'scale-90 opacity-70 shadow-inner ring-2 ring-black/40'
                          : 'scale-100 hover:brightness-110 shadow-md ring-2 ring-white/20'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-black/20 transition-all ${
                          isPushed ? 'scale-75 opacity-90' : 'scale-100 opacity-30'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] text-slate-400">
                Push dimples through • Flip & pop continuously
              </span>
            </div>
          )}

          {/* =========================================================================
              5. NEODYMIUM MAGNETIC SLIDER
             ========================================================================= */}
          {activeToy === 'magnetic' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <span className="text-xs font-semibold text-slate-300">🥢 Magnetic Slider & Haptic Clicker</span>

              {/* Slider Track */}
              <div className="w-24 h-56 bg-slate-900 border-2 border-slate-800 rounded-3xl p-2 flex flex-col justify-between items-center shadow-2xl relative">
                {/* 5 Stepped Grooves */}
                {[0, 1, 2, 3, 4].map((step) => (
                  <button
                    key={step}
                    onClick={() => handleMagneticStep(step)}
                    className={`w-16 h-8 rounded-xl border transition-all ${
                      sliderPosition === step
                        ? 'bg-gradient-to-r from-sky-500 to-teal-500 border-sky-400 shadow-lg shadow-sky-500/30 scale-105'
                        : 'bg-slate-950/80 border-slate-800 text-slate-600 hover:border-slate-700'
                    }`}
                  >
                    <div className="w-4 h-1 bg-slate-800 mx-auto rounded-full" />
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleMagneticStep(Math.max(0, sliderPosition - 1))}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs text-slate-200"
                >
                  ▲ Slide Up
                </button>
                <button
                  onClick={() => handleMagneticStep(Math.min(4, sliderPosition + 1))}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs text-slate-200"
                >
                  ▼ Slide Down
                </button>
              </div>
            </div>
          )}

          {/* =========================================================================
              6. GYRO SPINNER
             ========================================================================= */}
          {activeToy === 'spinner' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <span className="font-semibold text-slate-300">🔄 Precision Bearing Gyro Spinner</span>
                <span className="font-mono text-rose-400 font-bold">{spinnerRpm} RPM</span>
              </div>

              {/* Spinner Body */}
              <div
                onPointerDown={handleSpinnerPointerDown}
                onPointerMove={handleSpinnerPointerMove}
                onPointerUp={handleSpinnerPointerUp}
                className="w-44 h-44 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing relative touch-none select-none my-auto"
                style={{
                  transform: `rotate(${spinnerRotation}deg)`,
                  transition: isDraggingSpinner.current ? 'none' : 'transform 0.05s linear',
                }}
              >
                {/* 3 Prongs */}
                {[0, 120, 240].map((angle) => (
                  <div
                    key={angle}
                    className="absolute w-12 h-32 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 rounded-full border border-slate-600 shadow-xl flex items-start justify-center pt-2"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-amber-500 border border-white/30 shadow-inner" />
                  </div>
                ))}

                {/* Center Bearing */}
                <div className="w-14 h-14 rounded-full bg-slate-950 border-4 border-slate-700 shadow-2xl flex items-center justify-center z-10">
                  <div className="w-6 h-6 rounded-full bg-rose-500/40 border border-rose-500 flex items-center justify-center">
                    <Disc className="w-3.5 h-3.5 text-rose-300 animate-spin" />
                  </div>
                </div>
              </div>

              <button
                onClick={handleFlickSpinner}
                className="py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-semibold rounded-xl border border-rose-500/30"
              >
                ⚡ High-Speed Flick
              </button>
            </div>
          )}

          {/* =========================================================================
              7. CYBER SWITCHBOARD & ROCKET RELAYS
             ========================================================================= */}
          {activeToy === 'switches' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <span className="text-xs font-semibold text-slate-300">🎚️ Cyber Toggle & Switchboard</span>

              <div className="space-y-3 w-full max-w-xs">
                {/* Rocket Toggle with Safety Flip Cover */}
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-200 block">Rocket Launch Toggle</span>
                    <span className="text-[10px] text-slate-500">
                      {safetyCoverOpen ? 'Cover Open' : 'Cover Locked'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        lightTap();
                        setSafetyCoverOpen(!safetyCoverOpen);
                        audioSynthesizer.playMechanicalClick(safetyCoverOpen ? 'red' : 'blue');
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        safetyCoverOpen
                          ? 'bg-rose-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {safetyCoverOpen ? 'COVER UP' : 'OPEN COVER'}
                    </button>

                    <button
                      onClick={handleRocketToggle}
                      disabled={!safetyCoverOpen}
                      className={`w-8 h-8 rounded-full border transition-all ${
                        !safetyCoverOpen
                          ? 'opacity-40 bg-slate-800 border-slate-700'
                          : rocketSwitchOn
                          ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/50 scale-105'
                          : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      }`}
                    >
                      {rocketSwitchOn ? '⚡' : '○'}
                    </button>
                  </div>
                </div>

                {/* 6 Mini Rocker Toggles */}
                <div className="grid grid-cols-6 gap-1.5 p-3 bg-slate-900 rounded-2xl border border-slate-800">
                  {switches.map((isOn, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSwitchToggle(idx)}
                      className={`h-12 rounded-xl border flex flex-col items-center justify-between p-1 transition-all ${
                        isOn
                          ? 'bg-gradient-to-t from-sage-500/30 to-sage-500/10 border-sage-500/40 shadow-sm'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full ${isOn ? 'bg-sage-400 shadow-sm' : 'bg-slate-800'}`} />
                      <span className="text-[9px] font-mono font-bold text-slate-400">{isOn ? 'ON' : 'OFF'}</span>
                    </button>
                  ))}
                </div>
              </div>

              <span className="text-[11px] text-slate-500">Satisfying industrial click feedback</span>
            </div>
          )}

          {/* =========================================================================
              8. TIBETAN SINGING BOWL
             ========================================================================= */}
          {activeToy === 'bowl' && (
            <div className="w-full h-full flex flex-col items-center justify-between p-2">
              <div className="flex items-center justify-between w-full text-xs text-slate-400 px-2">
                <span className="font-semibold text-slate-300">🪷 Tibetan Singing Bowl</span>
                <div className="flex items-center gap-1">
                  {([432, 528, 639] as const).map((freq) => (
                    <button
                      key={freq}
                      onClick={() => setBowlFrequency(freq)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono ${
                        bowlFrequency === freq ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-500'
                      }`}
                    >
                      {freq}Hz
                    </button>
                  ))}
                </div>
              </div>

              {/* Singing Bowl Resonator */}
              <button
                onClick={handleStrikeBowl}
                className={`w-44 h-44 rounded-full border-4 transition-all flex items-center justify-center relative shadow-2xl active:scale-95 ${
                  isBowlActive
                    ? 'border-amber-400 bg-amber-500/20 shadow-amber-500/30 scale-105'
                    : 'border-amber-600/40 bg-gradient-to-br from-amber-950/60 to-slate-950 hover:border-amber-500/60'
                }`}
              >
                <div
                  className={`w-28 h-28 rounded-full border-2 border-amber-500/30 flex items-center justify-center transition-all ${
                    isBowlActive ? 'scale-125 opacity-100 animate-ping' : 'opacity-40'
                  }`}
                />
                <span className="absolute text-amber-300 text-xs font-bold pointer-events-none">
                  Strike Mallet 🪷
                </span>
              </button>

              <span className="text-[11px] text-slate-400">
                Continuous harmonic resonance & acoustic meditation
              </span>
            </div>
          )}

          {/* =========================================================================
              9. ZEN RAINDROP WATER POND
             ========================================================================= */}
          {activeToy === 'water' && (
            <div
              onPointerDown={handleWaterTap}
              className="w-full h-full flex flex-col items-center justify-between p-2 cursor-pointer touch-none relative"
            >
              <span className="text-xs font-semibold text-slate-300 pointer-events-none">
                🌧️ Zen Raindrop Ripple Pond (Tap to make waves)
              </span>

              {/* Fluid Ripples Canvas */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                {ripples.map((rip) => (
                  <div
                    key={rip.id}
                    className="absolute rounded-full border-2 border-sky-400/60 animate-ping duration-1000 pointer-events-none"
                    style={{
                      left: rip.x - 30,
                      top: rip.y - 30,
                      width: 60,
                      height: 60,
                    }}
                  />
                ))}
              </div>

              <span className="text-[11px] text-slate-400 pointer-events-none">
                Calming fluid ripples with natural water droplet splashes
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
