import { profile } from '../content/profile';
import { AudioManager } from '../audio/proceduralAudio';

interface AboutPanelProps {
  onClose: () => void;
}

export default function AboutPanel({ onClose }: AboutPanelProps) {
  return (
    <div className="panel-overlay" role="dialog" aria-label="About Aksht Rana" aria-modal="true">
      <div className="panel-card">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>
        <div className="panel-header">
          <img
            src="/aksht-pixel.png"
            alt={profile.name}
            style={{
              width: 68,
              height: 64,
              objectFit: 'cover',
              borderRadius: '10px',
              border: '1px solid rgba(108, 224, 160, 0.45)',
              imageRendering: 'pixelated',
              flexShrink: 0,
            }}
          />
          <div>
            <h2 className="panel-title">{profile.name}</h2>
            <p className="panel-subtitle">{profile.role}</p>
          </div>
        </div>
        <div className="panel-divider" />
        <dl className="panel-details">
          <div className="panel-detail-row">
            <dt>Education</dt>
            <dd>{profile.education}</dd>
          </div>
          <div className="panel-detail-row">
            <dt>Focus</dt>
            <dd>{profile.tagline}</dd>
          </div>
          <div className="panel-detail-row">
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${profile.email}`} className="panel-link">{profile.email}</a>
            </dd>
          </div>
        </dl>
        <div className="panel-divider" />
        <p className="panel-body">{profile.introduction}</p>
        {profile.competencies && (
          <>
            <div className="panel-divider" />
            <div className="project-section">
              <h4>Core Competencies</h4>
              <ul className="panel-list">
                {profile.competencies.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="tech-tags" style={{ marginTop: '0.6rem' }}>
              {profile.focusAreas.map((area) => (
                <span key={area} className="tech-tag">{area}</span>
              ))}
            </div>
          </>
        )}
        <div className="panel-actions">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="panel-btn">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="panel-btn secondary">LinkedIn</a>
        </div>
      </div>
    </div>
  );
}
