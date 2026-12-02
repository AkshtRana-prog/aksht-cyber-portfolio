import { useEffect, useState } from 'react';
import { posts, BlogPost } from '../content/posts';
import { AudioManager } from '../audio/proceduralAudio';

interface BlogPanelProps {
  initialId?: string;
  onClose: () => void;
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="ba-strong">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function BlogPanel({ initialId, onClose }: BlogPanelProps) {
  const [selected, setSelected] = useState<BlogPost | null>(
    initialId ? (posts.find((p) => p.id === initialId) ?? null) : null
  );

  useEffect(() => {
    if (initialId) {
      const match = posts.find((p) => p.id === initialId);
      setSelected(match ?? null);
    } else {
      setSelected(null);
    }
  }, [initialId]);

  if (posts.length === 0) {
    return (
      <div className="panel-overlay" role="dialog" aria-label="Blog Archive" aria-modal="true">
        <div className="panel-card">
          <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }}>✕</button>
          <h2 className="panel-title">Knowledge Archive</h2>
          <p className="empty-state">The archive is still being written. Check back soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel-overlay" role="dialog" aria-label="Blog Archive" aria-modal="true">
      <div className="panel-card wide blog">
        <button className="panel-close" onClick={() => { AudioManager.play('ui-click'); onClose(); }} aria-label="Close">✕</button>

        {!selected ? (
          <>
            <h2 className="panel-title">Blog Library</h2>
            <p className="panel-subtitle">Technical writeups, engineering evolution logs, and SOC notes.</p>
            <div className="blog-list">
              {posts.map((post) => (
                <button
                  key={post.id}
                  className="blog-list-item"
                  onClick={() => { AudioManager.play('ui-click'); setSelected(post); }}
                >
                  <div className="blog-item-category">{post.category}</div>
                  <div className="blog-item-title">{post.title}</div>
                  <div className="blog-item-meta">
                    {post.date}{post.readingTime ? ` · ${post.readingTime} read` : ''}
                  </div>
                  <p className="blog-item-desc">{post.description}</p>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button
              className="blog-back"
              onClick={() => { AudioManager.play('ui-click'); setSelected(null); }}
            >
              ← All Articles ({posts.length})
            </button>
            <article className="blog-article">
              <div className="blog-article-category">{selected.category}</div>
              <h2 className="blog-article-title">{selected.title}</h2>
              <div className="blog-article-meta">
                {selected.date}{selected.readingTime ? ` · ${selected.readingTime} read` : ''}
              </div>
              <div className="blog-article-body">
                {selected.content.split('\n').map((raw, i) => {
                  const line = raw.trim();
                  if (!line) return <div key={i} className="ba-spacer" />;
                  if (line === '---') return <hr key={i} className="ba-hr" />;
                  if (line.startsWith('# ')) return <h2 key={i} className="ba-h1">{renderInline(line.slice(2))}</h2>;
                  if (line.startsWith('## ')) return <h3 key={i} className="ba-h2">{renderInline(line.slice(3))}</h3>;
                  if (line.startsWith('### ')) return <h4 key={i} className="ba-h3">{renderInline(line.slice(4))}</h4>;
                  if (line.startsWith('> ')) return <blockquote key={i} className="ba-quote">{renderInline(line.slice(2))}</blockquote>;
                  return <p key={i} className="ba-p">{renderInline(line)}</p>;
                })}
              </div>
            </article>
          </>
        )}
      </div>
    </div>
  );
}
