import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BinauralMode, LofiTrack } from '../types';
import { audioSynthesizer, LOFI_PLAYLIST } from '../utils/audioSynthesizer';

interface AudioState {
  // Brown Noise
  isBrownNoiseActive: boolean;
  brownNoiseVolume: number;

  // Binaural Beats
  binauralMode: BinauralMode;
  binauralVolume: number;

  // Vinyl Crackle
  isVinylActive: boolean;
  vinylVolume: number;

  // Rain Sound Generator
  isRainActive: boolean;
  rainVolume: number;

  // Lofi & Trip Hop Media Player
  isMusicPlaying: boolean;
  musicVolume: number;
  currentTrackIndex: number;
  playlist: LofiTrack[];

  // Bar UI
  isAudioBarExpanded: boolean;

  // Actions
  toggleBrownNoise: () => void;
  setBrownNoiseVolume: (vol: number) => void;
  setBinauralMode: (mode: BinauralMode) => void;
  setBinauralVolume: (vol: number) => void;
  toggleVinyl: () => void;
  setVinylVolume: (vol: number) => void;
  toggleRain: () => void;
  setRainVolume: (vol: number) => void;
  toggleMusic: (trackIndex?: number) => void;
  setMusicVolume: (vol: number) => void;
  nextMusicTrack: () => void;
  prevMusicTrack: () => void;
  selectMusicTrack: (index: number) => void;
  setIsAudioBarExpanded: (expanded: boolean) => void;
  stopAllAudio: () => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      isBrownNoiseActive: false,
      brownNoiseVolume: 0.5,
      binauralMode: 'off',
      binauralVolume: 0.3,
      isVinylActive: false,
      vinylVolume: 0.25,
      isRainActive: false,
      rainVolume: 0.35,
      isMusicPlaying: false,
      musicVolume: 0.6,
      currentTrackIndex: 0,
      playlist: LOFI_PLAYLIST,
      isAudioBarExpanded: false,

      toggleBrownNoise: () => {
        const current = get().isBrownNoiseActive;
        if (current) {
          audioSynthesizer.stopBrownNoise();
          set({ isBrownNoiseActive: false });
        } else {
          audioSynthesizer.setBrownVolume(get().brownNoiseVolume);
          audioSynthesizer.startBrownNoise();
          set({ isBrownNoiseActive: true });
        }
      },

      setBrownNoiseVolume: (vol) => {
        const clamped = Math.max(0, Math.min(1, vol));
        audioSynthesizer.setBrownVolume(clamped);
        set({ brownNoiseVolume: clamped });
      },

      setBinauralMode: (mode) => {
        audioSynthesizer.setBinauralVolume(get().binauralVolume);
        audioSynthesizer.setBinauralMode(mode);
        set({ binauralMode: mode });
      },

      setBinauralVolume: (vol) => {
        const clamped = Math.max(0, Math.min(1, vol));
        audioSynthesizer.setBinauralVolume(clamped);
        set({ binauralVolume: clamped });
      },

      toggleVinyl: () => {
        const current = get().isVinylActive;
        audioSynthesizer.setVinylVolume(get().vinylVolume);
        audioSynthesizer.setVinylActive(!current);
        set({ isVinylActive: !current });
      },

      setVinylVolume: (vol) => {
        const clamped = Math.max(0, Math.min(1, vol));
        audioSynthesizer.setVinylVolume(clamped);
        set({ vinylVolume: clamped });
      },

      toggleRain: () => {
        const current = get().isRainActive;
        audioSynthesizer.setRainVolume(get().rainVolume);
        audioSynthesizer.setRainActive(!current);
        set({ isRainActive: !current });
      },

      setRainVolume: (vol) => {
        const clamped = Math.max(0, Math.min(1, vol));
        audioSynthesizer.setRainVolume(clamped);
        set({ rainVolume: clamped });
      },

      toggleMusic: (trackIndex) => {
        const { isMusicPlaying, currentTrackIndex, musicVolume } = get();
        audioSynthesizer.setMusicVolume(musicVolume);
        
        if (trackIndex !== undefined && trackIndex !== currentTrackIndex) {
          audioSynthesizer.playTrack(trackIndex);
          set({ isMusicPlaying: true, currentTrackIndex: trackIndex });
        } else if (isMusicPlaying) {
          audioSynthesizer.pauseMusic();
          set({ isMusicPlaying: false });
        } else {
          audioSynthesizer.playTrack(currentTrackIndex);
          set({ isMusicPlaying: true });
        }
      },

      setMusicVolume: (vol) => {
        const clamped = Math.max(0, Math.min(1, vol));
        audioSynthesizer.setMusicVolume(clamped);
        set({ musicVolume: clamped });
      },

      nextMusicTrack: () => {
        const { currentTrackIndex, playlist, musicVolume } = get();
        const nextIdx = (currentTrackIndex + 1) % playlist.length;
        audioSynthesizer.setMusicVolume(musicVolume);
        audioSynthesizer.playTrack(nextIdx);
        set({ currentTrackIndex: nextIdx, isMusicPlaying: true });
      },

      prevMusicTrack: () => {
        const { currentTrackIndex, playlist, musicVolume } = get();
        const prevIdx = (currentTrackIndex - 1 + playlist.length) % playlist.length;
        audioSynthesizer.setMusicVolume(musicVolume);
        audioSynthesizer.playTrack(prevIdx);
        set({ currentTrackIndex: prevIdx, isMusicPlaying: true });
      },

      selectMusicTrack: (index: number) => {
        const { musicVolume } = get();
        audioSynthesizer.setMusicVolume(musicVolume);
        audioSynthesizer.playTrack(index);
        set({ currentTrackIndex: index, isMusicPlaying: true });
      },

      setIsAudioBarExpanded: (expanded) => set({ isAudioBarExpanded: expanded }),

      stopAllAudio: () => {
        audioSynthesizer.stopAll();
        set({
          isBrownNoiseActive: false,
          binauralMode: 'off',
          isVinylActive: false,
          isRainActive: false,
          isMusicPlaying: false,
        });
      },
    }),
    {
      name: 'regulate_audio_store_v3',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        brownNoiseVolume: state.brownNoiseVolume,
        binauralVolume: state.binauralVolume,
        vinylVolume: state.vinylVolume,
        rainVolume: state.rainVolume,
        musicVolume: state.musicVolume,
        currentTrackIndex: state.currentTrackIndex,
      }),
    }
  )
);
