import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, User, Eye } from 'lucide-react';

export default function ArticleCard({ article }) {
  return (
    <div className="glass-card" style={{
      display: 'flex', flexDirection: 'column',
      padding: 0, overflow: 'hidden', height: '100%',
    }}>
      {/* Cover image */}
      {article.coverImage && (
        <img
          src={article.coverImage}
          alt={article.title}
          style={{ width: '100%', height: '180px', objectFit: 'cover', flexShrink: 0 }}
        />
      )}

      {/* Body */}
      <div style={{
        display: 'flex', flexDirection: 'column', flex: 1,
        padding: '20px 22px 22px',
        gap: '0.75rem',
      }}>
        {/* Category + date */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            background: 'rgba(139,92,246,0.15)', color: 'var(--accent-secondary)',
            padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600,
            whiteSpace: 'nowrap',
          }}>
            {article.category}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
            {article.date}
            {article.updatedAt && (
              <span style={{ fontStyle: 'italic', color: 'var(--accent-primary)', marginLeft: '4px' }}>· Updated</span>
            )}
          </span>
        </div>

        {/* Title */}
        <Link to={`/tutorial/${article.id}`} style={{ textDecoration: 'none' }}>
          <h2 style={{
            fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.4,
            color: 'var(--text-primary)', margin: 0,
            display: '-webkit-box', WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {article.title}
          </h2>
        </Link>

        {/* Summary */}
        <p style={{
          color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6,
          margin: 0, flex: 1,
          display: '-webkit-box', WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {article.summary}
        </p>

        {/* Tags */}
        {article.tags && (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {article.tags.split(',').slice(0, 4).map((tag, idx) => {
              const trimmed = tag.trim();
              if (!trimmed) return null;
              return (
                <span key={idx} style={{
                  background: 'rgba(14,165,233,0.08)', color: 'var(--accent-primary)',
                  padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem',
                  border: '1px solid rgba(14,165,233,0.15)',
                }}>
                  #{trimmed}
                </span>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)',
          marginTop: 'auto',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            <User size={14} />
            <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {article.author}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
            {article.views > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <Eye size={13} /> {article.views}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <Clock size={13} /> {article.readTime}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
