import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ArticleCard from '../components/ArticleCard';
import { getArticles } from '../utils/storage';
import { Pin } from 'lucide-react';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const { categoryId } = useParams();

  useEffect(() => {
    const fetchArticles = async () => {
      const data = await getArticles();
      // Filter out drafts — only show published articles on the public site
      const published = data.filter(a => a.status !== 'draft');
      if (categoryId) {
        const normalize = (str) => str?.toLowerCase().replace(/[^a-z0-9]/g, '');
        setArticles(published.filter(a => normalize(a.category) === normalize(categoryId)));
      } else {
        setArticles(published);
      }
    };
    fetchArticles();
  }, [categoryId]);

  const pinnedArticles = articles.filter(a => a.pinned);
  const regularArticles = articles.filter(a => !a.pinned);
  return (
    <>
    <Helmet>
      <title>{categoryId ? `${categoryId} — OpsNotes` : 'OpsNotes — Catatan DevOps & Cloud'}</title>
      <meta name="description" content="Kumpulan tutorial dan artikel seputar DevOps, Cloud Computing, CI/CD, dan Sistem Operasi." />
    </Helmet>
    <div className="container page-enter" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
      {!categoryId && (
        <header style={{ marginBottom: '4rem' }}>
          <div style={{ maxWidth: '640px' }}>
            <div className="hero-badge" style={{
              display: 'inline-block', background: 'rgba(14,165,233,0.1)',
              color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 600,
              padding: '4px 12px', borderRadius: '20px', marginBottom: '1.2rem',
              letterSpacing: '0.05em', textTransform: 'uppercase',
            }}>
              DevOps · Cloud · CI/CD
            </div>
            <h1 className="hero-title" style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-1px', lineHeight: 1.15, marginBottom: '1rem', color: 'var(--text-primary)' }}>
              Practical notes for<br />
              <span className="text-gradient">modern engineers</span>
            </h1>
            <p className="hero-desc" style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: '1.75', maxWidth: '520px' }}>
              Tutorials, guides, and references on DevOps, Cloud, and infrastructure — written concise and straight to the point.
            </p>
          </div>
        </header>
      )}

      {/* Pinned Articles Section */}
      {pinnedArticles.length > 0 && !categoryId && (
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Pin size={20} color="var(--accent-primary)" /> Artikel Unggulan
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.5rem', alignItems: 'stretch',
          }}>
            {pinnedArticles.map(article => (
              <div key={article.id} style={{ border: '2px solid var(--accent-primary)', borderRadius: '18px', height: '100%' }}>
                <ArticleCard article={article} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', margin: 0 }}>
            {categoryId ? (
              <>Kategori: <span className="text-gradient" style={{ textTransform: 'capitalize' }}>{categoryId}</span></>
            ) : 'Tutorial Terbaru'}
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem',
          alignItems: 'stretch',
        }}>
          {regularArticles.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>Belum ada artikel di kategori ini.</p>
          ) : (
            regularArticles.map(article => (
              <div key={article.id} className="card-animate" style={{ height: '100%' }}>
                <ArticleCard article={article} />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
    </>
  );
}
