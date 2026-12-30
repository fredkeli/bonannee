/**
 * Procedural romantic piano & ambient pad synthesizer + sound effects engine
 * using Web Audio API. Zero external audio files required — works offline,
 * while seamlessly supporting custom MP3 URLs if configured by the user.
 */

class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;
  private mode: 'romantic' | 'celebration' = 'romantic';
  private chordTimer: number | null = null;
  private step = 0;
  private customAudioEl: HTMLAudioElement | null = null;
  private customUrl = '';
  private celebrationUrl = '';
  private lastStepTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setCustomUrls(romanticUrl?: string, celebrationUrl?: string) {
    this.customUrl = romanticUrl || '';
    this.celebrationUrl = celebrationUrl || '';
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(on: boolean): void {
    this.enabled = on;
    if (on) {
      this.ensureContext();
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  public setMode(mode: 'romantic' | 'celebration'): void {
    if (this.mode === mode) return;
    this.mode = mode;
    if (this.enabled) {
      this.stopMusic();
      this.startMusic();
    }
  }

  private startMusic(): void {
    this.stopMusic();
    const targetUrl = this.mode === 'celebration' ? this.celebrationUrl || this.customUrl : this.customUrl;
    if (targetUrl) {
      try {
        this.customAudioEl = new Audio(targetUrl);
        this.customAudioEl.loop = true;
        this.customAudioEl.volume = 0.35;
        this.customAudioEl.play().catch(() => this.startSynthLoop());
        return;
      } catch {
        // Fallback to synth
      }
    }
    this.startSynthLoop();
  }

  private startSynthLoop(): void {
    // Romantic felt-piano chord progression (Fmaj7 → Dm7 → Bbmaj7 → C6add9)
    const romanticChords = [
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 349.23, 440.0],
      [116.54, 174.61, 220.0, 293.66, 349.23],
      [130.81, 196.0, 261.63, 329.63, 392.0],
    ];
    // Shimmering festive New Year progression (Gmaj7 → Em7 → Cmaj7 → D9)
    const celebrationChords = [
      [196.0, 246.94, 293.66, 369.99, 493.88, 587.33],
      [164.81, 246.94, 293.66, 392.0, 493.88, 659.25],
      [130.81, 196.0, 246.94, 329.63, 392.0, 523.25],
      [146.83, 220.0, 293.66, 369.99, 440.0, 587.33],
    ];

    const playBar = () => {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;

      const chords = this.mode === 'celebration' ? celebrationChords : romanticChords;
      const chord = chords[this.step % chords.length];
      const now = ctx.currentTime;
      const barDur = this.mode === 'celebration' ? 3.4 : 4.6;

      // Soft warm strings pad
      chord.slice(0, 3).forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = this.mode === 'celebration' ? 1400 : 800;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(this.mode === 'celebration' ? 0.045 : 0.036, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + barDur + 0.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + barDur + 0.5);
      });

      // Delicate felt-piano arpeggio notes
      const noteSpacing = this.mode === 'celebration' ? 0.42 : 0.62;
      chord.forEach((freq, i) => {
        const t = now + i * noteSpacing;
        this.playPianoNote(freq * (i === chord.length - 1 ? 2 : 1), t, 2.2, this.mode === 'celebration' ? 0.095 : 0.075);
      });

      if (this.mode === 'celebration') {
        // Gentle champagne sparkle chimes
        this.playPianoNote(chord[chord.length - 1] * 2, now + 1.8, 1.8, 0.04);
      }

      this.step++;
      this.chordTimer = window.setTimeout(playBar, barDur * 1000);
    };

    playBar();
  }

  private playPianoNote(freq: number, startTime: number, duration: number, volume: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, startTime);
    filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);

    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.1);
    osc2.stop(startTime + duration + 0.1);
  }

  private stopMusic(): void {
    if (this.chordTimer !== null) {
      window.clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl = null;
    }
  }

  public playChime(pitch = 660): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.playPianoNote(pitch, now, 1.3, 0.12);
    this.playPianoNote(pitch * 1.25, now + 0.09, 1.5, 0.08);
    this.playPianoNote(pitch * 1.5, now + 0.18, 1.7, 0.06);
  }

  public playPageFlip(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const bufferSize = ctx.sampleRate * 0.18;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.25;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.value = 0.2;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  public playFireworkBurst(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.55;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.5);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Subtle sparkle chime
    this.playPianoNote(1046.5 + Math.random() * 440, now + 0.04, 0.9, 0.035);
  }

  public playFootstep(): void {
    if (!this.enabled) return;
    const t = performance.now();
    if (t - this.lastStepTime < 390) return;
    this.lastStepTime = t;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.055);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const museumAudio = new MuseumAudioEngine();
