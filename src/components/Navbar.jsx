import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X, Clock, Sun, Moon, LogOut, User, ChevronDown, Shield, LayoutDashboard } from 'lucide-react';
import { getArticles } from '../utils/storage';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../utils/firebase';

export default function Navbar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const { currentUser, userProfile, isAdmin, userRole } = useAuth();
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith('/admin') || location.pathname === '/login' || location.pathname === '/register';

  // Scroll detection for navbar shadow
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchAllArticles = async () => {
      const data = await getArticles();
      setArticles(data);
    };
    fetchAllArticles();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const searchResults = articles.filter(article => 
    searchQuery && article.title?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5); // Ambil 5 hasil teratas

  const handleSearchSelect = (id) => {
    setShowDropdown(false);
    setSearchQuery('');
    navigate(`/tutorial/${id}`);
  };

  const handleLogout = async () => {
    setShowUserMenu(false);
    try {
      await signOut(auth);
      navigate('/login');
    } catch (e) {
      console.error(e);
    }
  };

  const avatarLetter = (userProfile?.displayName || userProfile?.username || currentUser?.email || '?')[0].toUpperCase();
  const displayName = userProfile?.displayName || userProfile?.username || currentUser?.email || '';

  const timeString = currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <nav className={`glass${scrolled ? ' navbar-scrolled' : ''}`} style={{ position: 'sticky', top: 0, zIndex: 100, padding: '1rem 0', transition: 'box-shadow 0.3s ease' }}>
      <div className="container flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4" style={{ textDecoration: 'none' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '8px',
            background: '#0f1b2d',
            border: '1px solid rgba(34,197,94,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, position: 'relative', overflow: 'hidden',
          }}>
            {/* leaf accent */}
            <div style={{
              position: 'absolute', bottom: 0, right: 0,
              width: '10px', height: '10px',
              background: '#4ade80', opacity: 0.7,
              borderRadius: '8px 0 0 0',
            }} />
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
              <polyline points="0,2 7,8 0,14" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="10" y1="14" x2="20" y2="14" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>
            Ops<span style={{ color: '#22c55e' }}>Notes</span>
          </span>
        </Link>
        
        <div className="nav-right" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* Hamburger Button - Mobile Only */}
          <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ display: 'none', background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}>
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

  <div className={`nav-menu ${mobileMenuOpen ? 'nav-menu-open' : ''}`} style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }} ref={searchRef}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Cari tutorial..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              style={{
                background: 'var(--input-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '20px',
                padding: '0.5rem 1rem 0.5rem 2.5rem',
                color: 'var(--text-primary)',
                outline: 'none',
                width: '180px'
              }}
            />
            {showDropdown && searchQuery && (
              <div className="glass-card" style={{ 
                position: 'absolute', 
                top: '100%', 
                left: 0, 
                right: 0, 
                marginTop: '0.5rem', 
                padding: '0.5rem 0',
                borderRadius: '12px',
                maxHeight: '300px',
                overflowY: 'auto',
                zIndex: 1000
              }}>
                {searchResults.length > 0 ? (
                  searchResults.map(article => (
                    <div 
                      key={article.id} 
                      onClick={() => handleSearchSelect(article.id)}
                      style={{ 
                        padding: '0.8rem 1rem', 
                        cursor: 'pointer',
                        borderBottom: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--input-bg)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{article.title}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>Kategori: {article.category}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Tidak ada hasil ditemukan
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="nav-links" style={{ display: 'flex', gap: '1rem', fontWeight: 500, alignItems: 'center', flexWrap: 'nowrap', fontSize: '0.9rem' }}>
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Beranda</Link>
            <Link to="/category/devops" onClick={() => setMobileMenuOpen(false)}>DevOps</Link>
            <Link to="/category/cloud" onClick={() => setMobileMenuOpen(false)}>Cloud</Link>
            <Link to="/category/sistem-operasi" onClick={() => setMobileMenuOpen(false)}>Sistem Operasi</Link>
            <Link to="/category/ci-cd" onClick={() => setMobileMenuOpen(false)}>CI/CD</Link>
          </div>
            
          <div className="nav-clock" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '0.9rem' }}>
              <Clock size={14} /> {timeString}
            </div>
            <div>{dateString}</div>
          </div>

          <button 
            onClick={toggleTheme} 
            className="btn" 
            style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Menu — hanya tampil di area admin */}
          {currentUser && isAdminArea && (
            <div style={{ position: 'relative' }} ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--input-bg)', border: '1px solid var(--border-color)',
                  borderRadius: '20px', padding: '0.35rem 0.7rem 0.35rem 0.35rem',
                  cursor: 'pointer', color: 'var(--text-primary)',
                }}
              >
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: isAdmin
                    ? 'linear-gradient(135deg, #ef4444, #8b5cf6)'
                    : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
                }}>
                  {avatarLetter}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: 500, maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </span>
                <ChevronDown size={14} style={{ color: 'var(--text-muted)', transition: 'transform 0.2s', transform: showUserMenu ? 'rotate(180deg)' : 'rotate(0deg)' }} />
              </button>

              {showUserMenu && (
                <div className="glass-card" style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  minWidth: '220px', borderRadius: '14px', padding: '0.5rem',
                  zIndex: 9999, animation: 'fadeInUp 0.15s ease',
                }}>
                  {/* User info */}
                  <div style={{ padding: '0.8rem 1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.4rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{displayName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{currentUser.email}</div>
                    <div style={{
                      marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                      background: isAdmin ? 'rgba(239,68,68,0.1)' : 'rgba(14,165,233,0.1)',
                      color: isAdmin ? '#ef4444' : '#0ea5e9',
                      padding: '2px 10px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600,
                    }}>
                      <Shield size={11} /> {isAdmin ? 'Admin' : userRole || 'Editor'}
                    </div>
                  </div>

                  {/* Dashboard link */}
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/admin'); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: '0.7rem',
                      padding: '0.65rem 1rem', borderRadius: '8px', border: 'none',
                      background: 'transparent', color: 'var(--text-primary)',
                      cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--input-bg)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <LayoutDashboard size={16} color="var(--accent-primary)" /> Dashboard
                  </button>

                  {/* Switch account */}
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/login'); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: '0.7rem',
                      padding: '0.65rem 1rem', borderRadius: '8px', border: 'none',
                      background: 'transparent', color: 'var(--text-primary)',
                      cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--input-bg)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <User size={16} color="var(--accent-secondary)" /> Ganti Akun
                  </button>

                  {/* Logout */}
                  <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '0.4rem', paddingTop: '0.4rem' }}>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.7rem',
                        padding: '0.65rem 1rem', borderRadius: '8px', border: 'none',
                        background: 'transparent', color: '#ef4444',
                        cursor: 'pointer', fontSize: '0.9rem', textAlign: 'left',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </div>
    </nav>
  );
}
