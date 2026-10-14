import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { apiClient } from '../../services/apiClient';
import { werkosStore } from '../../services/store';
import { UsuarioAuth } from '../../types/werkos';

interface GoogleLoginButtonProps {
  onSuccess: (user: UsuarioAuth) => void;
  onError?: (error: string) => void;
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ onSuccess, onError }) => {
  const [loading, setLoading] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const handleSuccess = async (credentialResponse: any) => {
    if (!credentialResponse?.credential) {
      onError?.('Credencial de Google no recibida');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/v1/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        // Store token via apiClient for future requests
        if (data.token) {
          apiClient.setToken(data.token);
        }
        werkosStore?.setCurrentUser?.(data.user);
        onSuccess(data.user);
      } else {
        const errMsg = data.error || 'Error al iniciar sesión con Google';
        onError?.(errMsg);
      }
    } catch (e: any) {
      onError?.(e.message || 'Error de red durante el inicio de sesión con Google');
    } finally {
      setLoading(false);
    }
  };

  const handleError = () => {
    onError?.('Inicio de sesión con Google cancelado o no completado');
  };

  if (!clientId) {
    return (
      <div className="w-full p-3 rounded-xl border border-dashed border-slate-700 bg-slate-900/60 text-center">
        <p className="text-xs text-slate-400">
          Para habilitar el acceso con Google, configure <code className="text-amber-400 font-mono text-[11px]">VITE_GOOGLE_CLIENT_ID</code> en su panel de Netlify o archivo .env.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center" style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.5 : 1 }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        size="large"
        type="standard"
        shape="rectangular"
        theme="filled_black"
        width="100%"
      />
    </div>
  );
};
