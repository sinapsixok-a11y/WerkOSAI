import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Check,
  User,
  FileText,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Pedido } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface OrderDatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  onSaved?: (pedidoId: string) => void;
}

export const OrderDatesModal: React.FC<OrderDatesModalProps> = ({
  isOpen,
  onClose,
  pedido,
  onSaved,
}) => {
  const store = werkosStore.getState();
  const { operarios } = store;

  const [fechaEntrada, setFechaEntrada] = useState<string>('');
  const [fechaRelevamiento, setFechaRelevamiento] = useState<string>('');
  const [fechaInstalacion, setFechaInstalacion] = useState<string>('');
  const [fechaTaller, setFechaTaller] = useState<string>('');
  const [instaladorNombre, setInstaladorNombre] = useState<string>('');
  const [notasObra, setNotasObra] = useState<string>('');
  const [plazoPrometidoDias, setPlazoPrometidoDias] = useState<number>(15);
  const [tipoPlazoPrometido, setTipoPlazoPrometido] = useState<string>('15_dias');
  const [fechaPrometidaEntrega, setFechaPrometidaEntrega] = useState<string>('');

  const toLocalInputFormat = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return '';
      const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      return localIso;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (pedido && isOpen) {
      setFechaEntrada(toLocalInputFormat(pedido.creado_at));
      setFechaRelevamiento(toLocalInputFormat(pedido.fecha_relevamiento));
      setFechaInstalacion(toLocalInputFormat(pedido.fecha_instalacion_pactada));
      setFechaTaller(toLocalInputFormat(pedido.fecha_prometida_taller));
      setInstaladorNombre(pedido.instalador_nombre || 'Carlos "Carlitos" Méndez');
      setNotasObra(pedido.notas_obra || '');
      setPlazoPrometidoDias(pedido.plazo_prometido_dias || 15);
      setTipoPlazoPrometido(pedido.tipo_plazo_prometido || '15_dias');
      setFechaPrometidaEntrega(
        pedido.fecha_prometida_entrega
          ? toLocalInputFormat(pedido.fecha_prometida_entrega)
          : ''
      );
    }
  }, [pedido, isOpen]);

  if (!isOpen || !pedido) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    werkosStore.updatePedidoFechas(pedido.id, {
      creado_at: fechaEntrada ? new Date(fechaEntrada).toISOString() : undefined,
      fecha_relevamiento: fechaRelevamiento ? new Date(fechaRelevamiento).toISOString() : undefined,
      fecha_instalacion_pactada: fechaInstalacion ? new Date(fechaInstalacion).toISOString() : undefined,
      fecha_prometida_taller: fechaTaller ? new Date(fechaTaller).toISOString() : undefined,
      instalador_nombre: instaladorNombre.trim() || undefined,
      notas_obra: notasObra.trim() || undefined,
    });

    werkosStore.updatePedidoPlazoPrometido(pedido.id, {
      plazo_prometido_dias: plazoPrometidoDias,
      tipo_plazo_prometido: tipoPlazoPrometido as any,
      fecha_prometida_entrega: fechaPrometidaEntrega ? new Date(fechaPrometidaEntrega).toISOString() : undefined,
    });

    if (onSaved) {
      onSaved(pedido.id);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-indigo-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-lg border border-indigo-500/30">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Cronograma & Fechas del Pedido</h3>
              <p className="text-xs text-indigo-200">
                {pedido.numero_orden} • {pedido.cliente?.nombre}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-indigo-300 hover:text-white rounded-lg hover:bg-indigo-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* 1. Fecha de Entrada */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>1. Fecha de Entrada / Ingreso del Pedido:</span>
              </label>
              <span className="text-[10px] text-slate-400 font-medium">Creación inicial</span>
            </div>
            <input
              type="datetime-local"
              value={fechaEntrada}
              onChange={(e) => setFechaEntrada(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* 2. Fecha y Hora de Visita para Relevamiento */}
          <div className="p-3 bg-indigo-50/60 border border-indigo-200/80 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-indigo-950 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>2. Fecha y Hora de Visita (Relevamiento / Medición):</span>
              </label>
              <span className="text-[10px] text-indigo-600 font-bold bg-indigo-100 px-1.5 py-0.2 rounded">
                Medición en Obra
              </span>
            </div>
            <input
              type="datetime-local"
              value={fechaRelevamiento}
              onChange={(e) => setFechaRelevamiento(e.target.value)}
              className="w-full bg-white border border-indigo-200 rounded-lg p-2 font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-[11px] text-indigo-700">
              Coordinada con el cliente para toma de medidas con distanciómetro láser.
            </p>
          </div>

          {/* 3. Fecha y Hora de Instalación Pactada */}
          <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-emerald-950 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>3. Fecha y Hora de Instalación en Obra:</span>
              </label>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.2 rounded">
                Montaje Final
              </span>
            </div>
            <input
              type="datetime-local"
              value={fechaInstalacion}
              onChange={(e) => setFechaInstalacion(e.target.value)}
              className="w-full bg-white border border-emerald-200 rounded-lg p-2 font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-emerald-700">
              Día y horario pactado con el cliente para colocación y prueba de cortinas/toldos.
            </p>
          </div>

          {/* 4. Promesa de Entrega al Cliente (SLA: 15 días, 30 días, etc.) */}
          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>4. Plazo de Entrega Prometido al Cliente (SLA):</span>
              </label>
              <span className="text-[10px] text-amber-800 font-bold bg-amber-200/70 px-2 py-0.5 rounded-full">
                {plazoPrometidoDias} Días
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { d: 7, l: '⚡ 7 días (Express)', t: '7_dias_express' },
                { d: 15, l: '🎯 15 días (Estándar)', t: '15_dias' },
                { d: 30, l: '⚙️ 30 días (Motorizado)', t: '30_dias' },
                { d: 45, l: '🚢 45 días (Importado)', t: '45_dias_importado' },
              ].map((opt) => (
                <button
                  key={opt.d}
                  type="button"
                  onClick={() => {
                    setPlazoPrometidoDias(opt.d);
                    setTipoPlazoPrometido(opt.t);
                    const base = fechaEntrada ? new Date(fechaEntrada) : new Date();
                    const target = new Date(base.getTime() + opt.d * 24 * 60 * 60 * 1000);
                    setFechaPrometidaEntrega(
                      new Date(target.getTime() - target.getTimezoneOffset() * 60000)
                        .toISOString()
                        .slice(0, 16)
                    );
                  }}
                  className={`p-1.5 rounded-lg border text-[11px] font-semibold text-center transition-all ${
                    plazoPrometidoDias === opt.d
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  {opt.l}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Días Corridos:</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={plazoPrometidoDias}
                  onChange={(e) => setPlazoPrometidoDias(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white border border-amber-200 rounded-md px-2 py-1 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-amber-900 mb-0.5">Fecha Límite Exacta:</label>
                <input
                  type="datetime-local"
                  value={fechaPrometidaEntrega}
                  onChange={(e) => setFechaPrometidaEntrega(e.target.value)}
                  className="w-full bg-white border border-amber-200 rounded-md px-2 py-1 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* 5. Instalador Asignado & Notas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">
                  Instalador / Medidor Asignado:
                </label>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  📲 Push FCM
                </span>
              </div>
              <select
                value={instaladorNombre}
                onChange={(e) => setInstaladorNombre(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-medium"
              >
                <option value='Carlos "Carlitos" Méndez'>Carlos "Carlitos" Méndez (Móvil Fiorino #04)</option>
                <option value="Lucas Vignolo">Lucas Vignolo (Móvil Partner #02)</option>
                <option value="Martín Gómez">Martín Gómez (Moto Express #01)</option>
                <option value="Valeria Gómez">Valeria Gómez (Ventas / Medición)</option>
                <option value="Sin Asignar">-- Sin asignar --</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1">
                Al guardar, se enviará una notificación Push al dispositivo móvil del instalador con la dirección y GPS.
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Fecha Prometida Taller (Opcional):
              </label>
              <input
                type="datetime-local"
                value={fechaTaller}
                onChange={(e) => setFechaTaller(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Notas u Observaciones de Visita / Instalación:
            </label>
            <textarea
              rows={2}
              value={notasObra}
              onChange={(e) => setNotasObra(e.target.value)}
              placeholder="Instrucciones para el instalador (dintel, escaleras, llaves de luz, etc.)"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Guardar Fechas y Horarios</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
