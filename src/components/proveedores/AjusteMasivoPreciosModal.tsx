/**
 * @license
 * WerkOS - Modal de Actualización Masiva de Listas de Precios
 * Permite aplicar aumentos/descuentos porcentuales por rubro o proveedor con auditoría
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  Percent,
  Layers,
  History,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { werkosStore } from '../../services/store';

interface AjusteMasivoPreciosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AjusteMasivoPreciosModal: React.FC<AjusteMasivoPreciosModalProps> = ({
  isOpen,
  onClose,
}) => {
  const store = werkosStore.getState();
  const { proveedores, materiales, ajustesPrecios } = store;

  const [porcentaje, setPorcentaje] = useState<number>(12);
  const [tipoAjuste, setTipoAjuste] = useState<'aumento' | 'descuento'>('aumento');
  const [rubro, setRubro] = useState<'todos' | 'telas' | 'tubos_aluminio' | 'motores' | 'accesorios'>('telas');
  const [proveedorId, setProveedorId] = useState<string>('todos');
  const [motivo, setMotivo] = useState<string>('Actualización de lista por variación de costos');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const factor = tipoAjuste === 'aumento' ? 1 + porcentaje / 100 : 1 - porcentaje / 100;

  // Filter affected materials for preview
  const materialesAfectados = materiales.filter((mat) => {
    let matchRubro = false;
    if (rubro === 'todos') matchRubro = true;
    else if (rubro === 'telas' && mat.categoria === 'tela') matchRubro = true;
    else if (rubro === 'tubos_aluminio' && mat.categoria === 'herraje_perfil') matchRubro = true;
    else if (rubro === 'motores' && mat.categoria === 'mecanismo_motor') matchRubro = true;
    else if (rubro === 'accesorios' && mat.categoria === 'confeccion_insumo') matchRubro = true;

    const matchPrv = proveedorId === 'todos' || mat.proveedor_principal_id === proveedorId;
    return matchRubro && matchPrv;
  });

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (materialesAfectados.length === 0) {
      alert('No hay materiales que coincidan con los filtros seleccionados.');
      return;
    }

    const res = werkosStore.aplicarAjusteMasivoPrecios({
      porcentaje,
      tipo_ajuste: tipoAjuste,
      rubro,
      proveedor_id: proveedorId === 'todos' ? undefined : proveedorId,
      motivo,
    });

    setSuccessMessage(`✅ Se actualizaron con éxito ${res.materialesAfectados} materiales.`);
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Actualización Masiva de Listas de Precios</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold">
                  BATCH ENGINE
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Ajuste porcentual de costos de reposición para telas, motores y perfilería
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs">
          <form onSubmit={handleApply} className="space-y-4">
            {/* Parameters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Type of Adjustment & Percentage */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <label className="block font-bold text-slate-800">
                  1. Sentido & Porcentaje del Ajuste:
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoAjuste('aumento')}
                    className={`flex-1 py-2 rounded-lg font-bold transition-colors ${
                      tipoAjuste === 'aumento'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    + Aumento
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoAjuste('descuento')}
                    className={`flex-1 py-2 rounded-lg font-bold transition-colors ${
                      tipoAjuste === 'descuento'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    - Descuento
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={porcentaje}
                    onChange={(e) => setPorcentaje(Math.max(1, parseInt(e.target.value, 10) || 0))}
                    className="w-24 bg-white border border-slate-300 rounded-lg p-2 font-mono font-bold text-base text-slate-900 text-center"
                    required
                  />
                  <div className="flex flex-wrap gap-1">
                    {[5, 8, 10, 12, 15, 20].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPorcentaje(p)}
                        className={`px-2 py-1 rounded text-[11px] font-semibold ${
                          porcentaje === p
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {p}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rubro & Supplier Filters */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    2. Rubro a Impactar:
                  </label>
                  <select
                    value={rubro}
                    onChange={(e) => setRubro(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    <option value="telas">Solo Telas & Tejidos (Sunscreen, Blackout, Lino)</option>
                    <option value="tubos_aluminio">Solo Tubos & Perfilería de Aluminio</option>
                    <option value="motores">Solo Motores & Automatización</option>
                    <option value="accesorios">Solo Accesorios, Cadenas y Punteras</option>
                    <option value="todos">Todos los Rubros del Catálogo</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    3. Proveedor Específico (Opcional):
                  </label>
                  <select
                    value={proveedorId}
                    onChange={(e) => setProveedorId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                  >
                    <option value="todos">Todos los Proveedores</option>
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre_comercial}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Motivo */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Motivo / Justificación del Ajuste:
              </label>
              <input
                type="text"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium"
                placeholder="Ej: Aumento del 12% lista Vertilux Marzo 2026"
                required
              />
            </div>

            {/* Live Preview of Changes */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  Simulación de Impacto ({materialesAfectados.length} materiales afectados)
                </span>
                <span className="text-slate-500">
                  Factor: x{factor.toFixed(4)}
                </span>
              </div>

              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {materialesAfectados.slice(0, 5).map((mat) => {
                  const nuevoCosto = Math.round(mat.costo_unitario_promedio * factor);
                  return (
                    <div
                      key={mat.id}
                      className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-slate-800 truncate max-w-[240px]">
                        {mat.nombre}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-slate-400 line-through">
                          ${mat.costo_unitario_promedio.toLocaleString('es-AR')}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <span className="font-bold text-slate-900">
                          ${nuevoCosto.toLocaleString('es-AR')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors shadow-xs"
              >
                Aplicar {tipoAjuste === 'aumento' ? '+' : '-'}{porcentaje}% a {materialesAfectados.length} Materiales
              </button>
            </div>
          </form>

          {/* Audit History Log */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <History className="w-4 h-4 text-slate-500" />
              <span>Historial de Ajustes Masivos Anteriores</span>
            </div>

            {ajustesPrecios.length === 0 ? (
              <p className="text-slate-400 italic">No hay registros de ajustes previos.</p>
            ) : (
              <div className="space-y-1.5">
                {ajustesPrecios.map((aj) => (
                  <div
                    key={aj.id}
                    className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">
                        {aj.tipo_ajuste === 'aumento' ? '+' : '-'}{aj.porcentaje}% en {aj.rubro.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        {aj.motivo} • por {aj.operario_nombre} ({new Date(aj.fecha).toLocaleDateString('es-AR')})
                      </span>
                    </div>
                    <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                      {aj.materiales_afectados} items
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
