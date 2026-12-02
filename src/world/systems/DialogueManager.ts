// Manages dialogue state: typewriter reveal, per-character voice, mute, and dialogue actions.
import { SpeechManager, CharacterVoiceId } from '../../audio/speech';

export interface DialogueAction {
  label: string;
  onSelect: () => void;
  primary?: boolean;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  voice?: CharacterVoiceId;
  actions?: DialogueAction[];
}

type DialogueListener = (state: DialogueState) => void;

export interface DialogueState {
  open: boolean;
  speaker: string;
  voice: CharacterVoiceId;
  isSpeaking: boolean;
  text: string;
  displayed: string;
  voiceEnabled: boolean;
  actions: DialogueAction[];
}

class DialogueManagerClass {
  private state: DialogueState = {
    open: false,
    speaker: '',
    voice: 'narrator',
    isSpeaking: false,
    text: '',
    displayed: '',
    voiceEnabled: true,
    actions: [],
  };
  private listeners: Set<DialogueListener> = new Set();
  private typewriterTimer: ReturnType<typeof setInterval> | null = null;
  private charIndex = 0;

  subscribe(fn: DialogueListener) {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const fn of this.listeners) fn({ ...this.state });
  }

  setVoiceEnabled(v: boolean) {
    this.state.voiceEnabled = v;
    if (!v) {
      SpeechManager.stop();
      this.state.isSpeaking = false;
    }
    this.emit();
  }

  open(line: DialogueLine) {
    this.stopTypewriter();
    SpeechManager.stop();

    const voice: CharacterVoiceId = line.voice ?? 'narrator';
    this.state = {
      ...this.state,
      open: true,
      speaker: line.speaker,
      voice,
      isSpeaking: this.state.voiceEnabled,
      text: line.text,
      displayed: '',
      actions: line.actions ?? [],
    };
    this.emit();
    this.startTypewriter(line.text);

    if (this.state.voiceEnabled) {
      SpeechManager.speakWhenReady(line.text, {
        character: voice,
        onStart: () => {
          this.state.isSpeaking = true;
          this.emit();
        },
        onEnd: () => {
          this.state.isSpeaking = false;
          this.emit();
        },
      });
    }
  }

  skip() {
    this.stopTypewriter();
    this.state.displayed = this.state.text;
    this.emit();
  }

  close() {
    this.stopTypewriter();
    SpeechManager.stop();
    this.state = {
      ...this.state,
      open: false,
      speaker: '',
      voice: 'narrator',
      isSpeaking: false,
      text: '',
      displayed: '',
      actions: [],
    };
    this.emit();
  }

  replay() {
    const { speaker, text, voice, actions } = this.state;
    if (!text) return;
    this.open({ speaker, text, voice, actions });
  }

  private startTypewriter(text: string) {
    this.charIndex = 0;
    this.typewriterTimer = setInterval(() => {
      this.charIndex++;
      this.state.displayed = text.slice(0, this.charIndex);
      this.emit();
      if (this.charIndex >= text.length) this.stopTypewriter();
    }, 28);
  }

  private stopTypewriter() {
    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
  }
}

export const DialogueManager = new DialogueManagerClass();
