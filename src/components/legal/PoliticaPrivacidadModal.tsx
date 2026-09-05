/**
 * @license
 * WerkOS v1.8 - Política de Privacidad y Tratamiento de Datos
 * Cumplimiento RGPD, Ley de Protección de Datos Personales y Meta Platform Terms
 */

import React from 'react';
import { X, Shield, Lock, EyeOff, Server, CheckCircle2 } from 'lucide-react';

interface PoliticaPrivacidadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PoliticaPrivacidadModal: React.FC<PoliticaPrivacidadModalProps> = ({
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
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Política de Privacidad y Protección de Datos</h3>
              <p className="text-xs text-slate-500">Cumplimiento RGPD, Ley 25.326 y Políticas Meta / WhatsApp</p>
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
          <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-start gap-3">
            <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950">
              <span className="font-bold block text-xs">Compromiso de Privacidad Cero-Filtraciones:</span>
              WerkOS implementa arquitectura de Seguridad a Nivel de Fila (RLS) y cifrado en tránsito (TLS 1.3) y en reposo (AES-256). Tus datos comerciales nunca se mezclan con los de otros inquilinos.
            </div>
          </div>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">1</span>
              Información que Recopilamos
            </h4>
            <p>
              Recopilamos únicamente los datos necesarios para brindar el servicio: nombre de la empresa, dirección de talleres, datos de contacto de operarios y administradores, registros de geolocalización de vehículos durante horario laboral asignado y las conversaciones gestionadas mediante el Bot de WhatsApp.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">2</span>
              Uso de la Información
            </h4>
            <p>
              La información se utiliza exclusivamente para:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-500 pl-2">
              <li>Generar cotizaciones automáticas y fichas de corte técnico.</li>
              <li>Calcular distancias y rutas de colocación para instaladores.</li>
              <li>Procesar cobros electrónicos mediante pasarelas autorizadas.</li>
              <li>Sincronizar el catálogo con WhatsApp Business Cloud API.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">3</span>
              Seguridad Bancaria y Datos de Tarjetas
            </h4>
            <p>
              WerkOS no almacena números de tarjetas de crédito ni códigos de seguridad (CVC). Toda transacción se procesa directamente a través de pasarelas certificadas con estándar PCI-DSS Nivel 1 (Google Pay, Mercado Pago, Stripe).
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center font-black">4</span>
              Derechos del Usuario (Acceso, Rectificación y Supresión)
            </h4>
            <p>
              El titular de la cuenta puede solicitar la exportación completa de sus datos o la eliminación definitiva de su cuenta y registros de base de datos en cualquier momento enviando un correo a soporte@werkos.app.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-medium">Cumplimiento Legal Internacional</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Aceptar Política de Privacidad
          </button>
        </div>
      </div>
    </div>
  );
};
