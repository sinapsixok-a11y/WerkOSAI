import React, { useMemo } from 'react';
import { Briefcase, CheckCircle2, Clock, DollarSign, FileText, Loader2, RefreshCw } from 'lucide-react';
import { useCliente360Snapshot } from '../../hooks/useCliente360Snapshot';
import { buildCliente360ViewModel } from '../../services/cliente360ViewModel';

interface Cliente360LiveSummaryProps {
  empresaId: string;
  clienteId: string;
  canViewFinancials?: boolean;
}

export const Cliente360LiveSummary: React.FC<Cliente360LiveSummaryProps> = ({
  empresaId,
  clienteId,
  canViewFinancials = false,
}) => {
  const { snapshot, loading, error, reload } = useCliente360Snapshot(empresaId, clienteId);

  const model = useMemo(
    () => (snapshot ? buildCliente360ViewModel(snapshot, canViewFinancials) : null),
    [snapshot, canViewFinancials],
  );

  if (loading && !model) {
    return (
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
        Cargando ficha 360° desde WerkOS...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-2">
        <div className="text-xs font-semibold text-rose-800">No se pudo actualizar la ficha 360°.</div>
        <div className="text-[11px] text-rose-700">{error}</div>
        <button
          type="button"
          onClick={() => void reload()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-xs font-semibold text-rose-800 hover:bg-rose-100 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reintentar
        </button>
      </div>
    );
  }

  if (!model) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Resumen 360° en tiempo real</h4>
        <button
          type="button"
          onClick={() => void reload()}
          disabled={loading}
          className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-50 cursor-pointer"
          title="Actualizar ficha 360°"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
          <FileText className="w-4 h-4 text-indigo-600 mb-1" />
          <div className="text-lg font-bold text-slate-900">{model.resumen.totalTrabajos}</div>
          <div className="text-[10px] text-slate-500">Trabajos</div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
          <Clock className="w-4 h-4 text-amber-600 mb-1" />
          <div className="text-lg font-bold text-slate-900">{model.resumen.trabajosActivos}</div>
          <div className="text-[10px] text-slate-500">Activos</div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-1" />
          <div className="text-lg font-bold text-slate-900">{model.resumen.trabajosFinalizados}</div>
          <div className="text-[10px] text-slate-500">Finalizados</div>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
          <Briefcase className="w-4 h-4 text-purple-600 mb-1" />
          <div className="text-lg font-bold text-slate-900">{model.profesionales.length}</div>
          <div className="text-[10px] text-slate-500">Profesionales</div>
        </div>
      </div>

      {canViewFinancials && model.resumen.totalVendido !== undefined && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="p-3 bg-indigo-50/60 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-700 uppercase">
              <DollarSign className="w-3.5 h-3.5" /> Vendido
            </div>
            <div className="text-sm font-bold text-indigo-900 mt-1">${model.resumen.totalVendido.toLocaleString('es-AR')}</div>
          </div>
          <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-100">
            <div className="text-[10px] font-bold text-emerald-700 uppercase">Cobrado</div>
            <div className="text-sm font-bold text-emerald-900 mt-1">${model.resumen.totalCobrado?.toLocaleString('es-AR')}</div>
          </div>
          <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-100">
            <div className="text-[10px] font-bold text-amber-700 uppercase">Saldo pendiente</div>
            <div className="text-sm font-bold text-amber-900 mt-1">${model.resumen.saldoPendiente?.toLocaleString('es-AR')}</div>
          </div>
        </div>
      )}
    </div>
  );
};
