import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Package,
  Wrench,
  Truck,
  ShoppingCart,
  Calendar,
  Send,
  Plus,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  Pedido,
  PedidoItem,
  CriticidadFaltante,
  CategoriaFaltanteMaterial,
  AccionSugeridaFaltante,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface RegistrarFaltanteModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  items: PedidoItem[];
  onSuccess?: () => void;
}

const PRESET_INSUMOS = [
  {
    nombre: 'Tarugos Fischer Duopower 8mm + Tornillos 1½"',
    categoria: 'tornilleria_anclaje' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 8,
    criticidad: 'bloqueante' as CriticidadFaltante,
    accion: 'compra_ferreteria_caja_chica' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Soportes de prolongación / Escuadras 10-12cm',
    categoria: 'herraje_fijacion' as CategoriaFaltanteMaterial,
    unidad: 'pares',
    cantidadDefault: 2,
    criticidad: 'bloqueante' as CriticidadFaltante,
    accion: 'despacho_moto_express' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Topes de cadena y conectores de seguridad',
    categoria: 'accesorio_terminacion' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 4,
    criticidad: 'menor' as CriticidadFaltante,
    accion: 'retirar_deposito' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Cadena metálica continua de 1.80m / 2.20m',
    categoria: 'mecanismo_motor' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 1,
    criticidad: 'parcial' as CriticidadFaltante,
    accion: 'despacho_moto_express' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Tapas embellecedoras de soporte / zócalo',
    categoria: 'accesorio_terminacion' as CategoriaFaltanteMaterial,
    unidad: 'juegos',
    cantidadDefault: 2,
    criticidad: 'menor' as CriticidadFaltante,
    accion: 'visita_remate_posterior' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Puntera retráctil con resorte de tubo 38/45mm',
    categoria: 'herraje_fijacion' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 1,
    criticidad: 'bloqueante' as CriticidadFaltante,
    accion: 'despacho_moto_express' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Control remoto Somfy multicanal / Batería CR2450',
    categoria: 'mecanismo_motor' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 1,
    criticidad: 'parcial' as CriticidadFaltante,
    accion: 'compra_ferreteria_caja_chica' as AccionSugeridaFaltante,
  },
  {
    nombre: 'Falla o mancha en paño de tela de taller',
    categoria: 'tela' as CategoriaFaltanteMaterial,
    unidad: 'unidades',
    cantidadDefault: 1,
    criticidad: 'bloqueante' as CriticidadFaltante,
    accion: 'visita_remate_posterior' as AccionSugeridaFaltante,
  },
];

export const RegistrarFaltanteModal: React.FC<RegistrarFaltanteModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
  onSuccess,
}) => {
  if (!isOpen || !pedido) return null;

  const orderItems = items.filter((i) => i.pedido_id === pedido.id);

  const [insumoNombre, setInsumoNombre] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string>('todos');
  const [categoria, setCategoria] = useState<CategoriaFaltanteMaterial>('herraje_fijacion');
  const [cantidad, setCantidad] = useState<number>(1);
  const [unidadMedida, setUnidadMedida] = useState<string>('unidades');
  const [criticidad, setCriticidad] = useState<CriticidadFaltante>('bloqueante');
  const [accionSugerida, setAccionSugerida] = useState<AccionSugeridaFaltante>('despacho_moto_express');
  const [notas, setNotas] = useState('');
  const [enviandoWhatsapp, setEnviandoWhatsapp] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleApplyPreset = (preset: typeof PRESET_INSUMOS[0]) => {
    setInsumoNombre(preset.nombre);
    setCategoria(preset.categoria);
    setUnidadMedida(preset.unidad);
    setCantidad(preset.cantidadDefault);
    setCriticidad(preset.criticidad);
    setAccionSugerida(preset.accion);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insumoNombre.trim()) return;

    const selectedItem = orderItems.find((i) => i.id === selectedItemId);
    const ambiente = selectedItemId === 'todos' ? 'Obra General' : selectedItem?.ambiente || 'Obra';

    const activeOperario = werkosStore.getActiveOperario()?.nombre || 'Técnico de Campo';

    const newFaltante = werkosStore.addFaltanteMaterialObra({
      pedido_id: pedido.id,
      pedido_numero: pedido.numero_orden,
      item_id: selectedItemId === 'todos' ? undefined : selectedItemId,
      ambiente,
      insumo_nombre: insumoNombre.trim(),
      categoria,
      cantidad_faltante: Number(cantidad) || 1,
      unidad_medida: unidadMedida,
      criticidad,
      estado: 'pendiente',
      accion_sugerida: accionSugerida,
      reportado_por: activeOperario,
      notas: notas.trim() || undefined,
    });

    setIsSuccess(true);
    if (onSuccess) onSuccess();

    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset form
      setInsumoNombre('');
      setNotas('');
      setCantidad(1);
    }, 1200);
  };

  const handleSendWhatsAppLogistics = () => {
    if (!insumoNombre.trim()) return;
    setEnviandoWhatsapp(true);

    const selectedItem = orderItems.find((i) => i.id === selectedItemId);
    const ambiente = selectedItemId === 'todos' ? 'Obra General' : selectedItem?.ambiente || 'Obra';

    const mensaje = encodeURIComponent(
      `🚨 *REPORTE DE FALTANTE CRÍTICO EN OBRA - WerkOS*\n` +
      `📦 *Orden:* ${pedido.numero_orden}\n` +
      `👤 *Cliente:* ${pedido.cliente?.nombre || 'Cliente'}\n` +
      `📍 *Dirección:* ${pedido.direccion_obra}\n` +
      `🔧 *Insumo Requerido:* ${cantidad} ${unidadMedida} de *${insumoNombre}*\n` +
      `🏠 *Ambiente:* ${ambiente}\n` +
      `⚠️ *Criticidad:* ${criticidad.toUpperCase()}\n` +
      `🛵 *Acción Solicitada:* ${accionSugerida.replace(/_/g, ' ').toUpperCase()}\n` +
      (notas ? `📝 *Detalle:* ${notas}\n` : '') +
      `👷 *Técnico:* ${werkosStore.getActiveOperario()?.nombre || 'Instalador'}`
    );

    window.open(`https://wa.me/?text=${mensaje}`, '_blank');
    setTimeout(() => setEnviandoWhatsapp(false), 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Reportar Faltante de Insumo Crítico</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-500/30">
                  {pedido.numero_orden}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Notifica a depósito y logística antes de finalizar la visita
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 text-xs text-slate-800">
          {/* Preset Buttons for Rapid Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Plantillas Rápidas de Taller (Clic para autocompletar)</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
              {PRESET_INSUMOS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="p-2 text-left bg-white hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-300 rounded-lg transition-all text-[11px] leading-snug cursor-pointer group shadow-2xs"
                >
                  <span className="font-semibold text-slate-800 group-hover:text-indigo-950 block truncate">
                    {preset.nombre}
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-indigo-700">
                    {preset.cantidadDefault} {preset.unidad} • {preset.criticidad}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            {/* Insumo Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nombre del Insumo / Pieza Faltante *
              </label>
              <input
                type="text"
                required
                value={insumoNombre}
                onChange={(e) => setInsumoNombre(e.target.value)}
                placeholder="Ej: Soportes dobles intermedios, Tarugos Fischer 8mm, Cadena..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            {/* Paño / Ambiente selector & Cantidad */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Ambiente / Paño Afectado
                </label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  <option value="todos">Obra General / Toda la instalación</option>
                  {orderItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.ambiente} ({item.detalle_tecnico.ancho_mm}×{item.detalle_tecnico.alto_mm}mm)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Cantidad
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={cantidad}
                    onChange={(e) => setCantidad(Number(e.target.value))}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-bold text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Unidad
                  </label>
                  <select
                    value={unidadMedida}
                    onChange={(e) => setUnidadMedida(e.target.value)}
                    className="w-full px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="unidades">Unidades</option>
                    <option value="pares">Pares</option>
                    <option value="juegos">Juegos</option>
                    <option value="metros">Metros</option>
                    <option value="rollos">Rollos</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Categoría & Criticidad */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Categoría de Insumo
                </label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as CategoriaFaltanteMaterial)}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  <option value="herraje_fijacion">Herraje / Soporte de Fijación</option>
                  <option value="tornilleria_anclaje">Tornillería & Anclajes (Fischer)</option>
                  <option value="mecanismo_motor">Mecanismo / Cadena / Motor</option>
                  <option value="aluminio_perfil">Tubo / Zócalo / Perfil de Aluminio</option>
                  <option value="tela">Tela / Paño de Cortina</option>
                  <option value="accesorio_terminacion">Accesorio de Terminación / Tapas</option>
                  <option value="otro">Otro Insumo</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nivel de Criticidad
                </label>
                <select
                  value={criticidad}
                  onChange={(e) => setCriticidad(e.target.value as CriticidadFaltante)}
                  className={`w-full px-2.5 py-2 border rounded-lg text-xs font-bold focus:ring-2 focus:ring-amber-500 focus:outline-hidden ${
                    criticidad === 'bloqueante'
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : criticidad === 'parcial'
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  }`}
                >
                  <option value="bloqueante">🚨 Bloqueante - Impide colgar</option>
                  <option value="parcial">⚠️ Parcial - Permite colocar provisorio</option>
                  <option value="menor">🟡 Menor - Detalle / No bloqueante</option>
                </select>
              </div>
            </div>

            {/* Acción Sugerida */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Acción Sugerida para Resolver
              </label>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setAccionSugerida('despacho_moto_express')}
                  className={`p-2 rounded-lg border text-left flex items-start gap-1.5 transition-all cursor-pointer ${
                    accionSugerida === 'despacho_moto_express'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-bold ring-1 ring-indigo-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <span>Moto Express Taller</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Despacho de urgencia</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccionSugerida('compra_ferreteria_caja_chica')}
                  className={`p-2 rounded-lg border text-left flex items-start gap-1.5 transition-all cursor-pointer ${
                    accionSugerida === 'compra_ferreteria_caja_chica'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-1 ring-emerald-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <span>Ferretería de Zona</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Compra con fondo fijo</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccionSugerida('retirar_deposito')}
                  className={`p-2 rounded-lg border text-left flex items-start gap-1.5 transition-all cursor-pointer ${
                    accionSugerida === 'retirar_deposito'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 font-bold ring-1 ring-amber-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <span>Retirar en Depósito</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Para próxima salida</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAccionSugerida('visita_remate_posterior')}
                  className={`p-2 rounded-lg border text-left flex items-start gap-1.5 transition-all cursor-pointer ${
                    accionSugerida === 'visita_remate_posterior'
                      ? 'bg-purple-50 border-purple-500 text-purple-900 font-bold ring-1 ring-purple-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
                  <div>
                    <span>Visita de Remate</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Reprogramar terminación</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Observaciones Técnicas */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Detalle Técnico / Razón del Faltante (Opcional)
              </label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={2}
                placeholder="Ej: Techo hueco requiere tornillos basculantes de 3/16. Moldura sobresale 4cm..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Success Banner */}
          {isSuccess && (
            <div className="bg-emerald-600 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>¡Faltante registrado y notificado al sistema con éxito!</span>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={handleSendWhatsAppLogistics}
              disabled={!insumoNombre.trim() || enviandoWhatsapp}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{enviandoWhatsapp ? 'Abriendo WhatsApp...' : 'Enviar Alerta WhatsApp'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!insumoNombre.trim()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Guardar Faltante</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
