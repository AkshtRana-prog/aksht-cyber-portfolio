// Speech Synthesis wrapper with per-character voice tuning & Web Audio vocal fallback.
// Respects mute state, volume sliders, and browser autoplay rules.

import { AudioManager } from './proceduralAudio';

export type CharacterVoiceId = 'caretaker' | 'scientist' | 'narrator';

export interface SpeechOptions {
  character?: CharacterVoiceId;
  rate?: number;
  pitch?: number;
  volume?: number;
  voicePreference?: string[];
  onStart?: () => void;
  onEnd?: () => void;
}

const CHARACTER_PRESETS: Record<CharacterVoiceId, Required<Pick<SpeechOptions, 'rate' | 'pitch' | 'voicePreference'>>> = {
  caretaker: {
    rate: 0.80,
    pitch: 0.72,
    voicePreference: ['Daniel', 'George', 'David', 'Guy', 'Google UK English Male', 'English'],
  },
  scientist: {
    rate: 1.04,
    pitch: 1.14,
    voicePreference: ['Arthur', 'Alex', 'Aria', 'Samantha', 'Google US English', 'Google UK English Female', 'English'],
  },
  narrator: {
    rate: 0.94,
    pitch: 0.96,
    voicePreference: ['Google US English', 'Samantha', 'Daniel', 'English'],
  },
};

class SpeechManagerClass {
  private utterance: SpeechSynthesisUtterance | null = null;
  private muted = false;
  private supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  private cleanupAudioSub: (() => void) | null = null;

  constructor() {
    this.cleanupAudioSub = AudioManager.onMuteChange((m) => {
      this.setMuted(m);
    });
  }

  get isSupported() {
    return this.supported;
  }

  dispose() {
    this.cleanupAudioSub?.();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stop();
  }

  stop() {
    if (this.supported) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text: string, options: SpeechOptions = {}) {
    const character: CharacterVoiceId = options.character ?? 'narrator';
    if (this.muted || AudioManager.getMuted()) {
      options.onEnd?.();
      return;
    }

    const vols = AudioManager.getVolumes();
    const effectiveVol = Math.max(0.05, Math.min(1, (options.volume ?? 1) * vols.voice * vols.master));

    if (!this.supported) {
      options.onStart?.();
      AudioManager.playVoiceCadence(character, text);
      setTimeout(() => options.onEnd?.(), Math.min(2600, Math.max(600, text.length * 22)));
      return;
    }

    this.stop();
    const preset = CHARACTER_PRESETS[character];
    const voices = window.speechSynthesis.getVoices();

    if (voices.length === 0) {
      // Browser has no system voices loaded yet — synthesize character cadence seamlessly
      options.onStart?.();
      AudioManager.playVoiceCadence(character, text);
      setTimeout(() => options.onEnd?.(), Math.min(2400, Math.max(600, text.length * 20)));
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate ?? preset.rate;
    utterance.pitch = options.pitch ?? preset.pitch;
    utterance.volume = effectiveVol;

    const preferred = options.voicePreference ?? preset.voicePreference;
    let chosen: SpeechSynthesisVoice | null = null;
    for (const pref of preferred) {
      chosen = voices.find((v) => v.name.includes(pref)) ?? null;
      if (chosen) break;
    }
    if (!chosen) {
      chosen = voices.find((v) => v.lang.startsWith('en')) ?? voices[0];
    }
    if (chosen) utterance.voice = chosen;

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      options.onEnd?.();
    };

    utterance.onstart = () => options.onStart?.();
    utterance.onend = finish;
    utterance.onerror = () => {
      AudioManager.playVoiceCadence(character, text);
      setTimeout(finish, 900);
    };

    this.utterance = utterance;
    options.onStart?.();
    window.speechSynthesis.speak(utterance);
  }

  /** Speak once voices are loaded (some browsers load voices async) */
  speakWhenReady(text: string, options: SpeechOptions = {}) {
    if (!this.supported) {
      this.speak(text, options);
      return;
    }
    if (window.speechSynthesis.getVoices().length > 0) {
      this.speak(text, options);
    } else {
      // Speak immediately using vocal cadence / try async once voices populate
      let spoken = false;
      const timer = setTimeout(() => {
        if (!spoken) {
          spoken = true;
          this.speak(text, options);
        }
      }, 120);
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        if (!spoken) {
          clearTimeout(timer);
          spoken = true;
          this.speak(text, options);
        }
      };
    }
  }
}

export const SpeechManager = new SpeechManagerClass();
