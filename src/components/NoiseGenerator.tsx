import React, { useState } from 'react';
import {
  Waves,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Radio,
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Disc,
  Volume2,
  Headphones
} from 'lucide-react';
import { useAudioStore } from '../store/useAudioStore';
import { BinauralMode } from '../types';
import { useHaptics } from '../hooks/useHaptics';

export const NoiseGenerator: React.FC = () => {
  const {
    isBrownNoiseActive,
    brownNoiseVolume,
    binauralMode,
    binauralVolume,
    isVinylActive,
    vinylVolume,
    isRainActive,
    rainVolume,
    isMusicPlaying,
    musicVolume,
    currentTrackIndex,
    playlist,
    isAudioBarExpanded,
    toggleBrownNoise,
    setBrownNoiseVolume,
    setBinauralMode,
    setBinauralVolume,
    toggleVinyl,
    setVinylVolume,
    toggleRain,
    setRainVolume,
    toggleMusic,
    setMusicVolume,
    nextMusicTrack,
    prevMusicTrack,
    selectMusicTrack,
    setIsAudioBarExpanded,
    stopAllAudio,
  } = useAudioStore();

  const [activeTab, setActiveTab] = useState<'music' | 'noise' | 'binaural'>('music');
  const { lightTap } = useHaptics();

  const isAnyAudioActive = isBrownNoiseActive || binauralMode !== 'off' || isVinylActive || isMusicPlaying;
  const currentTrack = playlist[currentTrackIndex] || playlist[0];

  const binauralOptions: { mode: BinauralMode; label: string; sub: string }[] = [
    { mode: 'off', label: 'Off', sub: 'Muted' },
    { mode: 'gamma_40hz', label: '40Hz Gamma', sub: 'Focus & Memory' },
    { mode: 'alpha_10hz', label: '10Hz Alpha', sub: 'Calm Flow' },
    { mode: 'theta_6hz', label: '6Hz Theta', sub: 'Deep Rest' },
  ];

  if (!isAudioBarExpanded && !isAnyAudioActive) {
    return null;
  }

  return (
    <div className="fixed bottom-24 left-4 right-4 max-w-md mx-auto z-40 animate-in slide-in-from-bottom-3 duration-300">
      <div className="bg-slate-900/95 border border-slate-700/90 rounded-3xl p-3.5 shadow-2xl backdrop-blur-xl transition-all">
        {/* Floating Mini Bar Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border transition-all ${
              isMusicPlaying
                ? 'bg-lavender-500/20 text-lavender-300 border-lavender-500/30'
                : isAnyAudioActive
                ? 'bg-sage-500/20 text-sage-300 border-sage-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {isMusicPlaying ? (
                <Disc className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
              ) : (
                <Waves className={`w-4 h-4 ${isAnyAudioActive ? 'animate-pulse' : ''}`} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-slate-100 flex items-center gap-2 truncate">
                {isMusicPlaying ? currentTrack.title : 'Sound Sanctuary'}
                {isAnyAudioActive && (
                  <span className="w-2 h-2 rounded-full bg-sage-400 animate-ping flex-shrink-0" />
                )}
              </h4>
              <p className="text-[10px] text-slate-400 truncate">
                {isMusicPlaying ? `${currentTrack.genre} • ${currentTrack.artist}` : 'Lofi Beats, Brown Noise & Binaural Waves'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Quick Media Controls in header */}
            <button
              onClick={() => {
                lightTap();
                toggleMusic();
              }}
              className={`p-2 rounded-xl transition-colors ${
                isMusicPlaying
                  ? 'bg-lavender-500 text-slate-950 hover:bg-lavender-400'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title={isMusicPlaying ? 'Pause Music' : 'Play Lo-Fi Music'}
            >
              {isMusicPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>

            {isAnyAudioActive && (
              <button
                onClick={() => {
                  lightTap();
                  stopAllAudio();
                }}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium border border-slate-700 transition-colors hidden xs:block"
                title="Mute all sound"
              >
                Mute All
              </button>
            )}

            <button
              onClick={() => setIsAudioBarExpanded(!isAudioBarExpanded)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              aria-label={isAudioBarExpanded ? 'Collapse sound bar' : 'Expand sound bar'}
            >
              {isAudioBarExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expanded Sound & Music Studio */}
        {isAudioBarExpanded && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3.5">
            {/* Section Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800/80">
              <button
                onClick={() => {
                  lightTap();
                  setActiveTab('music');
                }}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'music'
                    ? 'bg-slate-800 text-lavender-300 border border-lavender-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>Lo-Fi / Trip Hop</span>
              </button>
              <button
                onClick={() => {
                  lightTap();
                  setActiveTab('noise');
                }}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'noise'
                    ? 'bg-slate-800 text-sage-300 border border-sage-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Brown Noise</span>
              </button>
              <button
                onClick={() => {
                  lightTap();
                  setActiveTab('binaural');
                }}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'binaural'
                    ? 'bg-slate-800 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Binaural</span>
              </button>
            </div>

            {/* TAB 1: LOFI & TRIP HOP PLAYER */}
            {activeTab === 'music' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                {/* Now Playing Banner with Media Controls */}
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-lavender-400 block">
                        {currentTrack.genre}
                      </span>
                      <h4 className="text-xs font-bold text-slate-100">{currentTrack.title}</h4>
                      <p className="text-[11px] text-slate-400">{currentTrack.artist}</p>
                    </div>

                    {/* Playback Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          lightTap();
                          prevMusicTrack();
                        }}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                        title="Previous station"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          lightTap();
                          toggleMusic();
                        }}
                        className={`p-2.5 rounded-xl font-semibold flex items-center justify-center transition-all ${
                          isMusicPlaying
                            ? 'bg-lavender-500 text-slate-950 shadow-md shadow-lavender-500/25 hover:bg-lavender-400'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                        }`}
                      >
                        {isMusicPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          lightTap();
                          nextMusicTrack();
                        }}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                        title="Next station"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Volume Slider */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-900">
                    <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={musicVolume}
                      onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                      className="flex-1 accent-lavender-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-slate-400 w-8 text-right">
                      {Math.round(musicVolume * 100)}%
                    </span>
                  </div>
                </div>

                {/* Playlist Station Chips */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-slate-400 pl-1">Select Channel:</span>
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-1.5">
                    {playlist.map((track, idx) => {
                      const isSelected = currentTrackIndex === idx;
                      return (
                        <button
                          key={track.id}
                          onClick={() => {
                            lightTap();
                            selectMusicTrack(idx);
                          }}
                          className={`p-2 rounded-xl text-left border transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-lavender-500/20 border-lavender-500/40 text-lavender-200'
                              : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <div className="min-w-0 pr-1">
                            <div className="text-[11px] font-semibold truncate">{track.title}</div>
                            <div className="text-[9px] text-slate-500 truncate">{track.genre}</div>
                          </div>
                          {isSelected && isMusicPlaying && (
                            <span className="w-1.5 h-1.5 rounded-full bg-lavender-400 animate-pulse flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vinyl Texture & Crackle Layer (Can be mixed over any music/noise!) */}
                <div className="p-2.5 rounded-2xl bg-slate-950/50 border border-slate-800/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        lightTap();
                        toggleVinyl();
                      }}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                        isVinylActive
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      <Disc className="w-3 h-3" />
                      <span>Vinyl Crackle {isVinylActive ? 'ON' : 'OFF'}</span>
                    </button>
                    <span className="text-[10px] text-slate-500 hidden sm:inline">Lo-Fi tape dust</span>
                  </div>

                  {isVinylActive && (
                    <div className="flex items-center gap-1.5 flex-1 max-w-[120px]">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={vinylVolume}
                        onChange={(e) => setVinylVolume(parseFloat(e.target.value))}
                        className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: BROWN NOISE & RAIN GENERATOR */}
            {activeTab === 'noise' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                {/* Brown Noise */}
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          lightTap();
                          toggleBrownNoise();
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          isBrownNoiseActive
                            ? 'bg-sage-500 text-slate-950 shadow-md shadow-sage-500/20'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                        }`}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>Brown Noise {isBrownNoiseActive ? 'ACTIVE' : 'MUTED'}</span>
                      </button>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {Math.round(brownNoiseVolume * 100)}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={brownNoiseVolume}
                    onChange={(e) => setBrownNoiseVolume(parseFloat(e.target.value))}
                    className="w-full accent-sage-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Rain Sound */}
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          lightTap();
                          toggleRain();
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          isRainActive
                            ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                        }`}
                      >
                        <Waves className="w-3.5 h-3.5" />
                        <span>Gentle Rain {isRainActive ? 'ACTIVE' : 'MUTED'}</span>
                      </button>
                      <span className="text-[11px] text-slate-400 hidden xs:inline">Pink noise rain filter</span>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {Math.round(rainVolume * 100)}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={rainVolume}
                    onChange={(e) => setRainVolume(parseFloat(e.target.value))}
                    className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: BINAURAL BEATS */}
            {activeTab === 'binaural' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Brainwave Entrainment
                    </span>
                    {binauralMode !== 'off' && (
                      <span className="text-xs font-mono text-slate-400">
                        {Math.round(binauralVolume * 100)}%
                      </span>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-400">
                    Stereo frequency differential stimulates specific EEG brainwave states (Headphones recommended).
                  </p>

                  {/* Mode Selectors */}
                  <div className="grid grid-cols-2 xs:grid-cols-4 gap-1.5">
                    {binauralOptions.map((opt) => {
                      const isSelected = binauralMode === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          onClick={() => {
                            lightTap();
                            setBinauralMode(opt.mode);
                          }}
                          className={`p-2 rounded-xl text-left border transition-all ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-200 shadow-sm'
                              : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                          <div className="text-[9px] text-slate-500 leading-tight mt-0.5">{opt.sub}</div>
                        </button>
                      );
                    })}
                  </div>

                  {binauralMode !== 'off' && (
                    <div className="pt-1">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={binauralVolume}
                        onChange={(e) => setBinauralVolume(parseFloat(e.target.value))}
                        className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
