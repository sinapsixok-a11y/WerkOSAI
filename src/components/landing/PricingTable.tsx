/**
 * @license
 * WerkOS v1.4 - Tabla Comparativa de Planes y Precios Reestructurada
 * Planes: Starter (Medición & Taller), Pro (Cerebro Logístico & Flotas) y Premium (Máquina de Ventas 24/7)
 */

import React, { useState } from 'react';
import {
  Check,
  Star,
  ArrowRight,
  Shield,
  Zap,
  Sparkles,
  Bot,
  Truck,
  Smartphone,
  CheckCircle2,
  Clock,
  Radio,
  Lock,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface PricingTableProps {
  onOpenRegister: (planId?: PlanTierId) => void;
}

interface TierPlan {
  id: PlanTierId;
  name: string;
  subtitle: string;
  description: string;
  monthlyPriceUsd: number;
  monthlyPriceArs: number;
  annualPriceUsd: number;
  annualPriceArs: number;
  isPopular?: boolean;
  badge?: string;
  ctaText: string;
  features: {
    highlight?: boolean;
    text: string;
  }[];
}

const PRICING_TIERS: TierPlan[] = [
  {
    id: 'starter',
    name: 'PLAN STARTER',
    subtitle: 'Medición & Taller',
    description: 'Para negocios que buscan digitalizarse y eliminar el papel por completo.',
    monthlyPriceUsd: 49,
    monthlyPriceArs: 49000,
    annualPriceUsd: 39,
    annualPriceArs: 39000,
    isPopular: false,
    ctaText: 'Probar Plan Starter 14 Días',
    features: [
      { text: 'App Móvil con Bluetooth Bosch (GLM) y Leica' },
      { text: 'Fotos con Cotas IA y Detección de Mochetas' },
      { text: 'Control de Taller, Fichas de Corte y Remitos con Firma' },
      { text: 'Ficha 360° en ERP y Presupuestos Instantáneos' },
      { text: 'Hasta 2 usuarios simultáneos y 1 vehículo' },
      { text: 'Exportación de PDFs con Logo y Marca Propia' },
    ],
  },
  {
    id: 'pro',
    name: 'PLAN PRO',
    subtitle: 'Cerebro Logístico & Flotas',
    description: 'Para empresas con cuadrillas en calle que buscan control total y puntualidad.',
    monthlyPriceUsd: 99,
    monthlyPriceArs: 99000,
    annualPriceUsd: 79,
    annualPriceArs: 79000,
    isPopular: false,
    ctaText: 'Probar Plan Pro 14 Días',
    features: [
      { highlight: true, text: 'Todo lo incluido en Plan Starter' },
      { text: 'Tracking de Pedidos para Cliente en tiempo real (Estilo Uber)' },
      { text: 'Telemetría Hardware GPS de Flotas (Teltonika / Traccar / OBD-II)' },
      { text: 'Auto Check-in Geocercado (50m) en Obras de Clientes' },
      { text: 'Rendición Rápida de Combustible y Cálculo L/100km' },
      { text: 'Detección de Multas, VTV y Legajo Vehicular Digital' },
      { text: 'Usuarios y Operarios Ilimitados + 5 Vehículos GPS' },
    ],
  },
  {
    id: 'premium',
    name: 'PLAN PREMIUM',
    subtitle: 'Máquina de Ventas 24/7 & Multi-Sucursal',
    description: 'Para cortinerías que quieren escalar su facturación sin límites día y noche.',
    monthlyPriceUsd: 199,
    monthlyPriceArs: 199000,
    annualPriceUsd: 159,
    annualPriceArs: 159000,
    isPopular: true,
    badge: 'MÁS POPULAR • MÁXIMA RENTABILIDAD',
    ctaText: 'Probar Plan Premium Gratis por 14 Días',
    features: [
      { highlight: true, text: 'Todo lo incluido en Plan Pro' },
      { highlight: true, text: 'Captación Omnicanal de Leads (Meta Lead Ads, Instagram DMs & WhatsApp Bot)' },
      { highlight: true, text: 'Marketplace de Integraciones Completo (Bosch BLE, Hikvision, Traccar, AFIP y E-Com)' },
      { highlight: true, text: 'Control de Acceso Biométrico y Presentismo (Hikvision ISAPI Ready)' },
      { highlight: true, text: 'Bot IA Vendedor 24/7 por WhatsApp (Cotizador de Vanos + Cross-Selling)' },
      { highlight: true, text: 'Enrutado Geográfico Inteligente de Prospectos a Sucursales' },
      { highlight: true, text: 'Cobro y Facturación Inmediata en Campo con Enlace QR' },
      { text: 'Stream facial en vivo, liquidación automática de horas y habilitación de cuadrillas' },
      { highlight: true, text: 'Conector E-Commerce (Mercado Shops & Tiendanube)' },
      { text: 'Multi-sucursal, Multi-depósito y Asignación de Comisiones' },
      { text: 'Vehículos GPS Ilimitados y Onboarding VIP Dedicado' },
    ],
  },
];

export const PricingTable: React.FC<PricingTableProps> = ({ onOpenRegister }) => {
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'anual'>('mensual');

  return (
    <section id="precios" className="py-20 bg-white border-b border-slate-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-bold text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>INVERSIÓN CLARA Y ESCALABLE V1.4</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Elige el plan ideal para el momento de tu empresa
          </h2>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Sin contratos forzados ni letra chica. Todos los planes incluyen 14 días de prueba gratuita completa con soporte para puesta en marcha.
          </p>

          {/* Monthly / Annual Toggle */}
          <div className="flex items-center justify-center gap-3 pt-3">
            <span
              className={`text-xs font-bold cursor-pointer ${
                billingCycle === 'mensual' ? 'text-slate-950 font-black' : 'text-slate-400'
              }`}
              onClick={() => setBillingCycle('mensual')}
            >
              Pago Mensual
            </span>

            <button
              type="button"
              onClick={() => setBillingCycle(billingCycle === 'mensual' ? 'anual' : 'mensual')}
              className="w-12 h-6 rounded-full bg-slate-200 p-1 transition-colors relative cursor-pointer focus:outline-hidden"
              aria-label="Alternar ciclo de facturación mensual o anual"
            >
              <div
                className={`w-4 h-4 rounded-full bg-indigo-600 transition-transform ${
                  billingCycle === 'anual' ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>

            <span
              className={`text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                billingCycle === 'anual' ? 'text-slate-950 font-black' : 'text-slate-400'
              }`}
              onClick={() => setBillingCycle('anual')}
            >
              <span>Pago Anual</span>
              <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                -20% AHORRO
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {PRICING_TIERS.map((tier) => {
            const priceUsd = billingCycle === 'anual' ? tier.annualPriceUsd : tier.monthlyPriceUsd;
            const priceArs = billingCycle === 'anual' ? tier.annualPriceArs : tier.monthlyPriceArs;

            return (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all relative ${
                  tier.isPopular
                    ? 'bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white border-2 border-indigo-500 shadow-2xl ring-4 ring-indigo-500/20 transform lg:-translate-y-2'
                    : 'bg-white text-slate-900 border border-slate-200 shadow-sm hover:border-slate-300'
                }`}
              >
                {/* Popular Ribbon */}
                {tier.isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                    <Star className="w-3.5 h-3.5 fill-slate-950" />
                    <span>{tier.badge}</span>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Plan Header */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3
                        className={`text-lg font-black tracking-tight ${
                          tier.isPopular ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {tier.name}
                      </h3>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          tier.isPopular
                            ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tier.subtitle}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-2 leading-relaxed min-h-[36px] ${
                        tier.isPopular ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {tier.description}
                    </p>
                  </div>

                  {/* Price Block */}
                  <div
                    className={`py-4 border-y ${
                      tier.isPopular ? 'border-slate-800' : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-4xl sm:text-5xl font-black tracking-tight ${
                          tier.isPopular ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        ${priceUsd}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          tier.isPopular ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        USD / mes
                      </span>
                    </div>

                    <div
                      className={`text-xs font-mono font-bold mt-1.5 ${
                        tier.isPopular ? 'text-emerald-400' : 'text-indigo-600'
                      }`}
                    >
                      o ${(priceArs).toLocaleString('es-AR')} ARS / mes
                    </div>

                    {billingCycle === 'anual' && (
                      <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                        ✓ Facturación anual (ahorras 2 meses completos)
                      </div>
                    )}
                  </div>

                  {/* Feature Bullets */}
                  <div className="space-y-3">
                    <div
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        tier.isPopular ? 'text-slate-400' : 'text-slate-400'
                      }`}
                    >
                      Lo que incluye este plan:
                    </div>

                    <ul className="space-y-2.5 text-xs">
                      {tier.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-2.5 ${
                            tier.isPopular
                              ? feat.highlight
                                ? 'text-emerald-300 font-bold'
                                : 'text-slate-300'
                              : feat.highlight
                              ? 'text-indigo-700 font-bold'
                              : 'text-slate-600'
                          }`}
                        >
                          <div
                            className={`p-0.5 rounded-full shrink-0 mt-0.5 ${
                              tier.isPopular
                                ? feat.highlight
                                  ? 'bg-emerald-400 text-slate-950'
                                  : 'bg-slate-800 text-emerald-400'
                                : feat.highlight
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          <span className="leading-snug">{feat.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Bottom CTA */}
                <div className="pt-8 mt-4">
                  <button
                    type="button"
                    onClick={() => onOpenRegister(tier.id)}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg transform hover:-translate-y-0.5 ${
                      tier.isPopular
                        ? 'bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 text-slate-950 shadow-emerald-400/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>{tier.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p
                    className={`text-center text-[10px] mt-2.5 font-medium ${
                      tier.isPopular ? 'text-slate-400' : 'text-slate-400'
                    }`}
                  >
                    Prueba de 14 días sin costo • Cancela cuando quieras
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust & Conversion Badges Strip */}
        <div className="mt-14 max-w-4xl mx-auto p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-around gap-4 text-xs font-bold text-slate-700 text-center">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span>Sin tarjeta de crédito requerida</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Clock className="w-4 h-4" />
            </div>
            <span>Configuración & Puesta en marcha en 24 horas</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#25D366]/20 text-[#128C7E]">
              <Bot className="w-4 h-4" />
            </div>
            <span>WhatsApp API Ready & Oficial</span>
          </div>
        </div>
      </div>
    </section>
  );
};
