import React, { useState } from 'react';
import {
  X,
  Send,
  Copy,
  Check,
  MessageSquare,
  Sparkles,
  Calendar,
  PackageCheck,
  CheckCircle2,
  DollarSign,
  User,
  Phone,
  Clock,
} from 'lucide-react';
import { Pedido } from '../../types/werkos';
import {
  generateWhatsAppMessage,
  TipoPlantillaWhatsApp,
  WhatsAppTemplateData,
  werkosStore,
} from '../../services/store';

interface WhatsAppQuickModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  initialTemplate?: TipoPlantillaWhatsApp;
}

export const WhatsAppQuickModal: React.FC<WhatsAppQuickModalProps> = ({
  isOpen,
  onClose,
  pedido,
  initialTemplate = 'recordatorio_relevamiento',
}) => {
  if (!isOpen || !pedido) return null;

  const store = werkosStore.getState();
  const [selectedTemplate, setSelectedTemplate] = useState<TipoPlantillaWhatsApp>(initialTemplate);
  const [copied, setCopied] = useState(false);
  const [customText, setCustomText] = useState<string>('');
  const [isEditingCustom, setIsEditingCustom] = useState(false);

  // Format dates for WhatsApp message
  const formatDate = (isoString?: string) => {
    if (!isoString) return 'a convenir';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return 'a convenir';
      const dateStr = d.toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
      const timeStr = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      return `${dateStr} a las ${timeStr} hs`;
    } catch {
      return 'a convenir';
    }
  };

  const templateData: WhatsAppTemplateData = {
    cliente_nombre: pedido.cliente?.nombre || 'Cliente',
    telefono: pedido.cliente?.telefono || '+54 9 11 0000-0000',
    numero_orden: pedido.numero_orden,
    fecha_relevamiento_formateada: formatDate(pedido.fecha_relevamiento),
    fecha_instalacion_formateada: formatDate(pedido.fecha_instalacion_pactada),
    direccion_obra: pedido.direccion_obra || 'Domicilio acordado',
    tecnico_nombre: pedido.instalador_nombre || 'nuestro instalador especialista',
    saldo_pendiente: pedido.saldo_pendiente,
    empresa_nombre: store.empresa.nombre_comercial || 'La Casa de las Cortinas',
  };

  const defaultMsg = generateWhatsAppMessage(selectedTemplate, templateData);
  const messageBody = isEditingCustom ? customText : defaultMsg.text;

  const handleTemplateChange = (tmpl: TipoPlantillaWhatsApp) => {
    setSelectedTemplate(tmpl);
    setIsEditingCustom(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(messageBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = () => {
    // Generate clean URL
    let cleanPhone = (templateData.telefono || '').replace(/\D/g, '');
    if (cleanPhone.startsWith('15')) {
      cleanPhone = '11' + cleanPhone.slice(2);
    }
    if (!cleanPhone.startsWith('54') && cleanPhone.length >= 8) {
      cleanPhone = '549' + cleanPhone;
    }
    const finalUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageBody)}`;
    window.open(finalUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-emerald-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>Notificación WhatsApp de 1 Clic</span>
                <span className="text-xs px-2 py-0.5 bg-emerald-700/80 rounded-full font-mono">
                  {pedido.numero_orden}
                </span>
              </h2>
              <p className="text-xs text-emerald-100">
                Cliente: <strong>{pedido.cliente?.nombre}</strong> ({pedido.cliente?.telefono})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-emerald-700 text-emerald-100 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Selectors */}
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
            Seleccionar Plantilla Automática:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* 1. Recordatorio Relevamiento */}
            <button
              type="button"
              onClick={() => handleTemplateChange('recordatorio_relevamiento')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedTemplate === 'recordatorio_relevamiento'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-500'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>1. Visita Relev.</span>
              </div>
              <span className="text-[10px] text-slate-500 line-clamp-2">
                Recordatorio de fecha, horario y técnico para toma de medidas.
              </span>
            </button>

            {/* 2. Aviso Listo Depósito */}
            <button
              type="button"
              onClick={() => handleTemplateChange('aviso_listo_deposito')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedTemplate === 'aviso_listo_deposito'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-500'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                <PackageCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>2. Listo en Taller</span>
              </div>
              <span className="text-[10px] text-slate-500 line-clamp-2">
                Aviso de confección finalizada para coordinar colocación.
              </span>
            </button>

            {/* 3. Confirmación Instalación */}
            <button
              type="button"
              onClick={() => handleTemplateChange('confirmacion_instalacion')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedTemplate === 'confirmacion_instalacion'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-500'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>3. Instalación & Saldo</span>
              </div>
              <span className="text-[10px] text-slate-500 line-clamp-2">
                Día/hora pactada + aviso de saldo restante ${pedido.saldo_pendiente.toLocaleString('es-AR')}.
              </span>
            </button>
          </div>
        </div>

        {/* WhatsApp Chat Preview Area */}
        <div className="p-4 flex-1 overflow-y-auto bg-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Vista Previa del Mensaje:</span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (!isEditingCustom) {
                  setCustomText(defaultMsg.text);
                }
                setIsEditingCustom(!isEditingCustom);
              }}
              className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              {isEditingCustom ? '↺ Restaurar plantilla' : '✏️ Editar texto manualmente'}
            </button>
          </div>

          {/* WhatsApp Chat Bubble Simulation */}
          <div className="bg-[#EFEAE2] p-4 rounded-2xl border border-slate-200/80 shadow-inner">
            <div className="max-w-md ml-auto bg-[#D9FDD3] text-slate-900 p-3.5 rounded-2xl rounded-tr-xs shadow-xs text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans relative border border-[#C5E9BE]">
              {isEditingCustom ? (
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  rows={6}
                  className="w-full bg-white/80 p-2 rounded-lg border border-emerald-300 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              ) : (
                messageBody
              )}
              <div className="text-[10px] text-emerald-800 text-right mt-1 font-mono font-medium">
                {new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} ✓✓
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700 font-bold">¡Copiado al Portapapeles!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copiar Mensaje</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Abrir en WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
