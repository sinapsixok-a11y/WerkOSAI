/**
 * @license
 * WerkOS - Buscador Global Instantáneo y Ficha de Vida Unificada ("Buscador de Salud Mental")
 * Permite responder al cliente en 5 segundos sin cuellos de botella ni interrupciones.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  User,
  Phone,
  MapPin,
  Clock,
  Truck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  DollarSign,
  Share2,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Camera,
  Layers,
  Ruler,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Zap,
  Mic,
  Copy,
  Check,
} from 'lucide-react';
import { werkosStore, calculateSLAEntrega } from '../../services/store';
import { Pedido, Contacto, Presupuesto, MaterialItem, Operario, PedidoItem } from '../../types/werkos';

interface GlobalSearchSpotlightModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  onNavigateToOrder?: (pedidoId: string) => void;
  onNavigateToClient?: (clienteId: string) => void;
  onOpenTrackingPortal?: (pedido: Pedido) => void;
}

export const GlobalSearchSpotlightModal: React.FC<GlobalSearchSpotlightModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  onNavigateToOrder,
  onNavigateToClient,
  onOpenTrackingPortal,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedItem, setSelectedItem] = useState<{
    tipo: 'pedido' | 'contacto' | 'presupuesto' | 'material' | 'operario';
    data: any;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const store = werkosStore.getState();

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, initialQuery]);

  // Keyboard shortcut ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (selectedItem) {
          setSelectedItem(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedItem, onClose]);

  // Unified Search Results
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Default to recent active orders and contacts
      return {
        pedidos: store.pedidos.slice(0, 4),
        contactos: store.contactos.slice(0, 3),
        presupuestos: (store.presupuestos || []).slice(0, 2),
        materiales: [],
        operarios: [],
      };
    }

    const matchedPedidos = store.pedidos.filter((p) => {
      const matchNum = p.numero_orden.toLowerCase().includes(q);
      const matchCli = (p.cliente?.nombre || '').toLowerCase().includes(q);
      const matchTel = (p.cliente?.telefono || '').toLowerCase().includes(q);
      const matchDir = (p.direccion_obra || '').toLowerCase().includes(q);
      const matchLoc = (p.localidad_obra || '').toLowerCase().includes(q);
      const matchNotes = (p.notas_obra || '').toLowerCase().includes(q);
      return matchNum || matchCli || matchTel || matchDir || matchLoc || matchNotes;
    });

    const matchedContactos = store.contactos.filter((c) => {
      const matchNom = c.nombre.toLowerCase().includes(q);
      const matchTel = c.telefono.toLowerCase().includes(q);
      const matchDir = (c.direccion || '').toLowerCase().includes(q);
      const matchEmail = (c.email || '').toLowerCase().includes(q);
      return matchNom || matchTel || matchDir || matchEmail;
    });

    const matchedPresupuestos = (store.presupuestos || []).filter((cot) => {
      const matchNum = cot.numero_presupuesto.toLowerCase().includes(q);
      const matchCli = cot.cliente_nombre.toLowerCase().includes(q);
      const matchDir = cot.direccion_obra.toLowerCase().includes(q);
      return matchNum || matchCli || matchDir;
    });

    const matchedMateriales = store.materiales.filter((m) => {
      const matchSku = m.sku.toLowerCase().includes(q);
      const matchNom = m.nombre.toLowerCase().includes(q);
      return matchSku || matchNom;
    });

    const matchedOperarios = store.operarios.filter((op) => {
      const matchNom = op.nombre.toLowerCase().includes(q);
      const matchVeh = (op.vehiculo_asignado || '').toLowerCase().includes(q);
      return matchNom || matchVeh;
    });

    return {
      pedidos: matchedPedidos,
      contactos: matchedContactos,
      presupuestos: matchedPresupuestos,
      materiales: matchedMateriales,
      operarios: matchedOperarios,
    };
  }, [query, store]);

  const totalResults =
    results.pedidos.length +
    results.contactos.length +
    results.presupuestos.length +
    results.materiales.length +
    results.operarios.length;

  if (!isOpen) return null;

  const handleCopyWhatsAppText = (pedido: Pedido) => {
    const trackingUrl = `https://cortinas.werkos.app/tracking?orden=${pedido.numero_orden}&token=tk_${pedido.id.slice(0, 8)}`;
    const text = `¡Hola ${pedido.cliente?.nombre || ''}! Te comparto el enlace de seguimiento en tiempo real de tu pedido ${pedido.numero_orden}: ${trackingUrl}. ¡Saludos del equipo de La Casa de las Cortinas!`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-14 px-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Search Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedItem(null);
              }}
              placeholder="Buscar por apellido, teléfono, dirección, N° de orden o tela (ej: Paolucci, 4433, Olivos)..."
              className="w-full bg-slate-800/80 text-white placeholder-slate-400 text-base sm:text-lg px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-hidden focus:border-blue-500 transition-colors"
            />
          </div>
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setSelectedItem(null);
                inputRef.current?.focus();
              }}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              title="Limpiar búsqueda"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
          >
            ESC
          </button>
        </div>

        {/* Modal Body: Split view or details */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 min-h-[360px]">
          {/* Left Column: Search Results List */}
          <div
            className={`${
              selectedItem ? 'hidden md:block md:col-span-5 border-r border-slate-800' : 'col-span-12'
            } p-4 space-y-4 overflow-y-auto max-h-[70vh]`}
          >
            {totalResults === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-500" />
                <p className="text-base font-medium text-slate-300">No encontramos coincidencias para "{query}"</p>
                <p className="text-xs text-slate-500 mt-1">
                  Intenta buscar por apellido, 4 últimos dígitos de teléfono o calle de la obra.
                </p>
              </div>
            ) : (
              <>
                {/* PEDIDOS DE OBRA */}
                {results.pedidos.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 px-1">
                      <span>Pedidos de Obra ({results.pedidos.length})</span>
                    </div>
                    <div className="space-y-1.5">
                      {results.pedidos.map((pedido) => {
                        const sla = calculateSLAEntrega(pedido);
                        const isSelected = selectedItem?.tipo === 'pedido' && selectedItem.data.id === pedido.id;
                        return (
                          <div
                            key={pedido.id}
                            onClick={() => setSelectedItem({ tipo: 'pedido', data: pedido })}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-blue-600/20 border-blue-500 text-white'
                                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-sm text-blue-300">{pedido.numero_orden}</span>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                  sla.estado_sla === 'vencido_critico'
                                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                    : sla.estado_sla === 'alerta_urgente'
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                }`}
                              >
                                {sla.estado_sla === 'vencido_critico' ? 'VENCIDO' : sla.estado_sla === 'alerta_urgente' ? 'URGENTE' : 'EN TÉRMINO'}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-white mt-1">
                              {pedido.cliente?.nombre || 'Cliente sin nombre'}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                              <span className="truncate">{pedido.direccion_obra || 'Sin dirección'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* CONTACTOS & CLIENTES */}
                {results.contactos.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 px-1">
                      <span>Clientes & Contactos ({results.contactos.length})</span>
                    </div>
                    <div className="space-y-1.5">
                      {results.contactos.map((contacto) => {
                        const isSelected = selectedItem?.tipo === 'contacto' && selectedItem.data.id === contacto.id;
                        return (
                          <div
                            key={contacto.id}
                            onClick={() => setSelectedItem({ tipo: 'contacto', data: contacto })}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-emerald-600/20 border-emerald-500 text-white'
                                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-white">{contacto.nombre}</span>
                              <span className="text-[11px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full capitalize">
                                {contacto.tipo_contacto}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                              <Phone className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                              <span>{contacto.telefono}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* PRESUPUESTOS */}
                {results.presupuestos.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 px-1">
                      <span>Cotizaciones ({results.presupuestos.length})</span>
                    </div>
                    <div className="space-y-1.5">
                      {results.presupuestos.map((pres) => {
                        const isSelected = selectedItem?.tipo === 'presupuesto' && selectedItem.data.id === pres.id;
                        return (
                          <div
                            key={pres.id}
                            onClick={() => setSelectedItem({ tipo: 'presupuesto', data: pres })}
                            className={`p-3 rounded-xl border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-amber-600/20 border-amber-500 text-white'
                                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-sm text-amber-300">{pres.numero_presupuesto}</span>
                              <span className="text-xs font-bold text-white">
                                ${pres.total.toLocaleString('es-AR')}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-slate-200 mt-1">{pres.cliente_nombre}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Column: Ficha de Vida Unificada (Single Source of Truth) */}
          <div
            className={`${
              selectedItem ? 'col-span-12 md:col-span-7' : 'hidden md:flex md:col-span-7 items-center justify-center'
            } p-5 bg-slate-900/60 overflow-y-auto max-h-[70vh]`}
          >
            {selectedItem ? (
              <div className="space-y-5 animate-in fade-in duration-150">
                {/* Back button for mobile */}
                <button
                  onClick={() => setSelectedItem(null)}
                  className="md:hidden flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-semibold mb-2"
                >
                  ← Volver a resultados
                </button>

                {/* DETALLE DE PEDIDO UNIFICADO */}
                {selectedItem.tipo === 'pedido' && (
                  <UnifiedOrderView
                    pedido={selectedItem.data as Pedido}
                    store={store}
                    onCopyWhatsApp={() => handleCopyWhatsAppText(selectedItem.data as Pedido)}
                    copiedLink={copiedLink}
                    onNavigateToOrder={onNavigateToOrder}
                    onOpenTrackingPortal={onOpenTrackingPortal}
                    onCloseModal={onClose}
                  />
                )}

                {/* DETALLE DE CLIENTE UNIFICADO */}
                {selectedItem.tipo === 'contacto' && (
                  <UnifiedContactView
                    contacto={selectedItem.data as Contacto}
                    store={store}
                    onSelectPedido={(p) => setSelectedItem({ tipo: 'pedido', data: p })}
                    onNavigateToClient={onNavigateToClient}
                    onCloseModal={onClose}
                  />
                )}

                {/* DETALLE DE PRESUPUESTO */}
                {selectedItem.tipo === 'presupuesto' && (
                  <UnifiedPresupuestoView
                    presupuesto={selectedItem.data as Presupuesto}
                    onCloseModal={onClose}
                  />
                )}
              </div>
            ) : (
              <div className="text-center p-8 text-slate-500">
                <ShieldCheck className="w-16 h-16 mx-auto mb-3 text-slate-600 opacity-40" />
                <h4 className="text-base font-semibold text-slate-300">Ficha de Vida Unificada</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Selecciona cualquier pedido, cliente o presupuesto para acceder a toda su información en segundos sin interrupciones.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>💡 <strong>Tip de Salud Mental:</strong> Encuentra cualquier obra al instante por teléfono o apellido.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700 text-slate-300">
              {totalResults} resultados
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-component: Ficha de Vida de Pedido
const UnifiedOrderView: React.FC<{
  pedido: Pedido;
  store: any;
  onCopyWhatsApp: () => void;
  copiedLink: boolean;
  onNavigateToOrder?: (id: string) => void;
  onOpenTrackingPortal?: (pedido: Pedido) => void;
  onCloseModal: () => void;
}> = ({
  pedido,
  store,
  onCopyWhatsApp,
  copiedLink,
  onNavigateToOrder,
  onOpenTrackingPortal,
  onCloseModal,
}) => {
  const sla = calculateSLAEntrega(pedido);
  const items = (store.items as PedidoItem[]).filter((it) => it.pedido_id === pedido.id);
  const operariosCampo = (store.operarios as Operario[]).filter(
    (op) => op.pedido_actual_id === pedido.id || op.pedido_actual_numero === pedido.numero_orden
  );
  const techAssigned = operariosCampo[0];

  const clientPhoneClean = (pedido.cliente?.telefono || '').replace(/\D/g, '');
  const trackingUrl = `https://cortinas.werkos.app/tracking?orden=${pedido.numero_orden}&token=tk_${pedido.id.slice(0, 8)}`;

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white">{pedido.numero_orden}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 capitalize">
              {pedido.estado_logistico.replace(/_/g, ' ')}
            </span>
          </div>
          <h3 className="text-base font-bold text-emerald-300 mt-1">{pedido.cliente?.nombre || 'Cliente'}</h3>
          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            {pedido.direccion_obra || 'Sin dirección cargada'}
          </p>
        </div>

        {/* SLA Pill */}
        <div className="text-right">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
              sla.estado_sla === 'vencido_critico'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : sla.estado_sla === 'alerta_urgente'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {sla.estado_sla === 'vencido_critico' ? 'Vencido' : sla.estado_sla === 'alerta_urgente' ? 'Urgente' : 'En Término'} ({sla.dias_restantes !== null && sla.dias_restantes >= 0 ? `${sla.dias_restantes}d restantes` : `${Math.abs(sla.dias_restantes || 0)}d atraso`})
          </span>
          <div className="text-[11px] text-slate-400 mt-1">
            Prometido: {pedido.fecha_prometida_entrega ? new Date(pedido.fecha_prometida_entrega).toLocaleDateString('es-AR') : 'Sin fecha'}
          </div>
        </div>
      </div>

      {/* 1-Click WhatsApp & Direct Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {clientPhoneClean && (
          <a
            href={`https://wa.me/${clientPhoneClean}?text=${encodeURIComponent(
              `Hola ${pedido.cliente?.nombre || ''}, te escribo de La Casa de las Cortinas respecto a tu orden ${pedido.numero_orden}. Estado actual: ${pedido.estado_logistico.replace(/_/g, ' ')}. Enlace de seguimiento: ${trackingUrl}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <MessageSquare className="w-4 h-4" />
            WhatsApp
          </a>
        )}

        <button
          onClick={onCopyWhatsApp}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
        >
          {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          {copiedLink ? '¡Copiado!' : 'Copiar Link'}
        </button>

        {onOpenTrackingPortal && (
          <button
            onClick={() => {
              onCloseModal();
              onOpenTrackingPortal(pedido);
            }}
            className="p-2.5 bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-500/40 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Portal Tracking
          </button>
        )}

        {onNavigateToOrder && (
          <button
            onClick={() => {
              onCloseModal();
              onNavigateToOrder(pedido.id);
            }}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Ir a la Orden
          </button>
        )}
      </div>

      {/* Financial & Technician Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {/* Financial */}
        <div className="p-3 bg-slate-800/50 border border-slate-700 rounded-xl space-y-1.5">
          <div className="font-bold text-slate-300 flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            Estado Financiero
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Total Orden:</span>
            <span className="font-bold text-white">${pedido.total.toLocaleString('es-AR')}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Saldo Pendiente:</span>
            <span className={`font-bold ${pedido.saldo_pendiente > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              ${pedido.saldo_pendiente.toLocaleString('es-AR')}
            </span>
          </div>
        </div>

        {/* Technician in Field */}
        <div className="p-3 bg-slate-800/50 border border-slate-700 rounded-xl space-y-1.5">
          <div className="font-bold text-slate-300 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-blue-400" />
            Técnico / Vehículo
          </div>
          {techAssigned ? (
            <div>
              <div className="font-semibold text-white">{techAssigned.nombre}</div>
              <div className="text-slate-400">{techAssigned.vehiculo_asignado || 'Vehículo WerkOS'}</div>
              {techAssigned.ubicacion_gps && (
                <div className="text-[11px] text-blue-300 mt-1">
                  GPS: {techAssigned.ubicacion_gps.direccion_cercana} ({techAssigned.ubicacion_gps.ultima_actualizacion})
                </div>
              )}
            </div>
          ) : (
            <div className="text-slate-400">
              Operario base: {pedido.creado_by_operario || 'Carlos Méndez (Fiorino #02)'}
            </div>
          )}
        </div>
      </div>

      {/* Items & Vanos */}
      <div>
        <div className="font-bold text-xs text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          Cortinas & Ambientes ({items.length})
        </div>
        <div className="space-y-2">
          {items.map((it, idx) => (
            <div key={it.id} className="p-2.5 bg-slate-800/40 border border-slate-700/60 rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-white">
                  {idx + 1}. {it.ambiente} ({it.tipo_producto.toUpperCase()})
                </div>
                <div className="text-slate-400 text-[11px]">
                  {it.detalle_tecnico.ancho_mm}mm × {it.detalle_tecnico.alto_mm}mm | {it.detalle_tecnico.tela_sku}
                </div>
              </div>
              <span className="font-semibold text-slate-200">
                ${it.subtotal_item.toLocaleString('es-AR')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      {pedido.notas_obra && (
        <div className="p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl text-xs">
          <span className="font-bold text-slate-300 block mb-1">Notas de Obra:</span>
          <p className="text-slate-400 italic">{pedido.notas_obra}</p>
        </div>
      )}
    </div>
  );
};

// Sub-component: Ficha de Contacto
const UnifiedContactView: React.FC<{
  contacto: Contacto;
  store: any;
  onSelectPedido: (p: Pedido) => void;
  onNavigateToClient?: (id: string) => void;
  onCloseModal: () => void;
}> = ({ contacto, store, onSelectPedido, onNavigateToClient, onCloseModal }) => {
  const pedidosCliente = (store.pedidos as Pedido[]).filter((p) => p.cliente_id === contacto.id);
  const cleanPhone = contacto.telefono.replace(/\D/g, '');

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">{contacto.nombre}</h3>
          <span className="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 capitalize">
            {contacto.tipo_contacto}
          </span>
        </div>
        <div className="space-y-1 mt-2 text-slate-300">
          <p className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            {contacto.telefono}
          </p>
          {contacto.email && (
            <p className="flex items-center gap-2 text-slate-400">
              <span>✉️</span> {contacto.email}
            </p>
          )}
          {contacto.direccion && (
            <p className="flex items-center gap-2 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              {contacto.direccion}, {contacto.localidad || 'CABA/GBA'}
            </p>
          )}
        </div>
      </div>

      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          Abrir Chat de WhatsApp Directo
        </a>
      )}

      <div>
        <div className="font-bold text-slate-300 uppercase tracking-wider mb-2">
          Historial de Obras ({pedidosCliente.length})
        </div>
        <div className="space-y-2">
          {pedidosCliente.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelectPedido(p)}
              className="p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-xl cursor-pointer flex items-center justify-between"
            >
              <div>
                <span className="font-bold text-blue-400">{p.numero_orden}</span>
                <div className="text-slate-400 text-[11px] capitalize">{p.estado_logistico.replace(/_/g, ' ')}</div>
              </div>
              <div className="text-right">
                <span className="font-bold text-white">${p.total.toLocaleString('es-AR')}</span>
                <div className="text-[11px] text-slate-500">
                  {p.creado_at ? new Date(p.creado_at).toLocaleDateString('es-AR') : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Sub-component: Ficha de Presupuesto
const UnifiedPresupuestoView: React.FC<{
  presupuesto: Presupuesto;
  onCloseModal: () => void;
}> = ({ presupuesto, onCloseModal }) => {
  return (
    <div className="space-y-4 text-xs">
      <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-amber-300">{presupuesto.numero_presupuesto}</h3>
          <span className="px-2.5 py-0.5 rounded-full font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 capitalize">
            {presupuesto.estado}
          </span>
        </div>
        <p className="text-white font-semibold text-sm mt-1">{presupuesto.cliente_nombre}</p>
        <p className="text-slate-400 text-xs mt-0.5">{presupuesto.direccion_obra}</p>
      </div>

      <div className="p-3 bg-slate-800/50 border border-slate-700 rounded-xl space-y-1">
        <div className="flex justify-between text-slate-300">
          <span>Subtotal Materiales:</span>
          <span>${presupuesto.subtotal_materiales.toLocaleString('es-AR')}</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>Subtotal Colocación:</span>
          <span>${presupuesto.subtotal_instalacion.toLocaleString('es-AR')}</span>
        </div>
        <div className="flex justify-between font-bold text-sm text-white pt-1 border-t border-slate-700">
          <span>Total Cotizado:</span>
          <span className="text-emerald-400">${presupuesto.total.toLocaleString('es-AR')}</span>
        </div>
      </div>

      <div>
        <div className="font-bold text-slate-300 uppercase tracking-wider mb-2">
          Ambientes Cotizados ({presupuesto.items.length})
        </div>
        <div className="space-y-1.5">
          {presupuesto.items.map((it, idx) => (
            <div key={it.id} className="p-2.5 bg-slate-800/40 border border-slate-700/50 rounded-xl flex justify-between">
              <div>
                <span className="font-bold text-white">
                  {idx + 1}. {it.ambiente}
                </span>
                <div className="text-[11px] text-slate-400">
                  {it.ancho_mm}x{it.alto_mm}mm | {it.tela_sku}
                </div>
              </div>
              <span className="font-semibold text-white">${it.subtotal.toLocaleString('es-AR')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
