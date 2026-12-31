/**
 * @license
 * WerkOS - Portal Público de Tracking para Clientes
 * Visualización en tiempo real 360° del estado logístico, confección, mapa GPS de cuadrilla y garantía.
 */

import React, { useState, useEffect } from 'react';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Navigation,
  Compass,
  FileText,
  HelpCircle,
  ExternalLink,
  Layers,
  Scissors,
  Award,
  AlertCircle,
  Star,
  Check,
  RefreshCw,
  Search,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { apiClient } from '../../services/apiClient';
import { Pedido, EstadoLogisticoPedido } from '../../types/werkos';

const formatSistemaMando = (value?: string): string => {
  if (!value) return 'Manual Cadena';
  const map: Record<string, string> = {
    manual_cadena_plastica: 'Manual (Cadena Plástica)',
    manual_cadena_metalica: 'Manual (Cadena Metálica)',
    motorizado_tecla: 'Motorizado con Tecla',
    motorizado_rf_control: 'Motorizado Control Remoto RF',
    motorizado_domotica_zigbee: 'Motorizado Domótica',
    manual_cordon: 'Manual a Cordón',
    manual_baston: 'Manual a Bastón',
  };
  return map[value] || value.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

interface ClientTrackingPortalProps {
  trackingId?: string;
  onClose?: () => void;
  isModal?: boolean;
}

export const ClientTrackingPortal: React.FC<ClientTrackingPortalProps> = ({
  trackingId: initialTrackingId,
  onClose,
  isModal = false,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialTrackingId || '');
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [loadingTracking, setLoadingTracking] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [remoteEmpresa, setRemoteEmpresa] = useState<{ nombre: string; telefono: string } | null>(null);
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [npsSubmitted, setNpsSubmitted] = useState(false);
  const [npsFeedback, setNpsFeedback] = useState('');

  const allPedidos = werkosStore.getCurrentUser() ? werkosStore.getTenantPedidos() : [];
  const tenant = werkosStore.getCurrentTenant();

  const lookupTracking = async (code: string) => {
    const query = code.trim();
    if (!query) return;
    setLoadingTracking(true);
    setSearchError(null);

    // 1. Consultar API pública real
    const apiRes = await apiClient.getPublicTracking(query);
    if (apiRes.success && apiRes.tracking) {
      const trk = apiRes.tracking;
      setRemoteEmpresa({ nombre: trk.empresa_nombre, telefono: trk.empresa_telefono });
      setSelectedPedido({
        id: trk.id,
        numero_orden: trk.numero_orden,
        empresa_id: '',
        cliente_id: '',
        estado_logistico: trk.estado_logistico as EstadoLogisticoPedido,
        subtotal_materiales: 0,
        subtotal_instalacion: 0,
        total: 0,
        saldo_pendiente: 0,
        direccion_obra: trk.direccion_obra,
        creado_by_operario: '',
        creado_at: trk.creado_at,
        updated_at: trk.updated_at,
      } as Pedido);
      setLoadingTracking(false);
      return;
    }

    // 2. Fallback a pedidos del workspace autenticado (ej. vista previa interna desde Pedidos)
    const qLow = query.toLowerCase();
    const localFound = allPedidos.find(
      (p) =>
        p.tracking_id?.toLowerCase() === qLow ||
        p.id.toLowerCase() === qLow ||
        p.numero_orden.toLowerCase().includes(qLow)
    );

    if (localFound) {
      setSelectedPedido(localFound);
      setRemoteEmpresa(null);
    } else {
      setSelectedPedido(null);
      setSearchError(apiRes.error || 'No se encontró una orden con ese código de seguimiento.');
    }
    setLoadingTracking(false);
  };

  // Buscar pedido al montar o al cambiar ID
  useEffect(() => {
    if (initialTrackingId) {
      setSearchQuery(initialTrackingId);
      lookupTracking(initialTrackingId);
    }
  }, [initialTrackingId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    lookupTracking(searchQuery);
  };

  const getStepProgress = (estado: EstadoLogisticoPedido): { currentStep: number; label: string } => {
    switch (estado) {
      case 'contacto_inicial':
      case 'relevamiento_pendiente':
      case 'presupuesto_emitido':
        return { currentStep: 1, label: 'Medición Confirmada y Cotas Verificadas' };
      case 'sena_confirmada':
      case 'en_produccion':
        return { currentStep: 2, label: 'Insumos y Confección en Taller' };
      case 'listo_deposito':
        return { currentStep: 3, label: 'Control de Calidad y Embalaje' };
      case 'obra_demorada':
      case 'instalado_parcial':
        return { currentStep: 4, label: 'En Viaje / Cuadrilla Asignada' };
      case 'pendiente_saldo':
      case 'finalizado':
        return { currentStep: 5, label: 'Instalado y Garantía Activa' };
      default:
        return { currentStep: 2, label: 'En Proceso en Taller' };
    }
  };

  const pedido = selectedPedido;
  const items = pedido ? werkosStore.getItemsByPedido(pedido.id) : [];
  const trackingStep = pedido ? getStepProgress(pedido.estado_logistico) : { currentStep: 1, label: '' };

  const handleSendWhatsAppSupport = () => {
    if (!pedido) return;
    const rawPhone = remoteEmpresa?.telefono || tenant.telefono || '';
    const phone = rawPhone.replace(/[^0-9]/g, '');
    const companyName = remoteEmpresa?.nombre || tenant.nombre_comercial;
    const text = encodeURIComponent(
      `Hola ${companyName}! Tengo una consulta sobre mi orden *${pedido.numero_orden}* (${pedido.direccion_obra}).`
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const handleSubmitNps = () => {
    if (!npsScore || !pedido) return;
    werkosStore.responderEncuestaNps(
      `nps-${pedido.id}`,
      npsScore,
      npsFeedback,
      ['Puntualidad', 'Prolijidad en Obra', 'Atención']
    );
    setNpsSubmitted(true);
  };

  const stepsInfo = [
    {
      num: 1,
      title: 'Medición Confirmada',
      subtitle: 'Cotas Láser Bosch Validadas',
      icon: Layers,
      date: pedido?.fecha_relevamiento ? new Date(pedido.fecha_relevamiento).toLocaleDateString('es-AR') : 'Completado',
      desc: 'El técnico relevó el vano con distanciómetro láser. Planos y holguras aprobadas por taller.',
    },
    {
      num: 2,
      title: 'Confección en Taller',
      subtitle: 'Corte, Termosellado y Armado',
      icon: Scissors,
      date: 'En proceso',
      desc: 'Telas seleccionadas en mesa de corte. Ensamble de tubos, perfiles de aluminio y mecanismos.',
    },
    {
      num: 3,
      title: 'Control de Calidad',
      subtitle: 'Inspección y Embalaje',
      icon: Award,
      date: pedido?.fecha_prometida_taller ? new Date(pedido.fecha_prometida_taller).toLocaleDateString('es-AR') : 'Programado',
      desc: 'Prueba de subida/bajada en banco de pruebas vertical. Embalaje protector con etiqueta QR.',
    },
    {
      num: 4,
      title: 'En Viaje / Cuadrilla',
      subtitle: 'Vehículo en Ruta al Domicilio',
      icon: Truck,
      date: pedido?.fecha_instalacion_pactada ? new Date(pedido.fecha_instalacion_pactada).toLocaleDateString('es-AR') : 'Próximamente',
      desc: 'Cuadrilla técnica asignada con herramientas de fijación y nivel láser para colocación.',
    },
    {
      num: 5,
      title: 'Instalado & Garantía',
      subtitle: 'Garantía Oficial WerkOS Activa',
      icon: ShieldCheck,
      date: 'Final',
      desc: 'Firma de conformidad recibida. Cobertura de 3 a 5 años en telas y componentes mecánicos.',
    },
  ];

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col ${isModal ? 'p-0' : 'pb-16'}`}>
      {/* Dynamic Header with Cortinería Branding */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/20 text-lg">
              {tenant.nombre_comercial.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {tenant.nombre_comercial}
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <ShieldCheck className="w-3 h-3 text-indigo-400" /> Taller Certificado
                </span>
              </div>
              <p className="text-xs text-slate-400">Portal Público de Seguimiento Logístico en Vivo</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleSendWhatsAppSupport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">WhatsApp Taller</span>
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700"
              >
                Cerrar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 w-full flex-1 flex flex-col gap-6">
        {/* Search / Tracking ID Input Bar */}
        <section className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 shadow-xl">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ingresa tu Código de Tracking (Ej: TRK-0398-F8X), N° de Orden o Teléfono..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingTracking}
              className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTracking ? 'animate-spin' : ''}`} />
              {loadingTracking ? 'Consultando...' : 'Consultar Estado'}
            </button>
          </form>
        </section>

        {!pedido ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-amber-400 mb-3" />
            <h3 className="text-lg font-bold text-white">
              {searchError ? 'Orden no encontrada' : 'Ingresá tu código de seguimiento'}
            </h3>
            <p className="text-sm text-slate-400 max-w-md mt-1">
              {searchError || 'Ingresá el número de orden (por ejemplo ORD-2026-0398) recibido por WhatsApp para ver el estado real de tu pedido.'}
            </p>
          </div>
        ) : (
          <>
            {/* Hero Card with Order Overview */}
            <section className="bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-indigo-950/40 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono font-bold text-xs border border-indigo-500/30">
                      ORDEN: {pedido.numero_orden}
                    </span>
                    <span className="text-xs text-slate-400">|</span>
                    <span className="text-xs text-slate-300 font-medium">
                      {remoteEmpresa?.nombre || tenant.nombre_comercial}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
                    {trackingStep.label}
                  </h2>

                  <div className="flex items-center gap-4 mt-3 text-sm text-slate-300 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{pedido.direccion_obra}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Compromiso de entrega:{' '}
                        <strong className="text-white">
                          {pedido.fecha_prometida_entrega
                            ? new Date(pedido.fecha_prometida_entrega).toLocaleDateString('es-AR', {
                                day: 'numeric',
                                month: 'long',
                              })
                            : 'A confirmar con el taller'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
                  <div className="px-4 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80 shadow-lg text-right">
                    <span className="text-[11px] text-slate-400 block uppercase font-bold tracking-wider">
                      Estado Actual
                    </span>
                    <span className="text-base font-bold text-emerald-400 flex items-center gap-1.5 justify-end">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      Paso {trackingStep.currentStep} de 5
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Stepper: 5 Steps in Real Time */}
            <section className="bg-slate-900/60 backdrop-blur-md border border-slate-800/90 rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-400" />
                Línea de Tiempo del Pedido
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
                {stepsInfo.map((step) => {
                  const isCompleted = trackingStep.currentStep > step.num;
                  const isCurrent = trackingStep.currentStep === step.num;
                  const Icon = step.icon;

                  return (
                    <div
                      key={step.num}
                      className={`relative flex flex-col rounded-xl p-4 border transition-all ${
                        isCurrent
                          ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-900/20 ring-1 ring-indigo-500/40'
                          : isCompleted
                          ? 'bg-slate-900/90 border-emerald-500/30'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            isCompleted
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : isCurrent
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40'
                              : 'bg-slate-800 text-slate-500 border border-slate-700'
                          }`}
                        >
                          {isCompleted ? <Check className="w-4 h-4" /> : step.num}
                        </div>
                        <span className="text-[11px] font-medium text-slate-400">{step.date}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isCompleted ? 'text-emerald-400' : isCurrent ? 'text-indigo-400' : 'text-slate-500'
                          }`}
                        />
                        <h4 className="text-sm font-bold text-white tracking-tight">{step.title}</h4>
                      </div>

                      <span className="text-xs text-indigo-300/90 font-medium mt-0.5">{step.subtitle}</span>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Contracted Items Sheet (No internal costs revealed) */}
            <section className="bg-slate-900/60 backdrop-blur-md border border-slate-800/90 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <Package className="w-4 h-4 text-indigo-400" />
                    Artículos y Ambientes Contratados ({items.length})
                  </h3>
                  <p className="text-xs text-slate-400">Detalle de cortinas, paños y confecciones a medida</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {items.length === 0 ? (
                  <div className="col-span-full p-4 bg-slate-950/60 rounded-xl text-center text-xs text-slate-400">
                    El detalle de medidas está resguardado por el taller. Consultá por WhatsApp si necesitás copia de tu presupuesto.
                  </div>
                ) : (
                  items.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
                            {item.tipo_producto.toUpperCase()}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                            {item.estado_item?.replace(/_/g, ' ').toUpperCase() || 'EN PROCESO'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1">{item.ambiente || `Ambiente ${index + 1}`}</h4>

                        <div className="mt-3 space-y-1 text-xs text-slate-400">
                          <div className="flex justify-between">
                            <span>Medidas:</span>
                            <strong className="text-slate-200">
                              {(item.detalle_tecnico.ancho_mm / 1000).toFixed(2)}m (Ancho) ×{' '}
                              {(item.detalle_tecnico.alto_mm / 1000).toFixed(2)}m (Alto)
                            </strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Sistema:</span>
                            <span className="text-slate-300">{formatSistemaMando(item.detalle_tecnico.sistema_mando)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Caída:</span>
                            <span className="text-slate-300">
                              {item.detalle_tecnico.caida_tela === 'por_delante' ? 'Por delante' : 'Por detrás'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Garantía:</span>
                        <span className="text-emerald-400 font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> 3 Años Oficial
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Warranty & NPS Survey Section if Installed */}
            {trackingStep.currentStep === 5 && (
              <section className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-2xl p-6 shadow-2xl">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" /> TRABAJO FINALIZADO CON ÉXITO
                    </div>
                    <h3 className="text-xl font-bold text-white">¡Tu Garantía Oficial ya está Activa!</h3>
                    <p className="text-xs text-slate-400 max-w-lg mt-1">
                      Tu pedido cuenta con cobertura por 36 a 60 meses. Si necesitas asistencia, puedes solicitar un service
                      escaneando la etiqueta QR adherida a la cortina.
                    </p>
                  </div>

                  {/* Interactive NPS Feedback Box */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 w-full md:w-80 shrink-0">
                    <h4 className="text-xs font-bold text-white mb-2">¿Cómo calificarías la instalación?</h4>
                    {npsSubmitted ? (
                      <div className="p-3 bg-emerald-500/10 text-emerald-300 text-xs rounded-lg border border-emerald-500/20 text-center font-medium">
                        ✨ ¡Muchas gracias por tu calificación! Nos ayuda a mantener la máxima calidad.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setNpsScore(star)}
                              className={`p-1.5 rounded-lg transition-transform hover:scale-110 ${
                                npsScore && npsScore >= star ? 'text-amber-400' : 'text-slate-600 hover:text-slate-400'
                              }`}
                            >
                              <Star className="w-6 h-6 fill-current" />
                            </button>
                          ))}
                        </div>

                        {npsScore && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={npsFeedback}
                              onChange={(e) => setNpsFeedback(e.target.value)}
                              placeholder="Escribe un comentario breve..."
                              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              onClick={handleSubmitNps}
                              className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors"
                            >
                              Enviar Calificación
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Direct WhatsApp Call to Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">¿Tienes alguna duda con la colocación?</h4>
                  <p className="text-xs text-slate-400">Nuestro equipo de soporte y taller está disponible para coordinar.</p>
                </div>
              </div>

              <button
                onClick={handleSendWhatsAppSupport}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Hablar por WhatsApp con el Taller
              </button>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>
          {tenant.nombre_comercial} • Sistema de Seguimiento en Tiempo Real provisto por <strong className="text-slate-400">WerkOS</strong>
        </p>
      </footer>
    </div>
  );
};
