/**
 * @license
 * WerkOS - Modal de Autenticación, Login y Selector de Perfiles Multitenant
 */

import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  X,
  AlertTriangle,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { UsuarioAuth } from '../../types/werkos';
import { GoogleLoginButton } from './GoogleLoginButton';
import { werkosStore } from '../../services/store';
import { apiClient } from '../../services/apiClient';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UsuarioAuth) => void;
  onOpenRegister: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onOpenRegister,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [googleError, setGoogleError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await apiClient.login(email.trim(), password);
      setLoading(false);
      if (res.success && res.user) {
        werkosStore.setCurrentUser(res.user);
        onSuccess(res.user);
      } else {
        setErrorMsg(res.error || 'Credenciales inválidas. Verifica tu correo y contraseña.');
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMsg('Error al conectar con el servidor de autenticación');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-black font-black flex items-center justify-center text-lg shadow-md">
              W
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Acceso al Workspace</h3>
              <p className="text-xs text-slate-400">Ingreso seguro con correo y contraseña</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Notice */}
        <div className="px-6 pt-4">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>El acceso a cada taller está protegido con contraseña encriptada.</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="usuario@cortineria.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Contraseña *</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-black shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Ingresar con Clave</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Separator */}
          <div className="my-3 flex items-center text-slate-500 text-xs">
            <hr className="flex-grow border-t border-slate-800" />
            <span className="mx-3">o continúa con</span>
            <hr className="flex-grow border-t border-slate-800" />
          </div>

          {/* Google Sign-In */}
          <GoogleLoginButton
            onSuccess={(user) => {
              werkosStore.setCurrentUser(user);
              onSuccess(user);
            }}
            onError={(msg) => setGoogleError(msg)}
          />
          {googleError && (
            <p className="mt-2 text-xs text-rose-400 text-center">{googleError}</p>
          )}

          {/* Footer with register prompt */}
          <div className="pt-3 border-t border-slate-800 text-center text-xs text-slate-400">
            <span>¿Aún no registraste tu taller o fábrica? </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="text-amber-400 hover:underline font-bold cursor-pointer"
            >
              Comenzar prueba gratis de 14 días
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
