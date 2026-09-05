import React, { useState } from 'react';
import {
  Package,
  PackageCheck,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Truck,
  ShoppingCart,
  Calendar,
  Layers,
  Scissors,
  Wrench,
  Send,
  Sparkles,
  Check,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  XCircle,
  FileText,
} from 'lucide-react';
import { Pedido, PedidoItem, FaltanteMaterialObra, EstadoFaltanteObra } from '../../types/werkos';
import { calculateDespieceCortina, werkosStore } from '../../services/store';
import { RegistrarFaltanteModal } from './RegistrarFaltanteModal';

interface MaterialesObraPanelProps {
  pedido: Pedido;
  items: PedidoItem[];
  onOpenHojaTaller?: () => void;
}

export const MaterialesObraPanel: React.FC<MaterialesObraPanelProps> = ({
  pedido,
  items,
  onOpenHojaTaller,
}) => {
  const orderItems = items.filter((i) => i.pedido_id === pedido.id);
  const faltantes = pedido.faltantes_materiales || [];

  const [activeTab, setActiveTab] = useState<'despiece' | 'insumos_fijacion' | 'faltantes'>('despiece');
  const [isRegistrarModalOpen, setIsRegistrarModalOpen] = useState(false);
  const [verificadosState, setVerificadosState] = useState<Record<string, boolean>>({});
  const [insumosGeneralesState, setInsumosGeneralesState] = useState<Record<string, boolean>>({
    tarugos: true,
    soportes: true,
    punteras: true,
    tornillos: true,
    topes: false,
    baterias: true,
  });

  const [resolviendoFaltanteId, setResolviendoFaltanteId] = useState<string | null>(null);
  const [notaResolucion, setNotaResolucion] = useState('');

  const faltantesActivos = faltantes.filter((f) => f.estado !== 'resuelto_obra');
  const faltantesBloqueantes = faltantesActivos.filter((f) => f.criticidad === 'bloqueante');
  const totalVerificados = Object.values(verificadosState).filter(Boolean).length;

  const toggleVerificado = (itemId: string) => {
    setVerificadosState((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const toggleInsumoGeneral = (key: string) => {
    setInsumosGeneralesState((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleResolverFaltante = (faltanteId: string) => {
    werkosStore.updateEstadoFaltanteMaterialObra(
      pedido.id,
      faltanteId,
      'resuelto_obra',
      notaResolucion.trim() || 'Insumo provisto y colocado en obra'
    );
    setResolviendoFaltanteId(null);
    setNotaResolucion('');
  };

  const handleActualizarEstadoFaltante = (faltanteId: string, nuevoEstado: EstadoFaltanteObra) => {
    werkosStore.updateEstadoFaltanteMaterialObra(pedido.id, faltanteId, nuevoEstado);
  };

  const handleSendWhatsAppMaterialsReport = () => {
    const textoFaltantes =
      faltantesActivos.length > 0
        ? faltantesActivos
            .map(
              (f) =>
                `• *${f.cantidad_faltante} ${f.unidad_medida}* de ${f.insumo_nombre} (${f.criticidad.toUpperCase()} - ${f.accion_sugerida.replace(/_/g, ' ')})`
            )
            .join('\n')
        : '✅ Todos los materiales e insumos verificados en obra sin faltantes.';

    const mensaje = encodeURIComponent(
      `📦 *REPORTE DE ESTADO DE MATERIALES EN OBRA - WerkOS*\n` +
      `🔢 *Orden:* ${pedido.numero_orden}\n` +
      `👤 *Cliente:* ${pedido.cliente?.nombre || 'Cliente'}\n` +
      `📍 *Obra:* ${pedido.direccion_obra}\n` +
      `📊 *Paños:* ${orderItems.length} total (${totalVerificados} verificados)\n\n` +
      `⚠️ *ESTADO DE INSUMOS & FALTANTES:*\n${textoFaltantes}\n\n` +
      `👷 *Técnico:* ${werkosStore.getActiveOperario()?.nombre || 'Instalador'}`
    );

    window.open(`https://wa.me/?text=${mensaje}`, '_blank');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Panel Top Header */}
      <div className="p-3.5 sm:p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white leading-tight">
                Materiales e Insumos en Obra
              </h3>
              {faltantesBloqueantes.length > 0 ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                  {faltantesBloqueantes.length} Faltante(s) Bloqueante(s)
                </span>
              ) : faltantesActivos.length > 0 ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                  {faltantesActivos.length} Pendiente(s)
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Materiales Listos</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              Verificación física de paños, telas, tubos y registro de faltantes
            </p>
          </div>
        </div>

        {/* Quick Top Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsRegistrarModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Reportar Faltante</span>
          </button>

          {onOpenHojaTaller && (
            <button
              type="button"
              onClick={onOpenHojaTaller}
              title="Abrir Hoja de Taller para impresión"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleSendWhatsAppMaterialsReport}
            title="Enviar reporte de insumos a depósito por WhatsApp"
            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-3 divide-x divide-slate-100 bg-slate-50 border-b border-slate-200 text-xs">
        <div className="p-2.5 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Paños</span>
          <span className="text-sm font-black text-slate-900">{orderItems.length} paño(s)</span>
        </div>
        <div className="p-2.5 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Verificados</span>
          <span className="text-sm font-black text-emerald-700">
            {totalVerificados} / {orderItems.length} OK
          </span>
        </div>
        <div className="p-2.5 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Faltantes</span>
          <span
            className={`text-sm font-black ${
              faltantesBloqueantes.length > 0
                ? 'text-rose-700'
                : faltantesActivos.length > 0
                ? 'text-amber-700'
                : 'text-slate-600'
            }`}
          >
            {faltantesActivos.length} reporte(s)
          </span>
        </div>
      </div>

      {/* Critical Alert Warning if Blocking Shortage Exists */}
      {faltantesBloqueantes.length > 0 && (
        <div className="bg-rose-50 border-b border-rose-200 p-3 flex items-start justify-between gap-2 text-xs text-rose-950">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">
                ¡Atención! Hay {faltantesBloqueantes.length} insumo(s) faltante(s) bloqueante(s):
              </span>
              <ul className="mt-0.5 space-y-0.5 text-[11px] text-rose-800 list-disc list-inside">
                {faltantesBloqueantes.map((f) => (
                  <li key={f.id}>
                    <strong>{f.insumo_nombre}</strong> ({f.cantidad_faltante} {f.unidad_medida}) — {f.ambiente || 'Obra'}. Acción: {f.accion_sugerida.replace(/_/g, ' ')}.
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('faltantes')}
            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0"
          >
            Ver Faltantes
          </button>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-3 pt-2 gap-1 overflow-x-auto text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('despiece')}
          className={`px-3 py-2 font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'despiece'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>Paños & Telas ({orderItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('insumos_fijacion')}
          className={`px-3 py-2 font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'insumos_fijacion'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Kit de Fijación & Anclajes</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('faltantes')}
          className={`px-3 py-2 font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'faltantes'
              ? 'border-amber-600 text-amber-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Faltantes Reportados ({faltantes.length})</span>
          {faltantesActivos.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
          )}
        </button>
      </div>

      {/* Tab 1: Despiece de Paños & Telas */}
      {activeTab === 'despiece' && (
        <div className="p-3.5 space-y-3">
          {orderItems.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">No hay paños registrados en este pedido.</p>
          ) : (
            orderItems.map((item, idx) => {
              const despiece = calculateDespieceCortina(item);
              const dt = item.detalle_tecnico;
              const isChecked = !!verificadosState[item.id];

              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border transition-all ${
                    isChecked
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 leading-tight">
                          {item.ambiente}
                        </h4>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {item.tipo_producto.replace(/_/g, ' ').toUpperCase()} • Medida luz: {dt.ancho_mm}×{dt.alto_mm} mm
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleVerificado(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs ${
                        isChecked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isChecked ? 'Verificado en Móvil' : 'Verificar'}</span>
                    </button>
                  </div>

                  {/* Material Cutting Breakdown Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1 border-t border-slate-100">
                    <div className="bg-indigo-50/60 p-2 rounded-lg border border-indigo-100">
                      <span className="text-[9px] uppercase font-bold text-indigo-700 block">
                        Tubo Ranurado
                      </span>
                      <span className="font-bold text-indigo-950 block">
                        {despiece.ancho_tubo_mm} mm
                      </span>
                      <span className="text-[10px] text-indigo-800 font-medium truncate block">
                        {despiece.tipo_tubo_sugerido}
                      </span>
                    </div>

                    <div className="bg-emerald-50/60 p-2 rounded-lg border border-emerald-100">
                      <span className="text-[9px] uppercase font-bold text-emerald-700 block">
                        Corte Tela
                      </span>
                      <span className="font-bold text-emerald-950 block">
                        {despiece.ancho_tela_mm}×{despiece.alto_tela_mm} mm
                      </span>
                      <span className="text-[10px] text-emerald-800 font-medium truncate block" title={dt.tela_sku}>
                        {dt.tela_sku} {dt.color_tela ? `(${dt.color_tela})` : ''}
                      </span>
                    </div>

                    <div className="bg-amber-50/60 p-2 rounded-lg border border-amber-100">
                      <span className="text-[9px] uppercase font-bold text-amber-700 block">
                        Zócalo Aluminio
                      </span>
                      <span className="font-bold text-amber-950 block">
                        {despiece.largo_zocalo_mm} mm
                      </span>
                      <span className="text-[10px] text-amber-800 font-medium truncate block">
                        Oval c/ tapones
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <span className="text-[9px] uppercase font-bold text-slate-500 block">
                        Accionamiento
                      </span>
                      <span className="font-bold text-slate-900 block capitalize">
                        Mando: {despiece.lado_mando}
                      </span>
                      <span className="text-[10px] text-slate-600 font-medium truncate block">
                        {dt.sistema_mando ? dt.sistema_mando.replace(/_/g, ' ') : 'Cadena estándar'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Kit de Fijación & Anclajes */}
      {activeTab === 'insumos_fijacion' && (
        <div className="p-3.5 space-y-3 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <h4 className="font-bold text-slate-900 text-xs mb-1 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-indigo-600" />
              <span>Checklist de Insumos Críticos de Instalación para este Móvil</span>
            </h4>
            <p className="text-[11px] text-slate-600 mb-3">
              Confirma que cuentas con los herrajes y anclajes suficientes antes de perforar vanos.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label
                onClick={() => toggleInsumoGeneral('tarugos')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.tarugos}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Tarugos Fischer Duopower 8mm / SX
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Mínimo recomendado: {orderItems.length * 4} unidades
                  </span>
                </div>
              </label>

              <label
                onClick={() => toggleInsumoGeneral('tornillos')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.tornillos}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Tornillos autorroscantes 1½" Phillips
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Mínimo recomendado: {orderItems.length * 4} unidades
                  </span>
                </div>
              </label>

              <label
                onClick={() => toggleInsumoGeneral('soportes')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.soportes}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Soportes metálicos de colocación y tapas
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Requeridos: {orderItems.length * 2} soportes ({orderItems.length} pares)
                  </span>
                </div>
              </label>

              <label
                onClick={() => toggleInsumoGeneral('punteras')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.punteras}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Punteras retráctiles de tubo con resorte
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Requeridos: {orderItems.length} unidades
                  </span>
                </div>
              </label>

              <label
                onClick={() => toggleInsumoGeneral('topes')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.topes}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Topes de cadena y conectores de seguridad
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Requeridos: {orderItems.length * 2} topes
                  </span>
                </div>
              </label>

              <label
                onClick={() => toggleInsumoGeneral('baterias')}
                className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={insumosGeneralesState.baterias}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block leading-tight">
                    Pila CR2450 / Cargador tubular 24V
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Para calibración de finales de carrera
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Faltantes Reportados */}
      {activeTab === 'faltantes' && (
        <div className="p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-700">
              Historial de Insumos Faltantes Registrados ({faltantes.length})
            </span>
            <button
              type="button"
              onClick={() => setIsRegistrarModalOpen(true)}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nuevo Faltante</span>
            </button>
          </div>

          {faltantes.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="font-bold text-slate-800 text-xs">Sin faltantes de insumos registrados</p>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                Si detectas que falta alguna pieza, soporte, tornillo o falla de tela antes de terminar la visita, regístralo aquí.
              </p>
              <button
                type="button"
                onClick={() => setIsRegistrarModalOpen(true)}
                className="mt-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-2xs"
              >
                + Registrar Insumo Faltante
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {faltantes.map((f) => {
                const isBloqueante = f.criticidad === 'bloqueante';
                const isResuelto = f.estado === 'resuelto_obra';

                return (
                  <div
                    key={f.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isResuelto
                        ? 'bg-slate-50 border-slate-200 opacity-80'
                        : isBloqueante
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              isResuelto
                                ? 'bg-emerald-100 text-emerald-800'
                                : isBloqueante
                                ? 'bg-rose-600 text-white'
                                : f.criticidad === 'parcial'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-200 text-slate-800'
                            }`}
                          >
                            {isResuelto ? 'Resuelto' : f.criticidad}
                          </span>

                          <span className="text-[11px] font-semibold text-slate-600">
                            {f.ambiente || 'Obra General'}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 mt-1">
                          {f.cantidad_faltante} {f.unidad_medida} — {f.insumo_nombre}
                        </h4>

                        {f.notas && (
                          <p className="text-[11px] text-slate-700 mt-0.5 italic">
                            "{f.notas}"
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 mt-1.5">
                          <span>
                            Acción: <strong>{f.accion_sugerida.replace(/_/g, ' ')}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Reportado por: <strong>{f.reportado_por}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            {new Date(f.fecha_reporte).toLocaleTimeString('es-AR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}hs
                          </span>
                        </div>

                        {f.nota_resolucion && (
                          <div className="mt-1.5 p-1.5 bg-emerald-100/60 rounded border border-emerald-200 text-[11px] text-emerald-900">
                            <strong>Resolución:</strong> {f.nota_resolucion} (por {f.resuelto_por})
                          </div>
                        )}
                      </div>

                      {/* State Modifier Actions */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {!isResuelto ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setResolviendoFaltanteId(f.id)}
                              className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 shadow-2xs cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Marcar Resuelto</span>
                            </button>

                            <select
                              value={f.estado}
                              onChange={(e) =>
                                handleActualizarEstadoFaltante(f.id, e.target.value as EstadoFaltanteObra)
                              }
                              className="text-[10px] font-semibold bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-700"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="en_camino">En Camino (Moto)</option>
                              <option value="derivado_remate">Derivar a Remate</option>
                              <option value="resuelto_obra">Resuelto</option>
                            </select>
                          </>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>OK en Obra</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Inline Resolution Modal / Input */}
                    {resolviendoFaltanteId === f.id && (
                      <div className="mt-2.5 p-2 bg-white rounded-lg border border-emerald-300 space-y-2 animate-in fade-in">
                        <label className="block text-[11px] font-bold text-slate-800">
                          Detalle de cómo se resolvió el faltante:
                        </label>
                        <input
                          type="text"
                          value={notaResolucion}
                          onChange={(e) => setNotaResolucion(e.target.value)}
                          placeholder="Ej: Entregó cadete en moto / Se compró en ferretería Belgrano..."
                          className="w-full px-2 py-1 border border-slate-200 rounded text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setResolviendoFaltanteId(null)}
                            className="px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 rounded"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolverFaltante(f.id)}
                            className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded shadow-2xs"
                          >
                            Confirmar Resolución
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Registrar Faltante Modal */}
      <RegistrarFaltanteModal
        isOpen={isRegistrarModalOpen}
        onClose={() => setIsRegistrarModalOpen(false)}
        pedido={pedido}
        items={items}
        onSuccess={() => setActiveTab('faltantes')}
      />
    </div>
  );
};
