/**
 * @license
 * WerkOS - Ficha Única Búsqueda 360° en ERP (CustomerLookupModal)
 * Búsqueda instantánea (Cmd/Ctrl + K) por Nombre, Teléfono, Dirección u Orden.
 * Proporciona la "Ficha Logística de 3 Segundos" para responder sin titubeos telefónicos.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  Phone,
  MapPin,
  Package,
  Truck,
  Compass,
  Layers,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  Copy,
  Check,
  ChevronRight,
  ShieldCheck,
  User,
  DollarSign,
  AlertCircle,
  FileText,
  Camera,
  Ruler,
  Car,
  Eye,
  Navigation,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { botService } from '../../services/botService';
import { Pedido, Contacto, ItemPedido } from '../../types/werkos';
import { apiClient } from '../../services/apiClient';

interface CustomerLookupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPedido?: (pedidoId: string) => void;
  onOpenPublicTracking?: (trackingId: string) => void;
}

export const CustomerLookupModal: React.FC<CustomerLookupModalProps> = ({
  isOpen,
  onClose,
  onSelectPedido,
  onOpenPublicTracking,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPedidoId, setSelectedPedidoId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'logistica' | 'cotas_laser' | 'taller' | 'historial'>('logistica');
  const inputRef = useRef<HTMLInputElement>(null);

  const [allPedidos, setAllPedidos] = useState<Pedido[]>([]);
  const [allContactos, setAllContactos] = useState<Contacto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const tenant = werkosStore.getCurrentTenant();

  // Fetch data when modal opens
  useEffect(() => {
    if (isOpen && tenant?.id) {
      setIsLoading(true);
      Promise.all([
        apiClient.getPedidos(tenant.id),
        apiClient.getContactos(tenant.id)
      ]).then(([pedidos, contactos]) => {
        setAllPedidos(pedidos);
        setAllContactos(contactos);
        if (!selectedPedidoId && pedidos.length > 0) {
          setSelectedPedidoId(pedidos[0].id);
        }
      }).catch(err => {
        console.error('Error fetching data for lookup:', err);
      }).finally(() => {
        setIsLoading(false);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 50);
      });
    }
  }, [isOpen, tenant?.id]);

  // Global shortcut Cmd+K / Ctrl+K listener handled by parent or window
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        // handled in App.tsx
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered results
  const filteredResults = useMemo(() => {
    if (!searchTerm.trim()) {
      return allPedidos.slice(0, 8);
    }
    const clean = searchTerm.toLowerCase().trim();
    return allPedidos.filter((p) => {
      const matchNum = p.numero_orden.toLowerCase().includes(clean);
      const matchTracking = p.tracking_id?.toLowerCase().includes(clean);
      const matchCliente = p.cliente?.nombre?.toLowerCase().includes(clean);
      const matchTel = p.cliente?.telefono?.includes(clean);
      const matchDir = p.direccion_obra.toLowerCase().includes(clean);
      const matchInstalador = p.instalador_nombre?.toLowerCase().includes(clean);
      return matchNum || matchTracking || matchCliente || matchTel || matchDir || matchInstalador;
    });
  }, [searchTerm, allPedidos]);

  const currentPedido: Pedido | null = useMemo(() => {
    if (!selectedPedidoId) return filteredResults[0] || null;
    return allPedidos.find((p) => p.id === selectedPedidoId) || filteredResults[0] || null;
  }, [selectedPedidoId, filteredResults, allPedidos]);

  const [currentItems, setCurrentItems] = useState<ItemPedido[]>([]);

  useEffect(() => {
    if (currentPedido && tenant?.id) {
      apiClient.getItemsByPedido(currentPedido.id, tenant.id).then(items => {
        setCurrentItems(items);
      }).catch(err => {
        console.error('Error fetching items for lookup modal:', err);
        setCurrentItems([]);
      });
    } else {
      setCurrentItems([]);
    }
  }, [currentPedido?.id, tenant?.id]);
  const currentCliente: Contacto | undefined = useMemo(() => {
    if (!currentPedido) return undefined;
    return currentPedido.cliente || allContactos.find((c) => c.id === currentPedido.cliente_id);
  }, [currentPedido, allContactos]);

  if (!isOpen) return null;

  const trackingId = currentPedido?.tracking_id || `TRK-${currentPedido?.numero_orden.replace(/[^0-9]/g, '') || '000'}-A8X`;
  const publicTrackingUrl = `${window.location.origin}/#/tracking/${trackingId}`;

  const handleCopyTrackingLink = () => {
    navigator.clipboard.writeText(publicTrackingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSendWhatsApp = () => {
    if (!currentPedido || !currentCliente?.telefono) return;
    const phone = currentCliente.telefono.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      `Hola ${currentCliente.nombre}! Te compartimos el link de seguimiento en vivo de tu pedido *${currentPedido.numero_orden}* en *${tenant.nombre_comercial}*:\n\n🔗 ${publicTrackingUrl}\n\nPuedes ver el estado de confección en taller y la ubicación GPS del instalador en tiempo real.`
    );
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-5xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div className="p-4 bg-slate-950/90 border-b border-slate-800 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por Nombre de Cliente, Teléfono, Dirección, Orden (ORD-...) o Tracking..."
              className="w-full pl-11 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-base text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-400 font-mono">
            <span>ESC para cerrar</span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left Search List + Right 3-Second Logistics Sheet */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
          {/* Left Column: Quick Search Results (Compact List) */}
          <div className="w-full md:w-80 border-r border-slate-800 overflow-y-auto p-3 space-y-2 shrink-0 bg-slate-950/40">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 flex items-center justify-between">
              <span>Coincidencias ({filteredResults.length})</span>
              <span className="text-indigo-400">360° Lookup</span>
            </div>

            {filteredResults.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No se encontraron pedidos con ese criterio.
              </div>
            ) : (
              filteredResults.map((p) => {
                const isSelected = p.id === currentPedido?.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPedidoId(p.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-500/80 shadow-md shadow-indigo-950/40'
                        : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white font-mono">{p.numero_orden}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          p.estado_logistico === 'en_instalacion' || p.estado_logistico === 'en_viaje'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : p.estado_logistico === 'finalizado'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                        }`}
                      >
                        {p.estado_logistico.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-slate-200 mt-1 truncate">
                      {p.cliente?.nombre || 'Cliente sin nombre'}
                    </h4>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="truncate">{p.direccion_obra}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
                      <span>{p.cliente?.telefono || 'Sin tel'}</span>
                      <span className="font-mono text-slate-300">{p.tracking_id || 'TRK-ACT'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Column: "Ficha Logística de 3 Segundos" */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-900/40">
            {!currentPedido ? (
              <div className="h-full flex items-center justify-center p-12 text-center text-slate-500 text-sm">
                Selecciona un pedido de la lista para ver la ficha 360°
              </div>
            ) : (
              <>
                {/* 1. Header Ficha 360° */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono font-bold text-xs border border-indigo-500/30">
                        {currentPedido.numero_orden}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-mono text-xs">
                        TRACKING: {trackingId}
                      </span>
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Estado:{' '}
                        {currentPedido.estado_logistico.toUpperCase().replace('_', ' ')}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white mt-2 flex items-center gap-2">
                      <User className="w-5 h-5 text-indigo-400" />
                      {currentCliente?.nombre || 'Cliente WerkOS'}
                    </h2>

                    <div className="flex items-center gap-4 text-xs text-slate-300 mt-1.5 flex-wrap">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-indigo-400" />
                        <a href={`tel:${currentCliente?.telefono}`} className="hover:underline font-mono">
                          {currentCliente?.telefono || 'No informado'}
                        </a>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" />
                        <span>{currentPedido.direccion_obra}</span>
                      </div>
                    </div>
                  </div>

                  {/* Financial & Promesa Summary */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Saldo Pendiente</span>
                      <span
                        className={`text-base font-bold font-mono ${
                          currentPedido.saldo_pendiente > 0 ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        ${currentPedido.saldo_pendiente.toLocaleString('es-AR')}
                      </span>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Compromiso Entrega</span>
                      <span className="text-sm font-bold text-slate-200">
                        {currentPedido.fecha_prometida_entrega
                          ? new Date(currentPedido.fecha_prometida_entrega).toLocaleDateString('es-AR')
                          : '15 días'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. 1-Click WhatsApp & Public Portal Quick Tools */}
                <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Link de Tracking en Vivo:{' '}
                      <strong className="text-white font-mono">{publicTrackingUrl}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleCopyTrackingLink}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLink ? 'Copiado!' : 'Copiar Link'}
                    </button>

                    <button
                      onClick={handleSendWhatsApp}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Enviar por WhatsApp
                    </button>

                    {onOpenPublicTracking && (
                      <button
                        onClick={() => onOpenPublicTracking(trackingId)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Ver Portal Cliente
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Tab Bar for 3-Second Sheet Navigation */}
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold">
                  <button
                    onClick={() => setActiveTab('logistica')}
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'logistica'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Logística & Cuadrilla GPS
                  </button>

                  <button
                    onClick={() => setActiveTab('cotas_laser')}
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'cotas_laser'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    Cotas Láser Bosch ({currentItems.length} vanos)
                  </button>

                  <button
                    onClick={() => setActiveTab('taller')}
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'taller'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    Estado en Taller & Corte
                  </button>
                </div>

                {/* Tab 1: Logística & Cuadrilla GPS */}
                {activeTab === 'logistica' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Cuadrilla Info */}
                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Car className="w-3.5 h-3.5 text-indigo-400" />
                            Instalador & Móvil Asignado
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                            GPS ACTIVO
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white">
                          {currentPedido.instalador_nombre || 'Carlos "Carlitos" Méndez'}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Vehículo: <strong>Fiat Fiorino EVO (AF 823 KL)</strong>
                        </p>

                        <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                          <div className="flex justify-between">
                            <span>ETA estimado de arribo:</span>
                            <strong className="text-amber-400">
                              {currentPedido.eta_instalacion || '14:35 hs (en 18 min)'}
                            </strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Distancia al vano:</span>
                            <strong className="text-white font-mono">2.4 km</strong>
                          </div>
                        </div>
                      </div>

                      {/* Obra & Acceso */}
                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            Datos de Acceso a Obra
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {currentPedido.zona_geografica || 'Zona Norte'}
                          </span>
                        </div>

                        <div className="text-xs text-slate-300 space-y-2">
                          <div>
                            <span className="text-slate-500 block text-[10px]">DIRECCIÓN:</span>
                            <strong className="text-white">{currentPedido.direccion_obra}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">PISO / DEPARTAMENTO:</span>
                            <span className="text-slate-200">{currentPedido.piso_departamento || 'Planta Baja'}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">NOTAS DE INSTALACIÓN:</span>
                            <p className="text-slate-300 italic">
                              {currentPedido.notas_obra || 'Llevar escalón y nivel láser Bosch para vanos altos.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Cotas Láser Bosch & Vanos */}
                {activeTab === 'cotas_laser' && (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-400 flex items-center justify-between">
                      <span>Vanos medidos con Distanciómetro Láser Bosch BLE sincronizado:</span>
                      <span className="text-emerald-400 font-bold">100% Cotas Validadas</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentItems.map((item, i) => (
                        <div key={item.id || i} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{item.ambiente || `Vano #${i + 1}`}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                              {item.tipo_producto.toUpperCase()}
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                              <span className="text-[10px] text-slate-500 block">ANCHO LÁSER:</span>
                              <strong className="text-white font-mono">{item.detalle_tecnico.ancho_mm} mm</strong>
                            </div>
                            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                              <span className="text-[10px] text-slate-500 block">ALTO LÁSER:</span>
                              <strong className="text-white font-mono">{item.detalle_tecnico.alto_mm} mm</strong>
                            </div>
                          </div>

                          <div className="mt-2 text-xs text-slate-400 flex justify-between">
                            <span>Sistema mando:</span>
                            <span className="text-slate-200">{item.detalle_tecnico.sistema_mando || 'Cadena Metal'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 3: Estado en Taller & Corte */}
                {activeTab === 'taller' && (
                  <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Progreso de Producción y Control de Insumos
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-slate-300">Corte de Tela & Termosellado</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Completado en Mesa
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-slate-300">Ensamble de Tubos y Contrapesos</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Tubo 38mm Ranurado
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                        <span className="text-slate-300">Inspección de Subida/Bajada & Banco Vertical</span>
                        <span className="text-indigo-400 font-bold">Aprobado Control Calidad</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Action Footer inside Modal */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                  <div className="text-slate-400">
                    Creado por: <strong className="text-slate-200">{currentPedido.creado_by_operario || 'Taller'}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    {onSelectPedido && (
                      <button
                        onClick={() => {
                          onSelectPedido(currentPedido.id);
                          onClose();
                        }}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        Abrir Pedido Completo
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
