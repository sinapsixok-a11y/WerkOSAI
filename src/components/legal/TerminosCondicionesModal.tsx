/**
 * @license
 * WerkOS v1.8 - Términos y Condiciones de Servicio SaaS
 * Documento legal B2B para comercialización a fábricas y cortinerías
 */

import React from 'react';
import { X, ShieldCheck, FileText, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';

interface TerminosCondicionesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TerminosCondicionesModal: React.FC<TerminosCondicionesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Términos y Condiciones de Servicio</h3>
              <p className="text-xs text-slate-500">WerkOS Platform • Software as a Service (SaaS)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-950">
              <span className="font-bold block text-xs">Aviso Legal para Empresas y Fabricantes:</span>
              Al registrarse, suscribirse o utilizar WerkOS, la empresa cliente ("El Suscriptor") acepta íntegramente los presentes términos que rigen la relación contractual entre ambas partes.
            </div>
          </div>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">1</span>
              Objeto del Servicio
            </h4>
            <p>
              WerkOS provee una plataforma integral en la nube (SaaS) especializada en presupuestación, cálculo técnico de mermas textiles, corte y armado en taller, control de flotas vehiculares y aplicación móvil de instalación para el rubro de cortinas y cerramientos técnicos.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">2</span>
              Propiedad de los Datos y Confidencialidad Comercial
            </h4>
            <p>
              Todos los datos de clientes, cotizaciones, listas de precios mayoristas, costos de proveedores y fórmulas de corte cargados en WerkOS son de exclusiva propiedad del Suscriptor. WerkOS no comercializa, transfiere ni utiliza los datos del Suscriptor para ningún fin ajeno al funcionamiento del software.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">3</span>
              Suscripciones, Pagos y Facturación
            </h4>
            <p>
              El servicio se factura bajo modalidad de suscripción periódica recurrente (mensual o anual) según el plan seleccionado (Starter, Pro, Premium, Factory). El Suscriptor podrá cancelar su suscripción en cualquier momento sin penalizaciones, manteniendo el acceso hasta la finalización del período ya abonado.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">4</span>
              Disponibilidad y Nivel de Servicio (SLA)
            </h4>
            <p>
              WerkOS garantiza un compromiso de disponibilidad de servicio (uptime) del 99.8% anual, respaldado por la infraestructura de alta redundancia y centros de datos de Google Cloud. Se realizan respaldos automáticos continuos de todas las bases de datos.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">5</span>
              Integraciones de Terceros (WhatsApp, Meta, Hardware)
            </h4>
            <p>
              El uso de las APIs de WhatsApp Cloud y Meta Lead Ads está sujeto a las políticas comerciales de Meta Platforms, Inc. WerkOS no es responsable por suspensiones o bloqueos originados por infracciones a las políticas antispam de Meta por parte del Suscriptor.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-medium">Última actualización: Septiembre 2026</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Entendido y Acepto
          </button>
        </div>
      </div>
    </div>
  );
};
