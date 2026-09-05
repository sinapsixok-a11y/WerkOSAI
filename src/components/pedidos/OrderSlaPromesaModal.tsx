import React, { useState } from 'react';
import {
  X,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Send,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Info,
  Check,
} from 'lucide-react';
import { Pedido, EstadoSLAEntrega } from '../../types/werkos';
import { werkosStore, calculateSLAEntrega } from '../../services/store';

interface OrderSlaPromesaModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
}

export const OrderSlaPromesaModal: React.FC<OrderSlaPromesaModalProps> = ({
  isOpen,
  onClose,
  pedido,
}) => {
  if (!isOpen || !pedido) return null;

  const currentSLA = calculateSLAEntrega(pedido);

  const [plazoDias, setPlazoDias] = useState<number>(pedido.plazo_prometido_dias || 15);
  const [tipoPlazo, setTipoPlazo] = useState<string>(pedido.tipo_plazo_prometido || '15_dias');
  
  // Calculate default target date based on selected days
  const calculateDefaultDate = (days: number) => {
    const baseDate = pedido.creado_at ? new Date(pedido.creado_at) : new Date();
    const target = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
    return target.toISOString().split('T')[0];
  };

  const [fechaPrometida, setFechaPrometida] = useState<string>(
    pedido.fecha_prometida_entrega
      ? pedido.fecha_prometida_entrega.split('T')[0]
      : calculateDefaultDate(plazoDias)
  );

  const [motivo, setMotivo] = useState<string>(pedido.motivo_reprogramacion_entrega || '');
  const [notificarWhatsApp, setNotificarWhatsApp] = useState<boolean>(true);
  const [guardadoExito, setGuardadoExito] = useState<boolean>(false);

  const presets = [
    {
      tipo: '7_dias_express',
      dias: 7,
      label: '⚡ 7 Días Express',
      subtext: 'Blackout estándar / Stock taller',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      tipo: '15_dias',
      dias: 15,
      label: '🎯 15 Días Estándar',
      subtext: 'Promesa habitual roller & tradicional',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      tipo: '30_dias',
      dias: 30,
      label: '⚙️ 30 Días Motorizado / Lino',
      subtext: 'Motores Somfy / Confección artesanal',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      tipo: '45_dias_importado',
      dias: 45,
      label: '🚢 45 Días Importación',
      subtext: 'Telas europeas / Toldos especiales',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
  ];

  const handleSelectPreset = (p: typeof presets[0]) => {
    setPlazoDias(p.dias);
    setTipoPlazo(p.tipo);
    setFechaPrometida(calculateDefaultDate(p.dias));
  };

  const handleSave = () => {
    const isoFecha = `${fechaPrometida}T18:00:00.000Z`;

    werkosStore.updatePedidoPlazoPrometido(pedido.id, {
      plazo_prometido_dias: plazoDias,
      tipo_plazo_prometido: tipoPlazo as any,
      fecha_prometida_entrega: isoFecha,
      motivo_reprogramacion_entrega: motivo.trim() || undefined,
    });

    if (notificarWhatsApp && pedido.cliente?.telefono) {
      const clienteNombre = pedido.cliente.nombre || 'Estimado/a cliente';
      const fechaFmt = new Date(isoFecha).toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'long',
      });
      const text = `Hola ${clienteNombre}, te confirmamos desde *La Casa de las Cortinas* que la fecha comprometida de entrega para tu orden *#${pedido.numero_orden}* es para el *${fechaFmt}* (plazo acordado de ${plazoDias} días).\n\nCualquier consulta estamos a tu entera disposición.`;
      
      let cleanPhone = pedido.cliente.telefono.replace(/\D/g, '');
      if (cleanPhone.startsWith('15')) cleanPhone = '11' + cleanPhone.slice(2);
      if (!cleanPhone.startsWith('54') && cleanPhone.length >= 8) cleanPhone = '549' + cleanPhone;
      
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, '_blank');
    }

    setGuardadoExito(true);
    setTimeout(() => {
      setGuardadoExito(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Fecha de Entrega & Promesa al Cliente</h3>
              <p className="text-xs text-indigo-200">
                Orden <span className="font-semibold text-white">{pedido.numero_orden}</span> • {pedido.cliente?.nombre || 'Cliente'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Current Status Box */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            currentSLA.estado_sla === 'vencido_critico'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : currentSLA.estado_sla === 'alerta_urgente'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            <div className="flex items-center space-x-3">
              {currentSLA.estado_sla === 'vencido_critico' ? (
                <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0" />
              ) : currentSLA.estado_sla === 'alerta_urgente' ? (
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">Estado de Alerta de Entrega Actual</p>
                <p className="text-sm font-bold">{currentSLA.mensaje_sla}</p>
                <p className="text-xs opacity-80">
                  Fecha prometida registrada: {currentSLA.fecha_prometida_formateada} ({currentSLA.dias_transcurridos} días transcurridos desde creación)
                </p>
              </div>
            </div>
          </div>

          {/* Quick Presets for Promised Delivery Lead-Time */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Seleccionar Plazo de Promesa al Cliente (SLA)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {presets.map((p) => {
                const isSelected = plazoDias === p.dias && tipoPlazo === p.tipo;
                return (
                  <button
                    key={p.tipo}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-sm">{p.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{p.subtext}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Lead Time & Target Date Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Días de Plazo Prometidos
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={plazoDias}
                  onChange={(e) => {
                    const d = Math.max(1, parseInt(e.target.value) || 1);
                    setPlazoDias(d);
                    setTipoPlazo('personalizado');
                    setFechaPrometida(calculateDefaultDate(d));
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium">días corridos</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Fecha Límite Exacta de Entrega
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={fechaPrometida}
                  onChange={(e) => {
                    setFechaPrometida(e.target.value);
                    setTipoPlazo('personalizado');
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Reason / Notes for Rescheduling */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Motivo o Justificación de la Promesa / Reprogramación
            </label>
            <textarea
              rows={2}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: Cliente pidió esperar terminación de pintura en obra / Tela importada en aduana / Confección especial de 6 paños..."
              className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* WhatsApp Notification Checkbox */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <input
                id="notif_wa"
                type="checkbox"
                checked={notificarWhatsApp}
                onChange={(e) => setNotificarWhatsApp(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
              />
              <label htmlFor="notif_wa" className="text-xs font-semibold text-emerald-900 cursor-pointer">
                Enviar confirmación del plazo prometido por WhatsApp al cliente ({pedido.cliente?.telefono || 'Sin teléfono'})
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={guardadoExito}
            className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            {guardadoExito ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>¡Promesa Guardada con Éxito!</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Guardar Promesa & Activar Alertas</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
