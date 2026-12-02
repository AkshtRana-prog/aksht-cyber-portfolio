import { AudioManager } from '../audio/proceduralAudio';
import { PerformanceManager, QualityLevel } from '../world/systems/PerformanceManager';
import { useState } from 'react';

interface SettingsPanelProps {
  onClose: () => void;
  onReducedMotion: (v: boolean) => void;
  reducedMotion: boolean;
}

export default function SettingsPanel({ onClose, onReducedMotion, reducedMotion }: SettingsPanelProps) {
  const vols = AudioManager.getVolumes();
  const [master, setMaster] = useState(vols.master);
  const [ambience, setAmbience] = useState(vols.ambience);
  const [sfx, setSfx] = useState(vols.sfx);
  const [voice, setVoice] = useState(vols.voice);
  const [quality, setQuality] = useState<QualityLevel>(PerformanceManager.level);
  const [muted, setMuted] = useState(AudioManager.getMuted());

  return (
    <div className="panel-overlay" role="dialog" aria-label="Settings" aria-modal="true">
      <div className="panel-card">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-close'); onClose(); }} aria-label="Close">✕</button>
        <h2 className="panel-title">Settings</h2>

        <div className="settings-section">
          <h3 className="settings-heading">Audio</h3>
          <label className="settings-toggle">
            <span>Mute All</span>
            <input type="checkbox" checked={muted} onChange={(e) => {
              setMuted(e.target.checked);
              AudioManager.setMuted(e.target.checked);
            }} />
          </label>
          {[
            { label: 'Master', val: master, set: setMaster, fn: AudioManager.setMasterVolume.bind(AudioManager) },
            { label: 'Ambience', val: ambience, set: setAmbience, fn: AudioManager.setAmbienceVolume.bind(AudioManager) },
            { label: 'SFX', val: sfx, set: setSfx, fn: AudioManager.setSfxVolume.bind(AudioManager) },
            { label: 'Voice', val: voice, set: setVoice, fn: AudioManager.setVoiceVolume.bind(AudioManager) },
          ].map(({ label, val, set, fn }) => (
            <label key={label} className="settings-slider">
              <span>{label}</span>
              <input
                type="range" min="0" max="1" step="0.05"
                value={val}
                disabled={muted}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  set(v);
                  fn(v);
                }}
              />
              <span className="settings-val">{Math.round(val * 100)}%</span>
            </label>
          ))}
        </div>

        <div className="settings-section">
          <h3 className="settings-heading">Graphics Quality</h3>
          <div className="settings-radio-group">
            {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
              <label key={q} className="settings-radio">
                <input
                  type="radio"
                  name="quality"
                  value={q}
                  checked={quality === q}
                  onChange={() => {
                    setQuality(q);
                    PerformanceManager.setQuality(q);
                  }}
                />
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </label>
            ))}
          </div>
        </div>

        <div className="settings-section">
          <h3 className="settings-heading">Accessibility</h3>
          <label className="settings-toggle">
            <span>Reduced Motion</span>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => onReducedMotion(e.target.checked)}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
