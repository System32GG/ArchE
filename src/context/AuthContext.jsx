// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext();

// ─── CONFIGURACIÓN DE SEGURIDAD ────────────────────────────────
const SECRET_INVITE_CODE = import.meta.env.VITE_INVITE_CODE || 'EDU2026'; 
const ADMIN_USERNAMES    = ['mauricio', 'profe', 'maitena', 'joaquin']; // <--- Solo estos usuarios pueden SUBIR

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [canUpload, setCanUpload] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Extraer nombre de usuario del email (ej: mauricio@escuela.local -> mauricio)
        const username = firebaseUser.email.split('@')[0];
        setCanUpload(ADMIN_USERNAMES.includes(username));
      } else {
        setUser(null);
        setCanUpload(false);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  /**
   * Inicia sesión con nombre de usuario
   */
  const login = async (username, password) => {
    const email = `${username.toLowerCase().trim()}@escuela.local`;
    return signInWithEmailAndPassword(auth, email, password);
  };

  /**
   * Registra un nuevo alumno usando el código secreto
   */
  const signup = async (username, password, inviteCode) => {
    if (inviteCode !== SECRET_INVITE_CODE) {
      throw new Error('El código de invitación es incorrecto.');
    }
    const email = `${username.toLowerCase().trim()}@escuela.local`;
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, canUpload }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
