import React from 'react';
import { CheckCircle2, Clock3, CreditCard, Home, Ruler, UserRound, AlertTriangle } from 'lucide-react';
import type { Trabajo360OperativoSnapshot } from '../../types/trabajo360Operativo';
import { buildTrabajo360ViewModel } from '../../services/trabajo360ViewModel';

interface Trabajo360OperativoPanelProps {
  snapshot: Trabajo360OperativoSnapshot;
  canViewFinancials?: boolean;
}

/**
 * Presentación del dossier Trabajo 360°. No consulta ni modifica estado por sí
 * misma: recibe la proyección ya tenant-safe y aplica el permiso financiero a
 * nivel de presentación.
 */
export const Trabajo360OperativoPanel: React.FC<Trabajo360OperativoPanelProps> = ({
  snapshot,
  canViewFinancials = false,
}) => {
  const model = buildTrabajo360ViewModel(snapshot, canViewFinancials);

  return (
    <section className="space-y-4" aria-label="Trabajo 360°">
      <header className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-indigo-600">Trabajo 360°</div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">Orden {model.numeroOrden}</h2>
            <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1"><UserRound className="w-3.5 h-3.5" />{model.clienteNombre}</span>
              <span className="inline-flex items-center gap-1"><Home className="w-3.5 h-3.5" />{model.domicilioObra}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
            {model.estado.replaceAll('_', ' ')}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-3">
            <Ruler className="w-4 h-4 text-indigo-600" /> Ambientes y cortinas
          </div>
          <div className="space-y-3">
            {model.ambientes.length === 0 ? (
              <div className="text-xs text-slate-500">No hay ítems documentados.</div>
            ) : model.ambientes.map((ambiente) => (
              <div key={ambiente.ambiente} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{ambiente.ambiente}</span>
                  <span className={`text-[10px] font-bold ${ambiente.medidasCompletas ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {ambiente.medidasCompletas ? 'Medidas completas' : 'Medidas incompletas'}
                  </span>
                </div>
                <div className="mt-2 space-y-1">
                  {ambiente.items.map((item, index) => {
                    const ancho = item.ancho_mm ?? item.detalle_tecnico?.ancho_mm;
                    const alto = item.alto_mm ?? item.detalle_tecnico?.alto_mm;
                    return (
                      <div key={item.id || `${ambiente.ambiente}-${index}`} className="text-[11px] text-slate-600 flex justify-between gap-2">
                        <span>{item.descripcion || item.tipo_producto || `Cortina ${index + 1}`}</span>
                        <span className="font-mono text-slate-800">{ancho && alto ? `${ancho} × ${alto} mm` : 'Sin medidas'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-3">
            <Clock3 className="w-4 h-4 text-indigo-600" /> Etapas operativas
          </div>
          <div className="space-y-2">
            {model.etapas.length === 0 ? (
              <div className="text-xs text-slate-500">No hay etapas documentadas.</div>
            ) : model.etapas.map((etapa) => (
              <div key={etapa.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                <div>
                  <div className="text-xs font-semibold text-slate-800">{etapa.nombre}</div>
                  {etapa.fecha_planificada && <div className="text-[10px] text-slate-500">Planificada: {etapa.fecha_planificada}</div>}
                </div>
                <span className="text-[10px] font-bold uppercase text-slate-600">{etapa.estado.replaceAll('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            {model.continuidad.evaluacion.listo ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
            Continuidad operativa
          </div>
          <span className="text-xs font-bold text-slate-700">{model.continuidad.evaluacion.score}%</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {model.continuidad.checklist.map((item) => (
            <div key={item.clave} className="flex items-center gap-2 text-[11px] text-slate-600">
              {item.completo ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
              <span>{item.etiqueta}</span>
            </div>
          ))}
        </div>
        {model.continuidad.evaluacion.faltantes.length > 0 && (
          <div className="mt-3 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
            Faltantes: {model.continuidad.evaluacion.faltantes.join(', ')}
          </div>
        )}
      </div>

      {canViewFinancials && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-lg p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-700">Total vendido</div>
            <div className="text-sm font-bold text-indigo-900 mt-1">${model.totalPagado !== undefined && model.saldoPendiente !== undefined ? (model.totalPagado + model.saldoPendiente).toLocaleString('es-AR') : '—'}</div>
          </div>
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-3">
            <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-700"><CreditCard className="w-3 h-3" /> Cobrado</div>
            <div className="text-sm font-bold text-emerald-900 mt-1">${model.totalPagado?.toLocaleString('es-AR') ?? '—'}</div>
          </div>
          <div className="bg-amber-50/60 border border-amber-100 rounded-lg p-3">
            <div className="text-[10px] uppercase font-bold text-amber-700">Saldo</div>
            <div className="text-sm font-bold text-amber-900 mt-1">${model.saldoPendiente?.toLocaleString('es-AR') ?? '—'}</div>
          </div>
        </div>
      )}
    </section>
  );
};
