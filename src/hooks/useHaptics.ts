import { useCallback, useEffect, useState } from 'react';

export const useHaptics = () => {
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(typeof window !== 'undefined' && 'vibrate' in navigator);
  }, []);

  // Gentle short tap (20ms)
  const lightTap = useCallback(() => {
    if (isSupported) {
      try {
        navigator.vibrate(20);
      } catch {
        // Fallback silently
      }
    }
  }, [isSupported]);

  // Phase transition pulse (e.g. breathing cycle transition: 40ms)
  const phasePulse = useCallback(() => {
    if (isSupported) {
      try {
        navigator.vibrate([35, 30, 35]);
      } catch {
        // Fallback silently
      }
    }
  }, [isSupported]);

  // Completion celebratory gentle rhythm
  const successPattern = useCallback(() => {
    if (isSupported) {
      try {
        navigator.vibrate([40, 50, 40, 50, 80]);
      } catch {
        // Fallback silently
      }
    }
  }, [isSupported]);

  return {
    isSupported,
    lightTap,
    phasePulse,
    successPattern,
  };
};
