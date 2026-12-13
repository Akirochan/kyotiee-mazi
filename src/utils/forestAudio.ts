// Gentle synthesized forest music box & cozy UI feedback using Web Audio API

export type BuiltInMelody = 'lullaby' | 'chimes';

class ForestAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private step = 0;
  private playingMelody: BuiltInMelody | null = null;
  private volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.45;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.06);
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType, gainAmt: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainAmt, start + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(start);
    osc.stop(start + duration + 0.04);
  }

  startMelody(melody: BuiltInMelody) {
    this.stopMelody();
    this.ensureContext();
    this.playingMelody = melody;
    this.step = 0;

    // F major pentatonic / maj7 music box notes (warm & tender)
    const lullabyNotes = [
      349.23, 440.0, 523.25, 659.25,
      587.33, 523.25, 440.0, 392.0,
      349.23, 440.0, 523.25, 698.46,
      659.25, 587.33, 523.25, 440.0,
    ];
    const lullabyBass = [174.61, 146.83, 196.0, 130.81];

    // D major 9th gentle forest wind chimes
    const chimeNotes = [
      587.33, 739.99, 880.0, 659.25,
      587.33, 987.77, 880.0, 739.99,
      659.25, 739.99, 880.0, 1174.66,
    ];

    const intervalMs = melody === 'lullaby' ? 680 : 880;

    const tick = () => {
      if (this.playingMelody !== melody) return;

      if (melody === 'lullaby') {
        const note = lullabyNotes[this.step % lullabyNotes.length];
        this.playTone(note, 1.5, 'sine', 0.28);
        this.playTone(note * 2, 0.75, 'triangle', 0.045, 0.01);

        if (this.step % 4 === 0) {
          const bass = lullabyBass[Math.floor(this.step / 4) % lullabyBass.length];
          this.playTone(bass, 2.4, 'sine', 0.18);
        }
      } else {
        const note = chimeNotes[this.step % chimeNotes.length];
        this.playTone(note, 2.1, 'sine', 0.19);
        if (this.step % 3 === 0) {
          this.playTone(note * 0.5, 2.8, 'sine', 0.14, 0.06);
        }
      }

      this.step += 1;
    };

    tick();
    this.loopTimer = window.setInterval(tick, intervalMs);
  }

  stopMelody() {
    this.playingMelody = null;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  playFireflyChime() {
    this.playTone(783.99, 0.45, 'sine', 0.16);
    this.playTone(1046.5, 0.55, 'sine', 0.14, 0.08);
  }

  playHopPop() {
    this.playTone(440, 0.14, 'sine', 0.12);
    this.playTone(587.33, 0.18, 'sine', 0.1, 0.04);
  }

  playHugChord() {
    [349.23, 440.0, 523.25, 659.25].forEach((n, idx) => {
      this.playTone(n, 1.4, 'sine', 0.15, idx * 0.07);
    });
  }
}

export const forestAudio = new ForestAudioEngine();
