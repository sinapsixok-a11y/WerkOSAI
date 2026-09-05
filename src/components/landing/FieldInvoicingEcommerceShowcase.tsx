/**
 * @license
 * WerkOS v1.4 - Bloque de Innovación: Cobro y Facturación en Campo + E-Commerce Ready
 * Destaca la Facturación Inmediata en Obra (AFIP / Señas) y Conexión Bidireccional con Tiendanube / Mercado Shops
 */

import React, { useState } from 'react';
import {
  Receipt,
  Smartphone,
  CreditCard,
  QrCode,
  Send,
  ShoppingBag,
  RefreshCw,
  Layers,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Building,
  Check,
  FileCheck,
  ExternalLink,
  PackageCheck,
  Clock,
  DollarSign,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface FieldInvoicingEcommerceShowcaseProps {
  onOpenRegister?: (planId?: PlanTierId) => void;
}

export const FieldInvoicingEcommerceShowcase: React.FC<FieldInvoicingEcommerceShowcaseProps> = ({
  onOpenRegister,
}) => {
  const [activeTab, setActiveTab] = useState<'facturacion' | 'ecommerce'>('facturacion');

  return (
    <section id="innovacion-campo" className="py-20 bg-slate-900 text-slate-100 border-b border-slate-800 relative overflow-hidden">
      {/* Background ambient decorative shapes */}
      <div className="absolute -top-24 left-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-mono font-bold tracking-wide">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>NUEVA ARQUITECTURA FINANCIERA & OMNICANAL V1.4</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Innovación en Calle:{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">
              Facturación en Obra & E-Commerce Sincronizado
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Elimina el cobro diferido y los saldos impagos. Cobra la seña o el saldo en el domicilio del cliente y vende stock de blanquería en piloto automático en tu tienda online.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* ================================================================= */}
          {/* CARD 1: COBRO Y FACTURACIÓN AL INSTANTE EN CAMPO */}
          {/* ================================================================= */}
          <div className="bg-gradient-to-b from-slate-800/90 to-slate-900/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative group hover:border-emerald-500/40 transition-all">
            <div className="space-y-6">
              {/* Header Badge & Title */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold font-mono">
                    <Receipt className="w-3.5 h-3.5" />
                    <span>FIELD INVOICING APP</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white pt-1">
                    Cobro y Facturación Inmediata en el Domicilio
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
                  <Smartphone className="w-6 h-6" />
                </div>
              </div>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Tus medidores e instaladores cobran la seña (50%) o liquidan el saldo final al terminar de colgar las cortinas desde el celular. Emisión de comprobantes fiscales AFIP o recibos con envío instantáneo a WhatsApp en 1-click.
              </p>

              {/* Interactive Phone Receipt Preview Mockup */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 font-mono text-xs">
                {/* Receipt Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold text-emerald-400">RECIBO DIGITAL #REC-2026-0482</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-sans font-bold">
                    AFIP COMPLIANT
                  </span>
                </div>

                {/* Receipt Details */}
                <div className="grid grid-cols-2 gap-3 text-slate-300">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Cliente</span>
                    <span className="font-bold text-white">Arq. Sofía Larrea</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase block">Pedido Asignado</span>
                    <span className="font-bold text-indigo-400">#ORD-2026-0398</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Concepto</span>
                    <span className="text-white">Seña 50% Roller Blackout (4 vanos)</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase block">Monto Cobrado</span>
                    <span className="text-base font-black text-emerald-400">$184.000 ARS</span>
                  </div>
                </div>

                {/* Action Strip (QR & WhatsApp 1-Click) */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 font-sans">
                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <QrCode className="w-4 h-4 text-slate-300" />
                    <span className="text-[11px]">QR Dinámico Mercado Pago / Alias</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] text-xs font-bold w-full sm:w-auto justify-center">
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviado por WhatsApp al instante</span>
                  </div>
                </div>
              </div>

              {/* Benefits Bullets */}
              <div className="space-y-2.5 pt-1 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Elimina el 100% de la morosidad y las transferencias olvidadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Genera Factura A, B o C con CAE de AFIP en segundos</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Firma digital de conformidad del cliente en la pantalla del celular</span>
                </div>
              </div>
            </div>

            {/* Bottom Tag */}
            <div className="pt-6 border-t border-slate-800 mt-6 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Disponible en Plan Premium</span>
              <button
                type="button"
                onClick={() => onOpenRegister && onOpenRegister('premium')}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Probar Facturación en Campo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ================================================================= */}
          {/* CARD 2: CONEXIÓN CON E-COMMERCE (MERCADO SHOPS & TIENDANUBE) */}
          {/* ================================================================= */}
          <div className="bg-gradient-to-b from-slate-800/90 to-slate-900/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative group hover:border-indigo-500/40 transition-all">
            <div className="space-y-6">
              {/* Header Badge & Title */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold font-mono">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>E-COMMERCE SYNCHRONIZER</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white pt-1">
                    Conexión con Tiendanube & Mercado Shops
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 shadow-lg">
                  <RefreshCw className="w-6 h-6" />
                </div>
              </div>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Vende productos estándar de stock (almohadones, sábanas, plumones, barrales y accesorios) en tu tienda online con sincronización de inventario en tiempo real, mientras WerkOS gestiona la fabricación a medida en taller.
              </p>

              {/* Dual Workflow Graphic Mockup */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 text-xs font-sans">
                {/* Two Column Bridge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Left: Custom Production */}
                  <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
                      <Layers className="w-4 h-4" />
                      <span>Producción a Medida (Taller)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Cortinas roller, tradicionales, romanas y toldos calculados por m², mermas y corte.
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold">
                      WerkOS Production Engine
                    </span>
                  </div>

                  {/* Right: Retail Stock E-Commerce */}
                  <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-teal-300 font-bold text-xs">
                      <ShoppingBag className="w-4 h-4" />
                      <span>Stock Retail & Blanquería</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Sábanas, mantas, almohadones y rieles con stock sincronizado en Tiendanube y Mercado Shops.
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[10px] font-mono font-bold">
                      Auto-Sync en Vivo 24/7
                    </span>
                  </div>
                </div>

                {/* Real-time sync ping indicator */}
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 text-slate-300">
                    <PackageCheck className="w-4 h-4 text-emerald-400" />
                    <span>Catálogo Unificado de Productos & SKUs</span>
                  </div>
                  <span className="font-mono text-emerald-400 font-bold">✓ 0% Sobrevendido</span>
                </div>
              </div>

              {/* Benefits Bullets */}
              <div className="space-y-2.5 pt-1 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Sincronización bidireccional automática de precios y stock</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Las ventas de la tienda online descuentan automáticamente del depósito</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Conexión directa vía Webhook con Mercado Libre, Tiendanube y Shopify</span>
                </div>
              </div>
            </div>

            {/* Bottom Tag */}
            <div className="pt-6 border-t border-slate-800 mt-6 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Disponible en Plan Premium</span>
              <button
                type="button"
                onClick={() => onOpenRegister && onOpenRegister('premium')}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Explorar Conector E-Commerce</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
