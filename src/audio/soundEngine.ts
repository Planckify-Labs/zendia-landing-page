// Dual-layer sound architecture for Zendia's landing page:
// 1. Original composed ambient valley soundtracks (Dawn & Twilight) that crossfade smoothly
//    with the visitor's Light/Dark theme or sky atmosphere.
// 2. Real-time procedural Web Audio cues ported from Zendia's native onboarding engine
//    (Zendia/UI/Freya/src/ui/onboarding/sounds.rs) in C-major pentatonic (C5 D5 E5 G5 A5 C6).

export type SoundMode = 'n' | 'i' | 'v' | 'e' | 't' | 'l' | 'w';

const MODE_FREQ: Record<SoundMode, number> = {
  n: 523.25, // C5 : NORMAL
  i: 587.33, // D5 : INSERT
  v: 659.25, // E5 : VISUAL
  e: 783.99, // G5 : EXPLORER
  t: 880.0,  // A5 : TOOLBAR
  l: 1046.5, // C6 : LIBRARY
  w: 1174.66, // D6 : WINDOW
};

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export type PlaybackState = 'idle' | 'loading' | 'playing' | 'error';

type Listener = (state: PlaybackState) => void;

class ZendiaSoundEngine {
  private ctx: AudioContext | null = null;
  private filter: BiquadFilterNode | null = null;

  private dawnAudio: HTMLAudioElement | null = null;
  private nightAudio: HTMLAudioElement | null = null;
  private playbackState: PlaybackState = 'idle';
  private isDark = false;
  private fadeTimer: number | null = null;
  private listeners = new Set<Listener>();

  get playing(): boolean {
    return this.playbackState === 'playing';
  }

  get state(): PlaybackState {
    return this.playbackState;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const fn of this.listeners) fn(this.playbackState);
  }

  private ensureSfxContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    if (!this.ctx) {
      try {
        const ctx = new AudioCtx();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3400;
        filter.Q.value = 0.7;

        const master = ctx.createGain();
        master.gain.value = 0.22;

        filter.connect(master);
        master.connect(ctx.destination);

        this.ctx = ctx;
        this.filter = filter;
      } catch {
        return false;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx.state === 'running';
  }

  private ensureTracks() {
    if (typeof window === 'undefined') return;
    if (!this.dawnAudio) {
      this.dawnAudio = new Audio('/audio/zendia-dawn.mp3');
      this.dawnAudio.loop = true;
      this.dawnAudio.preload = 'none';
      this.dawnAudio.volume = 0;
    }
    if (!this.nightAudio) {
      this.nightAudio = new Audio('/audio/zendia-twilight.mp3');
      this.nightAudio.loop = true;
      this.nightAudio.preload = 'none';
      this.nightAudio.volume = 0;
    }
  }

  setTheme(dark: boolean) {
    this.isDark = dark;
    if (this.playbackState === 'playing') {
      this.crossfadeToActive(1100);
    }
  }

  async toggleMusic(): Promise<boolean> {
    if (this.playbackState === 'playing' || this.playbackState === 'loading') {
      this.stopMusic();
      return false;
    }
    return this.startMusic();
  }

  async startMusic(): Promise<boolean> {
    this.playbackState = 'loading';
    this.emit();
    this.ensureSfxContext();
    this.ensureTracks();
    if (!this.dawnAudio || !this.nightAudio) {
      this.playbackState = 'error';
      this.emit();
      return false;
    }

    try {
      const results = await Promise.allSettled([
        this.dawnAudio.play(),
        this.nightAudio.play(),
      ]);
      const anyOk = results.some((r) => r.status === 'fulfilled');
      if (!anyOk) throw new Error('Audio playback blocked');
      this.playbackState = 'playing';
      this.emit();
      this.playWelcomeChord();
      this.crossfadeToActive(1400);
      return true;
    } catch {
      this.playbackState = 'error';
      this.emit();
      window.setTimeout(() => {
        if (this.playbackState === 'error') {
          this.playbackState = 'idle';
          this.emit();
        }
      }, 3200);
      return false;
    }
  }

  stopMusic() {
    if (this.playbackState === 'idle') return;
    this.playbackState = 'idle';
    this.emit();
    this.fadeOutAll(600);
  }

  private crossfadeToActive(durationMs: number) {
    if (!this.dawnAudio || !this.nightAudio) return;
    if (this.fadeTimer) window.clearInterval(this.fadeTimer);

    const targetDawn = this.isDark ? 0 : 0.38;
    const targetNight = this.isDark ? 0.42 : 0;
    const startDawn = this.dawnAudio.volume;
    const startNight = this.nightAudio.volume;
    const startTime = performance.now();

    this.fadeTimer = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - startTime) / durationMs);
      const ease = p * p * (3 - 2 * p);
      if (this.dawnAudio) this.dawnAudio.volume = Math.max(0, Math.min(1, startDawn + (targetDawn - startDawn) * ease));
      if (this.nightAudio) this.nightAudio.volume = Math.max(0, Math.min(1, startNight + (targetNight - startNight) * ease));
      if (p >= 1 && this.fadeTimer) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 30);
  }

  private fadeOutAll(durationMs: number) {
    if (!this.dawnAudio || !this.nightAudio) return;
    if (this.fadeTimer) window.clearInterval(this.fadeTimer);

    const startDawn = this.dawnAudio.volume;
    const startNight = this.nightAudio.volume;
    const startTime = performance.now();

    this.fadeTimer = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - startTime) / durationMs);
      const ease = 1 - p * p;
      if (this.dawnAudio) this.dawnAudio.volume = Math.max(0, startDawn * ease);
      if (this.nightAudio) this.nightAudio.volume = Math.max(0, startNight * ease);
      if (p >= 1) {
        if (this.fadeTimer) window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        this.dawnAudio?.pause();
        this.nightAudio?.pause();
      }
    }, 30);
  }

  // Soft voice matching Zendia's sounds.rs sine + octave triangle shimmer + pitch glide
  private playTone(opts: {
    freq: number;
    startFreq?: number;
    delay?: number;
    duration?: number;
    gain?: number;
    harmonic?: number;
  }) {
    if (this.playbackState !== 'playing') return;
    if (!this.ensureSfxContext() || !this.ctx || !this.filter) return;

    const { freq, startFreq = freq, delay = 0, duration = 0.24, gain = 0.3, harmonic = 0.16 } = opts;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime + delay;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      env.connect(this.filter);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now);
      if (startFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(freq * 1.025, now + Math.min(0.055, duration * 0.35));
        osc.frequency.exponentialRampToValueAtTime(freq, now + Math.min(0.12, duration * 0.65));
      }
      osc.connect(env);
      osc.start(now);
      osc.stop(now + duration + 0.02);

      if (harmonic > 0) {
        const subEnv = ctx.createGain();
        subEnv.gain.setValueAtTime(0.0001, now);
        subEnv.gain.linearRampToValueAtTime(gain * harmonic, now + 0.008);
        subEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.72);
        subEnv.connect(this.filter);

        const over = ctx.createOscillator();
        over.type = 'triangle';
        over.frequency.setValueAtTime(freq * 2, now);
        over.connect(subEnv);
        over.start(now);
        over.stop(now + duration * 0.75 + 0.02);
      }
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  private playKnock(freq = 1400, gain = 0.08) {
    if (this.playbackState !== 'playing') return;
    if (!this.ensureSfxContext() || !this.ctx || !this.filter) return;
    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 0.028);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      osc.connect(env);
      env.connect(this.filter);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch {}
  }

  /** Cue::Start: unfolding C-major pentatonic chord bloom */
  playWelcomeChord() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone({ freq: f, startFreq: f * 0.96, delay: i * 0.055, duration: 0.48, gain: 0.22 - i * 0.02, harmonic: 0.18 });
    });
  }

  /** Mode switch plop in the mode's exact pentatonic pitch */
  playMode(mode: SoundMode) {
    const f = MODE_FREQ[mode] ?? MODE_FREQ.n;
    this.playTone({ freq: f, startFreq: f * 0.84, duration: 0.24, gain: 0.28, harmonic: 0.16 });
  }

  /** Ladder step (space switches, atmosphere switches) */
  playLadder(index: number) {
    const f = LADDER[Math.max(0, Math.min(LADDER.length - 1, index))];
    this.playTone({ freq: f, startFreq: f * 0.86, duration: 0.22, gain: 0.24, harmonic: 0.16 });
  }

  /** Tactile select / toggle knock + gentle tone */
  playSelect(positive = true) {
    this.playKnock(positive ? 1600 : 1050, 0.08);
    const f = positive ? 659.25 : 440.0;
    this.playTone({ freq: f, startFreq: positive ? f * 0.88 : f * 1.08, duration: 0.16, gain: 0.2, harmonic: 0.1 });
  }
}

export const soundEngine = new ZendiaSoundEngine();
