/**
 * @license
 * WerkOS - Vista 1: Dashboard Global de Control (Professional Polish Theme)
 * Grid 4 Cuadrantes Accionables
 */

import React, { useState } from 'react';
import {
  Compass,
  Calendar,
  AlertTriangle,
  Mic,
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  CheckCircle,
  Truck,
  Building2,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  Wrench,
  BarChart2,
  TrendingUp,
  PieChart as PieChartIcon,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Pedido, IncidenciaAudio, Operario } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { AudioPlayer } from '../audio/AudioPlayer';
import { QrCode, Star, Gauge, ShieldCheck, WifiOff } from 'lucide-react';
import { FsmHubModal } from '../fsm/FsmHubModal';
import { AuvoDeskQrModal } from '../fsm/AuvoDeskQrModal';
import { GeocercaObraModal } from '../fsm/GeocercaObraModal';
import { ControlVehiculosModal } from '../fsm/ControlVehiculosModal';
import { EncuestaNpsModal } from '../fsm/EncuestaNpsModal';
import { CatalogoMuestrarioOfflineModal } from '../fsm/CatalogoMuestrarioOfflineModal';

interface GlobalDashboardProps {
  onNavigateToCampo: (pedidoId?: string) => void;
  onNavigateToPedidos: (filter?: string) => void;
  onNavigateToCotizador: () => void;
  onOpenPinModal: () => void;
}

export const GlobalDashboard: React.FC<GlobalDashboardProps> = ({
  onNavigateToCampo,
  onNavigateToPedidos,
  onNavigateToCotizador,
  onOpenPinModal,
}) => {
  const store = werkosStore.getState();
  const { pedidos, items, incidencias, operarios } = store;

  // Cuadrante 1: Relevamientos técnicos activos y pendientes
  const relevamientosPendientes = pedidos.filter(
    (p) => p.estado_logistico === 'relevamiento_pendiente'
  );

  // Cuadrante 2: Instalaciones del día y Listos en Depósito para coordinar mañana
  const trabajosListosDeposito = pedidos.filter(
    (p) => p.estado_logistico === 'listo_deposito'
  );
  const instalacionesHoy = pedidos.filter(
    (p) => p.estado_logistico === 'instalado_parcial' || p.estado_logistico === 'listo_deposito'
  );

  // Cuadrante 3: Alertas de Talleres demorados (Promised date expired)
  const now = new Date();
  const pedidosDemoradosEnTaller = pedidos.filter((p) => {
    if (p.estado_logistico === 'obra_demorada') return true;
    if (p.fecha_prometida_taller) {
      const promisedDate = new Date(p.fecha_prometida_taller);
      return (
        promisedDate < now &&
        p.estado_logistico !== 'listo_deposito' &&
        p.estado_logistico !== 'finalizado'
      );
    }
    return false;
  });

  // Cuadrante 4: Incidencias y Rebotes activos
  const incidenciasAbiertas = incidencias.filter((i) => i.estado !== 'resuelto');

  const [resolvingIncId, setResolvingIncId] = useState<string | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');

  // FSM Suite Modal States
  const [isFsmHubOpen, setIsFsmHubOpen] = useState(false);
  const [isAuvoDeskOpen, setIsAuvoDeskOpen] = useState(false);
  const [isGeocercaOpen, setIsGeocercaOpen] = useState(false);
  const [isVehiculosOpen, setIsVehiculosOpen] = useState(false);
  const [isNpsOpen, setIsNpsOpen] = useState(false);
  const [isMuestrarioOpen, setIsMuestrarioOpen] = useState(false);

  const qrCount = werkosStore.getTenantEtiquetasQr().length;
  const vehiculos = werkosStore.getTenantVehiculos();
  const npsList = werkosStore.getTenantEncuestasNps();
  const telasCount = werkosStore.getMuestrariosTelas().length;
  const ticketsAbiertos = werkosStore.getTenantTicketsPostventa().filter(t => t.estado !== 'cerrado').length;

  const handleConfirmResolve = (incId: string) => {
    werkosStore.resolverIncidencia(incId, resolveNotes || 'Solucionado por coordinación');
    setResolvingIncId(null);
    setResolveNotes('');
  };

  return (
    <div className="space-y-4">
      {/* Top Banner / KPIs Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              Centro de Comando Operativo
            </span>
            <span className="text-xs text-slate-500">
              Buenos Aires • {new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 mt-1">
            Tablero de Control en 4 Cuadrantes
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateToCotizador}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nueva Cotización</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateToCampo()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Ruta de Campo</span>
          </button>
        </div>
      </div>

      {/* Mini KPI Bar for Operations, Stock and Suppliers - Interactive Filter Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigateToPedidos()}
          className="bg-white hover:bg-slate-50 active:scale-98 transition-all p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-left cursor-pointer group"
          title="Ver todas las órdenes activas"
        >
          <div>
            <span className="text-[11px] font-medium text-slate-400 group-hover:text-indigo-600 uppercase tracking-wider block transition-colors">
              Obras Activas
            </span>
            <span className="text-xl font-bold text-slate-900">{pedidos.length}</span>
          </div>
          <span className="p-2 bg-indigo-50 group-hover:bg-indigo-100 text-indigo-700 rounded-lg transition-colors">
            <Compass className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateToPedidos('obra_demorada')}
          className="bg-white hover:bg-slate-50 active:scale-98 transition-all p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-left cursor-pointer group"
          title="Filtrar pedidos con stock bajo o demoras"
        >
          <div>
            <span className="text-[11px] font-medium text-slate-400 group-hover:text-amber-600 uppercase tracking-wider block transition-colors">
              Stock Bajo / Crítico
            </span>
            <span className={`text-xl font-bold ${store.materiales.filter(m => m.stock_actual <= m.stock_minimo).length > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {store.materiales.filter(m => m.stock_actual <= m.stock_minimo).length}
            </span>
          </div>
          <span className="p-2 bg-amber-50 group-hover:bg-amber-100 text-amber-700 rounded-lg transition-colors">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateToPedidos('en_produccion')}
          className="bg-white hover:bg-slate-50 active:scale-98 transition-all p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-left cursor-pointer group"
          title="Ver compras e insumos en tránsito"
        >
          <div>
            <span className="text-[11px] font-medium text-slate-400 group-hover:text-blue-600 uppercase tracking-wider block transition-colors">
              Órdenes Compra Tránsito
            </span>
            <span className="text-xl font-bold text-blue-700">
              {store.ordenesCompra.filter(o => o.estado === 'enviada' || o.estado === 'recibida_parcial').length}
            </span>
          </div>
          <span className="p-2 bg-blue-50 group-hover:bg-blue-100 text-blue-700 rounded-lg transition-colors">
            <Truck className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateToPedidos()}
          className="bg-white hover:bg-slate-50 active:scale-98 transition-all p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-left cursor-pointer group"
          title="Ver notificaciones y alertas operativas"
        >
          <div>
            <span className="text-[11px] font-medium text-slate-400 group-hover:text-rose-600 uppercase tracking-wider block transition-colors">
              Alertas Sin Leer
            </span>
            <span className={`text-xl font-bold ${store.notificaciones.filter(n => !n.leida).length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {store.notificaciones.filter(n => !n.leida).length}
            </span>
          </div>
          <span className="p-2 bg-rose-50 group-hover:bg-rose-100 text-rose-700 rounded-lg transition-colors">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </button>
      </div>

      {/* GRID DE 4 CUADRANTES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* ========================================================================= */}
        {/* CUADRANTE 1: RELEVAMIENTOS TÉCNICOS ACTIVOS Y PENDIENTES */}
        {/* ========================================================================= */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/50">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-indigo-600" />
              <span>Relevamientos Activos</span>
            </h2>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {relevamientosPendientes.length} Pendientes
            </span>
          </div>

          <div className="flex-1 p-3 overflow-y-auto max-h-[380px] space-y-2">
            {relevamientosPendientes.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                No hay relevamientos técnicos pendientes por el momento.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-3 py-2">Cliente / Orden</th>
                      <th className="px-3 py-2">Dirección</th>
                      <th className="px-3 py-2">Fecha</th>
                      <th className="px-3 py-2 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {relevamientosPendientes.map((ped) => {
                      const itemsCount = items.filter((i) => i.pedido_id === ped.id).length;
                      return (
                        <tr key={ped.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-3 py-2.5">
                            <div className="font-semibold text-slate-900">
                              {ped.cliente?.nombre || 'Cliente Obra'}
                            </div>
                            <div className="font-mono text-[11px] text-indigo-600 font-bold">
                              {ped.numero_orden} • {itemsCount} amb.
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="text-slate-600 max-w-[140px] truncate text-[11px]" title={ped.direccion_obra}>
                              {ped.direccion_obra}
                            </div>
                            {ped.profesional && (
                              <span className="inline-block text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.2 rounded-md font-medium border border-purple-100">
                                Arq: {ped.profesional.nombre.split(' ')[0]}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-[11px] text-slate-500 whitespace-nowrap">
                            <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                              {ped.fecha_relevamiento
                                ? new Date(ped.fecha_relevamiento).toLocaleDateString('es-AR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : 'Por programar'}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => onNavigateToCampo(ped.id)}
                              className="inline-flex items-center gap-1 rounded bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs transition-colors cursor-pointer"
                            >
                              <span>Medir</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/50 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              Obras en relevamiento: {relevamientosPendientes.length}
            </span>
            <button
              type="button"
              onClick={() => onNavigateToPedidos('relevamiento_pendiente')}
              className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 text-[11px]"
            >
              Ver todas <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CUADRANTE 2: INSTALACIONES DEL DÍA + LISTOS PARA MAÑANA */}
        {/* ========================================================================= */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/50">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>Instalaciones del Día</span>
            </h2>
            <div className="flex gap-1.5">
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                {instalacionesHoy.length} Hoy
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                Mañana: {trabajosListosDeposito.length}
              </span>
            </div>
          </div>

          <div className="flex-1 p-3 space-y-2.5 overflow-y-auto max-h-[380px]">
            {/* ALERTA: TRABAJOS LISTOS PARA COORDINAR MAÑANA */}
            {trabajosListosDeposito.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 ring-1 ring-indigo-500/20">
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold bg-indigo-600 text-white px-1.5 py-0.2 rounded uppercase">
                      Listo Depósito
                    </span>
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {trabajosListosDeposito[0].numero_orden} • {trabajosListosDeposito[0].cliente?.nombre}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {trabajosListosDeposito[0].direccion_obra} • Saldo: ${(trabajosListosDeposito[0].saldo_pendiente || 0).toLocaleString('es-AR')}
                  </p>
                </div>
                <a
                  href={`https://wa.me/${(trabajosListosDeposito[0].cliente?.telefono || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `¡Hola ${trabajosListosDeposito[0].cliente?.nombre || 'Cliente'}! Te escribimos de La Casa de las Cortinas. Tu pedido ${trabajosListosDeposito[0].numero_orden || 'ORD'} ya está listo en depósito. ¿Podemos coordinar la instalación para mañana?`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-xs shrink-0 flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  <span>WhatsApp</span>
                </a>
              </div>
            )}

            {/* Listado de entregas */}
            {instalacionesHoy.map((ped) => (
              <div
                key={ped.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 hover:bg-slate-50/60 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {ped.numero_orden} • {ped.cliente?.nombre}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {ped.direccion_obra} • <span className="font-mono text-slate-700 font-semibold">Saldo: ${ped.saldo_pendiente.toLocaleString('es-AR')}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToCampo(ped.id)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors shrink-0"
                >
                  VER HOJA
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/50 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              Instalador: Carlos Méndez (Camioneta 2)
            </span>
            <button
              type="button"
              onClick={() => onNavigateToPedidos('listo_deposito')}
              className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1 text-[11px]"
            >
              Gestionar montajes <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CUADRANTE 3: ALERTAS DE TALLERES Y FÁBRICAS DEMORADOS */}
        {/* ========================================================================= */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-red-50/30">
            <h2 className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>Alertas de Producción</span>
            </h2>
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-tight bg-red-100 px-2 py-0.5 rounded-full">
              {pedidosDemoradosEnTaller.length} Demoras Críticas
            </span>
          </div>

          <div className="flex-1 p-3 overflow-y-auto max-h-[380px] space-y-2">
            {pedidosDemoradosEnTaller.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                Excelente: No hay demoras registradas en confección de talleres.
              </div>
            ) : (
              pedidosDemoradosEnTaller.map((ped) => {
                const diffDays = ped.fecha_prometida_taller
                  ? Math.max(
                      1,
                      Math.round(
                        (now.getTime() - new Date(ped.fecha_prometida_taller).getTime()) /
                          (1000 * 3600 * 24)
                      )
                    )
                  : 2;

                return (
                  <div
                    key={ped.id}
                    className="flex items-center gap-3 p-2.5 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors"
                  >
                    <div className="h-9 w-9 shrink-0 bg-red-100 rounded-md flex items-center justify-center text-red-700 font-bold text-xs">
                      {(ped.numero_orden || 'ORD').substring(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {ped.numero_orden} • {ped.cliente?.nombre}
                        </p>
                        <span className="text-[10px] text-red-600 font-bold ml-1 shrink-0 bg-red-50 px-1.5 py-0.2 rounded border border-red-100">
                          +{diffDays} DÍAS
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {ped.notas_obra || 'Esperando terminación de costuras en taller.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        werkosStore.logAudit(
                          ped.id,
                          store.activeOperario?.nombre ?? 'Ventas',
                          'RECLAMO_TALLER',
                          'Reclamo de entrega prioritaria enviado al taller textil.'
                        );
                        alert(`Reclamo enviado a taller para orden ${ped.numero_orden}`);
                      }}
                      className="rounded bg-red-600 hover:bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white shrink-0 cursor-pointer"
                    >
                      Reclamar
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/50 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              Talleres: Palermo Central, San Telmo, Fábrica Toldos
            </span>
            <button
              type="button"
              onClick={() => onNavigateToPedidos('obra_demorada')}
              className="text-red-600 hover:text-red-800 font-semibold inline-flex items-center gap-1 text-[11px]"
            >
              Auditar demoras <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CUADRANTE 4: CAJA DE INCIDENCIAS / REBOTES CON AUDIO EN VIVO */}
        {/* ========================================================================= */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/50">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-indigo-600" />
              <span>Caja de Incidencias</span>
            </h2>
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
          </div>

          <div className="flex-1 p-3 space-y-3 overflow-y-auto max-h-[380px]">
            {incidenciasAbiertas.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs italic">
                Sin notas de voz de incidencias activas en este momento.
              </div>
            ) : (
              incidenciasAbiertas.map((inc) => {
                if (!inc) return null;
                const associatedPedido = pedidos.find((p) => p.id === inc.pedido_id);
                return (
                  <div key={inc.id} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        {associatedPedido?.numero_orden || 'S/O'} • {associatedPedido?.cliente?.nombre || 'Cliente'}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate max-w-[150px]">
                        {associatedPedido?.direccion_obra || 'Sin dirección'}
                      </span>
                    </div>
                    <AudioPlayer
                      audioUrl={inc.audio_url}
                      audioBase64={inc.audio_base64}
                      duracionSegundos={inc.duracion_segundos || 5}
                      operarioNombre={inc.operario_nombre || 'Operario'}
                      motivo={inc.motivo || 'Incidencia'}
                      fecha={inc.creado_at || new Date().toISOString()}
                      estado={inc.estado || 'abierto'}
                      onResolve={() => setResolvingIncId(inc.id)}
                    />
                  </div>
                );
              })
            )}

            {/* Modal de resolución rápida de incidencia */}
            {resolvingIncId && (
              <div className="p-3 bg-slate-900 text-white rounded-lg border border-slate-800 text-xs space-y-2">
                <div className="font-semibold text-emerald-400">
                  Registrar Solución Técnica a Incidencia
                </div>
                <input
                  type="text"
                  value={resolveNotes}
                  onChange={(e) => setResolveNotes(e.target.value)}
                  placeholder="Ej: Se enviaron tapas gris anodizado con el móvil 2..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-md p-2 text-xs text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResolvingIncId(null)}
                    className="px-2.5 py-1 rounded text-slate-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmResolve(resolvingIncId)}
                    className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                  >
                    Confirmar Solución
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 bg-slate-50/50 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              Grabación en tiempo real con Web Audio
            </span>
            <button
              type="button"
              onClick={() => onNavigateToCampo()}
              className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 text-[11px]"
            >
              Abrir grabador de campo <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

      </div>

      {/* ========================================================================= */}
      {/* SECCIÓN FSM • TRABAJO DE CAMPO & POSTVENTA (AUVO / ORDERRY SUITE) */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-5 text-white shadow-md border border-indigo-900/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-800/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                FSM • Trabajo de Campo Especializado
              </span>
              <span className="text-xs text-indigo-200/80 font-medium">Inspirado en Auvo & Orderry adaptado a Cortinas y Toldos</span>
            </div>
            <h3 className="text-base font-extrabold text-white mt-1">
              Central de Control FSM (QR Producto, Geocercas, Flota, NPS y Muestrarios)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsFsmHubOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Abrir Centro FSM</span>
          </button>
        </div>

        {/* 5 Quick Action Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Tile 1: Auvo Desk QR */}
          <div
            onClick={() => setIsAuvoDeskOpen(true)}
            className="group cursor-pointer bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-400/20 text-indigo-200">
                  {ticketsAbiertos} tickets
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                Auvo Desk (QR)
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Sticker con ficha técnica y botón de service.
              </p>
            </div>
            <span className="text-[10px] font-bold text-indigo-400 mt-2 block">
              {qrCount} etiquetas →
            </span>
          </div>

          {/* Tile 2: Geocerca Obra */}
          <div
            onClick={() => setIsGeocercaOpen(true)}
            className="group cursor-pointer bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200">
                  100m GPS
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                Geocerca & Remito
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Check-in/out por satélite y remito con firma.
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-400 mt-2 block">
              Validar llegada →
            </span>
          </div>

          {/* Tile 3: Control Flota */}
          <div
            onClick={() => setIsVehiculosOpen(true)}
            className="group cursor-pointer bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200">
                  {vehiculos.length} furgones
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                Flota & Gastos Km
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Odómetro, nafta, peajes y tickets con foto.
              </p>
            </div>
            <span className="text-[10px] font-bold text-amber-400 mt-2 block">
              Auditar gastos →
            </span>
          </div>

          {/* Tile 4: Encuesta NPS */}
          <div
            onClick={() => setIsNpsOpen(true)}
            className="group cursor-pointer bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-purple-300" />
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-400/20 text-purple-200">
                  NPS +92
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                Encuesta NPS 5⭐
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Filtro inteligente hacia Google Maps.
              </p>
            </div>
            <span className="text-[10px] font-bold text-purple-400 mt-2 block">
              {npsList.length} encuestas →
            </span>
          </div>

          {/* Tile 5: Muestrario Digital */}
          <div
            onClick={() => setIsMuestrarioOpen(true)}
            className="group cursor-pointer bg-white/5 hover:bg-white/10 p-3.5 rounded-xl border border-white/10 transition-all flex flex-col justify-between col-span-2 sm:col-span-1"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-400/20 text-sky-200 flex items-center gap-0.5">
                  <WifiOff className="w-2.5 h-2.5" /> Offline
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">
                Muestrario Telas
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Simulador de paso solar día/noche.
              </p>
            </div>
            <span className="text-[10px] font-bold text-sky-400 mt-2 block">
              {telasCount} telas HD →
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECCIÓN ANALÍTICA: TIEMPOS DE MEDICIÓN & INCIDENCIAS MÁS FRECUENTES (RECHARTS) */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                Métricas de Eficiencia Operativa
              </span>
              <span className="text-xs text-slate-400 font-medium">Relevamiento & Control de Calidad en Obra</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight mt-1 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>Tiempos Promedio de Medición e Incidencias en Campo</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateToCampo()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              <span>Ver App de Campo</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* GRÁFICO 1: TIEMPOS PROMEDIO DE MEDICIÓN LÁSER / CAMPO (BAR CHART) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-indigo-600" />
                  <span>Tiempo Promedio de Medición por Tipo de Producto</span>
                </h3>
                <p className="text-[11px] text-slate-500">Minutos insumidos por ambiente con distanciómetro láser Bluetooth</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Meta: &lt; 20 min
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { producto: 'Roller', tiempoMinutos: 14, benchmark: 15, vanos: 3.4 },
                    { producto: 'Tradicional', tiempoMinutos: 22, benchmark: 20, vanos: 2.2 },
                    { producto: 'Toldo Brazo', tiempoMinutos: 28, benchmark: 25, vanos: 1.5 },
                    { producto: 'Motorizada', tiempoMinutos: 18, benchmark: 18, vanos: 2.8 },
                    { producto: 'Bandas Vert.', tiempoMinutos: 16, benchmark: 15, vanos: 2.6 },
                    { producto: 'Panel Oriental', tiempoMinutos: 19, benchmark: 20, vanos: 1.8 },
                  ]}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="producto"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    tickLine={false}
                    axisLine={{ stroke: '#cbd5e1' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    tickLine={false}
                    axisLine={false}
                    unit="m"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                      border: 'none',
                    }}
                    formatter={(value: any, name: any) => [
                      `${value} minutos`,
                      name === 'tiempoMinutos' ? 'Tiempo Real Medido' : 'Tiempo Estimado Benchmark',
                    ]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                    formatter={(val) => (val === 'tiempoMinutos' ? 'Tiempo Real (min)' : 'Objetivo Fábrica (min)')}
                  />
                  <Bar dataKey="tiempoMinutos" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={28} />
                  <Bar dataKey="benchmark" fill="#cbd5e1" radius={[6, 6, 0, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/60 text-center text-xs">
              <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                <span className="text-[10px] text-slate-400 block">Más Rápido</span>
                <span className="font-bold text-slate-800">Roller (14 min)</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                <span className="text-[10px] text-slate-400 block">Mayor Cuidado</span>
                <span className="font-bold text-slate-800">Toldos (28 min)</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/80">
                <span className="text-[10px] text-slate-400 block">Eficiencia Global</span>
                <span className="font-bold text-emerald-600">94.8% en Tiempo</span>
              </div>
            </div>
          </div>

          {/* GRÁFICO 2: INCIDENCIAS MÁS FRECUENTES EN CAMPO (PIE CHART & BAR ACCIONABLE) */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <PieChartIcon className="w-4 h-4 text-amber-600" />
                  <span>Distribución de Incidencias en Obra</span>
                </h3>
                <p className="text-[11px] text-slate-500">Motivos más recurrentes reportados por notas de voz</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                38 Registros
              </span>
            </div>

            <div className="h-64 w-full flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Vano Fuera de Escuadra', value: 34, color: '#f59e0b', recomendacion: 'Usar suplemento nivelador (+15mm)' },
                      { name: 'Falta Mocheta Lateral', value: 24, color: '#ef4444', recomendacion: 'Montaje fuera de vano con escuadra' },
                      { name: 'Viga Oculta en Dintel', value: 18, color: '#6366f1', recomendacion: 'Fijación con taco químico' },
                      { name: 'Cliente Ausente / Demora', value: 14, color: '#8b5cf6', recomendacion: 'Pre-aviso 1h por WhatsApp' },
                      { name: 'Caja Persiana Saliente', value: 10, color: '#10b981', recomendacion: 'Soporte doble con distanciamiento' },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {[
                      { color: '#f59e0b' },
                      { color: '#ef4444' },
                      { color: '#6366f1' },
                      { color: '#8b5cf6' },
                      { color: '#10b981' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '11px',
                      border: 'none',
                    }}
                    formatter={(value: any) => [`${value}% del total`, 'Frecuencia']}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }}
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-amber-50/80 p-2.5 rounded-lg border border-amber-200/80 text-[11px] text-amber-950 flex items-start gap-2 mt-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Acción Preventiva Recomendada:</span>{' '}
                El 58% de las incidencias corresponden a descuadres y mochetas. El cotizador aplica automáticamente márgenes de seguridad recomendados de +100mm perimetrales.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FSM Modals */}
      <FsmHubModal
        isOpen={isFsmHubOpen}
        onClose={() => setIsFsmHubOpen(false)}
        onSelectPedido={(pId) => onNavigateToCampo(pId)}
      />
      <AuvoDeskQrModal
        isOpen={isAuvoDeskOpen}
        onClose={() => setIsAuvoDeskOpen(false)}
      />
      <GeocercaObraModal
        isOpen={isGeocercaOpen}
        onClose={() => setIsGeocercaOpen(false)}
        pedido={pedidos[0]}
      />
      <ControlVehiculosModal
        isOpen={isVehiculosOpen}
        onClose={() => setIsVehiculosOpen(false)}
      />
      <EncuestaNpsModal
        isOpen={isNpsOpen}
        onClose={() => setIsNpsOpen(false)}
      />
      <CatalogoMuestrarioOfflineModal
        isOpen={isMuestrarioOpen}
        onClose={() => setIsMuestrarioOpen(false)}
      />
    </div>
  );
};
