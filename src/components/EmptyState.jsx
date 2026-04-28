// src/components/EmptyState.jsx
// Shown when no files match the current search/filter
import React from 'react';
import { FolderSearch, Upload } from 'lucide-react';

export default function EmptyState({ hasSearch, onUpload }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100">
        <FolderSearch className="h-10 w-10 text-slate-300" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">
        {hasSearch ? 'Sin resultados' : 'No hay archivos todavía'}
      </h3>
      <p className="text-sm text-slate-400 max-w-xs">
        {hasSearch
          ? 'Ningún archivo coincide con tu búsqueda. Probá con otro término o categoría.'
          : '¡Sé el primero en subir un material de clase!'}
      </p>
      {!hasSearch && onUpload && (
        <button
          id="btn-upload-empty"
          onClick={onUpload}
          className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.97] transition-all shadow-md shadow-blue-200"
        >
          <Upload className="h-4 w-4" />
          Subir primer archivo
        </button>
      )}
    </div>
  );
}
