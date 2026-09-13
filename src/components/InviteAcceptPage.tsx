import React, { useEffect, useState } from 'react';
import { ArrowRight, AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { GoogleLoginButton } from './auth/GoogleLoginButton';
import { werkosStore } from '../services/store';
import { AuthModal } from './auth/AuthModal';

interface InviteAcceptPageProps {
  token: string;
  onSuccess: () => void;
  onGoHome: () => void;
}

export const InviteAcceptPage: React.FC<InviteAcceptPageProps> = ({ token, onSuccess, onGoHome }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteData, setInviteData] = useState<any>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const fetchInvite = async () => {
      try {
        const res = await fetch(`/api/v1/invitaciones/${token}`);
        const data = await res.json();
        if (data.success) {
          setInviteData(data.invitacion);
        } else {
          setError(data.error || 'Invitación inválida');
        }
      } catch (err) {
        setError('Error al cargar la invitación');
      } finally {
        setLoading(false);
      }
    };
    fetchInvite();
  }, [token]);

  const handleGoogleSuccess = async () => {
    try {
      // apiClient.loginWithGoogle is already handled by GoogleLoginButton.
      // Wait, GoogleLoginButton does login and sets the user.
      // We just need to reload or call onSuccess. 
      // But the requirement says: "Después de login exitoso → POST a /api/v1/invitaciones/{token}/aceptar → redirige a dashboard"
      // Since loginWithGoogle now handles accepting the invitation inside authService if it's pending,
      // it might already be accepted. But let's call the accept endpoint just in case, or just trust the new auth logic.
      // The prompt says: "Después de login exitoso -> POST a /api/v1/invitaciones/{token}/aceptar".
      // Wait, if loginWithGoogle auto-accepts it (CASO 2), calling accept again might fail if it's no longer pending.
      // Let's call accept anyway, ignoring errors, then onSuccess.
      
      const sessionToken = apiClient.getToken();
      if (sessionToken) {
        await fetch(`/api/v1/invitaciones/${token}/aceptar`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sessionToken}`
          }
        });
      }
      onSuccess();
    } catch (err) {
      console.error(err);
      onSuccess(); // Still redirect
    }
  };

  const handleAuthModalSuccess = async (user: any) => {
    setShowAuthModal(false);
    const sessionToken = apiClient.getToken();
    if (sessionToken) {
      await fetch(`/api/v1/invitaciones/${token}/aceptar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });
    }
    onSuccess();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !inviteData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-2">Enlace no válido</h2>
            <p className="text-slate-400">{error}</p>
          </div>
          <button
            onClick={onGoHome}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors"
          >
            Ir al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 text-black rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            {inviteData.nombreSugerido && (
              <h2 className="text-2xl font-extrabold text-white mb-1">
                Hola {inviteData.nombreSugerido},
              </h2>
            )}
            <p className="text-slate-300 text-lg">
              Te invitaron a unirte a <strong className="text-white">{inviteData.empresaNombre}</strong>
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Rol asignado: <span className="uppercase text-amber-400 font-bold">{inviteData.rol}</span>
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-800">
          <p className="text-center text-sm text-slate-400 font-medium mb-4">
            Inicia sesión o regístrate para aceptar la invitación
          </p>

          <GoogleLoginButton
            onSuccess={handleGoogleSuccess}
            onError={(msg) => setGoogleError(msg)}
          />
          {googleError && (
            <p className="text-xs text-rose-400 text-center">{googleError}</p>
          )}

          <div className="flex items-center text-slate-500">
            <hr className="flex-grow border-t border-slate-800" />
            <span className="mx-2 text-xs font-medium">O</span>
            <hr className="flex-grow border-t border-slate-800" />
          </div>

          <button
            onClick={() => setShowAuthModal(true)}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
          >
            Continuar con Email
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthModalSuccess}
        onOpenRegister={() => {}} // Could open a specific register modal if needed
      />
    </div>
  );
};
