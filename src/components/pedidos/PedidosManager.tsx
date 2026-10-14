/**
 * @license
 * WerkOS - Gestor de Pedidos & Obras (Professional Polish Design Theme)
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Layers,
  MapPin,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  Truck,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  Check,
  ShieldCheck,
  CreditCard,
  Printer,
  Calendar,
  DollarSign,
  MessageSquare,
  Scissors,
  Camera,
  Compass,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { Pedido, EstadoLogisticoPedido, PedidoItem } from '../../types/werkos';
import { werkosStore, TipoPlantillaWhatsApp, calculateSemaforoDemora } from '../../services/store';
import { PartialPaymentModal } from '../caja/PartialPaymentModal';
import { OrderDatesModal } from '../pipeline/OrderDatesModal';
import { WhatsAppQuickModal } from '../whatsapp/WhatsAppQuickModal';
import { HojaTallerModal } from '../taller/HojaTallerModal';
import { RemitoDigitalModal } from '../remitos/RemitoDigitalModal';
import { TrackingPortalModal } from '../tracking/TrackingPortalModal';
import { LaserPhotoAnnotationsModal } from '../laser/LaserPhotoAnnotationsModal';
import { SemaforoDemoraBadge } from '../demoras/SemaforoDemoraBadge';
import { SlaPromesaBadge } from './SlaPromesaBadge';

interface PedidosManagerProps {
  initialFilter?: string;
  onOpenPinModal: () => void;
  onSelectPedidoForCampo: (pedidoId: string) => void;
  onRegisterPayment: (pedidoId: string) => void;
  searchFilter?: string;
}

const ESTADOS_CONFIG: Record<
  EstadoLogisticoPedido,
  { label: string; bg: string; text: string; border: string }
> = {
  contacto_inicial: {
    label: 'Contacto Inicial',
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
  relevamiento_pendiente: {
    label: 'Relevamiento Pendiente',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
  },
  presupuesto_emitido: {
    label: 'Presupuesto Emitido',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
  },
  sena_confirmada: {
    label: 'Seña Confirmada',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  en_produccion: {
    label: 'En Producción / Taller',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  listo_deposito: {
    label: 'Listo en Depósito',
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
  },
  obra_demorada: {
    label: 'Obra Demorada',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  instalado_parcial: {
    label: 'Instalado Parcial',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  pendiente_saldo: {
    label: 'Pendiente de Cobro / Deudores',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  finalizado: {
    label: 'Obra Finalizada & Saldada',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
};

export const PedidosManager: React.FC<PedidosManagerProps> = ({
  initialFilter,
  onOpenPinModal,
  onSelectPedidoForCampo,
  onRegisterPayment,
  searchFilter = '',
}) => {
  const store = werkosStore.getState();
  const pedidos = werkosStore.getTenantPedidos();
  const items = werkosStore.getTenantItems();
  const { auditoria, activeOperario } = store;

  const [, setTick] = useState(0);
  useEffect(() => {
    return werkosStore.subscribe(() => setTick((t) => t + 1));
  }, []);

  const [filterEstado, setFilterEstado] = useState<string>(initialFilter || 'todos');
  const [localSearch, setLocalSearch] = useState<string>('');
  const [selectedPedidoId, setSelectedPedidoId] = useState<string | null>(
    pedidos[0]?.id || null
  );

  useEffect(() => {
    if (pedidos.length > 0 && (!selectedPedidoId || !pedidos.some((p) => p.id === selectedPedidoId))) {
      setSelectedPedidoId(pedidos[0].id);
    }
  }, [pedidos, selectedPedidoId]);

  // Partial Payment Modal State
  const [partialPaymentPedido, setPartialPaymentPedido] = useState<Pedido | null>(null);

  // Order Dates Modal State
  const [datesModalPedido, setDatesModalPedido] = useState<Pedido | null>(null);

  // WhatsApp Quick Modal State
  const [whatsappModalPedido, setWhatsappModalPedido] = useState<Pedido | null>(null);
  const [whatsappTemplate, setWhatsappTemplate] = useState<TipoPlantillaWhatsApp>('recordatorio_relevamiento');

  // Hoja de Taller Modal State
  const [hojaTallerPedido, setHojaTallerPedido] = useState<Pedido | null>(null);

  // Remito Digital Modal State
  const [remitoDigitalPedido, setRemitoDigitalPedido] = useState<Pedido | null>(null);

  // Tracking Portal Modal State
  const [trackingPortalPedido, setTrackingPortalPedido] = useState<Pedido | null>(null);

  // Laser Photos Modal State
  const [laserPhotoPedido, setLaserPhotoPedido] = useState<Pedido | null>(null);
  const [laserPhotoInitialItemId, setLaserPhotoInitialItemId] = useState<string | undefined>(undefined);

  // Filter for critical delays
  const [filterCriticos, setFilterCriticos] = useState<boolean>(false);

  // Helper for formatted date and time
  const formatDateTime = (isoString?: string) => {
    if (!isoString) return null;
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return null;
      const dateStr = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      return `${dateStr} ${timeStr} hs`;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (searchFilter) {
      setLocalSearch(searchFilter);
    }
  }, [searchFilter]);

  const effectiveSearch = localSearch || searchFilter;

  const filteredPedidos = pedidos.filter((p) => {
    if (filterCriticos) {
      const sem = calculateSemaforoDemora(p);
      if (!sem.es_critico && sem.estado !== 'rojo') return false;
    }

    if (filterEstado === 'pendiente_pago') {
      if (p.saldo_pendiente <= 0) return false;
    } else if (filterEstado === 'pendiente_entrega') {
      if (p.estado_logistico === 'finalizado') return false;
    } else if (filterEstado !== 'todos' && p.estado_logistico !== filterEstado) {
      return false;
    }

    const sLow = (effectiveSearch || '').toLowerCase();
    const matchesSearch =
      !sLow ||
      (p.numero_orden || '').toLowerCase().includes(sLow) ||
      (p.cliente?.nombre || '').toLowerCase().includes(sLow) ||
      (p.direccion_obra || '').toLowerCase().includes(sLow);
    return matchesSearch;
  });

  const selectedPedido = pedidos.find((p) => p.id === selectedPedidoId);
  const selectedItems = items.filter((i) => i.pedido_id === selectedPedidoId);
  const selectedAudit = auditoria.filter((a) => a.pedido_id === selectedPedidoId);

  const STAGES_ORDER: EstadoLogisticoPedido[] = [
    'contacto_inicial',
    'relevamiento_pendiente',
    'presupuesto_emitido',
    'sena_confirmada',
    'en_produccion',
    'listo_deposito',
    'instalado_parcial',
    'pendiente_saldo',
    'finalizado',
  ];

  const handleMoveStatus = (pedido: Pedido, direction: 'next' | 'prev') => {
    const currentIdx = STAGES_ORDER.indexOf(pedido.estado_logistico);
    if (currentIdx === -1) {
      if (pedido.estado_logistico === 'obra_demorada') {
        const target = direction === 'next' ? 'listo_deposito' : 'en_produccion';
        werkosStore.updatePedidoEstado(pedido.id, target, `Reactivación de obra`);
        return;
      }
      return;
    }
    const nextIdx = direction === 'next' ? currentIdx + 1 : currentIdx - 1;
    if (nextIdx >= 0 && nextIdx < STAGES_ORDER.length) {
      const targetStatus = STAGES_ORDER[nextIdx];
      werkosStore.updatePedidoEstado(
        pedido.id,
        targetStatus,
        direction === 'next'
          ? `Avance a ${ESTADOS_CONFIG[targetStatus]?.label || targetStatus}`
          : `Retroceso a ${ESTADOS_CONFIG[targetStatus]?.label || targetStatus}`
      );
    }
  };

  const countPendientesPago = pedidos.filter((p) => p.saldo_pendiente > 0).length;
  const countPendientesEntrega = pedidos.filter((p) => p.estado_logistico !== 'finalizado').length;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              Pipeline de Obras & Taller
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 mt-1">
            Gestión Integral de Pedidos ({pedidos.length})
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenPinModal()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer border border-slate-200"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Firmar con PIN</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-col gap-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Buscar por orden, cliente o dirección..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          {/* Quick Highlight Buttons */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <button
              type="button"
              onClick={() => setFilterCriticos(!filterCriticos)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                filterCriticos
                  ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 border-rose-200 text-rose-900 hover:bg-rose-100'
              }`}
              title="Filtrar pedidos con demoras de taller o superando plazo prometido"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>⏱️ Semáforo Demoras</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterEstado(filterEstado === 'pendiente_pago' ? 'todos' : 'pendiente_pago')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                filterEstado === 'pendiente_pago'
                  ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pendiente de Pago ({countPendientesPago})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterEstado(filterEstado === 'pendiente_entrega' ? 'todos' : 'pendiente_entrega')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                filterEstado === 'pendiente_entrega'
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pendiente de Entrega ({countPendientesEntrega})</span>
            </button>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1 overflow-x-auto w-full scrollbar-none pb-1 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setFilterEstado('todos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              filterEstado === 'todos'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos ({pedidos.length})
          </button>
          {(Object.keys(ESTADOS_CONFIG) as EstadoLogisticoPedido[]).map((st) => {
            const count = pedidos.filter((p) => p.estado_logistico === st).length;
            const isSelected = filterEstado === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilterEstado(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {ESTADOS_CONFIG[st].label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Orders List (Left) & Order Detail + Audit (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Orders List */}
        <div className="lg:col-span-5 space-y-2.5">
          {filteredPedidos.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
              No se encontraron pedidos con los filtros seleccionados.
            </div>
          ) : (
            filteredPedidos.map((ped) => {
              const isSelected = ped.id === selectedPedidoId;
              const cfg = ESTADOS_CONFIG[ped.estado_logistico];
              const itemsCount = items.filter((i) => i.pedido_id === ped.id).length;
              
              const currentIdx = STAGES_ORDER.indexOf(ped.estado_logistico);
              const prevStg = currentIdx > 0 ? STAGES_ORDER[currentIdx - 1] : null;
              const nextStg = currentIdx >= 0 && currentIdx < STAGES_ORDER.length - 1 ? STAGES_ORDER[currentIdx + 1] : null;

              return (
                <div
                  key={ped.id}
                  onClick={() => setSelectedPedidoId(ped.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-indigo-600 ring-2 ring-indigo-600/20 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600">
                          {ped.numero_orden}
                        </span>
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {ped.cliente?.nombre}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{ped.direccion_obra}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${cfg.bg} ${cfg.text} border ${cfg.border}`}
                      >
                        {cfg.label}
                      </span>
                      <SemaforoDemoraBadge pedidoId={ped.id} compact showTooltip={false} />
                    </div>
                  </div>

                  {/* Badges for Pago & Entrega */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {ped.saldo_pendiente > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded">
                        <CreditCard className="w-3 h-3 text-amber-600" />
                        <span>Pendiente de Pago: ${ped.saldo_pendiente.toLocaleString('es-AR')}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>100% Saldado</span>
                      </span>
                    )}

                    {ped.estado_logistico !== 'finalizado' ? (
                      <SlaPromesaBadge pedido={ped} size="sm" />
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                        ✓ Entregado
                      </span>
                    )}
                  </div>

                  {/* 3 OBLIGATORY CRONOGRAMA DATES ON CARD: Entrada, Visita Relevamiento, Instalación */}
                  <div className="space-y-1 mb-2 pt-1.5 border-t border-slate-100">
                    {/* 1. Entrada */}
                    <div className="flex items-center justify-between text-[10px] bg-slate-50 px-2 py-0.5 rounded border border-slate-200/70">
                      <span className="font-medium text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>Entrada:</span>
                      </span>
                      <span className="font-mono text-slate-700 font-medium">
                        {formatDateTime(ped.creado_at) || 'Reciente'}
                      </span>
                    </div>

                    {/* 2. Visita Relevamiento */}
                    <div className="flex items-center justify-between text-[10px] bg-indigo-50/70 text-indigo-950 px-2 py-0.5 rounded border border-indigo-100">
                      <span className="font-semibold flex items-center gap-1 text-indigo-700">
                        <Calendar className="w-3 h-3 text-indigo-500" />
                        <span>Visita Relev.:</span>
                      </span>
                      <span className="font-mono font-bold text-indigo-900">
                        {ped.fecha_relevamiento ? formatDateTime(ped.fecha_relevamiento) : 'Sin agendar'}
                      </span>
                    </div>

                    {/* 3. Instalación */}
                    <div className="flex items-center justify-between text-[10px] bg-emerald-50/80 text-emerald-950 px-2 py-0.5 rounded border border-emerald-200/70">
                      <span className="font-semibold flex items-center gap-1 text-emerald-700">
                        <Calendar className="w-3 h-3 text-emerald-600" />
                        <span>Instalación:</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-900">
                        {ped.fecha_instalacion_pactada ? formatDateTime(ped.fecha_instalacion_pactada) : 'A coordinar'}
                      </span>
                    </div>
                  </div>

                  {/* Two buttons to advance and retreat directly in order list */}
                  <div className="grid grid-cols-2 gap-1.5 mb-2 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={!prevStg}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveStatus(ped, 'prev');
                      }}
                      className={`flex items-center justify-center gap-1 py-1 px-2 rounded text-[11px] font-semibold border transition-all cursor-pointer ${
                        prevStg
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95'
                          : 'bg-slate-50/50 border-slate-100 text-slate-300 cursor-not-allowed opacity-40'
                      }`}
                      title={prevStg ? `Retroceder a ${ESTADOS_CONFIG[prevStg]?.label}` : 'Etapa inicial'}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Retroceder</span>
                    </button>

                    <button
                      type="button"
                      disabled={!nextStg}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveStatus(ped, 'next');
                      }}
                      className={`flex items-center justify-center gap-1 py-1 px-2 rounded text-[11px] font-bold border transition-all cursor-pointer ${
                        nextStg
                          ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default opacity-80'
                      }`}
                      title={nextStg ? `Avanzar a ${ESTADOS_CONFIG[nextStg]?.label}` : 'Finalizado'}
                    >
                      {nextStg ? (
                        <>
                          <span>Avanzar</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Finalizado</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Actions & Dates Toolbar on Card */}
                  <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDatesModalPedido(ped);
                        }}
                        className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded border border-indigo-100 transition-colors cursor-pointer"
                        title="Agendar o modificar fechas de entrada, visita e instalación"
                      >
                        📅 Fechas
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setWhatsappModalPedido(ped);
                          setWhatsappTemplate(
                            ped.estado_logistico === 'listo_deposito'
                              ? 'aviso_listo_deposito'
                              : ped.estado_logistico === 'relevamiento_pendiente'
                              ? 'recordatorio_relevamiento'
                              : 'confirmacion_instalacion'
                          );
                        }}
                        className="text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-100 transition-colors cursor-pointer"
                        title="WhatsApp automático al cliente"
                      >
                        📲 WA
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setHojaTallerPedido(ped);
                        }}
                        className="text-[10px] font-semibold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-1.5 py-0.5 rounded border border-amber-100 transition-colors cursor-pointer"
                        title="Hoja de taller y corte"
                      >
                        🏭 Taller
                      </button>

                      {ped.saldo_pendiente > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPartialPaymentPedido(ped);
                          }}
                          className="text-[10px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                          title="Ingresar pago parcial"
                        >
                          💵 Pago
                        </button>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-900">
                        ${ped.total.toLocaleString('es-AR')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Detailed Order Sheet & Real-Time Audit Trail */}
        <div className="lg:col-span-7">
          {selectedPedido ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
              {/* Top Banner of Selected Order */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-indigo-600">
                      {selectedPedido.numero_orden}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        ESTADOS_CONFIG[selectedPedido.estado_logistico].bg
                      } ${ESTADOS_CONFIG[selectedPedido.estado_logistico].text}`}
                    >
                      {ESTADOS_CONFIG[selectedPedido.estado_logistico].label}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-1">
                    {selectedPedido.cliente?.nombre} ({selectedPedido.cliente?.telefono})
                  </h2>
                  <p className="text-xs text-slate-500">{selectedPedido.direccion_obra}</p>
                </div>

                {/* Status Progress and Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <SemaforoDemoraBadge pedidoId={selectedPedido.id} />

                  <button
                    type="button"
                    onClick={() => setPartialPaymentPedido(selectedPedido)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Pago Parcial</span>
                  </button>

                  {/* Dos botones para avanzar o retroceder */}
                  {(() => {
                    const currentIdx = STAGES_ORDER.indexOf(selectedPedido.estado_logistico);
                    const prevStg = currentIdx > 0 ? STAGES_ORDER[currentIdx - 1] : null;
                    const nextStg = currentIdx >= 0 && currentIdx < STAGES_ORDER.length - 1 ? STAGES_ORDER[currentIdx + 1] : null;

                    return (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!prevStg}
                          onClick={() => handleMoveStatus(selectedPedido, 'prev')}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            prevStg
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:scale-95'
                              : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-40'
                          }`}
                          title={prevStg ? `Retroceder a ${ESTADOS_CONFIG[prevStg]?.label}` : 'Etapa inicial'}
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Retroceder</span>
                        </button>

                        <button
                          type="button"
                          disabled={!nextStg}
                          onClick={() => handleMoveStatus(selectedPedido, 'next')}
                          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            nextStg
                              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs active:scale-95'
                              : 'bg-emerald-50 border border-emerald-200 text-emerald-700 cursor-default'
                          }`}
                          title={nextStg ? `Avanzar a ${ESTADOS_CONFIG[nextStg]?.label}` : 'Finalizado'}
                        >
                          {nextStg ? (
                            <>
                              <span>Avanzar Fase</span>
                              <ChevronRight className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Finalizado</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* 1-Click Field-Service Tools Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    setWhatsappModalPedido(selectedPedido);
                    setWhatsappTemplate(
                      selectedPedido.estado_logistico === 'listo_deposito'
                        ? 'aviso_listo_deposito'
                        : selectedPedido.estado_logistico === 'relevamiento_pendiente'
                        ? 'recordatorio_relevamiento'
                        : 'confirmacion_instalacion'
                    );
                  }}
                  className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-emerald-600 transition-colors text-center cursor-pointer group"
                >
                  <MessageSquare className="w-4 h-4 mb-1 text-emerald-400 group-hover:text-white" />
                  <span className="text-[11px] font-bold">WhatsApp</span>
                  <span className="text-[9px] text-slate-300 group-hover:text-emerald-100">1 Clic</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHojaTallerPedido(selectedPedido)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-amber-600 transition-colors text-center cursor-pointer group"
                >
                  <Scissors className="w-4 h-4 mb-1 text-amber-400 group-hover:text-white" />
                  <span className="text-[11px] font-bold">Hoja Taller</span>
                  <span className="text-[9px] text-slate-300 group-hover:text-amber-100">Despiece</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRemitoDigitalPedido(selectedPedido)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-indigo-600 transition-colors text-center cursor-pointer group"
                >
                  <FileCheck className="w-4 h-4 mb-1 text-indigo-300 group-hover:text-white" />
                  <span className="text-[11px] font-bold">Remito Digital</span>
                  <span className="text-[9px] text-slate-300 group-hover:text-indigo-100">Firma Táctil</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLaserPhotoPedido(selectedPedido)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-sky-600 transition-colors text-center cursor-pointer group"
                >
                  <Camera className="w-4 h-4 mb-1 text-sky-300 group-hover:text-white" />
                  <span className="text-[11px] font-bold">Fotos & Láser</span>
                  <span className="text-[9px] text-slate-300 group-hover:text-sky-100">Bosch Cotas</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTrackingPortalPedido(selectedPedido)}
                  className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center p-2 rounded-lg bg-white/10 hover:bg-teal-600 transition-colors text-center cursor-pointer group"
                >
                  <Sparkles className="w-4 h-4 mb-1 text-teal-300 group-hover:text-white" />
                  <span className="text-[11px] font-bold">Tracking Web</span>
                  <span className="text-[9px] text-slate-300 group-hover:text-teal-100">Link Cliente</span>
                </button>
              </div>

              {/* Cronograma de 3 Fechas en Detalle de Pedido */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Cronograma de Fechas y Horarios de Obra</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDatesModalPedido(selectedPedido)}
                    className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white hover:bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Modificar / Agendar Fechas</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {/* 1. Fecha de Entrada */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">1. Fecha de Entrada</span>
                    <span className="font-semibold text-slate-800 block">
                      {formatDateTime(selectedPedido.creado_at) || 'Reciente'}
                    </span>
                  </div>

                  {/* 2. Fecha y Hora de Visita Relevamiento */}
                  <div className="bg-indigo-50/70 p-2.5 rounded-lg border border-indigo-200">
                    <span className="text-[10px] uppercase font-bold text-indigo-700 block mb-0.5">2. Visita Relevamiento</span>
                    <span className="font-bold text-indigo-950 block">
                      {selectedPedido.fecha_relevamiento
                        ? formatDateTime(selectedPedido.fecha_relevamiento)
                        : 'Sin agendar'}
                    </span>
                  </div>

                  {/* 3. Fecha y Hora de Instalación */}
                  <div className="bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-200">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 block mb-0.5">3. Instalación</span>
                    <span className="font-bold text-emerald-950 block">
                      {selectedPedido.fecha_instalacion_pactada
                        ? formatDateTime(selectedPedido.fecha_instalacion_pactada)
                        : 'A coordinar'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                  <span>Instalador Asignado: <strong>{selectedPedido.instalador_nombre || 'Sin asignar'}</strong></span>
                  {selectedPedido.notas_obra && (
                    <span className="truncate max-w-xs text-slate-600 italic">Notas: {selectedPedido.notas_obra}</span>
                  )}
                </div>
              </div>

              {/* Order Items Table */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
                  Detalle Técnico por Ambientes ({selectedItems.length})
                </h3>
                <div className="space-y-2">
                  {selectedItems.map((item) => {
                    const itemPhotos = item.fotos_ambiente || [];
                    const laserPhotosMatching = (selectedPedido.fotos_medicion_laser || []).filter(
                      (f) =>
                        f.item_id === item.id ||
                        (f.ambiente_nombre &&
                          item.ambiente &&
                          (f.ambiente_nombre || '').toLowerCase().trim() === (item.ambiente || '').toLowerCase().trim())
                    );
                    const totalItemPhotos = itemPhotos.length + laserPhotosMatching.length;

                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs space-y-2 hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            {item.ambiente} • {item.tipo_producto.toUpperCase()}
                          </span>
                          <span className="font-mono font-bold text-slate-900">
                            ${item.subtotal_item.toLocaleString('es-AR')}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600">
                          <div>
                            <span className="text-slate-400">Medidas: </span>
                            <strong>
                              {item.detalle_tecnico.ancho_mm}mm x {item.detalle_tecnico.alto_mm}mm
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-400">Accionamiento: </span>
                            <span>{item.detalle_tecnico.sistema_mando?.replace('_', ' ')}</span>
                          </div>
                          <div className="sm:col-span-2 truncate">
                            <span className="text-slate-400">Tela: </span>
                            <span>{item.detalle_tecnico.tela_sku}</span>
                          </div>
                        </div>

                        {item.detalle_tecnico.observaciones_tecnicas && (
                          <p className="text-[11px] text-indigo-800 bg-indigo-50 p-1.5 rounded-md border border-indigo-100">
                            Nota técnica: {item.detalle_tecnico.observaciones_tecnicas}
                          </p>
                        )}

                        {/* Barra de Foto & Medición Láser para este ambiente */}
                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
                          <div className="flex items-center gap-1.5">
                            {totalItemPhotos > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                <Camera className="w-3 h-3 text-rose-600" />
                                <span>{totalItemPhotos} {totalItemPhotos === 1 ? 'foto con cotas' : 'fotos con cotas'}</span>
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">
                                Sin foto de relevamiento
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setLaserPhotoInitialItemId(item.id);
                              setLaserPhotoPedido(selectedPedido);
                            }}
                            className="flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-white hover:bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200 shadow-2xs transition-colors cursor-pointer"
                            title="Añadir o ver fotos con mediciones láser para este ambiente"
                          >
                            <Camera className="w-3.5 h-3.5 text-rose-600" />
                            <span>{totalItemPhotos > 0 ? 'Ver / Editar Cotas Láser' : '+ Añadir Foto con Láser'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Financial Balances Summary */}
              <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Materiales & Confección:</span>
                  <span className="font-mono font-bold">
                    ${selectedPedido.subtotal_materiales.toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Instalación en Obra:</span>
                  <span className="font-mono font-bold text-emerald-400">
                    ${selectedPedido.subtotal_instalacion.toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 font-bold">
                  <span className="text-indigo-300">Total Obra:</span>
                  <span className="font-mono text-base text-indigo-300">
                    ${selectedPedido.total.toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-rose-400">Saldo Pendiente a Cobrar:</span>
                  <span className="font-mono text-base text-rose-400">
                    ${selectedPedido.saldo_pendiente.toLocaleString('es-AR')}
                  </span>
                </div>
              </div>

              {/* Inalterable Audit Trail (La Firma Digital) */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Historial de Auditoría & Firmas Digitales</span>
                </h3>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {selectedAudit.length === 0 ? (
                    <div className="text-[11px] text-slate-400 p-3 bg-slate-50 rounded-lg">
                      Sin eventos registrados en auditoría.
                    </div>
                  ) : (
                    selectedAudit.map((log) => (
                      <div
                        key={log.id}
                        className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 text-[11px] space-y-0.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">
                            {log.operario_nombre} • {log.accion}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(log.creado_at).toLocaleString('es-AR')}
                          </span>
                        </div>
                        <p className="text-slate-600">{log.notas}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400 text-xs">
              {pedidos.length === 0 ? (
                <div className="flex flex-col items-center justify-center space-y-2 py-4">
                  <p className="font-semibold text-slate-600 text-sm">Aún no hay pedidos en este taller</p>
                  <p className="text-slate-400 max-w-sm mx-auto">
                    Genera una cotización en el módulo &ldquo;Cotizador&rdquo; o registra tu primer cliente para comenzar a producir.
                  </p>
                </div>
              ) : (
                'Selecciona una orden de la lista para ver su ficha técnica completa.'
              )}
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE PAGOS PARCIALES */}
      <PartialPaymentModal
        isOpen={!!partialPaymentPedido}
        onClose={() => setPartialPaymentPedido(null)}
        pedido={partialPaymentPedido}
      />

      {/* MODAL DE EDICIÓN DE FECHAS & HORARIOS */}
      <OrderDatesModal
        isOpen={!!datesModalPedido}
        onClose={() => setDatesModalPedido(null)}
        pedido={datesModalPedido}
      />

      {/* MODAL DE WHATSAPP AUTOMÁTICO DE 1 CLIC */}
      <WhatsAppQuickModal
        isOpen={!!whatsappModalPedido}
        onClose={() => setWhatsappModalPedido(null)}
        pedido={whatsappModalPedido}
        initialTemplate={whatsappTemplate}
      />

      {/* MODAL DE HOJA DE TALLER & DESPIECE */}
      <HojaTallerModal
        isOpen={!!hojaTallerPedido}
        onClose={() => setHojaTallerPedido(null)}
        pedido={hojaTallerPedido}
      />

      {/* MODAL DE REMITO DIGITAL & FIRMA EN PANTALLA */}
      <RemitoDigitalModal
        isOpen={!!remitoDigitalPedido}
        onClose={() => setRemitoDigitalPedido(null)}
        pedido={remitoDigitalPedido}
      />

      {/* MODAL DE TRACKING PORTAL DEL CLIENTE */}
      <TrackingPortalModal
        isOpen={!!trackingPortalPedido}
        onClose={() => setTrackingPortalPedido(null)}
        pedido={trackingPortalPedido}
      />

      {/* MODAL DE FOTOS Y MEDICIÓN LÁSER BOSCH */}
      <LaserPhotoAnnotationsModal
        isOpen={!!laserPhotoPedido}
        onClose={() => {
          setLaserPhotoPedido(null);
          setLaserPhotoInitialItemId(undefined);
        }}
        pedido={laserPhotoPedido}
        initialItemId={laserPhotoInitialItemId}
      />
    </div>
  );
};
