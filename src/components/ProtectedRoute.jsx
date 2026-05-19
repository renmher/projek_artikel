import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Clock, ShieldOff } from 'lucide-react';

const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutes in ms
const WARNING_BEFORE = 60 * 1000; // Show warning 1 minute before logout

// Routes that only admin can access
const ADMIN_ONLY_ROUTES = ['/admin/users'];

export default function ProtectedRoute({ children, adminOnly = false }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin, userRole, loading: authLoading } = useAuth();

  const idleTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const countdownRef = useRef(null);

  useEffect(() => {
    // If auth is not initialized due to missing config, we redirect immediately
    if (!auth) {
      setLoading(false);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      clearAllTimers();
      await signOut(auth);
      navigate('/login', { state: { message: 'Sesi Anda telah berakhir karena tidak ada aktivitas selama 5 menit.' } });
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [navigate]);

  const clearAllTimers = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    setShowWarning(false);
    setCountdown(60);
  }, []);

  const resetIdleTimer = useCallback(() => {
    clearAllTimers();

    // Set warning timer (4 minutes)
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setCountdown(60);

      // Start countdown
      let secs = 60;
      countdownRef.current = setInterval(() => {
        secs -= 1;
        setCountdown(secs);
        if (secs <= 0) {
          clearInterval(countdownRef.current);
        }
      }, 1000);
    }, IDLE_TIMEOUT - WARNING_BEFORE);

    // Set logout timer (5 minutes)
    idleTimerRef.current = setTimeout(() => {
      handleLogout();
    }, IDLE_TIMEOUT);
  }, [clearAllTimers, handleLogout]);

  const handleStayActive = useCallback(() => {
    resetIdleTimer();
  }, [resetIdleTimer]);

  // Setup idle detection when user is authenticated
  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];

    const onActivity = () => {
      // Only reset if warning is NOT showing — if warning is showing, user must click "Stay Active"
      if (!showWarning) {
        resetIdleTimer();
      }
    };

    events.forEach(event => window.addEventListener(event, onActivity, { passive: true }));
    resetIdleTimer();

    return () => {
      events.forEach(event => window.removeEventListener(event, onActivity));
      clearAllTimers();
    };
  }, [user, showWarning, resetIdleTimer, clearAllTimers]);

  if (loading || authLoading) {
    return <div style={{ textAlign: 'center', marginTop: '5rem', color: 'var(--text-secondary)' }}>Memeriksa autentikasi...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Role check: admin-only routes
  const isAdminOnlyRoute = adminOnly || ADMIN_ONLY_ROUTES.some(r => location.pathname.startsWith(r));
  if (isAdminOnlyRoute && userRole !== null && !isAdmin) {
    return (
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', gap: '1.5rem' }}>
        <div style={{ background: 'rgba(239,68,68,0.1)', padding: '1.5rem', borderRadius: '50%' }}>
          <ShieldOff size={48} color="#ef4444" />
        </div>
        <h2 style={{ fontSize: '1.8rem', margin: 0 }}>Akses Ditolak</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
          Halaman ini hanya bisa diakses oleh <strong>Admin</strong>. Role Anda saat ini adalah <strong>{userRole}</strong>.
        </p>
        <button onClick={() => navigate('/admin')} className="btn btn-primary">
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  return (
    <>
      {children}

      {/* Idle Warning Overlay */}
      {showWarning && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 99999, padding: '1rem',
        }}>
          <div className="glass" style={{
            width: '100%', maxWidth: '420px', borderRadius: '20px', padding: '2.5rem',
            textAlign: 'center', animation: 'fadeInUp 0.3s ease',
          }}>
            <div style={{
              display: 'inline-flex', background: 'rgba(234, 179, 8, 0.15)',
              padding: '1.2rem', borderRadius: '50%', marginBottom: '1.5rem',
            }}>
              <Clock color="#eab308" size={36} />
            </div>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.8rem' }}>Sesi Akan Berakhir</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              Anda tidak aktif selama beberapa waktu. Sesi akan otomatis berakhir dalam:
            </p>

            {/* Countdown */}
            <div style={{
              fontSize: '3rem', fontWeight: 700, marginBottom: '1.5rem',
              background: 'linear-gradient(90deg, #eab308, #ef4444)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {countdown}<span style={{ fontSize: '1.2rem' }}> detik</span>
            </div>

            {/* Progress Bar */}
            <div style={{
              width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)',
              borderRadius: '2px', marginBottom: '2rem', overflow: 'hidden',
            }}>
              <div style={{
                height: '100%', borderRadius: '2px',
                background: countdown > 30 ? '#eab308' : '#ef4444',
                width: `${(countdown / 60) * 100}%`,
                transition: 'width 1s linear, background 0.5s ease',
              }} />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={handleLogout} className="btn" style={{
                border: '1px solid var(--border-color)', padding: '0.7rem 1.5rem',
              }}>
                Logout Sekarang
              </button>
              <button onClick={handleStayActive} className="btn btn-primary" style={{
                padding: '0.7rem 1.5rem',
              }}>
                Tetap Aktif
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
