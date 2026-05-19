import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit, Users, Shield, UserPlus, X, Save, Mail, User, Eye, EyeOff, AtSign } from 'lucide-react';
import { getUsers, saveUser, deleteUser as deleteUserDoc, isUsernameTaken } from '../../utils/storage';
import { createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../utils/firebase';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    displayName: '',
    email: '',
    password: '',
    role: 'editor',
  });

  useEffect(() => {
    if (auth) {
      const unsub = onAuthStateChanged(auth, (u) => setCurrentAdmin(u));
      return () => unsub();
    }
  }, []);

  const loadUsers = async () => {
    const data = await getUsers();
    setUsers(data);
  };

  useEffect(() => {
    loadUsers();
    window.addEventListener('users_updated', loadUsers);
    return () => window.removeEventListener('users_updated', loadUsers);
  }, []);

  const resetForm = () => {
    setFormData({ username: '', displayName: '', email: '', password: '', role: 'editor' });
    setEditingUser(null);
    setError('');
    setShowPassword(false);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username || '',
      displayName: user.displayName || '',
      email: user.email || '',
      password: '',
      role: user.role || 'editor',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (editingUser) {
        // Check username uniqueness on edit
        if (formData.username && formData.username !== editingUser.username) {
          const taken = await isUsernameTaken(formData.username, editingUser.id);
          if (taken) { setError('Username sudah digunakan!'); setLoading(false); return; }
        }
        await saveUser({
          ...editingUser,
          username: formData.username.toLowerCase().replace(/[^a-z0-9._-]/g, ''),
          displayName: formData.displayName,
          role: formData.role,
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Create new user via Firebase Auth
        if (!formData.email || !formData.password) {
          setError('Email dan password wajib diisi!');
          setLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          setError('Password minimal 6 karakter!');
          setLoading(false);
          return;
        }
        // Check username
        const cleanUsername = formData.username.toLowerCase().replace(/[^a-z0-9._-]/g, '');
        if (cleanUsername && cleanUsername.length >= 3) {
          const taken = await isUsernameTaken(cleanUsername);
          if (taken) { setError('Username sudah digunakan!'); setLoading(false); return; }
        }

        const adminEmail = currentAdmin?.email || 'Unknown Admin';

        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const newUser = userCredential.user;

        await saveUser({
          id: newUser.uid,
          username: cleanUsername || '',
          displayName: formData.displayName || cleanUsername || formData.email.split('@')[0],
          email: formData.email,
          role: formData.role,
          createdBy: adminEmail,
          createdAt: new Date().toISOString(),
        });
      }

      setShowModal(false);
      resetForm();
      loadUsers();
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email sudah digunakan oleh akun lain.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password terlalu lemah, minimal 6 karakter.');
      } else {
        setError('Gagal: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus user "${user.displayName || user.email}"? \n\nCatatan: Ini hanya menghapus data user dari database. Akun Firebase Auth perlu dihapus melalui Firebase Console.`)) {
      await deleteUserDoc(user.id);
      loadUsers();
    }
  };

  const getRoleBadge = (role) => {
    const styles = {
      admin: { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', label: '🛡️ Admin' },
      editor: { bg: 'rgba(14, 165, 233, 0.15)', color: '#0ea5e9', label: '✏️ Editor' },
      viewer: { bg: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', label: '👁️ Viewer' },
    };
    const s = styles[role] || styles.viewer;
    return (
      <span style={{ background: s.bg, color: s.color, padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
        {s.label}
      </span>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = typeof dateStr === 'object' && dateStr.toDate ? dateStr.toDate() : new Date(dateStr);
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  const inputStyle = {
    width: '100%', padding: '0.8rem 1rem', borderRadius: '8px',
    border: '1px solid var(--border-color)', background: 'var(--input-bg)',
    color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', outline: 'none',
  };

  const labelStyle = { display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <Users size={32} /> Kelola User
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Buat dan kelola akun pengguna dari sini.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/admin" className="btn" style={{ border: '1px solid var(--border-color)' }}>
            <ArrowLeft size={18} /> Kembali
          </Link>
          <button onClick={openCreateModal} className="btn btn-primary">
            <UserPlus size={18} /> Buat User Baru
          </button>
        </div>
      </header>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(14, 165, 233, 0.1)', padding: '1rem', borderRadius: '50%' }}>
            <Users color="var(--accent-primary)" size={28} />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{users.length}</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Total User</div>
          </div>
        </div>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '50%' }}>
            <Shield color="#ef4444" size={28} />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{users.filter(u => u.role === 'admin').length}</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Admin</div>
          </div>
        </div>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '1rem', borderRadius: '50%' }}>
            <Edit color="var(--accent-secondary)" size={28} />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{users.filter(u => u.role === 'editor').length}</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Editor</div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>User</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Email</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Role</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Dibuat Oleh</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Tanggal Dibuat</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Users size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                  <p>Belum ada user terdaftar.</p>
                  <button onClick={openCreateModal} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                    <UserPlus size={16} /> Buat User Pertama
                  </button>
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
                      }}>
                        {(user.displayName || user.email || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <span style={{ fontWeight: 500 }}>{user.displayName || '-'}</span>
                        {user.username && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', marginTop: '0.15rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <AtSign size={11} />@{user.username}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user.email}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>{getRoleBadge(user.role)}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <User size={14} />
                      <span>{user.createdBy || 'System'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {formatDate(user.createdAt)}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => openEditModal(user)} className="btn" style={{ padding: '0.4rem', background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-primary)' }} title="Edit User">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(user)} className="btn" style={{ padding: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} title="Hapus User">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '1rem',
        }} onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="glass" style={{
            width: '100%', maxWidth: '500px', borderRadius: '20px', padding: '2rem',
            animation: 'fadeInUp 0.3s ease',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {editingUser ? <><Edit size={22} /> Edit User</> : <><UserPlus size={22} /> Buat User Baru</>}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="btn" style={{ padding: '0.4rem', background: 'rgba(255,255,255,0.05)' }}>
                <X size={18} />
              </button>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}><AtSign size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />Username</label>
                <input type="text" value={formData.username} onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '').substring(0, 30) }))} style={inputStyle} placeholder="contoh: renaldy" />
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Huruf kecil, angka, titik, strip. Untuk login.</p>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}><User size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />Nama Lengkap</label>
                <input type="text" value={formData.displayName} onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))} style={inputStyle} placeholder="Masukkan nama lengkap" />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}><Mail size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} style={{ ...inputStyle, opacity: editingUser ? 0.5 : 1 }} placeholder="user@example.com" disabled={!!editingUser} required />
                {editingUser && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Email tidak dapat diubah.</p>}
              </div>

              {!editingUser && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={labelStyle}>🔒 Password</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPassword ? 'text' : 'password'} value={formData.password} onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))} style={{ ...inputStyle, paddingRight: '3rem' }} placeholder="Minimal 6 karakter" required minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '0.8rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={labelStyle}><Shield size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />Role</label>
                <select value={formData.role} onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))} style={inputStyle}>
                  <option value="admin" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>🛡️ Admin - Akses penuh</option>
                  <option value="editor" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>✏️ Editor - Kelola konten</option>
                  <option value="viewer" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>👁️ Viewer - Hanya lihat</option>
                </select>
              </div>

              {!editingUser && currentAdmin && (
                <div style={{ background: 'rgba(14, 165, 233, 0.05)', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={14} /> Dibuat oleh: <strong style={{ color: 'var(--text-primary)' }}>{currentAdmin.email}</strong>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="btn" style={{ border: '1px solid var(--border-color)' }}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Menyimpan...' : <><Save size={16} /> {editingUser ? 'Simpan Perubahan' : 'Buat User'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
