import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { saveUser, isUsernameTaken } from '../utils/storage';
import { UserPlus, Eye, EyeOff, AtSign, Check, X as XIcon, Loader } from 'lucide-react';

export default function Register() {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null); // null | 'checking' | 'available' | 'taken' | 'invalid'
  const navigate = useNavigate();

  const isConfigured = import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'your_api_key_here';

  const formatUsername = (value) => {
    return value.toLowerCase().replace(/[^a-z0-9._-]/g, '').substring(0, 30);
  };

  let usernameTimeout = null;
  const handleUsernameChange = (e) => {
    const formatted = formatUsername(e.target.value);
    setUsername(formatted);

    if (!formatted || formatted.length < 3) {
      setUsernameStatus(formatted.length > 0 ? 'invalid' : null);
      return;
    }

    setUsernameStatus('checking');
    clearTimeout(usernameTimeout);
    usernameTimeout = setTimeout(async () => {
      const taken = await isUsernameTaken(formatted);
      setUsernameStatus(taken ? 'taken' : 'available');
    }, 500);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      setError('Firebase belum dikonfigurasi. Harap isi file .env.local');
      return;
    }

    if (!username || username.length < 3) {
      setError('Username minimal 3 karakter!');
      return;
    }

    if (usernameStatus === 'taken') {
      setError('Username sudah digunakan, pilih yang lain.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok!');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter!');
      return;
    }

    setLoading(true);
    try {
      // Double-check username availability
      const taken = await isUsernameTaken(username);
      if (taken) {
        setError('Username sudah digunakan, pilih yang lain.');
        setUsernameStatus('taken');
        setLoading(false);
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (displayName) {
        await updateProfile(user, { displayName });
      }

      await saveUser({
        id: user.uid,
        username: username,
        displayName: displayName || username,
        email: email,
        role: 'editor',
        createdBy: 'Self-registered',
        createdAt: new Date().toISOString(),
      });

      navigate('/admin');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah digunakan oleh akun lain.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password terlalu lemah, minimal 6 karakter.');
      } else {
        setError('Gagal register: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.8rem', borderRadius: '8px',
    border: '1px solid var(--border-color)', background: 'var(--input-bg)',
    color: 'var(--text-primary)', outline: 'none', fontFamily: 'var(--font-sans)',
    transition: 'border-color 0.3s ease',
  };

  const getUsrnameStatusUI = () => {
    if (!usernameStatus || !username) return null;
    const configs = {
      checking: { color: 'var(--text-muted)', icon: <Loader size={14} className="animate-spin" />, text: 'Mengecek...' },
      available: { color: '#22c55e', icon: <Check size={14} />, text: 'Username tersedia ✓' },
      taken: { color: '#ef4444', icon: <XIcon size={14} />, text: 'Username sudah dipakai ✗' },
      invalid: { color: '#eab308', icon: null, text: 'Minimal 3 karakter' },
    };
    const c = configs[usernameStatus];
    return (
      <p style={{ fontSize: '0.75rem', color: c.color, marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
        {c.icon} {c.text}
      </p>
    );
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '430px', padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(14, 165, 233, 0.15))',
            padding: '1rem', borderRadius: '50%', marginBottom: '1rem',
          }}>
            <UserPlus color="var(--accent-secondary)" size={32} />
          </div>
          <h1 style={{ fontSize: '2rem' }}>Buat Akun</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Daftar untuk mulai mengelola konten</p>
        </div>

        {!isConfigured && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            ⚠️ <strong>Perhatian:</strong> Firebase belum dikonfigurasi.
          </div>
        )}

        {error && (
          <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.08)', padding: '0.8rem', borderRadius: '8px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <AtSign size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />Username
            </label>
            <input
              type="text"
              value={username}
              onChange={handleUsernameChange}
              required
              minLength={3}
              maxLength={30}
              style={{
                ...inputStyle,
                borderColor: usernameStatus === 'available' ? '#22c55e' :
                             usernameStatus === 'taken' ? '#ef4444' :
                             'var(--border-color)',
              }}
              placeholder="contoh: renaldy"
            />
            {getUsrnameStatusUI()}
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Huruf kecil, angka, titik, strip. Digunakan untuk login.
            </p>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nama Lengkap</label>
            <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} style={inputStyle} placeholder="Masukkan nama lengkap (opsional)" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} placeholder="user@example.com" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'} value={password}
                onChange={(e) => setPassword(e.target.value)} required minLength={6}
                style={{ ...inputStyle, paddingRight: '3rem' }} placeholder="Minimal 6 karakter"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Konfirmasi Password</label>
            <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} style={inputStyle} placeholder="Ulangi password" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading || usernameStatus === 'taken' || usernameStatus === 'checking'}
            style={{ marginTop: '0.5rem', justifyContent: 'center', padding: '0.8rem', opacity: (loading || usernameStatus === 'taken') ? 0.7 : 1 }}>
            {loading ? <><Loader size={18} className="animate-spin" /> Mendaftar...</> : 'Daftar Sekarang'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Sudah punya akun?{' '}
            <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
