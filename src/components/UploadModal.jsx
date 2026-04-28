// src/components/UploadModal.jsx
// Drag-and-drop file upload modal with progress bar
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes } from '../lib/cloudinary.js';

const CATEGORIES = [
  'Literatura', 'Matemáticas', 'SIC', 'Inglés', 'Derecho', 
  'Política', 'Historia', 'Geografía', 'Gestión', 'EMM', 'Química'
];

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export default function UploadModal({ onClose, onUpload, uploading, uploadPct }) {
  const { user } = useAuth();

  const [file,        setFile]        = useState(null);
  const [nombre,      setNombre]      = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria,   setCategoria]   = useState('General');
  const [dropError,   setDropError]   = useState('');

  // ── Dropzone ────────────────────────────────────────────────────
  const onDrop = useCallback((accepted, rejected) => {
    setDropError('');
    if (rejected.length > 0) {
      const err = rejected[0].errors[0];
      if (err.code === 'file-too-large') {
        setDropError(`El archivo supera el límite de 50 MB.`);
      } else {
        setDropError(`Archivo rechazado: ${err.message}`);
      }
      return;
    }
    if (accepted.length > 0) {
      const f = accepted[0];
      setFile(f);
      setNombre(f.name);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles:  1,
    maxSize:   MAX_SIZE_BYTES,
    multiple:  false,
  });

  // ── Submit ───────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    await onUpload({
      file,
      nombre:      nombre.trim() || file.name,
      descripcion: descripcion.trim(),
      categoria,
      subioPor:    user?.email,
    });

    onClose();
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 shadow-2xl animate-fade-in border border-transparent dark:border-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Subir archivo</h2>
            <p className="text-xs text-slate-500 mt-0.5">Máximo 50 MB por archivo</p>
          </div>
          <button
            id="btn-close-upload-modal"
            onClick={onClose}
            disabled={uploading}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={clsx(
              'rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all',
              isDragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dropzone-active'
                : file
                ? 'border-green-400 bg-green-50 dark:bg-green-900/10'
                : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-900/10'
            )}
          >
            <input {...getInputProps()} id="file-input" />

            {file ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">{file.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(file.size)}</p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setFile(null); setNombre(''); }}
                  className="text-xs text-red-500 hover:underline"
                >
                  Cambiar archivo
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className={clsx('h-8 w-8 transition', isDragActive ? 'text-blue-500' : 'text-slate-300 dark:text-slate-600')} />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {isDragActive ? 'Soltá el archivo aquí' : 'Arrastrá un archivo o hacé clic'}
                </p>
                <p className="text-xs text-slate-400">PDF, Word, Excel, PPT, imágenes, video…</p>
              </div>
            )}
          </div>

          {/* Drop error */}
          {dropError && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {dropError}
            </div>
          )}

          {/* File name */}
          <div>
            <label htmlFor="input-nombre" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nombre del archivo
            </label>
            <input
              id="input-nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Resumen Unidad 3 — Historia"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="input-descripcion" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Descripción <span className="text-slate-400 font-normal">(opcional)</span>
            </label>
            <textarea
              id="input-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              placeholder="Breve descripción del contenido…"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="select-categoria" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Categoría
            </label>
            <select
              id="select-categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white dark:bg-slate-800"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Upload progress */}
          {uploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Subiendo…</span>
                <span>{uploadPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            id="btn-submit-upload"
            type="submit"
            disabled={!file || uploading}
            className={clsx(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-all',
              !file || uploading
                ? 'bg-blue-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-md shadow-blue-200'
            )}
          >
            {uploading ? (
              <>
                <span className="spinner !h-4 !w-4 !border-white/30 !border-t-white" />
                Subiendo {uploadPct}%…
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                Subir archivo
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
