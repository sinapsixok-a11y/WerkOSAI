import React, { useState, useEffect } from 'react';
import { Bell, Navigation, MapPin, X, ExternalLink, Smartphone, CheckCircle, ShieldAlert } from 'lucide-react';
import { RegistroPushEnviado } from '../../types/werkos';

export const PushToastBanner: React.FC = () => {
  const [activePush, setActivePush] = useState<RegistroPushEnviado | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handlePushEvent = (e: any) => {
      if (e.detail?.registro) {
        setActivePush(e.detail.registro);
        setVisible(true);
      }
    };

    window.addEventListener('WERKOS_PUSH_DISPATCHED', handlePushEvent);
    return () => {
      window.removeEventListener('WERKOS_PUSH_DISPATCHED', handlePushEvent);
    };
  }, []);

  if (!visible || !activePush) return null;

  const handleOpenMaps = () => {
    if (activePush.datos_extra?.direccion_obra) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          activePush.datos_extra.direccion_obra
        )}`,
        '_blank'
      );
    }
    setVisible(false);
  };

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md w-full animate-bounce-short">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl border border-indigo-500/40 p-4 backdrop-blur-md bg-opacity-95">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-600/30 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Smartphone className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  FCM Push Alerta
                </span>
                <span className="text-[11px] text-slate-400">
                  {new Date(activePush.fecha_envio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1 leading-tight">{activePush.titulo}</h4>
            </div>
          </div>
          <button
            onClick={() => setVisible(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 mt-2 leading-relaxed bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
          {activePush.cuerpo}
        </p>

        {activePush.datos_extra?.direccion_obra && (
          <div className="mt-2.5 flex items-center gap-2 text-[11px] text-indigo-300 font-medium">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
            <span className="truncate">{activePush.datos_extra.direccion_obra}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-800">
          <div className="text-[10px] text-slate-400 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            <span>Destino: <strong>{activePush.operario_nombre}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            {activePush.datos_extra?.direccion_obra && (
              <button
                onClick={handleOpenMaps}
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
              >
                <Navigation className="w-3.5 h-3.5" />
                Navegar Maps
              </button>
            )}
            <button
              onClick={() => setVisible(false)}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
