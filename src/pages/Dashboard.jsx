// src/pages/Dashboard.jsx
// Main authenticated view — file grid, search, upload trigger
import React, { useState } from 'react';
import { Upload, Files, BarChart3 } from 'lucide-react';
import Navbar        from '../components/Navbar.jsx';
import FileCard      from '../components/FileCard.jsx';
import SearchBar     from '../components/SearchBar.jsx';
import UploadModal   from '../components/UploadModal.jsx';
import EmptyState    from '../components/EmptyState.jsx';
import { useFiles }  from '../hooks/useFiles.js';
import { useAuth }   from '../context/AuthContext.jsx';
import { formatBytes } from '../lib/cloudinary.js';

export default function Dashboard() {
  const { user, canUpload } = useAuth();
  const {
    files,
    filteredFiles,
    loading,
    uploading,
    uploadPct,
    searchTerm,
    setSearchTerm,
    category,
    setCategory,
    uploadFile,
    deleteFile,
  } = useFiles();

  const [showUpload, setShowUpload] = useState(false);

  // ── Stats ────────────────────────────────────────────────────────
  const totalSize  = files.reduce((acc, f) => acc + (f.tamaño ?? 0), 0);
  const myFiles    = files.filter((f) => f.subioPor === user?.email).length;

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 space-y-8">

        {/* ── Hero / welcome ─────────────────────────────────────── */}
        <section className="hero-gradient rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl shadow-blue-900/20">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              ¡Hola, {user?.email.split('@')[0]}! 👋
              {canUpload && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-widest font-black border border-white/20">Admin</span>}
            </h1>
            <p className="text-blue-100 mt-1 text-sm sm:text-base">
              {canUpload 
                ? 'Tenés permisos de administrador para gestionar materiales.' 
                : 'Explorá y descargá materiales compartidos por tus profesores.'}
            </p>
          </div>
          {canUpload && (
            <button
              id="btn-upload-hero"
              onClick={() => setShowUpload(true)}
              className="shrink-0 flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-all"
            >
              <Upload className="h-4 w-4" />
              Subir archivo
            </button>
          )}
        </section>

        {/* ── Stats row ──────────────────────────────────────────── */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total archivos',  value: files.length,         icon: Files,    color: 'text-blue-600 dark:text-blue-400',  bg: 'bg-blue-50 dark:bg-blue-900/30'  },
            { label: 'Espacio usado',   value: formatBytes(totalSize),icon: BarChart3, color: 'text-indigo-600 dark:text-indigo-400',bg: 'bg-indigo-50 dark:bg-indigo-900/30'},
            { label: 'Mis subidas',     value: myFiles,              icon: Upload,   color: 'text-blue-500 dark:text-blue-300', bg: 'bg-slate-50 dark:bg-slate-800/50' },
          ].map((s) => (
            <div key={s.label} className="card p-5 flex items-center gap-4 border-none shadow-md shadow-slate-200/50 dark:shadow-none bg-white dark:bg-slate-800/50 backdrop-blur-sm">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s.bg}`}>
                <s.icon className={`h-6 w-6 ${s.color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">{s.value}</div>
                <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            </div>
          ))}
        </section>

        {/* ── Search + filters ───────────────────────────────────── */}
        <section className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-10 dark:opacity-20"></div>
          <div className="relative">
            <SearchBar
              searchTerm={searchTerm}
              onSearch={setSearchTerm}
              category={category}
              onCategory={setCategory}
            />
          </div>
        </section>

        {/* ── File grid ──────────────────────────────────────────── */}
        <section>
          {loading ? (
            /* Skeleton loader */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-5 space-y-3 animate-pulse">
                  <div className="flex gap-3">
                    <div className="h-11 w-11 rounded-xl bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-3/4 rounded bg-slate-100" />
                      <div className="h-2 w-1/2 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="h-2 w-1/4 rounded bg-slate-100" />
                  <div className="h-8 rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredFiles.length === 0 ? (
            <EmptyState
              hasSearch={!!searchTerm || category !== 'all'}
              onUpload={canUpload ? () => setShowUpload(true) : null}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFiles.map((file) => (
                <FileCard
                  key={file.id}
                  file={file}
                  onDelete={deleteFile}
                />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* Floating upload button (mobile) */}
      {canUpload && (
        <button
          id="btn-upload-fab"
          onClick={() => setShowUpload(true)}
          className="fixed bottom-6 right-6 sm:hidden flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl shadow-blue-400/40 hover:bg-blue-700 active:scale-95 transition-all z-40"
          aria-label="Subir archivo"
        >
          <Upload className="h-6 w-6" />
        </button>
      )}

      {/* Upload modal */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUpload={uploadFile}
          uploading={uploading}
          uploadPct={uploadPct}
        />
      )}
    </div>
  );
}
