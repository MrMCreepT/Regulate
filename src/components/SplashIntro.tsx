import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wind } from 'lucide-react';
import { audioSynthesizer } from '../utils/audioSynthesizer';

interface SplashIntroProps {
  onComplete: () => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Play gentle harmonic entrance chime
    const timerAudio = setTimeout(() => {
      audioSynthesizer.playHarmonicBell(528);
    }, 400);

    // Auto dismiss after animation completes
    const timerDismiss = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 600);
    }, 2400);

    return () => {
      clearTimeout(timerAudio);
      clearTimeout(timerDismiss);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(10px)' }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center p-6 select-none overflow-hidden"
        >
          {/* Ambient Expanding Background Light Aura */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [0.8, 1.3, 1.1], opacity: [0.2, 0.5, 0.3] }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
            className="w-96 h-96 rounded-full bg-gradient-radial from-sage-500/30 via-lavender-500/20 to-transparent blur-3xl absolute pointer-events-none"
          />

          {/* Logo Mark Icon Container */}
          <motion.div
            initial={{ scale: 0, rotate: -25, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
              delay: 0.2,
            }}
            className="relative mb-6"
          >
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-sage-500 via-teal-400 to-lavender-500 p-0.5 shadow-2xl shadow-sage-500/25">
              <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center relative overflow-hidden">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 bg-gradient-to-tr from-sage-500/10 via-transparent to-lavender-500/10"
                />
                <Sparkles className="w-12 h-12 text-sage-400 stroke-[2.2] relative z-10" />
              </div>
            </div>

            {/* Pulsing kinetic ring */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
              className="absolute inset-0 rounded-3xl border-2 border-sage-400/50 pointer-events-none"
            />
          </motion.div>

          {/* App Title & Typographic entrance */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5, ease: 'easeOut' }}
            className="text-center space-y-2 z-10"
          >
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight flex items-center justify-center gap-2">
              <span>Regulate</span>
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="text-xs sm:text-sm text-slate-400 font-medium tracking-wide flex items-center justify-center gap-1.5"
            >
              <Wind className="w-3.5 h-3.5 text-sage-400" />
              <span>Shame-Free Executive Function Sanctuary</span>
            </motion.p>
          </motion.div>

          {/* Bottom gentle breath indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            transition={{ duration: 2, delay: 0.9 }}
            className="absolute bottom-12 text-[11px] font-mono text-slate-500"
          >
            Nervous system down-regulating...
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
