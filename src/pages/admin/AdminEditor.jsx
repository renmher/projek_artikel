import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { ArrowLeft, Save, Image as ImageIcon, Loader, FileText, Link as LinkIcon, Eye, EyeOff, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getArticle, saveArticle, generateId } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const uploadToCloudinary = async (file, folder = 'articles') => {
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('folder', folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error('Upload gagal: ' + res.statusText);
  const data = await res.json();
  return data.secure_url;
};

export default function AdminEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const { isAdmin, userProfile } = useAuth();
  const fileInputRef = useRef(null);
  const mdInputRef = useRef(null);
  const textareaRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const coverInputRef = useRef(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'DevOps',
    tags: '',
    summary: '',
    content: '',
    author: '',
    readTime: '5 min read',
    status: 'published',
    coverImage: ''
  });

  // Set author dari profil user yang login (hanya untuk artikel baru)
  useEffect(() => {
    if (!isEditing && userProfile) {
      const authorName = userProfile.displayName || userProfile.username || userProfile.email || 'Unknown';
      setFormData(prev => ({ ...prev, author: authorName }));
    }
  }, [userProfile, isEditing]);

  useEffect(() => {
    if (isEditing) {
      const fetchArticle = async () => {
        const article = await getArticle(id);
        if (article) {
          setFormData(article);
        } else {
          navigate('/admin');
        }
      };
      fetchArticle();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Compress image using Canvas before uploading
  const compressImage = (file, maxWidth = 1280, quality = 0.82) => {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
      };
      img.src = url;
    });
  };

  const insertAtCursor = (textToInsert) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const startPos = textarea.selectionStart;
      const endPos = textarea.selectionEnd;
      const currentContent = formData.content;
      
      const newContent = currentContent.substring(0, startPos) + 
                         textToInsert + 
                         currentContent.substring(endPos, currentContent.length);
                         
      setFormData(prev => ({ ...prev, content: newContent }));
      
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(startPos + textToInsert.length, startPos + textToInsert.length);
      }, 0);
    } else {
      setFormData(prev => ({ ...prev, content: prev.content + textToInsert }));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImage(file, 1280, 0.82);
      const url = await uploadToCloudinary(compressed, 'articles/images');
      insertAtCursor(`\n![Gambar](${url})\n`);
    } catch (error) {
      alert('Gagal mengunggah gambar: ' + error.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleInsertLink = () => {
    const textarea = textareaRef.current;
    let selectedText = "";
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
      selectedText = formData.content.substring(textarea.selectionStart, textarea.selectionEnd);
    }

    const url = window.prompt("Masukkan alamat URL (misal: https://google.com):");
    if (!url) return;
    
    const text = selectedText || window.prompt("Masukkan teks untuk link tersebut:") || url;
    
    insertAtCursor(`[${text}](${url})`);
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploadingCover(true);
    try {
      const compressed = await compressImage(file, 900, 0.80);
      const url = await uploadToCloudinary(compressed, 'articles/covers');
      setFormData(prev => ({ ...prev, coverImage: url }));
    } catch (error) {
      alert('Gagal mengunggah cover: ' + error.message);
    } finally {
      setIsUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleMarkdownImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      setFormData(prev => ({
        ...prev,
        content: prev.content ? prev.content + '\n\n' + text : text
      }));
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content) {
      alert('Judul dan Konten wajib diisi!');
      return;
    }

    const wordCount = formData.content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(wordCount / 200));

    // For editors, force status to 'pending' when they want to publish
    let finalStatus = formData.status || (isAdmin ? 'published' : 'draft');
    if (!isAdmin && finalStatus === 'published') {
      finalStatus = 'pending';
    }

    const articleToSave = {
      ...formData,
      id: isEditing ? formData.id : generateId(formData.title),
      date: isEditing ? (formData.date || new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
      updatedAt: isEditing ? new Date().toISOString() : null,
      readTime: `${minutes} min read`,
      status: finalStatus,
      author: formData.author || userProfile?.displayName || userProfile?.username || userProfile?.email || 'Unknown',
      authorId: isEditing ? (formData.authorId || null) : (userProfile?.id || null),
      tags: formData.tags || '',
      summary: formData.summary || '',
      coverImage: formData.coverImage || '',
      likes: formData.likes || 0,
      views: formData.views || 0,
      pinned: formData.pinned || false,
    };

    // Remove any undefined values to prevent Firestore errors
    Object.keys(articleToSave).forEach(key => {
      if (articleToSave[key] === undefined) delete articleToSave[key];
    });

    try {
      await saveArticle(articleToSave);
      navigate('/admin');
    } catch (err) {
      alert('Gagal menyimpan artikel: ' + err.message);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    background: 'var(--input-bg)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-sans)',
    outline: 'none',
    marginBottom: '1.5rem'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    color: 'var(--text-secondary)',
    fontWeight: 500
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem', maxWidth: '800px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <RouterLink to="/admin" className="btn" style={{ padding: '0.5rem', border: '1px solid var(--border-color)' }}>
            <ArrowLeft size={20} />
          </RouterLink>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>
            {isEditing ? 'Edit Artikel' : 'Tulis Artikel Baru'}
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="glass" style={{ padding: '2rem', borderRadius: '16px' }}>
        {/* Cover Image */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Cover Image (Opsional)</label>
          {formData.coverImage && (
            <div style={{ position: 'relative', marginBottom: '1rem', borderRadius: '12px', overflow: 'hidden', background: 'var(--bg-tertiary)' }}>
              <img src={formData.coverImage} alt="Cover" style={{ width: '100%', height: 'auto', maxHeight: '400px', objectFit: 'contain', display: 'block' }} />
              <button type="button" onClick={() => setFormData(prev => ({ ...prev, coverImage: '' }))} style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
            </div>
          )}
          <input type="file" accept="image/*" ref={coverInputRef} onChange={handleCoverUpload} style={{ display: 'none' }} />
          <button type="button" onClick={() => coverInputRef.current.click()} disabled={isUploadingCover} className="btn" style={{ background: 'rgba(14, 165, 233, 0.1)', color: 'var(--accent-primary)', border: '1px solid var(--border-color)', opacity: isUploadingCover ? 0.7 : 1 }}>
            {isUploadingCover ? <><Loader size={16} className="animate-spin" /> Mengunggah...</> : <><ImageIcon size={16} /> {formData.coverImage ? 'Ganti Cover' : 'Upload Cover'}</>}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <div style={{ flex: 2 }}>
            <label style={labelStyle}>Judul Artikel</label>
            <input 
              type="text" 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              style={inputStyle} 
              placeholder="Contoh: Cara Install Nginx di Ubuntu"
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Kategori</label>
            <select name="category" value={formData.category} onChange={handleChange} style={inputStyle}>
              <option value="DevOps" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>DevOps</option>
              <option value="Cloud" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Cloud</option>
              <option value="Programming" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>Programming</option>
              <option value="CI/CD" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>CI/CD</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Tags (Pisahkan dengan koma)</label>
            <input 
              type="text" 
              name="tags" 
              value={formData.tags || ''} 
              onChange={handleChange} 
              style={inputStyle} 
              placeholder="Contoh: docker, aws, ubuntu"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Status</label>
            {isAdmin ? (
              <select name="status" value={formData.status || 'published'} onChange={handleChange} style={inputStyle}>
                <option value="published" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>✅ Published</option>
                <option value="pending" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>⏳ Pending</option>
                <option value="draft" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>📝 Draft</option>
              </select>
            ) : (
              <>
                <select name="status" value={formData.status === 'published' ? 'pending' : formData.status || 'draft'} onChange={handleChange} style={inputStyle}>
                  <option value="pending" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>📤 Kirim untuk Approval</option>
                  <option value="draft" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>📝 Simpan Draft</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.4rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  <Info size={13} /> Artikel perlu di-approve oleh Admin sebelum dipublikasikan.
                </div>
              </>
            )}
          </div>
          {/* Author info — read only, otomatis dari akun login */}
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Penulis</label>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.8rem',
              padding: '0.75rem 1rem', borderRadius: '8px',
              border: '1px solid var(--border-color)', background: 'var(--input-bg)',
              marginBottom: isEditing && formData.author === 'Admin' ? '0.5rem' : '1.5rem',
            }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: '0.85rem',
              }}>
                {(formData.author || '?')[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formData.author || '-'}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {isEditing ? 'Penulis artikel ini' : 'Otomatis dari akun login'}
                </div>
              </div>
            </div>
            {/* Tombol klaim — hanya muncul saat edit & author masih "Admin" */}
            {isEditing && formData.author === 'Admin' && userProfile && (
              <button
                type="button"
                onClick={() => {
                  const myName = userProfile.displayName || userProfile.username || userProfile.email;
                  setFormData(prev => ({ ...prev, author: myName, authorId: userProfile.id }));
                }}
                style={{
                  width: '100%', marginBottom: '1.5rem', padding: '0.5rem',
                  borderRadius: '8px', border: '1px dashed var(--accent-primary)',
                  background: 'rgba(14,165,233,0.05)', color: 'var(--accent-primary)',
                  cursor: 'pointer', fontSize: '0.82rem', fontWeight: 500,
                }}
              >
                ✏️ Ganti ke nama saya ({userProfile.displayName || userProfile.username || userProfile.email})
              </button>
            )}
          </div>
        </div>

        <label style={labelStyle}>Ringkasan Singkat</label>
        <textarea 
          name="summary" 
          value={formData.summary} 
          onChange={handleChange} 
          style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} 
          placeholder="Ringkasan singkat tentang isi artikel ini..."
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Konten (Mendukung Markdown)</label>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {/* Markdown Import Button */}
            <input 
              type="file" 
              accept=".md,.txt" 
              ref={mdInputRef} 
              onChange={handleMarkdownImport} 
              style={{ display: 'none' }} 
            />
            <button 
              type="button" 
              onClick={() => mdInputRef.current.click()} 
              className="btn" 
              style={{ 
                padding: '0.4rem 0.8rem', 
                fontSize: '0.9rem', 
                background: 'rgba(139, 92, 246, 0.1)', 
                color: 'var(--accent-secondary)',
                border: '1px solid var(--border-color)'
              }}
            >
              <FileText size={16} /> Import .md
            </button>

            {/* Insert Link Button */}
            <button 
              type="button" 
              onClick={handleInsertLink} 
              className="btn" 
              style={{ 
                padding: '0.4rem 0.8rem', 
                fontSize: '0.9rem', 
                background: 'rgba(234, 179, 8, 0.1)', 
                color: '#eab308',
                border: '1px solid var(--border-color)'
              }}
            >
              <LinkIcon size={16} /> Sisipkan Link
            </button>

            {/* Image Upload Button */}
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              style={{ display: 'none' }} 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current.click()} 
              disabled={isUploading}
              className="btn" 
              style={{ 
                padding: '0.4rem 0.8rem', 
                fontSize: '0.9rem', 
                background: 'rgba(14, 165, 233, 0.1)', 
                color: 'var(--accent-primary)',
                border: '1px solid var(--border-color)',
                opacity: isUploading ? 0.7 : 1,
                cursor: isUploading ? 'not-allowed' : 'pointer'
              }}
            >
              {isUploading ? <Loader size={16} className="animate-spin" /> : <ImageIcon size={16} />}
              {isUploading ? ' Mengunggah...' : ' Sisipkan Gambar'}
            </button>
          </div>
        </div>
        
        {/* Editor / Preview Area */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'center' }}>
          <button type="button" onClick={() => setShowPreview(!showPreview)} className="btn" style={{ background: showPreview ? 'rgba(14, 165, 233, 0.2)' : 'var(--input-bg)', border: '1px solid var(--border-color)', color: showPreview ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
            {showPreview ? <><EyeOff size={16} /> Tutup Preview</> : <><Eye size={16} /> Live Preview</>}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <textarea 
              ref={textareaRef}
              name="content" 
              value={formData.content} 
              onChange={handleChange} 
              style={{ ...inputStyle, minHeight: '500px', resize: 'vertical', fontFamily: 'var(--font-mono)', marginBottom: 0 }} 
              placeholder="# Judul Utama&#10;&#10;Tuliskan isi artikel Anda di sini menggunakan Markdown..."
            />
          </div>
          {showPreview && (
            <div style={{ flex: 1, padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--input-bg)', maxHeight: '500px', overflowY: 'auto' }} className="article-content">
              {formData.content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{formData.content}</ReactMarkdown>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Preview akan muncul di sini...</p>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
            <Save size={20} /> {formData.status === 'draft' ? 'Simpan Draft' : (isAdmin ? 'Simpan & Publikasikan' : 'Kirim untuk Approval')}
          </button>
        </div>
      </form>
    </div>
  );
}
