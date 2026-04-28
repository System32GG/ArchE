// src/components/ProtectedRoute.jsx
// Wraps any route that requires authentication.
// Redirects to /login if the user is not authenticated.
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // While Firebase resolves auth state, show a centered spinner
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="spinner !h-10 !w-10" />
          <p className="text-sm text-slate-400 font-medium">Verificando sesión…</p>
        </div>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
