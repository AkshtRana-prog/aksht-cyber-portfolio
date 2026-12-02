import { useEffect, useState } from 'react';
import { certificates, Certificate } from '../content/certificates';
import { AudioManager } from '../audio/proceduralAudio';

type Category = Certificate['category'] | 'All';
const CATEGORIES: Category[] = ['All', 'Cybersecurity', 'Training', 'Networking', 'Virtual Experience'];

interface CertificatePanelProps {
  initialId?: string;
  onClose: () => void;
}

export default function CertificatePanel({ initialId, onClose }: CertificatePanelProps) {
  const [filter, setFilter] = useState<Category>('All');
  const [selected, setSelected] = useState<Certificate | null>(
    initialId ? (certificates.find((c) => c.id === initialId) ?? certificates[0]) : certificates[0]
  );

  useEffect(() => {
    if (initialId) {
      const match = certificates.find((c) => c.id === initialId);
      if (match) {
        setFilter('All');
        setSelected(match);
      }
    }
  }, [initialId]);

  const filtered = filter === 'All' ? certificates : certificates.filter((c) => c.category === filter);

  return (
    <div className="panel-overlay" role="dialog" aria-label="Certificates" aria-modal="true">
      <div className="panel-card wide">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>
        <h2 className="panel-title">Certifications &amp; Training</h2>
        <p className="panel-subtitle">Verified credentials and certificate gallery.</p>

        {/* Filter tabs */}
        <div className="panel-tabs" role="tablist">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={filter === cat}
              className={`panel-tab ${filter === cat ? 'active' : ''}`}
              onClick={() => { AudioManager.play('ui-click'); setFilter(cat); }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Certificate preview cards with real thumbnails */}
        <div className="cert-grid">
          {filtered.map((cert) => (
            <button
              key={cert.id}
              className={`cert-card ${selected?.id === cert.id ? 'active' : ''}`}
              onClick={() => { AudioManager.play('ui-click'); setSelected(cert); }}
              aria-pressed={selected?.id === cert.id}
            >
              <div className="cert-thumb-wrap">
                <img src={cert.image} alt={cert.name} className="cert-thumb" loading="lazy" />
              </div>
              <div className="cert-card-issuer">{cert.issuer}</div>
              <div className="cert-card-name">{cert.name}</div>
              <div className="cert-card-category">{cert.category}</div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="cert-detail" role="region" aria-label="Certificate details">
            <div className="cert-showcase-wrap">
              <img src={selected.image} alt={selected.name} className="cert-showcase-img" />
            </div>
            <h3 className="cert-detail-title">{selected.name}</h3>
            <p className="cert-detail-issuer">Issued by: <strong>{selected.issuer}</strong> · {selected.category}</p>
            {selected.date && <p className="cert-detail-date">Completed: {selected.date}</p>}
            <p className="cert-detail-desc">{selected.description}</p>
            {selected.credentialUrl && (
              <a href={selected.credentialUrl} target="_blank" rel="noopener noreferrer" className="panel-btn">
                View Credential
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
