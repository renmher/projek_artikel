import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { Helmet } from 'react-helmet-async';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, List, Heart, Share2, Link2, Bookmark, Eye } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { getArticle, getArticles, incrementLike, incrementView } from '../utils/storage';
import ArticleCard from '../components/ArticleCard';

export default function ArticleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  useEffect(() => {
    // Check if bookmarked
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    setIsBookmarked(bookmarks.includes(id));
  }, [id]);

  useEffect(() => {
    const fetchArticleData = async () => {
      const fetchedArticle = await getArticle(id);
      if (!fetchedArticle) {
        navigate('/');
      } else {
        setArticle(fetchedArticle);
        setLikes(fetchedArticle.likes || 0);

        // Increment view count
        incrementView(id);

        // Fetch related articles
        const allData = await getArticles();
        const related = allData.filter(a => a.category === fetchedArticle.category && a.id !== fetchedArticle.id).slice(0, 3);
        setRelatedArticles(related);
      }
    };
    fetchArticleData();
  }, [id, navigate]);

  const toggleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    if (isBookmarked) {
      const updated = bookmarks.filter(b => b !== id);
      localStorage.setItem('bookmarks', JSON.stringify(updated));
      setIsBookmarked(false);
    } else {
      bookmarks.push(id);
      localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
      setIsBookmarked(true);
    }
  };

  const handleLike = async () => {
    if (hasLiked) return;
    setHasLiked(true);
    setLikes(prev => prev + 1);
    await incrementLike(id);
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = article.title;
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert('Link disalin ke clipboard!');
    }
  };

  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(scroll);
    }
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!article) return null;

  // Extract headings for Table of Contents
  const headings = article.content.match(/^(#{2,3})\s+(.+)$/gm) || [];
  const toc = headings.map(heading => {
    const level = heading.match(/^(#{2,3})/)[0].length;
    const text = heading.replace(/^(#{2,3})\s+/, '');
    const slug = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/^-+|-+$/g, '');
    return { level, text, slug };
  });

  const CustomCodeBlock = ({ node, inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '');
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
      navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return !inline && match ? (
      <div style={{ position: 'relative', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: '#1e1e1e', borderTopLeftRadius: '8px', borderTopRightRadius: '8px', padding: '0.4rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333', zIndex: 10 }}>
          <span style={{ color: '#858585', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>{match[1]}</span>
          <button onClick={handleCopy} style={{ background: 'transparent', border: 'none', color: '#858585', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}>
            {copied ? <><Check size={14} color="#4ade80" /> Copied!</> : <><Copy size={14} /> Copy</>}
          </button>
        </div>
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match[1]}
          PreTag="div"
          customStyle={{ margin: 0, paddingTop: '3rem', borderRadius: '8px' }}
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      </div>
    ) : (
      <code className={className} style={{ background: 'var(--input-bg)', padding: '0.2rem 0.4rem', borderRadius: '4px' }} {...props}>
        {children}
      </code>
    );
  };

  // Helper to format update time
  const formatUpdateDate = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      // Check if valid date
      if (isNaN(date.getTime())) return isoString; 
      
      const formattedDate = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
      const formattedTime = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.');
      
      return `${formattedDate} pukul ${formattedTime}`;
    } catch {
      return isoString;
    }
  };

  return (
    <>
      <Helmet>
        <title>{article.title} — OpsNotes</title>
        <meta name="description" content={`Baca artikel tentang ${article.title} di kategori ${article.category}.`} />
      </Helmet>

      {/* Reading Progress Bar */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))',
        transformOrigin: '0%',
        transform: `scaleX(${scrollProgress})`,
        zIndex: 1000,
        transition: 'transform 0.1s ease-out'
      }}></div>

      <div className="container page-enter" style={{ display: 'flex', gap: '3rem', paddingTop: '3rem', paddingBottom: '5rem' }}>
      <Sidebar />
      
      <main style={{ flex: 1, maxWidth: '800px' }} className="article-content">
        {article.coverImage && (
          <div style={{ marginBottom: '2rem', borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-tertiary)' }}>
            <img
              src={article.coverImage}
              alt={article.title}
              style={{ width: '100%', height: 'auto', maxHeight: '480px', objectFit: 'contain', display: 'block' }}
            />
          </div>
        )}
        <header style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <span>{article.category}</span>
            <span>•</span>
            <span>{article.date}</span>
            {article.updatedAt && (
              <>
                <span>•</span>
                <span style={{ color: 'var(--accent-primary)', fontStyle: 'italic' }}>(Diperbarui: {formatUpdateDate(article.updatedAt)})</span>
              </>
            )}
            <span>•</span>
            <span>{article.readTime}</span>
            {article.views > 0 && (
              <>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Eye size={14} /> {article.views} views</span>
              </>
            )}
          </div>
          {article.tags && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {article.tags.split(',').map((tag, idx) => {
                const trimmed = tag.trim();
                if (!trimmed) return null;
                return (
                  <span key={idx} style={{ 
                    background: 'rgba(14, 165, 233, 0.1)', 
                    color: 'var(--accent-primary)', 
                    padding: '4px 12px', 
                    borderRadius: '16px', 
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    border: '1px solid rgba(14, 165, 233, 0.2)'
                  }}>
                    #{trimmed}
                  </span>
                );
              })}
            </div>
          )}
          <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>{article.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              background: 'linear-gradient(45deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0,
            }}>
              {(article.author || '?')[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '1rem' }}>{article.author}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                <span>DevOps Engineer</span>
                {article.approvedBy && (
                  <>
                    <span>·</span>
                    <span style={{ color: '#22c55e' }}>✓ Disetujui oleh {article.approvedBy}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="glass" style={{ padding: '2.5rem', borderRadius: '16px' }}>
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug]}
            components={{
              a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }} />,
              code: CustomCodeBlock
            }}
          >
            {article.content}
          </ReactMarkdown>
        </div>

        {/* Action Row: Like & Share */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '3rem', padding: '2rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              onClick={handleLike}
              disabled={hasLiked}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '0.5rem', 
                background: hasLiked ? 'rgba(239, 68, 68, 0.1)' : 'var(--input-bg)', 
                border: `1px solid ${hasLiked ? '#ef4444' : 'var(--border-color)'}`,
                color: hasLiked ? '#ef4444' : 'var(--text-primary)',
                padding: '0.8rem 1.5rem', borderRadius: '30px', cursor: hasLiked ? 'default' : 'pointer',
                fontWeight: 600, transition: 'all 0.2s'
              }}
            >
              <Heart size={20} fill={hasLiked ? '#ef4444' : 'none'} color={hasLiked ? '#ef4444' : 'currentColor'} />
              {likes} {hasLiked ? 'Disukai' : 'Suka'}
            </button>
            <button 
              onClick={toggleBookmark}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '0.5rem', 
                background: isBookmarked ? 'rgba(234, 179, 8, 0.1)' : 'var(--input-bg)', 
                border: `1px solid ${isBookmarked ? '#eab308' : 'var(--border-color)'}`,
                color: isBookmarked ? '#eab308' : 'var(--text-primary)',
                padding: '0.8rem 1.5rem', borderRadius: '30px', cursor: 'pointer',
                fontWeight: 600, transition: 'all 0.2s'
              }}
            >
              <Bookmark size={20} fill={isBookmarked ? '#eab308' : 'none'} color={isBookmarked ? '#eab308' : 'currentColor'} />
              {isBookmarked ? 'Tersimpan' : 'Simpan'}
            </button>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Bagikan:</span>
            <button onClick={() => handleShare('twitter')} className="btn" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.85rem' }} title="Share to Twitter">
              X (Twitter)
            </button>
            <button onClick={() => handleShare('linkedin')} className="btn" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.85rem' }} title="Share to LinkedIn">
              LinkedIn
            </button>
            <button onClick={() => handleShare('copy')} className="btn" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', padding: '0.6rem', borderRadius: '50%' }} title="Copy Link">
              <Link2 size={18} color="var(--text-primary)" />
            </button>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Artikel Terkait</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {relatedArticles.map(rel => (
                <ArticleCard key={rel.id} article={rel} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Table of Contents Sidebar */}
      {toc.length > 0 && (
        <aside style={{ width: '250px', display: 'none', '@media (min-width: 1024px)': { display: 'block' } }} className="toc-sidebar">
          <div style={{ position: 'sticky', top: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              <List size={18} color="var(--accent-primary)" />
              <span>Daftar Isi</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {toc.map((item, index) => (
                <li key={index} style={{ paddingLeft: item.level === 3 ? '1rem' : '0' }}>
                  <a 
                    href={`#${item.slug}`}
                    style={{ 
                      color: 'var(--text-secondary)', 
                      textDecoration: 'none', 
                      fontSize: '0.9rem',
                      display: 'block',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.color = 'var(--accent-primary)'}
                    onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
    </>
  );
}
