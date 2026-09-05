import React, { useState } from 'react';
import {
  X,
  Compass,
  CheckCircle2,
  Clock,
  Scissors,
  PackageCheck,
  Truck,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Calendar,
  User,
  ShieldCheck,
  MapPin,
  Phone,
} from 'lucide-react';
import { Pedido, PedidoItem, EstadoLogisticoPedido } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface TrackingPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  items: PedidoItem[];
}

export const TrackingPortalModal: React.FC<TrackingPortalModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
}) => {
  if (!isOpen || !pedido) return null;

  const store = werkosStore.getState();
  const orderItems = items.filter((i) => i.pedido_id === pedido.id);
  const [copiedLink, setCopiedLink] = useState(false);

  const trackingUrl = `https://cortinas.werkos.app/tracking?orden=${pedido.numero_orden}&token=tk_${pedido.id.slice(0, 8)}`;

  const handleCopyTrackingLink = () => {
    navigator.clipboard.writeText(trackingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Determine active step from pedido.estado_logistico
  const getActiveStepIndex = (estado: EstadoLogisticoPedido): number => {
    switch (estado) {
      case 'contacto_inicial':
      case 'relevamiento_pendiente':
        return 0;
      case 'presupuesto_emitido':
      case 'sena_confirmada':
      case 'en_produccion':
      case 'obra_demorada':
        return 1;
      case 'listo_deposito':
        return 2;
      case 'instalado_parcial':
      case 'pendiente_saldo':
        return 3;
      case 'finalizado':
        return 4;
      default:
        return 0;
    }
  };

  const currentStep = getActiveStepIndex(pedido.estado_logistico);

  const steps = [
    {
      title: '1. Relevamiento Técnico',
      desc: 'Visita de asesor técnico y toma de medidas láser',
      date: pedido.fecha_relevamiento
        ? new Date(pedido.fecha_relevamiento).toLocaleDateString('es-AR', {
            day: 'numeric',
            month: 'short',
          })
        : 'Programada',
      icon: Compass,
    },
    {
      title: '2. Taller & Confección',
      desc: 'Corte de telas termoselladas y armado de tubos',
      date: pedido.fecha_prometida_taller
        ? new Date(pedido.fecha_prometida_taller).toLocaleDateString('es-AR', {
            day: 'numeric',
            month: 'short',
          })
        : 'En Taller',
      icon: Scissors,
    },
    {
      title: '3. Listo en Depósito',
      desc: 'Control de calidad aprobado y empaquetado seguro',
      date: currentStep >= 2 ? 'Verificado' : 'Pendiente',
      icon: PackageCheck,
    },
    {
      title: '4. Coordinación & Ruta',
      desc: 'Fecha de colocación acordada con el instalador',
      date: pedido.fecha_instalacion_pactada
        ? new Date(pedido.fecha_instalacion_pactada).toLocaleDateString('es-AR', {
            day: 'numeric',
            month: 'short',
          })
        : 'A coordinar',
      icon: Truck,
    },
    {
      title: '5. Instalado & Listo',
      desc: 'Colocación en obra y verificación de funcionamiento',
      date: currentStep === 4 ? 'Finalizado' : 'Próximamente',
      icon: Sparkles,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>Portal de Seguimiento del Cliente (Tracking)</span>
                <span className="text-xs px-2 py-0.5 bg-indigo-500/30 text-indigo-300 rounded-full font-mono">
                  {pedido.numero_orden}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Vista interactiva en tiempo real para el cliente
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shareable Link Banner */}
        <div className="bg-indigo-50 p-3 px-5 border-b border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="text-xs text-indigo-950 font-medium truncate w-full sm:w-auto">
            <span className="font-bold">Link de consulta pública:</span>{' '}
            <code className="text-[11px] bg-white px-2 py-0.5 rounded border border-indigo-200 text-indigo-700">
              {trackingUrl}
            </code>
          </div>

          <button
            type="button"
            onClick={handleCopyTrackingLink}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Link para Cliente</span>
              </>
            )}
          </button>
        </div>

        {/* Client Tracking Experience Simulation */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
          {/* Mobile Card Preview Container */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
            {/* Brand Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-sm font-black tracking-tight text-slate-900">
                  {store.empresa.nombre_comercial}
                </span>
                <p className="text-[11px] text-slate-500">
                  Seguimiento de Orden #{pedido.numero_orden}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">
                  {pedido.estado_logistico.replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>
            </div>

            {/* Client & Installation Info */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Titular</span>
                <div className="font-bold text-slate-800">{pedido.cliente?.nombre}</div>
                <div className="text-slate-500 text-[11px] truncate">{pedido.direccion_obra}</div>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Técnico Responsable</span>
                <div className="font-bold text-slate-800">{pedido.instalador_nombre || 'Equipo Técnico'}</div>
                <div className="text-slate-500 text-[11px]">Cortinas a medida: {orderItems.length} paño(s)</div>
              </div>
            </div>

            {/* Stepper Timeline */}
            <div className="space-y-4 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Progreso del Trabajo:
              </h4>

              <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {steps.map((st, idx) => {
                  const isCompleted = idx < currentStep;
                  const isCurrent = idx === currentStep;
                  const isPending = idx > currentStep;
                  const Icon = st.icon;

                  return (
                    <div key={st.title} className="relative flex items-start gap-3">
                      {/* Step Circle */}
                      <div
                        className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                          isCompleted
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : isCurrent
                            ? 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100 animate-pulse'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : (
                          <Icon className="w-3 h-3" />
                        )}
                      </div>

                      {/* Step Info */}
                      <div className="flex-1 -mt-0.5">
                        <div className="flex items-center justify-between">
                          <h5
                            className={`text-xs font-bold ${
                              isCurrent ? 'text-indigo-950 font-black' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                            }`}
                          >
                            {st.title}
                          </h5>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              isCurrent
                                ? 'bg-indigo-100 text-indigo-800 font-bold'
                                : isCompleted
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {st.date}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            isCurrent ? 'text-slate-700 font-medium' : 'text-slate-500'
                          }`}
                        >
                          {st.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items Summary in Tracking View */}
            <div className="border-t border-slate-100 pt-4">
              <h5 className="text-xs font-bold text-slate-800 mb-2">
                Ambientes Incluidos en la Orden:
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {orderItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2 bg-slate-50 rounded-lg border border-slate-200/80 text-xs flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{item.ambiente}</span>
                      <span className="text-[10px] text-slate-500 block">
                        {item.tipo_producto.toUpperCase()} • {item.detalle_tecnico.ancho_mm}×{item.detalle_tecnico.alto_mm}mm
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      En regla
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cerrar
          </button>

          <button
            type="button"
            onClick={handleCopyTrackingLink}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Compartir Tracking al Cliente</span>
          </button>
        </div>
      </div>
    </div>
  );
};
