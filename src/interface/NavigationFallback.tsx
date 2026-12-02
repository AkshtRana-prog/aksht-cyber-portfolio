import { AudioManager } from '../audio/proceduralAudio';
import { certificates } from '../content/certificates';
import { projects } from '../content/projects';
import { posts } from '../content/posts';
import { contacts } from '../content/contacts';

interface NavigationFallbackProps {
  onClose: () => void;
  onSelect: (section: string) => void;
}

const SECTIONS = [
  { id: 'about', label: 'About', icon: '👤', desc: 'Who is Aksht Rana' },
  { id: 'certificates', label: 'Certificates', icon: '🏅', desc: `${certificates.length} verified credentials` },
  { id: 'projects', label: 'Projects', icon: '🔬', desc: `${projects.length} technical projects` },
  { id: 'blog', label: 'Blog', icon: '📚', desc: `${posts.length > 0 ? posts.length + ' articles' : 'Archive in progress'}` },
  { id: 'contact', label: 'Contact', icon: '🦉', desc: 'Email, Phone, LinkedIn, GitHub' },
];

export default function NavigationFallback({ onClose, onSelect }: NavigationFallbackProps) {
  return (
    <div className="panel-overlay" role="navigation" aria-label="Portfolio navigation" aria-modal="true">
      <div className="panel-card nav-fallback">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>
        <h2 className="panel-title">Portfolio Navigation</h2>
        <p className="panel-subtitle">Skip directly to any section.</p>

        <div className="nav-fallback-grid">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className="nav-fallback-card"
              onClick={() => { AudioManager.play('ui-open'); onSelect(s.id); onClose(); }}
            >
              <span className="nav-fallback-icon">{s.icon}</span>
              <span className="nav-fallback-label">{s.label}</span>
              <span className="nav-fallback-desc">{s.desc}</span>
            </button>
          ))}
        </div>

        <div className="nav-fallback-contacts">
          <a href={contacts.mailtoLink} className="nav-contact-link">✉ Email</a>
          <a href={contacts.telLink} className="nav-contact-link">☎ {contacts.phone}</a>
          <a href={contacts.linkedin} target="_blank" rel="noopener noreferrer" className="nav-contact-link">LinkedIn</a>
          <a href={contacts.github} target="_blank" rel="noopener noreferrer" className="nav-contact-link">GitHub</a>
        </div>
      </div>
    </div>
  );
}
