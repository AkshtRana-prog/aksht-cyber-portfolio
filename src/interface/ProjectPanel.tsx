import { useEffect, useState } from 'react';
import { projects, Project } from '../content/projects';
import { AudioManager } from '../audio/proceduralAudio';

interface ProjectPanelProps {
  initialId?: string;
  onClose: () => void;
}

export default function ProjectPanel({ initialId, onClose }: ProjectPanelProps) {
  const [selected, setSelected] = useState<Project>(
    (initialId ? projects.find((p) => p.id === initialId) : null) ?? projects[0]
  );

  useEffect(() => {
    if (initialId) {
      const match = projects.find((p) => p.id === initialId);
      if (match) setSelected(match);
    }
  }, [initialId]);

  const statusColor: Record<Project['status'], string> = {
    COMPLETED: '#4ADE80',
    ACTIVE: '#38BDF8',
    ONLINE: '#A78BFA',
    ARCHIVED: '#FBBF24',
  };

  return (
    <div className="panel-overlay" role="dialog" aria-label="Projects" aria-modal="true">
      <div className="panel-card wide">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>
        <h2 className="panel-title">Cybersecurity Laboratory</h2>
        <p className="panel-subtitle">Projects, defensive tooling, and technical experiments.</p>

        <div className="project-tabs">
          {projects.map((p) => (
            <button
              key={p.id}
              className={`project-tab ${selected.id === p.id ? 'active' : ''}`}
              onClick={() => { AudioManager.play('ui-click'); setSelected(p); }}
            >
              {p.title}
            </button>
          ))}
        </div>

        <div className="project-detail">
          <div className="project-header">
            <div>
              <h3 className="project-title">{selected.title}</h3>
              <span className="project-category">{selected.category}</span>
            </div>
            <span className="project-status" style={{ color: statusColor[selected.status] }}>
              ● {selected.status}
            </span>
          </div>

          <p className="project-desc">{selected.description}</p>

          {selected.features?.length > 0 && (
            <section className="project-section">
              <h4>Key Capabilities</h4>
              <ul className="panel-list">
                {selected.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="project-section">
            <h4>Problem</h4>
            <p>{selected.problem}</p>
          </section>
          <section className="project-section">
            <h4>Implementation</h4>
            <p>{selected.solution}</p>
          </section>
          <section className="project-section">
            <h4>What I Learned</h4>
            <p>{selected.learned}</p>
          </section>
          <section className="project-section">
            <h4>Technologies</h4>
            <div className="tech-tags">
              {selected.technologies.map((t) => (
                <span key={t} className="tech-tag">{t}</span>
              ))}
            </div>
          </section>

          <div className="panel-actions">
            {selected.github && (
              <a href={selected.github} target="_blank" rel="noopener noreferrer" className="panel-btn">
                GitHub →
              </a>
            )}
            {selected.demo && (
              <a href={selected.demo} target="_blank" rel="noopener noreferrer" className="panel-btn secondary">
                Live Demo →
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
