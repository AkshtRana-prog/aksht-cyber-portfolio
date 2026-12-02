import { contacts } from '../content/contacts';
import { AudioManager } from '../audio/proceduralAudio';

interface ContactPanelProps {
  onClose: () => void;
}

export default function ContactPanel({ onClose }: ContactPanelProps) {
  return (
    <div className="panel-overlay" role="dialog" aria-label="Contact Aksht Rana" aria-modal="true">
      <div className="panel-card">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>
        <h2 className="panel-title">Contact &amp; Connect</h2>
        <p className="panel-subtitle">The messenger owl stands ready to deliver your message.</p>

        <div className="contact-grid">
          <a
            href={contacts.mailtoLink}
            className="contact-card email"
            onClick={() => AudioManager.play('ui-open')}
          >
            <div className="contact-icon">✉</div>
            <div className="contact-label">Write a Message</div>
            <div className="contact-value">{contacts.email}</div>
            <div className="contact-hint">Opens your email app with a prefilled message</div>
          </a>

          <a
            href={contacts.telLink}
            className="contact-card phone"
            onClick={() => AudioManager.play('ui-click')}
          >
            <div className="contact-icon">☎</div>
            <div className="contact-label">Phone</div>
            <div className="contact-value">{contacts.phone}</div>
            <div className="contact-hint">Direct call on mobile / supported devices</div>
          </a>

          <a
            href={contacts.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card linkedin"
            onClick={() => AudioManager.play('ui-click')}
          >
            <div className="contact-icon">in</div>
            <div className="contact-label">LinkedIn</div>
            <div className="contact-value">aksht-rana-009515373</div>
          </a>

          <a
            href={contacts.github}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card github"
            onClick={() => AudioManager.play('ui-click')}
          >
            <div className="contact-icon">⌥</div>
            <div className="contact-label">GitHub</div>
            <div className="contact-value">AkshtRana-prog</div>
          </a>
        </div>
      </div>
    </div>
  );
}
