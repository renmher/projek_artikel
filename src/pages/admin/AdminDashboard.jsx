import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Plus, ArrowLeft, BarChart2, Heart, FileText, Pin, PinOff, Users, CheckCircle, XCircle, Clock, ShieldCheck, UserCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getArticles, deleteArticle, saveArticle, getUsers } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminDashboard() {
  const [articles, setArticles] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [isClaiming, setIsClaiming] = useState(false);
  const { isAdmin, isEditor, userProfile } = useAuth();

  const loadArticles = async () => {
    const data = await getArticles();
    // Editor only sees their own articles; admin sees all
    if (!isAdmin && userProfile) {
      const myName = userProfile.displayName || userProfile.username || userProfile.email;
      setArticles(data.filter(a => a.author === myName || a.authorId === userProfile.id));
    } else {
      setArticles(data);
    }
  };

  useEffect(() => {
    loadArticles();
    getUsers().then(u => setUserCount(u.length));
    window.addEventListener('articles_updated', loadArticles);
    return () => window.removeEventListener('articles_updated', loadArticles);
  }, []);

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (window.confirm('Apakah Anda yakin ingin menghapus artikel ini?')) {
      await deleteArticle(id);
      loadArticles();
    }
  };

  const handleTogglePin = async (article) => {
    if (!isAdmin) return;
    await saveArticle({ ...article, pinned: !article.pinned });
    loadArticles();
  };

  const handleApprove = async (article) => {
    if (!isAdmin) return;
    await saveArticle({ ...article, status: 'published', approvedBy: userProfile?.email || 'Admin', approvedAt: new Date().toISOString() });
    loadArticles();
  };

  const handleReject = async (article) => {
    if (!isAdmin) return;
    const reason = window.prompt('Alasan penolakan (opsional):');
    await saveArticle({ ...article, status: 'rejected', rejectedBy: userProfile?.email || 'Admin', rejectedAt: new Date().toISOString(), rejectReason: reason || '' });
    loadArticles();
  };

  const handleClaimArticles = async () => {
    if (!userProfile) return;
    const myName = userProfile.displayName || userProfile.username || userProfile.email;
    const unclaimed = articles.filter(a => !a.author || a.author === 'Admin');
    if (unclaimed.length === 0) {
      alert('Tidak ada artikel dengan author "Admin" yang perlu diklaim.');
      return;
    }
    if (!window.confirm(`Update ${unclaimed.length} artikel (author: "Admin") menjadi "${myName}"?`)) return;
    setIsClaiming(true);
    try {
      await Promise.all(unclaimed.map(a => saveArticle({ ...a, author: myName, authorId: userProfile.id })));
      loadArticles();
      alert(`✅ ${unclaimed.length} artikel berhasil diklaim atas nama "${myName}".`);
    } catch (e) {
      alert('Gagal: ' + e.message);
    } finally {
      setIsClaiming(false);
    }
  };

  const pendingArticles = articles.filter(a => a.status === 'pending');
  const publishedArticles = articles.filter(a => a.status === 'published');

  const getStatusBadge = (status) => {
    const map = {
      published: { bg: 'rgba(34,197,94,0.15)', color: '#22c55e', label: '✅ Published' },
      draft: { bg: 'rgba(234,179,8,0.15)', color: '#eab308', label: '📝 Draft' },
      pending: { bg: 'rgba(14,165,233,0.15)', color: '#0ea5e9', label: '⏳ Menunggu Approval' },
      rejected: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: '❌ Ditolak' },
    };
    const s = map[status] || map.draft;
    return (
      <span style={{ background: s.bg, color: s.color, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            {isAdmin ? 'Admin Panel' : 'Editor Panel'}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {isAdmin ? 'Kelola semua artikel dan user.' : 'Kelola artikel Anda dari sini.'}
          </p>
          {/* Role Badge */}
          <div style={{ marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: isAdmin ? 'rgba(239,68,68,0.1)' : 'rgba(14,165,233,0.1)', color: isAdmin ? '#ef4444' : '#0ea5e9', padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600 }}>
            <ShieldCheck size={14} /> {isAdmin ? 'Admin' : 'Editor'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn" style={{ border: '1px solid var(--border-color)' }}>
            <ArrowLeft size={18} /> Kembali ke Web
          </Link>
          {isAdmin && (
            <Link to="/admin/users" className="btn" style={{ border: '1px solid var(--border-color)', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-secondary)' }}>
              <Users size={18} /> Kelola User
            </Link>
          )}
          {isAdmin && articles.some(a => !a.author || a.author === 'Admin') && (
            <button
              onClick={handleClaimArticles}
              disabled={isClaiming}
              className="btn"
              style={{ border: '1px solid var(--border-color)', background: 'rgba(234,179,8,0.1)', color: '#eab308', opacity: isClaiming ? 0.7 : 1 }}
              title="Update semua artikel yang author-nya masih 'Admin'"
            >
              <UserCheck size={18} /> {isClaiming ? 'Mengklaim...' : 'Klaim Artikel Lama'}
            </button>
          )}
          <Link to="/admin/editor" className="btn btn-primary">
            <Plus size={18} /> Tulis Artikel
          </Link>
        </div>
      </header>

      {/* Analytics Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(14, 165, 233, 0.1)', padding: '1rem', borderRadius: '50%' }}>
            <FileText color="var(--accent-primary)" size={28} />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{articles.length}</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Total Artikel</div>
          </div>
        </div>
        {isAdmin && pendingArticles.length > 0 && (
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', borderColor: '#0ea5e9' }}>
            <div style={{ background: 'rgba(14, 165, 233, 0.15)', padding: '1rem', borderRadius: '50%' }}>
              <Clock color="#0ea5e9" size={28} />
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1, color: '#0ea5e9' }}>{pendingArticles.length}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Menunggu Approval</div>
            </div>
          </div>
        )}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '50%' }}>
            <Heart color="#ef4444" size={28} />
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>
              {articles.reduce((acc, curr) => acc + (curr.likes || 0), 0)}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Total Kesukaan</div>
          </div>
        </div>
        {isAdmin && (
          <Link to="/admin/users" className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '1rem', borderRadius: '50%' }}>
              <Users color="var(--accent-secondary)" size={28} />
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{userCount}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>Total User</div>
            </div>
          </Link>
        )}
      </div>

      {/* Pending Approval Section (Admin only) */}
      {isAdmin && pendingArticles.length > 0 && (
        <div className="glass" style={{ padding: '2rem', borderRadius: '16px', marginBottom: '2rem', border: '1px solid rgba(14,165,233,0.3)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#0ea5e9' }}>
            <Clock size={24} /> Artikel Menunggu Approval ({pendingArticles.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingArticles.map(article => (
              <div key={article.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem 1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.3rem' }}>{article.title}</div>
                  <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--accent-secondary)', padding: '2px 8px', borderRadius: '8px', fontSize: '0.75rem' }}>
                      {article.category}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>oleh {article.author || 'Unknown'}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{article.date}</span>
                  </div>
                  {article.summary && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem', lineHeight: 1.4 }}>
                      {article.summary.substring(0, 120)}{article.summary.length > 120 ? '...' : ''}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <Link to={`/admin/editor/${article.id}`} className="btn" style={{ padding: '0.5rem 0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}>
                    <Edit size={15} /> Review
                  </Link>
                  <button onClick={() => handleReject(article)} className="btn" style={{ padding: '0.5rem 0.8rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                    <XCircle size={15} /> Tolak
                  </button>
                  <button onClick={() => handleApprove(article)} className="btn" style={{ padding: '0.5rem 0.8rem', background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e' }}>
                    <CheckCircle size={15} /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      {articles.reduce((acc, curr) => acc + (curr.likes || 0), 0) > 0 && (
        <div className="glass" style={{ padding: '2rem', borderRadius: '16px', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <BarChart2 size={24} color="var(--accent-primary)" /> Top 5 Artikel Disukai
          </h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={[...articles].sort((a,b) => (b.likes||0) - (a.likes||0)).slice(0, 5).map(a => ({ name: a.title.substring(0, 15) + (a.title.length > 15 ? '...' : ''), likes: a.likes || 0 }))} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis stroke="var(--text-secondary)" axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px' }} />
                <Bar dataKey="likes" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Articles Table */}
      <div className="glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Judul</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Kategori</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Status</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Tanggal</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {articles.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Belum ada artikel.
                </td>
              </tr>
            ) : (
              articles.map(article => (
                <tr key={article.id} style={{ borderTop: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>
                    {article.pinned && <Pin size={14} color="var(--accent-primary)" style={{ marginRight: '0.5rem' }} />}
                    {article.title}
                    {article.author && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>oleh {article.author}</div>}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--accent-secondary)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>
                      {article.category}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    {getStatusBadge(article.status)}
                    {article.status === 'rejected' && article.rejectReason && (
                      <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '0.3rem' }}>Alasan: {article.rejectReason}</div>
                    )}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{article.date}</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      {/* Admin: approve pending */}
                      {isAdmin && article.status === 'pending' && (
                        <button onClick={() => handleApprove(article)} className="btn" style={{ padding: '0.4rem', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }} title="Approve">
                          <CheckCircle size={16} />
                        </button>
                      )}
                      {/* Admin: pin/unpin */}
                      {isAdmin && (
                        <button onClick={() => handleTogglePin(article)} className="btn" style={{ padding: '0.4rem', background: article.pinned ? 'rgba(14, 165, 233, 0.2)' : 'rgba(255,255,255,0.05)', color: article.pinned ? 'var(--accent-primary)' : 'var(--text-muted)' }} title={article.pinned ? 'Unpin' : 'Pin'}>
                          {article.pinned ? <PinOff size={16} /> : <Pin size={16} />}
                        </button>
                      )}
                      {/* Both: edit */}
                      <Link to={`/admin/editor/${article.id}`} className="btn" style={{ padding: '0.4rem', background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-primary)' }}>
                        <Edit size={16} />
                      </Link>
                      {/* Admin only: delete */}
                      {isAdmin && (
                        <button onClick={() => handleDelete(article.id)} className="btn" style={{ padding: '0.4rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
