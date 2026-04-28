// src/components/SearchBar.jsx
import React from 'react';
import { Search, X } from 'lucide-react';
import clsx from 'clsx';

const CATEGORIES = [
  'all', 'Literatura', 'Matemáticas', 'SIC', 'Inglés', 'Derecho', 
  'Política', 'Historia', 'Geografía', 'Gestión', 'EMM', 'Química'
];
const LABEL = { all: 'Todos' };

export default function SearchBar({ searchTerm, onSearch, category, onCategory }) {
  return (
    <div className="card p-4 sm:p-6 border-none shadow-xl shadow-blue-900/5 bg-white/80 dark:bg-slate-900/50 backdrop-blur-md overflow-visible">
      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-500 dark:text-blue-400" />
        <input
          id="search-input"
          type="search"
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Buscar por nombre, descripción o materia…"
          className="w-full pl-12 pr-12 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all border-none"
        />
        {searchTerm && (
          <button
            onClick={() => onSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 transition"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-4 px-4 sm:px-6 -mx-4 sm:-mx-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            id={`filter-${cat}`}
            onClick={() => onCategory(cat)}
            className={clsx(
              'shrink-0 rounded-xl px-5 py-2.5 text-[10px] sm:text-xs font-bold transition-all uppercase tracking-wider',
              category === cat
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none'
                : 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-slate-400 hover:bg-blue-100 dark:hover:bg-slate-700'
            )}
          >
            {LABEL[cat] ?? cat}
          </button>
        ))}
        {/* Espaciador invisible al final para evitar el corte */}
        <div className="w-8 shrink-0"></div>
      </div>
    </div>
  );
}
