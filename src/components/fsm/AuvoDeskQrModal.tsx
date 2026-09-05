/**
 * @license
 * WerkOS - Módulo "Auvo Desk" / Central de Reclamos y Postventa (QR en Producto)
 * Ficha técnica digital del producto, solicitud de service y gestión de etiquetas QR para taller
 */

import React, { useState } from 'react';
import {
  QrCode,
  ShieldCheck,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Printer,
  Copy,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Search,
  Filter,
  Layers,
  ChevronRight,
  Info,
  Calendar,
  User,
  MapPin,
  Tag,
  FileText,
  HelpCircle,
  X,
  Plus,
} from 'lucide-react';
import {
  EtiquetaQrProducto,
  TicketPostventaReclamo,
  EstadoTicketPostventa,
  TipoSolicitudPostventa,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface AuvoDeskQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPedidoId?: string;
}

export const AuvoDeskQrModal: React.FC<AuvoDeskQrModalProps> = ({
  isOpen,
  onClose,
  selectedPedidoId,
}) => {
  const [activeTab, setActiveTab] = useState<'etiquetas' | 'tickets' | 'simulador_cliente' | 'nuevo_ticket'>('etiquetas');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [selectedQr, setSelectedQr] = useState<EtiquetaQrProducto | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<TicketPostventaReclamo | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form states for new postventa ticket
  const [formTipoSolicitud, setFormTipoSolicitud] = useState<TipoSolicitudPostventa>('mantenimiento');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formPrioridad, setFormPrioridad] = useState<'normal' | 'alta' | 'urgente'>('normal');
  const [formNotasInternas, setFormNotasInternas] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  if (!isOpen) return null;

  const currentEmpresa = werkosStore.getCurrentTenant();
  const allEtiquetas = werkosStore.getTenantEtiquetasQr();
  const allTickets = werkosStore.getTenantTicketsPostventa();
  const allPedidos = werkosStore.getTenantPedidos();

  // Filtered lists
  const filteredEtiquetas = allEtiquetas.filter((eq) => {
    if (selectedPedidoId && eq.pedido_id !== selectedPedidoId) return false;
    if (!searchFilter) return true;
    const q = searchFilter.toLowerCase();
    return (
      eq.pedido_numero.toLowerCase().includes(q) ||
      eq.cliente_nombre.toLowerCase().includes(q) ||
      eq.ambiente.toLowerCase().includes(q) ||
      eq.tela.toLowerCase().includes(q) ||
      eq.codigo_seguridad.toLowerCase().includes(q)
    );
  });

  const filteredTickets = allTickets.filter((t) => {
    if (statusFilter !== 'todos' && t.estado !== statusFilter) return false;
    if (!searchFilter) return true;
    const q = searchFilter.toLowerCase();
    return (
      t.pedido_numero.toLowerCase().includes(q) ||
      t.cliente_nombre.toLowerCase().includes(q) ||
      t.descripcion_problema.toLowerCase().includes(q) ||
      t.producto_descripcion.toLowerCase().includes(q)
    );
  });

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDescripcion.trim()) return;

    const qr = selectedQr || filteredEtiquetas[0];
    if (!qr) return;

    werkosStore.createTicketPostventa({
      etiqueta_qr_id: qr.id,
      pedido_id: qr.pedido_id,
      pedido_numero: qr.pedido_numero,
      cliente_id: qr.cliente_id,
      cliente_nombre: qr.cliente_nombre,
      cliente_telefono: qr.cliente_telefono,
      producto_descripcion: `${qr.tipo_producto.toUpperCase()} - ${qr.ambiente} (${qr.tela})`,
      tipo_solicitud: formTipoSolicitud,
      descripcion_problema: formDescripcion,
      prioridad: formPrioridad,
      estado: 'nuevo',
      notas_internas_taller: formNotasInternas || undefined,
    });

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setFormDescripcion('');
      setFormNotasInternas('');
      setActiveTab('tickets');
    }, 1200);
  };

  const handleUpdateStatus = (ticketId: string, newEstado: EstadoTicketPostventa) => {
    werkosStore.updateTicketPostventaEstado(ticketId, newEstado, {
      diagnostico_resolucion: newEstado === 'reparado' ? 'Ajuste de mecanismo y reemplazo preventivo realizado en taller/obra.' : undefined,
    });
  };

  const getStatusBadge = (estado: EstadoTicketPostventa) => {
    switch (estado) {
      case 'nuevo':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">🔴 Nuevo Reclamo</span>;
      case 'en_revision':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">🟡 En Revisión Taller</span>;
      case 'visita_programada':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">🔵 Visita Coordinada</span>;
      case 'en_taller':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">🟣 En Reparación</span>;
      case 'reparado':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">🟢 Reparado</span>;
      case 'cerrado':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">⚪ Cerrado</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-indigo-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shadow-inner">
              <QrCode className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Auvo Desk • Pasaporte Digital & Postventa QR
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  FSM Pro
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Trazabilidad 100% por sticker QR en cortinas/toldos. Cero llamadas perdidas y soporte inmediato.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('etiquetas')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'etiquetas'
                  ? 'bg-white text-indigo-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              Etiquetas QR Obra ({filteredEtiquetas.length})
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'tickets'
                  ? 'bg-white text-indigo-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              Tickets & Reclamos ({allTickets.filter(t => t.estado !== 'cerrado').length} activos)
            </button>
            <button
              onClick={() => {
                if (!selectedQr && filteredEtiquetas.length > 0) setSelectedQr(filteredEtiquetas[0]);
                setActiveTab('simulador_cliente');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'simulador_cliente'
                  ? 'bg-white text-indigo-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Vista Cliente (Móvil)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (!selectedQr && filteredEtiquetas.length > 0) setSelectedQr(filteredEtiquetas[0]);
                setActiveTab('nuevo_ticket');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Abrir Ticket Manual
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {/* TAB 1: ETIQUETAS QR */}
          {activeTab === 'etiquetas' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar por orden, cliente, tela, ambiente..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div className="text-xs text-slate-500">
                  Total de etiquetas emitidas: <strong className="text-slate-800">{allEtiquetas.length}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEtiquetas.map((qr) => (
                  <div
                    key={qr.id}
                    className="bg-white rounded-xl border border-slate-200 p-4.5 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md">
                            #{qr.pedido_numero}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {qr.ambiente}
                          </span>
                          {qr.total_tickets_abiertos > 0 && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-700 rounded-full animate-pulse">
                              {qr.total_tickets_abiertos} reclamo abierto
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {qr.tipo_producto.toUpperCase()} • {qr.tela}
                        </h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <User className="w-3 h-3 text-slate-400" />
                          {qr.cliente_nombre}
                        </p>
                      </div>

                      {/* QR Visual box */}
                      <div className="w-18 h-18 bg-slate-900 rounded-lg p-1.5 flex flex-col items-center justify-center text-white shrink-0 shadow-inner">
                        <QrCode className="w-10 h-10 text-white" />
                        <span className="text-[9px] font-mono tracking-tighter text-indigo-300 mt-0.5">
                          {qr.codigo_seguridad}
                        </span>
                      </div>
                    </div>

                    {/* Tech specs summary */}
                    <div className="my-3 py-2.5 px-3 bg-slate-50 rounded-lg border border-slate-100 text-[11px] grid grid-cols-2 gap-y-1 gap-x-2 text-slate-600">
                      <div>
                        <span className="text-slate-400">Medidas:</span>{' '}
                        <strong className="text-slate-800">{qr.medidas_ancho_mm} x {qr.medidas_alto_mm} mm</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Mando:</span>{' '}
                        <strong className="text-slate-800">{qr.sistema_mando.replace(/_/g, ' ')}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Instalación:</span>{' '}
                        <strong className="text-slate-800">{qr.fecha_instalacion}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Garantía hasta:</span>{' '}
                        <strong className="text-emerald-700">{qr.garantia_hasta}</strong>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                      <button
                        onClick={() => {
                          setSelectedQr(qr);
                          setActiveTab('simulador_cliente');
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Ver Pasaporte Digital
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopyLink(qr.qr_code_url, qr.id)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors text-xs flex items-center gap-1"
                          title="Copiar URL del Pasaporte"
                        >
                          {copiedId === qr.id ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[11px]">{copiedId === qr.id ? 'Copiado' : 'Link'}</span>
                        </button>
                        <button
                          onClick={() => {
                            window.print();
                          }}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors text-xs flex items-center gap-1"
                          title="Imprimir Sticker Térmico"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span className="text-[11px]">Imprimir Sticker</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredEtiquetas.length === 0 && (
                  <div className="col-span-2 py-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
                    <QrCode className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h4 className="text-sm font-semibold text-slate-700">No hay etiquetas QR generadas</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      Las etiquetas QR se generan automáticamente cuando una orden finaliza su instalación en obra o desde la Hoja de Taller.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: TICKETS POSTVENTA */}
          {activeTab === 'tickets' && (
            <div className="space-y-4">
              {/* Filters */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar reclamos por cliente, orden, falla..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['todos', 'nuevo', 'en_revision', 'visita_programada', 'en_taller', 'reparado', 'cerrado'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize whitespace-nowrap transition-colors ${
                        statusFilter === st
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tickets list */}
              <div className="space-y-3">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-xl border border-slate-200 p-4.5 hover:border-slate-300 transition-all shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(ticket.estado)}
                          <span className="text-xs font-bold text-slate-900">
                            #{ticket.pedido_numero}
                          </span>
                          <span className="text-xs text-slate-500">• {ticket.cliente_nombre}</span>
                          {ticket.prioridad === 'urgente' && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-md uppercase">
                              Urgente
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-800">
                          {ticket.tipo_solicitud.toUpperCase().replace('_', ' ')}: {ticket.producto_descripcion}
                        </h4>

                        <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          "{ticket.descripcion_problema}"
                        </p>

                        <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Ingreso: {new Date(ticket.fecha_creacion).toLocaleDateString('es-AR')}
                          </span>
                          {ticket.tecnico_asignado_nombre && (
                            <span className="flex items-center gap-1 text-slate-600">
                              <User className="w-3 h-3" />
                              Técnico: {ticket.tecnico_asignado_nombre}
                            </span>
                          )}
                          {ticket.fecha_resolucion && (
                            <span className="text-emerald-600 font-semibold">
                              ✓ Resuelto el {new Date(ticket.fecha_resolucion).toLocaleDateString('es-AR')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* State update buttons */}
                      <div className="flex flex-col gap-1.5 shrink-0 min-w-[140px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Cambiar Estado</span>
                        {ticket.estado === 'nuevo' && (
                          <button
                            onClick={() => handleUpdateStatus(ticket.id, 'en_revision')}
                            className="px-2.5 py-1 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
                          >
                            Pasar a Revisión
                          </button>
                        )}
                        {ticket.estado === 'en_revision' && (
                          <button
                            onClick={() => handleUpdateStatus(ticket.id, 'visita_programada')}
                            className="px-2.5 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                          >
                            Programar Visita
                          </button>
                        )}
                        {ticket.estado === 'visita_programada' && (
                          <button
                            onClick={() => handleUpdateStatus(ticket.id, 'en_taller')}
                            className="px-2.5 py-1 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                          >
                            Ingresar a Taller
                          </button>
                        )}
                        {(ticket.estado === 'en_taller' || ticket.estado === 'visita_programada') && (
                          <button
                            onClick={() => handleUpdateStatus(ticket.id, 'reparado')}
                            className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                          >
                            Marcar Reparado
                          </button>
                        )}
                        {ticket.estado === 'reparado' && (
                          <button
                            onClick={() => handleUpdateStatus(ticket.id, 'cerrado')}
                            className="px-2.5 py-1 text-xs font-semibold bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-colors"
                          >
                            Cerrar Caso
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredTickets.length === 0 && (
                  <div className="py-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                    <h4 className="text-sm font-semibold text-slate-700">Sin reclamos pendientes</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      No hay tickets de postventa abiertos con los filtros actuales.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SIMULADOR VISTA CLIENTE (ESCANEANDO QR) */}
          {activeTab === 'simulador_cliente' && (
            <div className="max-w-md mx-auto bg-slate-900 p-4 rounded-3xl shadow-2xl border-4 border-slate-800">
              <div className="bg-slate-50 rounded-2xl overflow-hidden shadow-inner text-slate-900 min-h-[580px] flex flex-col">
                {/* Mobile browser header */}
                <div className="bg-indigo-900 text-white p-4 text-center relative">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">
                    {currentEmpresa.nombre_comercial}
                  </span>
                  <h3 className="text-base font-bold">Pasaporte Digital de Producto</h3>
                  <p className="text-xs text-indigo-200">Garantía & Ficha Técnica Oficial</p>
                </div>

                {selectedQr ? (
                  <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      {/* Product Header Card */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span>Orden #{selectedQr.pedido_numero}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-semibold rounded-full text-[10px]">
                            Garantía Activa
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {selectedQr.ambiente} • {selectedQr.tipo_producto.toUpperCase()}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Tela: <strong className="text-slate-800">{selectedQr.tela}</strong> ({selectedQr.color})
                        </p>
                      </div>

                      {/* Technical Specs List */}
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs">
                        <h5 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                          Especificaciones Técnicas
                        </h5>
                        <div className="grid grid-cols-2 gap-2 text-slate-600">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Ancho x Alto:</span>
                            <span className="font-semibold text-slate-800">{selectedQr.medidas_ancho_mm} x {selectedQr.medidas_alto_mm} mm</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Mecanismo:</span>
                            <span className="font-semibold text-slate-800">{selectedQr.sistema_mando.replace(/_/g, ' ')}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Instalador:</span>
                            <span className="font-semibold text-slate-800">{selectedQr.instalador_nombre}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">Vence Garantía:</span>
                            <span className="font-semibold text-emerald-700">{selectedQr.garantia_hasta}</span>
                          </div>
                        </div>
                      </div>

                      {/* Maintenance Instructions */}
                      <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200/70 text-xs text-amber-900">
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          <Info className="w-3.5 h-3.5 text-amber-600" />
                          Manual de Limpieza y Cuidados
                        </div>
                        <p className="text-[11px] leading-relaxed text-amber-800">
                          {selectedQr.manual_limpieza}
                        </p>
                      </div>
                    </div>

                    {/* Client CTA Button: Request service */}
                    <div className="space-y-2 pt-2">
                      <button
                        onClick={() => {
                          setFormTipoSolicitud('mantenimiento');
                          setActiveTab('nuevo_ticket');
                        }}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                      >
                        <Wrench className="w-4 h-4" />
                        Solicitar Service / Reparación
                      </button>
                      <p className="text-[10px] text-center text-slate-400">
                        Al presionar, el taller recibe la ficha técnica exacta al instante.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400">
                    <QrCode className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    Selecciona una etiqueta para ver el pasaporte
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: NUEVO TICKET POSTVENTA */}
          {activeTab === 'nuevo_ticket' && (
            <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-1">
                Abrir Ticket de Soporte / Service Postventa
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Genera una orden de reparación o garantía asociada al pasaporte digital del producto.
              </p>

              {submitSuccess ? (
                <div className="p-6 text-center bg-emerald-50 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <h4 className="text-sm font-bold text-emerald-900">¡Ticket Creado con Éxito!</h4>
                  <p className="text-xs text-emerald-700 mt-1">
                    Se notificó al taller central y se asignó prioridad {formPrioridad}.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCreateTicket} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Producto / Etiqueta QR Seleccionada
                    </label>
                    <select
                      value={selectedQr?.id || ''}
                      onChange={(e) => {
                        const found = allEtiquetas.find((q) => q.id === e.target.value);
                        if (found) setSelectedQr(found);
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    >
                      {allEtiquetas.map((q) => (
                        <option key={q.id} value={q.id}>
                          #{q.pedido_numero} - {q.cliente_nombre} ({q.ambiente} - {q.tipo_producto})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tipo de Reclamo / Service
                      </label>
                      <select
                        value={formTipoSolicitud}
                        onChange={(e) => setFormTipoSolicitud(e.target.value as TipoSolicitudPostventa)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="mantenimiento">Mantenimiento Preventivo</option>
                        <option value="reparacion_cadena">Cadena o Mecanismo Trabado</option>
                        <option value="falla_motor">Falla en Motor / Control Remoto</option>
                        <option value="cambio_tela">Desgaste / Rotura de Tela</option>
                        <option value="reinstalacion">Reinstalación / Desmontaje</option>
                        <option value="garantia">Reclamo por Garantía de Fábrica</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Prioridad
                      </label>
                      <select
                        value={formPrioridad}
                        onChange={(e) => setFormPrioridad(e.target.value as any)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="normal">Normal (48-72 hrs)</option>
                        <option value="alta">Alta (24-48 hrs)</option>
                        <option value="urgente">Urgente (Mismo día)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Descripción del Problema según Cliente *
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Ej: La cortina roller del living se traba al subir en los últimos 40cm. La cadena corre pesada."
                      value={formDescripcion}
                      onChange={(e) => setFormDescripcion(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Notas Internas para Taller / Instalador (Opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Llevar repuesto de mecanismo 38mm y conector metálico."
                      value={formNotasInternas}
                      onChange={(e) => setFormNotasInternas(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition-colors"
                    >
                      Guardar y Notificar a Taller
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
