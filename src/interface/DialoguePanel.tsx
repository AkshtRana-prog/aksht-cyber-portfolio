import { useEffect, useState } from 'react';
import { DialogueManager, DialogueState } from '../world/systems/DialogueManager';
import { AudioManager } from '../audio/proceduralAudio';

export default function DialoguePanel() {
  const [state, setState] = useState<DialogueState>({
    open: false,
    speaker: '',
    voice: 'narrator',
    isSpeaking: false,
    text: '',
    displayed: '',
    voiceEnabled: true,
    actions: [],
  });

  useEffect(() => DialogueManager.subscribe(setState), []);

  if (!state.open) return null;

  const unfinished = state.displayed.length < state.text.length;

  return (
    <div className="dialogue-panel" role="dialog" aria-label="Character dialogue">
      <div className="dialogue-inner">
        <div className="dialogue-speaker">
          <span>{state.speaker}</span>
          {state.isSpeaking && state.voiceEnabled && (
            <span className="dialogue-voice-tag" aria-label="Speaking"> · 🔊 Speaking</span>
          )}
        </div>
        <p className="dialogue-text" aria-live="polite">{state.displayed}</p>

        {state.actions.length > 0 && (
          <div className="dialogue-actions" style={{ marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            {state.actions.map((act, i) => (
              <button
                key={i}
                className={act.primary ? 'dialogue-btn' : 'dialogue-btn secondary'}
                onClick={() => {
                  AudioManager.play('ui-click');
                  act.onSelect();
                }}
              >
                {act.label}
              </button>
            ))}
          </div>
        )}

        <div className="dialogue-actions">
          <button
            className="dialogue-btn"
            onClick={() => {
              AudioManager.play('ui-click');
              if (unfinished) DialogueManager.skip();
              else DialogueManager.close();
            }}
          >
            {unfinished ? 'Skip ▶' : 'Continue'}
          </button>
          <button
            className="dialogue-btn secondary"
            onClick={() => { AudioManager.play('ui-click'); DialogueManager.replay(); }}
            aria-label="Replay dialogue"
          >
            ↺ Replay
          </button>
          <button
            className="dialogue-btn secondary"
            onClick={() => {
              DialogueManager.setVoiceEnabled(!state.voiceEnabled);
              AudioManager.play('ui-click');
            }}
            aria-label={state.voiceEnabled ? 'Mute voice' : 'Enable voice'}
          >
            {state.voiceEnabled ? '🔊' : '🔇'}
          </button>
          <button
            className="dialogue-btn secondary"
            onClick={() => { AudioManager.play('ui-close'); DialogueManager.close(); }}
            aria-label="Close dialogue"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
