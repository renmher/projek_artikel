import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../utils/firebase';
import { saveUser, getUsers } from '../../utils/storage';
import { ShieldCheck, Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Halaman setup admin pertama.
 * Hanya bisa diakses jika belum ada user dengan role 'admin' di database.
 * Setelah admin pertama dibuat, halaman ini akan menolak akses.
 */
export default function CreateAdmin() {
  const navigate = useNavigate();
  const [step, setStep] = useState('check'); // 'check' | 'form' | 'done' | 'blocked'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Check on mount if admin already exists
  React.useEffect(() => {
    const check = async () => {
      try {
        const users = await getUsers();
        const adminExists = users.some(u => u.role === 'admin');
        setStep(adminExists ? 'blocked' : 'form');
      } catch {
        setStep('form');
      }
    };
    check();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      // Double-check: no admin yet
      const users = await getUsers();
      const adminExists = users.some(u => u.role === 'admin');
      if (adminExists) {
        setStep('blocked');
        return;
      }

      const credential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const uid = credential.user.uid;

      const cleanUsername = formData.username
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .substring(0, 30) || formData.email.split('@')[0];

      await saveUser({
        id: uid,
        username: cleanUsername,
        displayName: formData.displayName || cleanUsername,
        email: formData.email,
        role: 'admin',
        createdBy: 'System Setup',
        createdAt: new Date().toISOString(),
      });

      setStep('done');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah digunakan. Coba email lain atau login langsung.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else {
        setError('Gagal membuat admin: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '8px',
    border: '1px solid var(--border-color)', background: 'var(--input-bg)',
    color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', outline: 'none',
  };

  const labelStyle = {
    display: 'block', marginBottom: '0.5rem',
    color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem',
  };

  if (step === 'check') {
    return (
      <div style={{ textAlign: 'center', marginTop: '5rem', color: 'var(--text-secondary)' }}>
        Memeriksa database...
      </div>
    );
  }

  if (step === 'blocked') {
    return (
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center', gap: '1.5rem' }}>
        <div style={{ background: 'rgba(239,68,68,0.1)', padding: '1.5rem', borderRadius: '50%' }}>
          <Lock size={48} color="#ef4444" />
        </div>
        <h2 style={{ fontSize: '1.8rem', margin: 0 }}>Setup Sudah Selesai</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '420px' }}>
          Akun admin sudah ada di sistem. Halaman setup ini tidak bisa digunakan lagi.
          Silakan login dengan akun admin yang sudah ada.
        </p>
        <button onClick={() => navigate('/login')} className="btn btn-primary">
          Pergi ke Login
        </button>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center', gap: '1.5rem' }}>
        <div style={{ background: 'rgba(34,197,94,0.1)', padding: '1.5rem', borderRadius: '50%' }}>
          <ShieldCheck size={48} color="#22c55e" />
        </div>
        <h2 style={{ fontSize: '1.8rem', margin: 0 }}>Admin Berhasil Dibuat!</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '420px' }}>
          Akun admin <strong>{formData.email}</strong> sudah siap. Silakan login untuk mulai mengelola sistem.
        </p>
        <button onClick={() => navigate('/login')} className="btn btn-primary">
          Login Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(139,92,246,0.15))',
            padding: '1rem', borderRadius: '50%', marginBottom: '1rem',
          }}>
            <ShieldCheck color="#ef4444" size={32} />
          </div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Setup Admin Pertama</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Buat akun admin untuk mengelola seluruh sistem. Halaman ini hanya bisa digunakan sekali.
          </p>
        </div>

        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '0.8rem 1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#ef4444', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <span>Akun ini akan memiliki akses penuh: kelola artikel, approve/tolak konten editor, dan kelola semua user.</span>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={labelStyle}>Nama Lengkap</label>
            <input
              type="text" name="displayName" value={formData.displayName}
              onChange={handleChange} style={inputStyle}
              placeholder="Contoh: Super Admin"
            />
          </div>

          <div>
            <label style={labelStyle}>Username</label>
            <input
              type="text" name="username" value={formData.username}
              onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '').substring(0, 30) }))}
              style={inputStyle} placeholder="Contoh: admin"
            />
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              Huruf kecil, angka, titik, strip. Untuk login.
            </p>
          </div>

          <div>
            <label style={labelStyle}>Email *</label>
            <input
              type="email" name="email" value={formData.email}
              onChange={handleChange} style={inputStyle}
              placeholder="admin@example.com" required
            />
          </div>

          <div>
            <label style={labelStyle}>Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'} name="password"
                value={formData.password} onChange={handleChange}
                style={{ ...inputStyle, paddingRight: '3rem' }}
                placeholder="Minimal 6 karakter" required minLength={6}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Konfirmasi Password *</label>
            <input
              type={showPassword ? 'text' : 'password'} name="confirmPassword"
              value={formData.confirmPassword} onChange={handleChange}
              style={inputStyle} placeholder="Ulangi password" required minLength={6}
            />
          </div>

          <button
            type="submit" className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '0.5rem', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Membuat Admin...' : <><ShieldCheck size={18} /> Buat Akun Admin</>}
          </button>
        </form>
      </div>
    </div>
  );
}
