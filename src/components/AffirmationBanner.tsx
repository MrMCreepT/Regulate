import React from 'react';
import { Heart } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const AffirmationBanner: React.FC = () => {
  const { lastAffirmation } = useAppStore();

  if (!lastAffirmation) return null;

  return (
    <div className="w-full max-w-xl mx-auto px-4 mt-2 mb-4">
      <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3 flex items-center gap-2.5 text-xs text-slate-300 backdrop-blur-sm">
        <Heart className="w-3.5 h-3.5 text-sage-400 flex-shrink-0 fill-sage-400/20" />
        <p className="italic text-slate-300 leading-relaxed">{lastAffirmation}</p>
      </div>
    </div>
  );
};
