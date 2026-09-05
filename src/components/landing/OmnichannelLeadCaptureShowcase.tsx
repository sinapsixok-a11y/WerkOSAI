/**
 * @license
 * WerkOS v1.7 - Showcase de Captación Omnicanal de Leads & Meta Graph API
 * Destacado para planes Enterprise y Premium
 */

import React, { useState } from 'react';
import {
  Share2,
  Sparkles,
  Zap,
  MessageSquare,
  Bot,
  Ruler,
  Calendar,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Clock,
  ExternalLink,
  ChevronRight,
  Smartphone,
  Check,
  Send,
  Bluetooth,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface OmnichannelLeadCaptureShowcaseProps {
  onOpenRegister: (planId?: PlanTierId) => void;
  onEnterApp?: () => void;
}

export const OmnichannelLeadCaptureShowcase: React.FC<OmnichannelLeadCaptureShowcaseProps> = ({
  onOpenRegister,
  onEnterApp,
}) => {
  const [activeSimStage, setActiveSimStage] = useState<'formulario' | 'bot_respondio' | 'visita_agendada'>('bot_respondio');
  const [copiedToken, setCopiedToken] = useState(false);

  return (
    <section className="py-20 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-pink-600/15 via-purple-600/15 to-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-0 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-indigo-500/10 border border-pink-500/30 text-pink-400 text-xs font-black uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
            <span>Novedad v1.7 • Exclusivo en Plan Premium & Enterprise</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Captación Omnicanal de Leads & Meta Lead Ads
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Conecta tus campañas de Instagram Stories, Facebook Forms y mensajes directos. Tu Bot IA
            cotiza los vanos en menos de 15 segundos y agenda al técnico con telémetro láser Bosch de forma 100% automática.
          </p>
        </div>

        {/* 3 Core Value Pillars Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3.5 hover:border-pink-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-pink-600/20 group-hover:scale-105 transition-transform">
              <Share2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wider block">
                Meta Graph API v19
              </span>
              <h3 className="text-base font-bold text-white">
                Sincronización Instantánea de Leads
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Recepción automática por Webhook de cada prospecto que envía un formulario en Instagram Ads,
              TikTok o un mensaje por Instagram Direct sin esperas ni descargas manuales de Excel.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-[11px] font-bold text-pink-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Latencia de recepción: &lt; 2 segundos</span>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3.5 hover:border-emerald-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                Bot IA Gemini 24/7
              </span>
              <h3 className="text-base font-bold text-white">
                Cotización de Vanos en Segundos
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              El asistente inteligente responde de inmediato por WhatsApp con una cotización estimada de tela
              blackout o sunscreen según las medidas indicadas, impidiendo que el cliente busque a la competencia.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Tasa de respuesta: 12 segundos promedio</span>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3.5 hover:border-indigo-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 group-hover:scale-105 transition-transform">
              <Ruler className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                Logística & Campo
              </span>
              <h3 className="text-base font-bold text-white">
                Visita Técnica con Láser Bosch
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Al confirmar interés, el lead se convierte en un turno de medición en obra. El instalador
              concurre con distanciómetro Bosch GLM Bluetooth e inyecta las cotas definitivas a la ficha de fabricación.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-[11px] font-bold text-indigo-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Asignación automática a la cuadrilla de zona</span>
            </div>
          </div>
        </div>

        {/* Interactive Simulation Console */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-pink-400 block">
                Simulador Interactivo del Flujo Omnicanal
              </span>
              <h3 className="text-lg font-black text-white">
                Mirá cómo viaja un lead desde el anuncio hasta el taller
              </h3>
            </div>

            {/* Stepper buttons */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setActiveSimStage('formulario')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  activeSimStage === 'formulario'
                    ? 'bg-pink-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                1. Lead en Instagram
              </button>
              <button
                type="button"
                onClick={() => setActiveSimStage('bot_respondio')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  activeSimStage === 'bot_respondio'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                2. Cotización Bot IA
              </button>
              <button
                type="button"
                onClick={() => setActiveSimStage('visita_agendada')}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  activeSimStage === 'visita_agendada'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                3. Visita Láser Bosch
              </button>
            </div>
          </div>

          {/* Interactive Screen based on stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left side preview */}
            <div className="lg:col-span-5 bg-slate-950 rounded-2xl p-5 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2.5">
                <span className="flex items-center gap-1.5 text-pink-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                  Instagram Stories • Instant Form
                </span>
                <span className="font-mono">Meta Graph v19</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Cliente</span>
                  <div className="font-bold text-white">Sofía Menéndez</div>
                  <div className="text-slate-400">+54 9 11 4829-1029 (Nordelta Bahía Grande)</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Interés</span>
                  <div className="text-slate-200">3 Vanos • Cortinas Roller Dobles (Blackout + Sunscreen)</div>
                  <div className="text-pink-400 font-medium text-[11px]">
                    Campaña: &quot;Renová tu Living - Primavera 2026&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* Right side interactive workflow in WerkOS */}
            <div className="lg:col-span-7 bg-slate-950/60 rounded-2xl p-5 border border-slate-800 space-y-4">
              {activeSimStage === 'formulario' && (
                <div className="space-y-3 text-xs animate-in fade-in duration-200">
                  <div className="p-3.5 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-300 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>Lead capturado por Webhook en 1.4 segundos. Listo para automatización.</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-xs">
                    El prospecto completó el formulario en su teléfono celular. WerkOS lo registró de inmediato en la columna
                    <strong className="text-white"> &quot;Nuevo Lead&quot;</strong> del Kanban CRM y asignó automáticamente la sucursal Nordelta.
                  </p>
                </div>
              )}

              {activeSimStage === 'bot_respondio' && (
                <div className="space-y-3 text-xs animate-in fade-in duration-200">
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                    <Bot className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Bot IA disparó presupuesto interactivo a WhatsApp en 12 segundos.</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 italic text-[11px] leading-relaxed">
                    &quot;¡Hola Sofía! 👋 Vimos que completaste el formulario en Instagram. Para tus 3 vanos de cortinas dobles
                    el presupuesto preliminar es de <span className="text-emerald-400 font-bold">$485.000</span> con tela Mermet y garantía.
                    ¿Querés coordinar una visita sin cargo con telémetro láser Bosch?&quot;
                  </div>
                </div>
              )}

              {activeSimStage === 'visita_agendada' && (
                <div className="space-y-3 text-xs animate-in fade-in duration-200">
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Visita agendada para mañana 10:30 hs con Carlos Gómez (Láser Bosch BLE).</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <span className="text-slate-400 text-[10px] uppercase font-bold">Cuadrilla Asignada</span>
                      <div className="font-bold text-white">Renault Kangoo • Patente AF 892 PL</div>
                    </div>
                    <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold border border-blue-500/30 flex items-center gap-1">
                      <Bluetooth className="w-3 h-3" />
                      Bosch GLM 50 C
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                <div className="text-[11px] text-slate-400">
                  Disponible para planes <strong className="text-white">Premium & Enterprise</strong>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenRegister('premium')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-pink-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Activar Conector Meta en Mi Fábrica</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
