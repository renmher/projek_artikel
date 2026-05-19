import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ marginTop: 'auto', padding: '2.5rem 0', borderTop: '1px solid var(--border-color)' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem', marginBottom: '2rem' }}>

          {/* Brand */}
          <div style={{ maxWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.8rem' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '6px',
                background: '#0f1b2d', border: '1px solid rgba(34,197,94,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, position: 'relative', overflow: 'hidden',
              }}>
                <div style={{ position: 'absolute', bottom: 0, right: 0, width: '8px', height: '8px', background: '#4ade80', opacity: 0.7, borderRadius: '6px 0 0 0' }} />
                <svg width="16" height="13" viewBox="0 0 20 16" fill="none">
                  <polyline points="0,2 7,8 0,14" stroke="#22c55e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="10" y1="14" x2="20" y2="14" stroke="#22c55e" strokeWidth="2.8" strokeLinecap="round"/>
                </svg>
              </div>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Ops<span style={{ color: '#22c55e' }}>Notes</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.7' }}>
              Catatan praktis seputar DevOps, Cloud, dan infrastruktur modern.
            </p>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Topik</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <Link to="/category/devops" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>DevOps</Link>
                <Link to="/category/cloud" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Cloud</Link>
                <Link to="/category/ci-cd" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>CI/CD</Link>
                <Link to="/category/sistem-operasi" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Sistem Operasi</Link>
              </div>
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tautan</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>GitHub</a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>LinkedIn</a>
              </div>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            © {new Date().getFullYear()} OpsNotes
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Dibuat oleh Renaldy Imran Hermawan
          </span>
        </div>
      </div>
    </footer>
  );
}
