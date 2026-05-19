import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { getUserByUsername } from '../utils/storage';
import { Lock, Loader, KeyRound, ArrowLeft, Mail, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState('');

  const navigate = useNavigate();
  const isConfigured = import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'your_api_key_here';

  const inputStyle = {
    width: '100%', padding: '0.8rem', borderRadius: '8px',
    border: '1px solid var(--border-color)', background: 'var(--input-bg)',
    color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', outline: 'none',
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!isConfigured) { setError('Firebase belum dikonfigurasi.'); return; }
    setLoading(true);
    try {
      let loginEmail = identifier.trim();
      if (!loginEmail.includes('@')) {
        const user = await getUserByUsername(loginEmail);
        if (!user) { setError('Username tidak ditemukan.'); setLoading(false); return; }
        loginEmail = user.email;
      }
      await signInWithEmailAndPassword(auth, loginEmail, password);
      navigate('/admin');
    } catch (err) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setError('Email/username atau password salah.');
      } else if (err.code === 'auth/user-not-found') {
        setError('Akun tidak ditemukan.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Terlalu banyak percobaan. Coba lagi nanti.');
      } else {
        setError('Gagal login: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail.trim()) { setResetError('Masukkan email terlebih dahulu.'); return; }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetSuccess(true);
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setResetError('Email tidak terdaftar.');
      } else if (err.code === 'auth/invalid-email') {
        setResetError('Format email tidak valid.');
      } else {
        setResetError('Gagal mengirim email: ' + err.message);
      }
    } finally {
      setResetLoading(false);
    }
  };

  // ── Forgot Password View ──
  if (showForgot) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '3rem 2rem' }}>
          <button
            onClick={() => { setShowForgot(false); setResetSuccess(false); setResetError(''); setResetEmail(''); }}
            className="btn"
            style={{ marginBottom: '1.5rem', background: 'transparent', border: '1px solid var(--border-color)', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            <ArrowLeft size={15} /> Kembali
          </button>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'inline-flex', background: 'rgba(139,92,246,0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
              <KeyRound color="var(--accent-secondary)" size={32} />
            </div>
            <h1 style={{ fontSize: '1.8rem' }}>Reset Password</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Masukkan email akunmu, kami akan kirim link reset password.
            </p>
          </div>

          {resetSuccess ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e', padding: '1.2rem', borderRadius: '10px', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
                <Mail size={20} style={{ marginBottom: '0.5rem' }} /><br />
                Email reset password sudah dikirim ke<br />
                <strong>{resetEmail}</strong><br />
                Cek inbox (atau folder spam) kamu.
              </div>
              <button
                onClick={() => { setShowForgot(false); setResetSuccess(false); setResetEmail(''); }}
                className="btn btn-primary"
                style={{ justifyContent: 'center', width: '100%', padding: '0.8rem' }}
              >
                Kembali ke Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {resetError && (
                <div style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444', padding: '0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
                  ⚠️ {resetError}
                </div>
              )}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Email Akun
                </label>
                <input
                  type="email" value={resetEmail}
                  onChange={e => setResetEmail(e.target.value)}
                  required placeholder="contoh: renaldy@gmail.com"
                  style={inputStyle}
                />
              </div>
              <button
                type="submit" className="btn btn-primary"
                disabled={resetLoading}
                style={{ justifyContent: 'center', padding: '0.8rem', opacity: resetLoading ? 0.7 : 1 }}
              >
                {resetLoading ? <><Loader size={18} className="animate-spin" /> Mengirim...</> : <><Mail size={18} /> Kirim Link Reset</>}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ── Login View ──
  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '3rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', background: 'rgba(14, 165, 233, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
            <Lock color="var(--accent-primary)" size={32} />
          </div>
          <h1 style={{ fontSize: '2rem' }}>Admin Login</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Masuk untuk mengelola artikel</p>
        </div>

        {!isConfigured && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            ⚠️ <strong>Perhatian:</strong> Kunci Firebase di file <code>.env.local</code> belum diisi.
          </div>
        )}

        {error && (
          <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.08)', padding: '0.8rem', borderRadius: '8px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Username atau Email</label>
            <input
              type="text" value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required placeholder="contoh: renaldy atau renaldy@gmail.com"
              style={inputStyle}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Bisa login dengan username atau email
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label style={{ color: 'var(--text-secondary)' }}>Password</label>
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.8rem', cursor: 'pointer', padding: 0, fontWeight: 500 }}
              >
                Lupa password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ ...inputStyle, paddingRight: '3rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit" className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '0.5rem', justifyContent: 'center', padding: '0.8rem', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? <><Loader size={18} className="animate-spin" /> Memproses...</> : 'Masuk'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Belum punya akun?{' '}
            <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
              Daftar di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
