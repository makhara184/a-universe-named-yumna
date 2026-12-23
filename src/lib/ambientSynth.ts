/**
 * A small generative ambient pad. It needs no audio file and starts only when
 * the visitor presses play (or enters through the opening button).
 */

const CHORDS: number[][] = [
  [146.83, 220.0, 329.63, 369.99], // D add9
  [123.47, 185.0, 293.66, 369.99], // Bm7
  [98.0, 146.83, 246.94, 369.99], // Gmaj7
  [110.0, 164.81, 246.94, 277.18] // A add9
];

const BELL_NOTES = [587.33, 659.25, 739.99, 880.0, 987.77];

interface Voice {
  carriers: OscillatorNode[];
  gain: GainNode;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

export class AmbientSynth {
  private ctx: AudioContext;
  private master: GainNode;
  private filter: BiquadFilterNode;
  private padBus: GainNode;
  private bellBus: GainNode;
  private voices: Voice[] = [];
  private chordIndex = 0;
  private volume = 0.5;
  private muted = false;
  private running = false;
  private chordTimer: number | null = null;
  private bellTimer: number | null = null;
  private lfos: OscillatorNode[] = [];

  constructor() {
    const Ctor = getAudioContextCtor();
    if (!Ctor) throw new Error('Web Audio is not supported');
    this.ctx = new Ctor();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.master.connect(this.ctx.destination);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 760;
    this.filter.Q.value = 0.6;
    this.filter.connect(this.master);

    this.padBus = this.ctx.createGain();
    this.padBus.gain.value = 0.42;
    this.padBus.connect(this.filter);

    this.bellBus = this.ctx.createGain();
    this.bellBus.gain.value = 0.7;
    this.bellBus.connect(this.filter);

    const chord = CHORDS[0];
    chord.forEach((frequency, index) => {
      const voiceGain = this.ctx.createGain();
      voiceGain.gain.value = 1;
      voiceGain.connect(this.padBus);

      const sine = this.ctx.createOscillator();
      sine.type = 'sine';
      sine.frequency.value = frequency;
      sine.detune.value = index % 2 === 0 ? -4 : 4;
      const sineGain = this.ctx.createGain();
      sineGain.gain.value = 0.105;
      sine.connect(sineGain).connect(voiceGain);
      sine.start();

      const shimmer = this.ctx.createOscillator();
      shimmer.type = 'triangle';
      shimmer.frequency.value = frequency * 2;
      shimmer.detune.value = index % 2 === 0 ? 3 : -3;
      const shimmerGain = this.ctx.createGain();
      shimmerGain.gain.value = 0.018;
      shimmer.connect(shimmerGain).connect(voiceGain);
      shimmer.start();

      this.voices.push({ carriers: [sine, shimmer], gain: voiceGain });
    });

    // Slow filter breathing
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 150;
    lfo.connect(lfoGain).connect(this.filter.frequency);
    lfo.start();
    this.lfos.push(lfo);
  }

  private applyGain(): void {
    const now = this.ctx.currentTime;
    const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.62);
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(target, now, 0.3);
  }

  setVolume(value: number): void {
    this.volume = Math.min(1, Math.max(0, value));
    this.applyGain();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGain();
  }

  async start(): Promise<void> {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.running) return;
    this.running = true;
    this.applyGain();
    this.chordTimer = window.setInterval(() => this.nextChord(), 14000);
    this.bellTimer = window.setInterval(() => this.playBell(), 5200);
    window.setTimeout(() => {
      if (this.running) this.playBell();
    }, 1800);
  }

  pause(): void {
    if (!this.running) return;
    this.running = false;
    if (this.chordTimer !== null) window.clearInterval(this.chordTimer);
    if (this.bellTimer !== null) window.clearInterval(this.bellTimer);
    this.chordTimer = null;
    this.bellTimer = null;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0.0001, now, 0.18);
    window.setTimeout(() => {
      if (!this.running && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => undefined);
      }
    }, 650);
  }

  private nextChord(): void {
    this.chordIndex = (this.chordIndex + 1) % CHORDS.length;
    const chord = CHORDS[this.chordIndex];
    const now = this.ctx.currentTime;
    this.voices.forEach((voice, index) => {
      const target = chord[index % chord.length];
      voice.carriers.forEach((osc, carrierIndex) => {
        const frequency = carrierIndex === 0 ? target : target * 2;
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setTargetAtTime(frequency, now, 1.4);
      });
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0.88 + Math.random() * 0.18, now, 2);
    });
  }

  private playBell(): void {
    if (!this.running || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const base = BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)];
      const octave = Math.random() > 0.6 ? 2 : 1;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = base * octave;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
      osc.connect(gain).connect(this.bellBus);
      osc.start(now);
      osc.stop(now + 5.7);
    } catch {
      // A missed bell is silent and harmless.
    }
  }

  dispose(): void {
    this.running = false;
    if (this.chordTimer !== null) window.clearInterval(this.chordTimer);
    if (this.bellTimer !== null) window.clearInterval(this.bellTimer);
    this.voices.forEach((voice) => voice.carriers.forEach((osc) => osc.stop()));
    this.lfos.forEach((lfo) => lfo.stop());
    void this.ctx.close().catch(() => undefined);
  }
}
