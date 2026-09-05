/**
 * @license
 * WerkOS - Barra de Estado de Conectividad y Cola de Sincronización Offline
 * Soporta trabajo en subsuelos y obras sin señal celular en Android
 */

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  CloudOff,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { ItemSincronizacionOffline } from '../../types/werkos';

export const OfflineSyncBar: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const store = werkosStore.getState();
  const cola = store.colaOffline || [];
  const pendientes = cola.filter((it) => it.estado === 'pendiente');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (!isSimulatedOffline) {
        handleAutoSync();
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isSimulatedOffline]);

  const effectiveOnline = isOnline && !isSimulatedOffline;

  const handleAutoSync = async () => {
    if (pendientes.length === 0) return;
    setIsSyncing(true);
    try {
      const res = await werkosStore.sincronizarColaOffline();
      setSyncMessage(`✅ Sincronizados ${res.exitosos} registros con éxito.`);
      setTimeout(() => setSyncMessage(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualSync = async () => {
    if (!effectiveOnline) {
      alert('Activa el modo online para sincronizar con el servidor central de WerkOS.');
      return;
    }
    setIsSyncing(true);
    try {
      const res = await werkosStore.sincronizarColaOffline();
      setSyncMessage(`✅ ${res.exitosos} operaciones sincronizadas correctamente.`);
      setTimeout(() => setSyncMessage(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div
      className={`rounded-xl border transition-all duration-200 shadow-xs mb-4 ${
        effectiveOnline
          ? 'bg-slate-900 text-white border-slate-800'
          : 'bg-amber-950 text-amber-100 border-amber-800'
      }`}
    >
      <div className="p-3 flex flex-wrap items-center justify-between gap-2.5">
        {/* Status Indicator */}
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              effectiveOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            {effectiveOnline ? (
              <Wifi className="w-4 h-4" />
            ) : (
              <WifiOff className="w-4 h-4 animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-tight">
                {effectiveOnline ? 'MODO ONLINE • CONECTADO' : 'MODO OFFLINE • SIN COBERTURA'}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                  effectiveOnline
                    ? 'bg-emerald-500/30 text-emerald-300'
                    : 'bg-amber-500/30 text-amber-300'
                }`}
              >
                {pendientes.length > 0 ? `${pendientes.length} pendientes` : 'Al día'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {effectiveOnline
                ? 'Las mediciones y fotos se envían al servidor en tiempo real.'
                : 'Operando localmente. Los datos se guardan en el dispositivo y se subirán al reconectar.'}
            </p>
          </div>
        </div>

        {/* Actions & Toggles */}
        <div className="flex items-center gap-2">
          {/* Toggle Simulator for Testing Field Work */}
          <button
            type="button"
            onClick={() => setIsSimulatedOffline(!isSimulatedOffline)}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
              isSimulatedOffline
                ? 'bg-amber-500 text-black border-amber-400 hover:bg-amber-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Simular corte de señal de obra en subsuelo o country"
          >
            {isSimulatedOffline ? 'Reanudar Señal' : 'Simular Sin Señal'}
          </button>

          {/* Sync Button */}
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing || pendientes.length === 0 || !effectiveOnline}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              pendientes.length > 0 && effectiveOnline
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar'}</span>
          </button>

          {/* Expand Queue */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800"
            title="Ver cola de pendientes"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Sync Success Feedback */}
      {syncMessage && (
        <div className="px-3 py-1.5 bg-emerald-950/80 border-t border-emerald-800/60 text-emerald-200 text-xs font-medium flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Expanded Pending Queue Inspector */}
      {isExpanded && (
        <div className="p-3 border-t border-slate-800 bg-slate-950/70 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-slate-300">
              Cola de Operaciones de Campo ({cola.length} total • {pendientes.length} pendientes)
            </span>
            {cola.length > 0 && (
              <button
                type="button"
                onClick={() => werkosStore.limpiarColaOffline()}
                className="text-[10px] text-slate-400 hover:text-rose-400 underline"
              >
                Limpiar historial sincronizado
              </button>
            )}
          </div>

          {cola.length === 0 ? (
            <p className="text-slate-500 italic text-[11px]">No hay operaciones registradas en cola local.</p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {cola.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.estado === 'sincronizado' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                      }`}
                    />
                    <div>
                      <span className="font-medium text-slate-200">{item.titulo}</span>
                      <span className="text-[10px] text-slate-400 block">
                        {item.pedido_numero} • {new Date(item.timestamp).toLocaleTimeString('es-AR')}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      item.estado === 'sincronizado'
                        ? 'bg-emerald-950 text-emerald-300'
                        : 'bg-amber-950 text-amber-300'
                    }`}
                  >
                    {item.estado === 'sincronizado' ? 'SINCRONIZADO' : 'EN COLA'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
