import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Terminal, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>404 - Halaman Tidak Ditemukan | Renaldy.dev</title>
      </Helmet>
      <div className="container" style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '70vh', 
        textAlign: 'center',
        padding: '4rem 1.5rem'
      }}>
        <div style={{ 
          fontSize: '8rem', 
          fontWeight: 800, 
          lineHeight: 1,
          marginBottom: '1rem'
        }} className="text-gradient">
          404
        </div>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          background: 'rgba(14, 165, 233, 0.1)', 
          padding: '0.8rem 1.5rem', 
          borderRadius: '30px',
          marginBottom: '2rem',
          color: 'var(--accent-primary)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.9rem'
        }}>
          <Terminal size={18} /> $ error: halaman tidak ditemukan
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Oops! Halaman ini tidak ada</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', marginBottom: '2.5rem', lineHeight: '1.8' }}>
          Sepertinya URL yang Anda tuju salah atau halaman ini sudah dipindahkan. 
          Jangan khawatir, Anda bisa kembali ke Beranda dan menjelajahi tutorial lainnya.
        </p>
        <Link to="/" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
          <ArrowLeft size={20} /> Kembali ke Beranda
        </Link>
      </div>
    </>
  );
}
