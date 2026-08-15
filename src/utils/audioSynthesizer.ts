import { BinauralMode, LofiTrack, SoundPack } from '../types';

export const LOFI_PLAYLIST: LofiTrack[] = [
  {
    id: 'gen-lofi',
    title: 'Warm Tape & Rhodes Chords',
    artist: 'Regulate Generative Engine',
    genre: 'Generative Lofi (Offline)',
    url: 'generative',
    isGenerative: true,
  },
  {
    id: 'stream-chillhop',
    title: 'Midnight Chillhop Radio',
    artist: 'Free Chill Stream',
    genre: 'Lofi Hip Hop',
    url: 'https://streams.ilovemusic.de/iloveradio17.mp3',
  },
  {
    id: 'stream-triphop',
    title: 'Downtempo & Trip Hop Sanctuary',
    artist: 'Trip Hop Lounge Radio',
    genre: 'Trip Hop',
    url: 'https://stream.laut.fm/triphop',
  },
  {
    id: 'stream-sleep',
    title: 'Rainy Night Study Beats',
    artist: 'Zeno Lofi Flow',
    genre: 'Downtempo',
    url: 'https://stream.zeno.fm/0r0xa792kwzuv',
  },
  {
    id: 'stream-jazzhop',
    title: 'Dusty Coffee Jazzhop',
    artist: 'Chillhop Live Stream',
    genre: 'Jazzhop',
    url: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
  },
];

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private brownNoiseSource: AudioBufferSourceNode | null = null;
  private brownNoiseGain: GainNode | null = null;
  private binauralLeftOsc: OscillatorNode | null = null;
  private binauralRightOsc: OscillatorNode | null = null;
  private binauralGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  // Vinyl Crackle
  private vinylSource: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;
  private isVinylActive: boolean = false;
  private vinylVolume: number = 0.25;

  // Rain Sound Generator
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private isRainActive: boolean = false;
  private rainVolume: number = 0.35;

  // Generative Lofi Engine
  private isGenerativeLofiPlaying: boolean = false;
  private generativeTimer: number | null = null;
  private generativeGain: GainNode | null = null;

  // HTML5 Audio Stream for web stations
  private audioElement: HTMLAudioElement | null = null;
  private currentTrackIndex: number = 0;
  private isStreamPlaying: boolean = false;
  private musicVolume: number = 0.6;

  private isBrownPlaying: boolean = false;
  private currentBinauralMode: BinauralMode = 'off';

  private brownVolume: number = 0.5;
  private binauralVolume: number = 0.3;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Brown Noise ---
  private createBrownNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized');

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, bufferSize, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let lastOut = 0.0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.5;
      }

      const fadeLen = Math.floor(sampleRate * 0.1);
      for (let i = 0; i < fadeLen; i++) {
        const ratio = i / fadeLen;
        data[i] = data[i] * ratio + data[bufferSize - fadeLen + i] * (1 - ratio);
      }
    }

    return buffer;
  }

  public setBrownVolume(vol: number) {
    this.brownVolume = Math.max(0, Math.min(1, vol));
    if (this.brownNoiseGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.brownNoiseGain.gain.cancelScheduledValues(now);
      this.brownNoiseGain.gain.setTargetAtTime(this.isBrownPlaying ? this.brownVolume : 0, now, 0.05);
    }
  }

  public startBrownNoise() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isBrownPlaying) return;

    try {
      const buffer = this.createBrownNoiseBuffer();
      this.brownNoiseSource = this.ctx.createBufferSource();
      this.brownNoiseSource.buffer = buffer;
      this.brownNoiseSource.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, this.ctx.currentTime);

      this.brownNoiseGain = this.ctx.createGain();
      this.brownNoiseGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.brownNoiseSource.connect(filter);
      filter.connect(this.brownNoiseGain);
      this.brownNoiseGain.connect(this.masterGain);

      this.brownNoiseSource.start();
      this.isBrownPlaying = true;

      const now = this.ctx.currentTime;
      this.brownNoiseGain.gain.setTargetAtTime(this.brownVolume, now, 0.1);
    } catch (err) {
      console.error('Failed to start Brown Noise:', err);
    }
  }

  public stopBrownNoise() {
    if (!this.isBrownPlaying || !this.ctx || !this.brownNoiseGain) return;

    const now = this.ctx.currentTime;
    this.brownNoiseGain.gain.cancelScheduledValues(now);
    this.brownNoiseGain.gain.setTargetAtTime(0.0001, now, 0.08);

    const source = this.brownNoiseSource;
    setTimeout(() => {
      try {
        source?.stop();
        source?.disconnect();
      } catch {}
    }, 300);

    this.isBrownPlaying = false;
  }

  // --- Binaural Beats ---
  public setBinauralVolume(vol: number) {
    this.binauralVolume = Math.max(0, Math.min(1, vol));
    if (this.binauralGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.binauralGain.gain.cancelScheduledValues(now);
      this.binauralGain.gain.setTargetAtTime(this.currentBinauralMode !== 'off' ? this.binauralVolume : 0, now, 0.05);
    }
  }

  public setBinauralMode(mode: BinauralMode) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (mode === this.currentBinauralMode) return;

    if (this.binauralGain && this.currentBinauralMode !== 'off') {
      const now = this.ctx.currentTime;
      this.binauralGain.gain.cancelScheduledValues(now);
      this.binauralGain.gain.setTargetAtTime(0.0001, now, 0.08);

      const oldLeft = this.binauralLeftOsc;
      const oldRight = this.binauralRightOsc;
      setTimeout(() => {
        try {
          oldLeft?.stop();
          oldLeft?.disconnect();
          oldRight?.stop();
          oldRight?.disconnect();
        } catch {}
      }, 250);
    }

    this.currentBinauralMode = mode;
    if (mode === 'off') return;

    let carrier = 200;
    let beatOffset = 40;

    if (mode === 'alpha_10hz') {
      carrier = 210;
      beatOffset = 10;
    } else if (mode === 'theta_6hz') {
      carrier = 200;
      beatOffset = 6;
    }

    try {
      const leftFreq = carrier;
      const rightFreq = carrier + beatOffset;

      const merger = this.ctx.createChannelMerger(2);

      this.binauralLeftOsc = this.ctx.createOscillator();
      this.binauralLeftOsc.type = 'sine';
      this.binauralLeftOsc.frequency.setValueAtTime(leftFreq, this.ctx.currentTime);

      this.binauralRightOsc = this.ctx.createOscillator();
      this.binauralRightOsc.type = 'sine';
      this.binauralRightOsc.frequency.setValueAtTime(rightFreq, this.ctx.currentTime);

      this.binauralLeftOsc.connect(merger, 0, 0);
      this.binauralRightOsc.connect(merger, 0, 1);

      this.binauralGain = this.ctx.createGain();
      this.binauralGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      merger.connect(this.binauralGain);
      this.binauralGain.connect(this.masterGain);

      this.binauralLeftOsc.start();
      this.binauralRightOsc.start();

      const now = this.ctx.currentTime;
      this.binauralGain.gain.setTargetAtTime(this.binauralVolume, now, 0.1);
    } catch (err) {
      console.error('Failed to start Binaural Beats:', err);
    }
  }

  // --- Vinyl Crackle Generator ---
  private createVinylCrackleBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized');
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        const isClick = Math.random() < 0.0004;
        const click = isClick ? (Math.random() * 2 - 1) * 0.8 : 0;
        const noise = (Math.random() * 2 - 1) * 0.015;
        data[i] = click + noise;
      }
    }
    return buffer;
  }

  public setVinylActive(active: boolean) {
    this.initContext();
    if (!this.ctx || !this.masterGain || active === this.isVinylActive) return;

    if (active) {
      try {
        const buffer = this.createVinylCrackleBuffer();
        this.vinylSource = this.ctx.createBufferSource();
        this.vinylSource.buffer = buffer;
        this.vinylSource.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(800, this.ctx.currentTime);

        this.vinylGain = this.ctx.createGain();
        this.vinylGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        this.vinylSource.connect(filter);
        filter.connect(this.vinylGain);
        this.vinylGain.connect(this.masterGain);

        this.vinylSource.start();
        this.isVinylActive = true;

        const now = this.ctx.currentTime;
        this.vinylGain.gain.setTargetAtTime(this.vinylVolume, now, 0.15);
      } catch (err) {
        console.error('Failed to start Vinyl crackle:', err);
      }
    } else {
      if (this.vinylGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.vinylGain.gain.setTargetAtTime(0.0001, now, 0.1);
        const src = this.vinylSource;
        setTimeout(() => {
          try {
            src?.stop();
            src?.disconnect();
          } catch {}
        }, 300);
      }
      this.isVinylActive = false;
    }
  }

  public setVinylVolume(vol: number) {
    this.vinylVolume = Math.max(0, Math.min(1, vol));
    if (this.vinylGain && this.ctx && this.isVinylActive) {
      const now = this.ctx.currentTime;
      this.vinylGain.gain.setTargetAtTime(this.vinylVolume, now, 0.05);
    }
  }

  // --- Rain Generator ---
  private createRainBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized');
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    let b0 = 0, b1 = 0, b2 = 0;
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Pink noise filter approximation
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        const pink = b0 + b1 + b2 + white * 0.5362;
        data[i] = pink * 0.12;
      }
    }
    return buffer;
  }

  public setRainActive(active: boolean) {
    this.initContext();
    if (!this.ctx || !this.masterGain || active === this.isRainActive) return;

    if (active) {
      try {
        const buffer = this.createRainBuffer();
        this.rainSource = this.ctx.createBufferSource();
        this.rainSource.buffer = buffer;
        this.rainSource.loop = true;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(1200, this.ctx.currentTime);
        bandpass.Q.setValueAtTime(0.7, this.ctx.currentTime);

        this.rainGain = this.ctx.createGain();
        this.rainGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        this.rainSource.connect(bandpass);
        bandpass.connect(this.rainGain);
        this.rainGain.connect(this.masterGain);

        this.rainSource.start();
        this.isRainActive = true;

        const now = this.ctx.currentTime;
        this.rainGain.gain.setTargetAtTime(this.rainVolume, now, 0.15);
      } catch (err) {
        console.error('Failed to start Rain sound:', err);
      }
    } else {
      if (this.rainGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.rainGain.gain.setTargetAtTime(0.0001, now, 0.1);
        const src = this.rainSource;
        setTimeout(() => {
          try {
            src?.stop();
            src?.disconnect();
          } catch {}
        }, 300);
      }
      this.isRainActive = false;
    }
  }

  public setRainVolume(vol: number) {
    this.rainVolume = Math.max(0, Math.min(1, vol));
    if (this.rainGain && this.ctx && this.isRainActive) {
      const now = this.ctx.currentTime;
      this.rainGain.gain.setTargetAtTime(this.rainVolume, now, 0.05);
    }
  }

  // --- Tactile Sensory Chime & Bubble Pop Synthesizers ---
  public playHarmonicBell(freq: number = 528) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Harmonic bell envelope
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.8);
  }

  public playBubblePop(pitch: number = 440) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 2.2, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Satisfying Mechanical Keyboard Click (Cherry MX Blue/Brown/Red simulation)
  public playMechanicalClick(switchType: 'blue' | 'brown' | 'red' = 'blue') {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.04, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.005));
    }
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = switchType === 'blue' ? 'highpass' : switchType === 'brown' ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(switchType === 'blue' ? 3200 : switchType === 'brown' ? 1400 : 800, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
  }

  // Heavy Rocker / Toggle Switch Flip
  public playSwitchFlip(state: boolean = true) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(state ? 480 : 360, now);
    osc.frequency.exponentialRampToValueAtTime(state ? 120 : 90, now + 0.04);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  // Rotary Gear / Gyro Ratchet Tick
  public playGearTick(speed: number = 1) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(1800 * speed, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.02);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.02);
  }

  // Elastic Slime / Stress Ball Squish
  public playSquish() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  // ASMR Velvet Butter Squish / Dough Deform
  public playButterSquish(intensity: number = 1.0) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(140 * intensity, now);
    osc1.frequency.exponentialRampToValueAtTime(65, now + 0.18);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(280 * intensity, now);
    osc2.frequency.exponentialRampToValueAtTime(95, now + 0.18);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.18);
    osc2.stop(now + 0.18);
  }

  // Neodymium Magnetic Slider Snap
  public playMagnetSnap(pitch: number = 1.0) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(850 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.035);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  // Silicone Pop-It Dimple Snap
  public playPopIt(pitch: number = 1.0) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(460 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.045);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  // Zen Water Droplet Splash
  public playWaterDrop(pitch: number = 1.0) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(1100 * pitch, now + 0.06);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // --- Tactile Micro-Acoustics Sound Pack Engine ---
  public playTapSound(soundPack: SoundPack = 'thock') {
    if (soundPack === 'muted') return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (soundPack === 'thock') {
      this.playMechanicalClick('brown');
    } else if (soundPack === 'marimba') {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (soundPack === 'crystal') {
      this.playHarmonicBell(880);
    } else if (soundPack === 'bubble') {
      this.playBubblePop(480);
    }
  }

  public playCheckboxSound(soundPack: SoundPack = 'thock', checked: boolean = true) {
    if (soundPack === 'muted') return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (soundPack === 'thock') {
      this.playMechanicalClick(checked ? 'blue' : 'red');
    } else if (soundPack === 'marimba') {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(checked ? 660 : 440, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (soundPack === 'crystal') {
      this.playHarmonicBell(checked ? 1056 : 528);
    } else if (soundPack === 'bubble') {
      this.playBubblePop(checked ? 600 : 380);
    }
  }

  public playCompleteSound(soundPack: SoundPack = 'thock') {
    if (soundPack === 'muted') return;
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    if (soundPack === 'marimba') {
      // 3-note ascending marimba chord (C5, E5, G5)
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } else if (soundPack === 'crystal') {
      // Celestial harmonic chime cascade (528Hz, 880Hz, 1320Hz)
      [528, 880, 1320].forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.09 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 1.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 1.2);
      });
    } else if (soundPack === 'bubble') {
      [400, 520, 680].forEach((pitch, idx) => {
        setTimeout(() => this.playBubblePop(pitch), idx * 70);
      });
    } else {
      // Thock multi-switch cascade
      [0, 60, 120].forEach((del) => {
        setTimeout(() => this.playMechanicalClick('blue'), del);
      });
    }
  }
  public playSingingBowl(freq: number = 432) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.76, now); // Metallic overtone

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 3.0);
    osc2.stop(now + 3.0);
  }

  // --- Generative Offline Lofi Engine ---
  private playChordNotes(freqs: number[], durationSecs: number) {
    if (!this.ctx || !this.generativeGain) return;

    const now = this.ctx.currentTime;

    freqs.forEach((freq) => {
      if (!this.ctx || !this.generativeGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(4.5 + Math.random() * 0.5, now);
      lfoGain.gain.setValueAtTime(1.5, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + durationSecs);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, now);

      const noteGain = this.ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.08, now + 0.1);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSecs);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.generativeGain);

      osc.start(now);
      osc.stop(now + durationSecs);
    });
  }

  public startGenerativeLofi() {
    this.initContext();
    if (!this.ctx || !this.masterGain || this.isGenerativeLofiPlaying) return;

    this.generativeGain = this.ctx.createGain();
    this.generativeGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
    this.generativeGain.connect(this.masterGain);

    this.isGenerativeLofiPlaying = true;

    const chords = [
      [146.83, 220.0, 277.18, 329.63, 440.0],
      [123.47, 185.0, 220.0, 277.18, 369.99],
      [164.81, 246.94, 293.66, 392.0, 493.88],
      [110.0, 220.0, 293.66, 329.63, 440.0],
    ];

    let chordIdx = 0;
    const chordDuration = 3.5;

    const playStep = () => {
      if (!this.isGenerativeLofiPlaying) return;
      this.playChordNotes(chords[chordIdx], chordDuration);
      chordIdx = (chordIdx + 1) % chords.length;
      this.generativeTimer = window.setTimeout(playStep, chordDuration * 1000);
    };

    playStep();
  }

  public stopGenerativeLofi() {
    this.isGenerativeLofiPlaying = false;
    if (this.generativeTimer) {
      clearTimeout(this.generativeTimer);
      this.generativeTimer = null;
    }
    if (this.generativeGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.generativeGain.gain.setTargetAtTime(0.0001, now, 0.1);
    }
  }

  // --- Lofi & Trip Hop Stream Audio Player ---
  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.audioElement) {
      this.audioElement.volume = this.musicVolume;
    }
    if (this.generativeGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.generativeGain.gain.setTargetAtTime(this.musicVolume, now, 0.05);
    }
  }

  public playTrack(trackIndex: number) {
    this.initContext();
    this.currentTrackIndex = (trackIndex + LOFI_PLAYLIST.length) % LOFI_PLAYLIST.length;
    const track = LOFI_PLAYLIST[this.currentTrackIndex];

    this.stopGenerativeLofi();
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }

    if (track.isGenerative) {
      this.startGenerativeLofi();
      this.isStreamPlaying = true;
    } else {
      if (!this.audioElement) {
        this.audioElement = new Audio();
        this.audioElement.crossOrigin = 'anonymous';
      }
      this.audioElement.src = track.url;
      this.audioElement.volume = this.musicVolume;
      this.audioElement.play().then(() => {
        this.isStreamPlaying = true;
      }).catch((err) => {
        console.warn('Audio streaming fallback to generative:', err);
        this.startGenerativeLofi();
        this.isStreamPlaying = true;
      });
    }
  }

  public toggleMusicPlay(targetIndex?: number) {
    if (this.isStreamPlaying || this.isGenerativeLofiPlaying) {
      this.pauseMusic();
    } else {
      this.playTrack(targetIndex ?? this.currentTrackIndex);
    }
  }

  public pauseMusic() {
    this.stopGenerativeLofi();
    if (this.audioElement) {
      this.audioElement.pause();
    }
    this.isStreamPlaying = false;
  }

  public nextTrack() {
    this.playTrack(this.currentTrackIndex + 1);
  }

  public prevTrack() {
    this.playTrack(this.currentTrackIndex - 1);
  }

  public getCurrentTrack(): LofiTrack {
    return LOFI_PLAYLIST[this.currentTrackIndex];
  }

  public getIsMusicPlaying(): boolean {
    return this.isStreamPlaying || this.isGenerativeLofiPlaying;
  }

  public stopAll() {
    this.stopBrownNoise();
    this.setBinauralMode('off');
    this.setVinylActive(false);
    this.setRainActive(false);
    this.pauseMusic();
  }

  public getIsBrownPlaying() {
    return this.isBrownPlaying;
  }

  public getBinauralMode() {
    return this.currentBinauralMode;
  }
}

export const audioSynthesizer = new AudioSynthesizer();
