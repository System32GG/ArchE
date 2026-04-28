// src/App.jsx
// Root application component — defines all routes
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage      from './components/LoginPage.jsx';
import Dashboard      from './pages/Dashboard.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected routes — require authentication */}
      <Route element={<ProtectedRoute />}>
        <Route path="/"        element={<Dashboard />} />
        {/* Future pages go here, e.g.: */}
        {/* <Route path="/admin" element={<AdminPage />} /> */}
      </Route>

      {/* Catch-all — redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
