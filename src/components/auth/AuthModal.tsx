/**
 * @license
 * WerkOS - Modal de Autenticación, Login y Selector de Perfiles Multitenant
 */

import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  Shield,
  Building2,
  Smartphone,
  ArrowRight,
  X,
  Sparkles,
  KeyRound,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { UsuarioAuth, RolUsuarioSaaS } from '../../types/werkos';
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
  const isDevMode = typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'login' | 'quick_profiles'>('login');
  const [googleError, setGoogleError] = useState<string | null>(null);

  if (!isOpen) return null;

  const authUsers = werkosStore.getAuthUsers();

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
        setErrorMsg(res.error || 'Credenciales inválidas');
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMsg('Error al conectar con el servidor de autenticación');
    }
  };

  const handleSelectDemoProfile = async (userId: string) => {
    setErrorMsg('');
    const targetUser = authUsers.find((u) => u.id === userId);
    if (!targetUser) return;

    setLoading(true);
    const res = await apiClient.login(targetUser.email, targetUser.email === 'diego@example.com' ? 'admin123' : 'cortinas2026');
    setLoading(false);
    if (res.success && res.user) {
      werkosStore.setCurrentUser(res.user);
      onSuccess(res.user);
    } else {
      setErrorMsg(res.error || 'Error al iniciar sesión contra el servidor');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-black font-black flex items-center justify-center text-lg shadow-md">
              W
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Acceso a WerkOS Platform</h3>
              <p className="text-xs text-slate-400">Identifícate con tu rol y empresa</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch (only if DEV) */}
        {isDevMode && (
          <div className="grid grid-cols-2 bg-slate-950 p-1 border-b border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('quick_profiles')}
              className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'quick_profiles' ? 'bg-amber-400 text-black shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Perfiles de Demostración (DEV)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'login' ? 'bg-amber-400 text-black shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email & Contraseña</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'quick_profiles' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Selecciona un rol predeterminado para ingresar instantáneamente al entorno correspondiente:
              </p>

              <div className="space-y-2">
                {authUsers.map((user) => {
                  const isSuperAdmin = user.rol === 'superadmin';
                  const isOwner = user.rol === 'owner';
                  const isField = user.rol === 'operario_campo';

                  return (
                    <div
                      key={user.id}
                      onClick={() => handleSelectDemoProfile(user.id)}
                      className="p-3.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-400/50 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-md"
                          style={{ backgroundColor: user.avatar_color || '#3b82f6' }}
                        >
                          {isSuperAdmin ? '👑' : isOwner ? '🏢' : isField ? '📱' : '👤'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-white group-hover:text-amber-300 transition-colors">
                              {user.nombre}
                            </span>
                            <span
                              className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                                isSuperAdmin
                                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                  : isOwner
                                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              {user.rol}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{user.cargo} • {user.empresa_nombre || 'WerkOS'}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{user.email}</p>
                        </div>
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-amber-400 transition-transform group-hover:translate-x-1" />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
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
                <label className="text-xs font-bold text-slate-300">Contraseña</label>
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
                className="w-full py-3 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-black shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Ingresar al Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {/* Separator */}
            <div className="my-4 flex items-center text-slate-400">
              <hr className="flex-grow border-t border-slate-700" />
              <span className="mx-2">o</span>
              <hr className="flex-grow border-t border-slate-700" />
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
              <p className="mt-2 text-sm text-red-500 text-center">{googleError}</p>
            )}
            </>
          )}

          {/* Footer with register prompt */}
          <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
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
