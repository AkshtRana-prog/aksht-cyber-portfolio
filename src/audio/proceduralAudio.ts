// Web Audio API procedural sound generator.
// No external audio files required. All sounds, ambiences, and character voice cues are synthesised in code.
// Audio starts only after a user gesture (browser autoplay policy compliant).

import type { SceneName } from '../world/systems/SceneTransition';

export type SoundId =
  | 'ambient-swamp'
  | 'boat-creak'
  | 'door-creak'
  | 'door-pass'
  | 'ui-click'
  | 'ui-open'
  | 'ui-close'
  | 'lamp-toggle'
  | 'frog-ribbit'
  | 'portrait-chime'
  | 'pinboard-snap'
  | 'cert-chime'
  | 'cyber-scan'
  | 'page-turn'
  | 'quill-write'
  | 'lab-hum'
  | 'owl-hoot'
  | 'owl-flutter'
  | 'footstep'
  | 'footstep-wood'
  | 'footstep-mud'
  | 'footstep-tile'
  | 'dialogue-beep'
  | 'caretaker-cue'
  | 'scientist-cue';

class AudioManagerClass {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;

  private ambienceNode: AudioBufferSourceNode | null = null;
  private labHumNode: OscillatorNode | null = null;
  private ambientTimer: ReturnType<typeof setInterval> | null = null;
  private currentEnv: SceneName = 'swamp';

  private masterVolume = 0.72;
  private ambienceVolume = 0.52;
  private sfxVolume = 0.85;
  private voiceVolume = 1.0;
  private initialized = false;
  private muted = false;
  private onMuteListeners: Set<(muted: boolean) => void> = new Set();

  /** Must be called after a user gesture */
  init() {
    if (this.initialized) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    this.masterGain.connect(this.ctx.destination);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.ambienceVolume;
    this.ambienceGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.masterGain);

    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = this.voiceVolume;
    this.voiceGain.connect(this.masterGain);

    this.initialized = true;
  }

  get isInitialized() {
    return this.initialized;
  }

  onMuteChange(fn: (muted: boolean) => void) {
    this.onMuteListeners.add(fn);
    return () => this.onMuteListeners.delete(fn);
  }

  // ─── Dynamic Environment Ambience ────────────────────────────────────────

  startAmbience() {
    this.setEnvironment(this.currentEnv);
  }

  setEnvironment(env: SceneName) {
    this.currentEnv = env;
    if (!this.initialized || !this.ctx || !this.ambienceGain) return;

    this.stopAmbience();
    const ctx = this.ctx;
    const dur = 8;
    const sr = ctx.sampleRate;
    const buf = ctx.createBuffer(2, sr * dur, sr);

    const isSwamp = env === 'swamp';
    const isLab = env === 'laboratory';
    const gainLevel = isSwamp ? 0.08 : isLab ? 0.045 : 0.04;

    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * gainLevel;
      }
      for (let i = 1; i < data.length; i++) {
        data[i] = data[i - 1] * 0.982 + data[i] * 0.018;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isSwamp ? 520 : isLab ? 380 : 320;

    src.connect(filter);
    filter.connect(this.ambienceGain);
    src.start();
    this.ambienceNode = src;

    if (isLab) {
      this.startLabHum();
    } else {
      this.stopLabHum();
    }

    // Periodic tasteful environment life details (crickets, frogs, hearth crackle, server bleeps, clock ticks)
    this.ambientTimer = setInterval(() => {
      if (!this.initialized || !this.ctx || !this.ambienceGain || this.muted) return;
      if (this.currentEnv === 'swamp') {
        const r = Math.random();
        if (r < 0.45) this.cricketChirp(ctx, this.ambienceGain, 0.03);
        else if (r < 0.68) this.distantFrogCroak(ctx, this.ambienceGain, 0.045);
      } else if (this.currentEnv === 'entrance') {
        if (Math.random() < 0.55) this.tone(ctx, this.ambienceGain, 1180, 0.016, 0.025, 'triangle');
      } else if (this.currentEnv === 'archive') {
        if (Math.random() < 0.72) this.fireCrackle(ctx, this.ambienceGain, 0.045);
      } else if (this.currentEnv === 'laboratory') {
        if (Math.random() < 0.5) {
          this.tone(ctx, this.ambienceGain, 840 + Math.random() * 380, 0.018, 0.06, 'sine');
        }
      } else if (this.currentEnv === 'contact') {
        if (Math.random() < 0.28) this.owlHoot(ctx, this.ambienceGain, 0.06);
      }
    }, 1800);
  }

  stopAmbience() {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    try {
      this.ambienceNode?.stop();
    } catch {
      // ignore if already stopped
    }
    this.ambienceNode = null;
    this.stopLabHum();
  }

  startLabHum() {
    if (!this.initialized || !this.ctx || !this.ambienceGain) return;
    this.stopLabHum();
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 62;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.025;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 185;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambienceGain);
    osc.start();
    this.labHumNode = osc;
  }

  stopLabHum() {
    try {
      this.labHumNode?.stop();
    } catch {
      // ignore
    }
    this.labHumNode = null;
  }

  // ─── One-shot SFX ────────────────────────────────────────────────────────

  play(id: SoundId) {
    if (!this.initialized || !this.ctx || !this.sfxGain || this.muted) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const ctx = this.ctx;
    const dest = this.sfxGain;

    switch (id) {
      case 'ui-click':
        this.sweepTone(ctx, dest, 920, 580, 0.08, 0.045, 'sine');
        break;
      case 'ui-open':
        this.tone(ctx, dest, 523.25, 0.09, 0.14, 'sine');
        setTimeout(() => this.tone(ctx, dest, 783.99, 0.08, 0.16, 'sine'), 65);
        break;
      case 'ui-close':
        this.sweepTone(ctx, dest, 640, 410, 0.08, 0.1, 'sine');
        break;
      case 'door-creak':
        this.doorCreak(ctx, dest);
        break;
      case 'door-pass':
        this.sweepTone(ctx, dest, 340, 480, 0.055, 0.12, 'sine');
        this.footstepSurface(ctx, dest, 'wood');
        break;
      case 'lamp-toggle':
        this.tone(ctx, dest, 1280, 0.11, 0.04, 'triangle');
        this.frogRibbit(ctx, dest);
        break;
      case 'frog-ribbit':
        this.frogRibbit(ctx, dest);
        break;
      case 'portrait-chime':
        this.tone(ctx, dest, 440, 0.08, 0.22, 'sine');
        setTimeout(() => this.tone(ctx, dest, 659.25, 0.08, 0.26, 'sine'), 85);
        break;
      case 'pinboard-snap':
        this.noiseBurst(ctx, dest, 0.045, 1800, 0.14);
        this.tone(ctx, dest, 740, 0.06, 0.05, 'triangle');
        break;
      case 'cert-chime':
        this.tone(ctx, dest, 523.25, 0.08, 0.25, 'sine');
        setTimeout(() => this.tone(ctx, dest, 659.25, 0.08, 0.25, 'sine'), 75);
        setTimeout(() => this.tone(ctx, dest, 783.99, 0.09, 0.35, 'sine'), 150);
        break;
      case 'cyber-scan':
        this.sweepTone(ctx, dest, 720, 1460, 0.09, 0.11, 'sine');
        setTimeout(() => this.tone(ctx, dest, 1180, 0.06, 0.08, 'triangle'), 95);
        break;
      case 'page-turn':
        this.pageTurn(ctx, dest);
        break;
      case 'quill-write':
        this.noiseBurst(ctx, dest, 0.08, 2200, 0.11);
        setTimeout(() => this.tone(ctx, dest, 260, 0.08, 0.08, 'triangle'), 55);
        break;
      case 'owl-hoot':
        this.owlHoot(ctx, dest, 0.24);
        this.owlFlutter(ctx, dest);
        break;
      case 'owl-flutter':
        this.owlFlutter(ctx, dest);
        break;
      case 'dialogue-beep':
        this.tone(ctx, dest, 480, 0.045, 0.05, 'sine');
        break;
      case 'caretaker-cue':
        // Wooden staff thud + antique brass bell resonance
        this.sweepTone(ctx, dest, 140, 72, 0.16, 0.14, 'triangle');
        setTimeout(() => this.tone(ctx, dest, 330, 0.07, 0.28, 'sine'), 60);
        break;
      case 'scientist-cue':
        // Lab tablet scan chirp + analytical chord
        this.sweepTone(ctx, dest, 680, 1140, 0.08, 0.08, 'sine');
        setTimeout(() => this.tone(ctx, dest, 960, 0.07, 0.12, 'triangle'), 75);
        break;
      case 'footstep':
      case 'footstep-wood':
        this.footstepSurface(ctx, dest, 'wood');
        break;
      case 'footstep-mud':
        this.footstepSurface(ctx, dest, 'mud');
        break;
      case 'footstep-tile':
        this.footstepSurface(ctx, dest, 'tile');
        break;
      case 'boat-creak':
        this.doorCreak(ctx, dest, 0.24);
        setTimeout(() => this.noiseBurst(ctx, dest, 0.22, 520, 0.09), 90);
        break;
      default:
        break;
    }
  }

  /**
   * Procedural organic vocal cadence fallback (when browser TTS has no voices or is unavailable).
   * Uses gentle warm formant tones tailored to each character's pitch register.
   */
  playVoiceCadence(character: 'caretaker' | 'scientist' | 'narrator', text: string) {
    if (!this.initialized || !this.ctx || !this.voiceGain || this.muted) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();

    const ctx = this.ctx;
    const dest = this.voiceGain;
    const syllables = Math.min(10, Math.max(3, Math.floor(text.split(/\s+/).length * 0.6)));
    const baseFreq = character === 'caretaker' ? 118 : character === 'scientist' ? 215 : 165;
    const stepMs = character === 'caretaker' ? 145 : 105;

    for (let i = 0; i < syllables; i++) {
      const f = baseFreq + ((i * 29) % 45) - 18;
      setTimeout(() => {
        if (this.muted || !this.ctx || !this.voiceGain) return;
        this.sweepTone(
          ctx,
          dest,
          f,
          f * (i % 2 === 0 ? 1.08 : 0.92),
          0.07,
          0.085,
          character === 'scientist' ? 'triangle' : 'sine'
        );
      }, i * stepMs);
    }
  }

  // ─── Synth Primitives ────────────────────────────────────────────────────

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    vol: number,
    dur: number,
    type: OscillatorType = 'sine'
  ) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur);
  }

  private sweepTone(
    ctx: AudioContext,
    dest: AudioNode,
    startFreq: number,
    endFreq: number,
    vol: number,
    dur: number,
    type: OscillatorType = 'sine'
  ) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur);
  }

  private noiseBurst(ctx: AudioContext, dest: AudioNode, dur: number, bandFreq: number, vol: number) {
    const sr = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * dur));
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = bandFreq;
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
  }

  private doorCreak(ctx: AudioContext, dest: AudioNode, vol = 0.25) {
    // Latch click + wooden hinge pitch bend
    this.tone(ctx, dest, 180, vol * 0.45, 0.06, 'triangle');
    this.noiseBurst(ctx, dest, 0.48, 340, vol);
    this.sweepTone(ctx, dest, 220, 145, vol * 0.28, 0.35, 'sawtooth');
  }

  private frogRibbit(ctx: AudioContext, dest: AudioNode) {
    this.sweepTone(ctx, dest, 165, 315, 0.11, 0.075, 'sawtooth');
    setTimeout(() => this.sweepTone(ctx, dest, 195, 410, 0.12, 0.095, 'sawtooth'), 85);
  }

  private pageTurn(ctx: AudioContext, dest: AudioNode) {
    this.noiseBurst(ctx, dest, 0.075, 1900, 0.14);
    setTimeout(() => this.noiseBurst(ctx, dest, 0.09, 1350, 0.12), 70);
    setTimeout(() => this.tone(ctx, dest, 190, 0.06, 0.06, 'sine'), 130);
  }

  private owlHoot(ctx: AudioContext, dest: AudioNode, vol = 0.24) {
    // Classic nocturnal two-part call: "Hoo... hoooo-hooo"
    this.sweepTone(ctx, dest, 345, 285, vol, 0.24, 'sine');
    setTimeout(() => {
      if (this.muted) return;
      this.sweepTone(ctx, dest, 330, 225, vol * 0.9, 0.46, 'sine');
    }, 320);
  }

  private owlFlutter(ctx: AudioContext, dest: AudioNode) {
    this.noiseBurst(ctx, dest, 0.08, 720, 0.09);
    setTimeout(() => this.noiseBurst(ctx, dest, 0.08, 650, 0.07), 85);
  }

  private footstepSurface(ctx: AudioContext, dest: AudioNode, surface: 'wood' | 'mud' | 'tile') {
    const jitter = 0.9 + Math.random() * 0.2;
    if (surface === 'mud') {
      this.noiseBurst(ctx, dest, 0.11, 320 * jitter, 0.13);
      this.tone(ctx, dest, 95 * jitter, 0.07, 0.06, 'sine');
    } else if (surface === 'tile') {
      this.noiseBurst(ctx, dest, 0.055, 1250 * jitter, 0.09);
      this.tone(ctx, dest, 220 * jitter, 0.06, 0.04, 'triangle');
    } else {
      this.noiseBurst(ctx, dest, 0.075, 420 * jitter, 0.12);
      this.tone(ctx, dest, 135 * jitter, 0.08, 0.05, 'sine');
    }
  }

  private cricketChirp(ctx: AudioContext, dest: AudioNode, vol: number) {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        if (!this.muted) this.tone(ctx, dest, 4150 + i * 40, vol, 0.032, 'sine');
      }, i * 55);
    }
  }

  private distantFrogCroak(ctx: AudioContext, dest: AudioNode, vol: number) {
    this.sweepTone(ctx, dest, 130, 175, vol, 0.11, 'triangle');
  }

  private fireCrackle(ctx: AudioContext, dest: AudioNode, vol: number) {
    this.noiseBurst(ctx, dest, 0.035, 2400 + Math.random() * 1400, vol);
  }

  // ─── Volume Controls ─────────────────────────────────────────────────────

  setMasterVolume(v: number) {
    this.masterVolume = v;
    if (this.masterGain && !this.muted) this.masterGain.gain.value = v;
  }

  setAmbienceVolume(v: number) {
    this.ambienceVolume = v;
    if (this.ambienceGain) this.ambienceGain.gain.value = v;
  }

  setSfxVolume(v: number) {
    this.sfxVolume = v;
    if (this.sfxGain) this.sfxGain.gain.value = v;
  }

  setVoiceVolume(v: number) {
    this.voiceVolume = v;
    if (this.voiceGain) this.voiceGain.gain.value = v;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain) {
      this.masterGain.gain.value = m ? 0 : this.masterVolume;
    }
    this.onMuteListeners.forEach((fn) => fn(m));
  }

  getMuted() {
    return this.muted;
  }

  getVolumes() {
    return {
      master: this.masterVolume,
      ambience: this.ambienceVolume,
      sfx: this.sfxVolume,
      voice: this.voiceVolume,
    };
  }
}

// Singleton
export const AudioManager = new AudioManagerClass();
