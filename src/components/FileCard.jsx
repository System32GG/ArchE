// src/components/FileCard.jsx
// Card component for displaying a single uploaded file
import React from 'react';
import {
  FileText, FileImage, FileVideo, FileAudio,
  File, Download, Trash2, Calendar, User, HardDrive
} from 'lucide-react';
import clsx from 'clsx';
import { formatBytes } from '../lib/cloudinary.js';
import { useAuth } from '../context/AuthContext.jsx';

// ─── File type configuration ───────────────────────────────────
const FILE_TYPES = {
  pdf:  { icon: FileText,  bg: 'bg-red-50',     text: 'text-red-600',    badge: 'bg-red-100 text-red-700'   },
  doc:  { icon: FileText,  bg: 'bg-blue-50',    text: 'text-blue-600',   badge: 'bg-blue-100 text-blue-700' },
  docx: { icon: FileText,  bg: 'bg-blue-50',    text: 'text-blue-600',   badge: 'bg-blue-100 text-blue-700' },
  xls:  { icon: FileText,  bg: 'bg-green-50',   text: 'text-green-600',  badge: 'bg-green-100 text-green-700' },
  xlsx: { icon: FileText,  bg: 'bg-green-50',   text: 'text-green-600',  badge: 'bg-green-100 text-green-700' },
  ppt:  { icon: FileText,  bg: 'bg-orange-50',  text: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' },
  pptx: { icon: FileText,  bg: 'bg-orange-50',  text: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' },
  png:  { icon: FileImage, bg: 'bg-violet-50',  text: 'text-violet-600', badge: 'bg-violet-100 text-violet-700' },
  jpg:  { icon: FileImage, bg: 'bg-violet-50',  text: 'text-violet-600', badge: 'bg-violet-100 text-violet-700' },
  jpeg: { icon: FileImage, bg: 'bg-violet-50',  text: 'text-violet-600', badge: 'bg-violet-100 text-violet-700' },
  mp4:  { icon: FileVideo, bg: 'bg-pink-50',    text: 'text-pink-600',   badge: 'bg-pink-100 text-pink-700'   },
  mp3:  { icon: FileAudio, bg: 'bg-cyan-50',    text: 'text-cyan-600',   badge: 'bg-cyan-100 text-cyan-700'   },
};

function getTypeConfig(formato) {
  return FILE_TYPES[formato?.toLowerCase()] ?? {
    icon: File, bg: 'bg-slate-50', text: 'text-slate-500', badge: 'bg-slate-100 text-slate-600',
  };
}

function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).format(date instanceof Date ? date : new Date(date));
}

// ─── Component ─────────────────────────────────────────────────
export default function FileCard({ file, onDelete }) {
  const { user } = useAuth();
  const config = getTypeConfig(file.formato);
  const Icon   = config.icon;

  const canDelete = user?.email === file.subioPor;

  const handleDownload = () => {
    // Para archivos 'raw', simplemente abrimos la URL segura
    window.location.assign(file.url);
  };

  const handleDelete = () => {
    if (window.confirm(`¿Eliminar "${file.nombre}"? Esta acción no se puede deshacer.`)) {
      onDelete(file.id);
    }
  };

  return (
    <article className="card p-5 flex flex-col gap-4 animate-fade-in">
      {/* Header row */}
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={clsx('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', config.bg)}>
          <Icon className={clsx('h-6 w-6', config.text)} />
        </div>

        {/* Title + category */}
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug truncate" title={file.nombre}>
            {file.nombre}
          </h3>
          {file.descripcion && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{file.descripcion}</p>
          )}
        </div>

        {/* Format badge */}
        <span className={clsx('badge shrink-0', config.badge, 'dark:bg-opacity-20')}>
          {file.formato ?? '—'}
        </span>
      </div>

      {/* Category pill */}
      {file.categoria && (
        <span className="self-start badge bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
          {file.categoria}
        </span>
      )}

      {/* Meta row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatDate(file.createdAt)}
        </span>
        <span className="flex items-center gap-1">
          <User className="h-3 w-3" />
          {file.subioPor?.split('@')[0]}
        </span>
        {file.tamaño > 0 && (
          <span className="flex items-center gap-1">
            <HardDrive className="h-3 w-3" />
            {formatBytes(file.tamaño)}
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-auto pt-1 border-t border-slate-100 dark:border-slate-800">
        <a
          id={`btn-download-${file.id}`}
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          download={file.nombre}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 active:scale-[0.97] transition-all shadow-sm shadow-blue-200"
        >
          <Download className="h-3.5 w-3.5" />
          Descargar
        </a>

        {canDelete && (
          <button
            id={`btn-delete-${file.id}`}
            onClick={handleDelete}
            title="Eliminar archivo"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </article>
  );
}
