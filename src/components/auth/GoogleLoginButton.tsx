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

  const handleSuccess = async (credentialResponse: any) => {
    if (!credentialResponse?.credential) {
      onError?.('Google credential missing');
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
      onError?.(e.message || 'Network error during Google login');
    } finally {
      setLoading(false);
    }
  };

  const handleError = () => {
    onError?.('Google login failed');
  };

  return (
    <div style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.5 : 1 }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        size="large"
        type="standard"
        shape="rectangular"
        theme="filled_black"
      />
    </div>
  );
};
