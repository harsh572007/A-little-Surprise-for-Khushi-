/**
 * Lightweight Web Audio API sound effects synthesizer.
 * Runs completely independently from the BGM / Voice Note channel
 * and respects global SFX mute preferences.
 */

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public unlock() {
    this.ensureContext();
  }

  private playTone(
    freq: number,
    duration: number,
    options?: {
      type?: OscillatorType;
      gain?: number;
      delay?: number;
      slideTo?: number;
    },
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + (options?.delay ?? 0);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = options?.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (options?.slideTo) {
      osc.frequency.exponentialRampToValueAtTime(options.slideTo, now + duration);
    }

    const peak = options?.gain ?? 0.08;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(peak, now + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSnip() {
    // Crisp metallic scissor snip
    this.playTone(980, 0.08, { type: 'triangle', gain: 0.09, slideTo: 420 });
    this.playTone(1480, 0.07, { type: 'sine', gain: 0.06, delay: 0.03, slideTo: 680 });
  }

  public playCelebration() {
    // Ascending joyous chime + gentle warm applause-like sparkle
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.35, { type: 'triangle', gain: 0.07, delay: i * 0.075 });
    });
    this.playApplauseBurst();
  }

  private playApplauseBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.9);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Modulated filtered noise burst resembling soft celebratory applause/shimmer
      const env = Math.sin((i / bufferSize) * Math.PI);
      const clapPulse = 0.45 + 0.55 * Math.abs(Math.sin(i / 750));
      data[i] = (Math.random() * 2 - 1) * env * clapPulse * 0.16;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.25;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  public playCandleBlow() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = 1 - i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.2);

    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.playTone(620, 0.14, { type: 'sine', gain: 0.04, delay: 0.05, slideTo: 840 });
  }

  public playCakeSlice() {
    this.playTone(440, 0.16, { type: 'sine', gain: 0.06, slideTo: 587.33 });
    this.playTone(659.25, 0.28, { type: 'triangle', gain: 0.07, delay: 0.1 });
    this.playTone(880, 0.32, { type: 'sine', gain: 0.06, delay: 0.18 });
  }

  public playSparkle() {
    [784, 987.77, 1174.66, 1567.98].forEach((freq, idx) => {
      this.playTone(freq, 0.22, { type: 'sine', gain: 0.05, delay: idx * 0.055 });
    });
  }

  public playPop() {
    this.playTone(420, 0.1, { type: 'sine', gain: 0.07, slideTo: 720 });
  }

  public playEnvelopeOpen() {
    this.playTone(392, 0.18, { type: 'triangle', gain: 0.06 });
    this.playTone(523.25, 0.22, { type: 'triangle', gain: 0.06, delay: 0.08 });
    this.playTone(659.25, 0.3, { type: 'sine', gain: 0.05, delay: 0.16 });
  }

  public playDoorClose() {
    this.playTone(392, 0.45, { type: 'sine', gain: 0.06, slideTo: 261.63 });
    this.playTone(261.63, 0.65, { type: 'triangle', gain: 0.05, delay: 0.2 });
  }

  public playKnock() {
    // Warm hollow gift-box knock (thump + playful wooden resonance)
    this.playTone(170, 0.09, { type: 'triangle', gain: 0.14, slideTo: 92 });
    this.playTone(320, 0.07, { type: 'sine', gain: 0.08, delay: 0.02, slideTo: 180 });
  }

  public playTeddyBoing() {
    // Bouncy spring jump + joyful arrival chime
    this.playTone(240, 0.24, { type: 'sine', gain: 0.11, slideTo: 680 });
    this.playTone(523.25, 0.22, { type: 'triangle', gain: 0.08, delay: 0.12 });
    this.playTone(783.99, 0.28, { type: 'triangle', gain: 0.08, delay: 0.2 });
    this.playTone(1046.5, 0.36, { type: 'sine', gain: 0.07, delay: 0.28 });
  }

  public playGiggle() {
    // Light, cheerful squeak-chime when petting/booping teddy
    [587.33, 783.99, 987.77].forEach((freq, idx) => {
      this.playTone(freq, 0.11, { type: 'sine', gain: 0.07, delay: idx * 0.06, slideTo: freq * 1.15 });
    });
  }
}

export const soundEffects = new SoundEffectsEngine();
