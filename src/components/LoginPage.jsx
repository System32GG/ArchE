// src/components/LoginPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, KeyRound, User, Hash, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

export default function LoginPage() {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  
  const [isLogin,    setIsLogin]    = useState(true);
  const [username,   setUsername]   = useState('');
  const [password,   setPassword]   = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading,    setLoading]    = useState(false);

  // Si ya hay un usuario logueado, mandarlo al inicio
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return toast.error('Completa todos los campos');
    if (!isLogin && !inviteCode) return toast.error('Ingresa el código de invitación');

    setLoading(true);
    try {
      if (isLogin) {
        await login(username, password);
        toast.success(`¡Bienvenido de nuevo, ${username}!`);
      } else {
        await signup(username, password, inviteCode);
        toast.success('Cuenta creada con éxito. ¡Ya puedes entrar!');
        setIsLogin(true); // Cambiar a login después de registrarse
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message.includes('auth/email-already-in-use') 
        ? 'Ese nombre de usuario ya existe' 
        : 'Error: Revisa tus datos o el código');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200 mb-4 animate-bounce-subtle">
            <GraduationCap size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">EduFiles</h1>
          <p className="text-slate-500 mt-2 font-medium">Portal de Materiales Educativos</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setIsLogin(true)}
              className={clsx(
                'flex-1 py-4 text-sm font-semibold transition-all',
                isLogin ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'
              )}
            >
              Entrar
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={clsx(
                'flex-1 py-4 text-sm font-semibold transition-all',
                !isLogin ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'
              )}
            >
              Unirse
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Usuario</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Tu nombre de usuario"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Contraseña</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <KeyRound size={18} />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Invite Code (Solo para registro) */}
            {!isLogin && (
              <div className="space-y-1.5 animate-slide-down">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Código de Invitación</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                    <Hash size={18} />
                  </div>
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Código secreto de la escuela"
                    className="w-full pl-11 pr-4 py-3.5 bg-amber-50/50 border border-amber-100 rounded-2xl text-sm focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="spinner" />
              ) : (
                <>
                  {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                  {isLogin ? 'Entrar al Portal' : 'Crear mi Cuenta'}
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 text-xs mt-8">
          EduFiles v2.0 • Sistema de Gestión de Materiales
        </p>
      </div>
    </div>
  );
}
