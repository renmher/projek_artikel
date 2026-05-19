import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getArticles } from '../utils/storage';

export default function Sidebar() {
  const location = useLocation();
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const fetchArticles = async () => {
      const data = await getArticles();
      setArticles(data);
    };
    fetchArticles();
    
    const handleUpdate = () => fetchArticles();
    window.addEventListener('articles_updated', handleUpdate);
    return () => window.removeEventListener('articles_updated', handleUpdate);
  }, []);

  return (
    <aside style={{ width: '250px', paddingRight: '2rem', borderRight: '1px solid var(--border-color)' }}>
      <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Daftar Tutorial</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {articles.map((article) => {
          const isActive = location.pathname === `/tutorial/${article.id}`;
          return (
            <Link 
              key={article.id} 
              to={`/tutorial/${article.id}`}
              style={{
                padding: '0.5rem',
                borderRadius: '8px',
                background: isActive ? 'rgba(14, 165, 233, 0.1)' : 'transparent',
                color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.2s',
                borderLeft: isActive ? '3px solid var(--accent-primary)' : '3px solid transparent'
              }}
            >
              {article.title}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
