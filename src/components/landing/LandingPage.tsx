/**
 * @license
 * WerkOS - Landing Page Comercial para Cortinerías, Toldos y Blanquería
 * Enfocada 100% en funcionalidades productivas reales, sin simuladores.
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Coins,
  GitMerge,
  Lock,
  Package,
  Scissors,
  ShieldCheck,
  Users,
  Search,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';
import { PricingTable } from './PricingTable';
import { TerminosCondicionesModal } from '../legal/TerminosCondicionesModal';
import { PoliticaPrivacidadModal } from '../legal/PoliticaPrivacidadModal';
import { SubscriptionCheckoutModal } from '../suscripcion/SubscriptionCheckoutModal';
import { werkosStore } from '../../services/store';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenLogin: () => void;
  onOpenRegister: (planId?: PlanTierId) => void;
  onOpenFleetDemo?: () => void;
  onOpenAccessControlDemo?: () => void;
  onOpenIntegrationsDemo?: () => void;
  onOpenTrackingPortal?: (trackingId: string) => void;
}

const CORE_MODULES = [
  {
    icon: Calculator,
    title: 'Cotizador Técnico a Medida',
    description:
      'Calculá Roller, Tradicional/Plisada, Bandas Verticales, Toldos y Blanquería en milímetros, con costos de insumos, taller, comisiones de arquitectos y margen real.',
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    icon: ClipboardList,
    title: 'Pedidos & Hoja de Taller',
    description:
      'Convertí presupuestos aprobados en órdenes de producción en un clic. Generá hojas de despiece, remitos digitales y controlá cada etapa sin papeles sueltos.',
    accent: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    icon: Coins,
    title: 'Caja, Señas & Saldos en la Calle',
    description:
      'Registrá señas del 50%, anticipos y saldos con firma de operario por PIN. Visualizá al instante cuánto cobraste y qué obras tienen saldo pendiente.',
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    icon: Scissors,
    title: 'Inventario, Retazos & Nesting',
    description:
      'Controlá rollos de tela, tubos, motores y herrajes con alertas de stock mínimo, banco de retazos y optimizador de corte 1D/2D para reducir desperdicios.',
    accent: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    icon: GitMerge,
    title: 'CRM & Pipeline en 9 Etapas',
    description:
      'Centralizá clientes, arquitectos, decoradores y proveedores. Seguí cada obra desde el contacto inicial hasta la instalación final y el cobro del saldo.',
    accent: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    icon: Calendar,
    title: 'Agenda de Campo & Tracking',
    description:
      'Organizá visitas de relevamiento e instalaciones por técnico y zona. Compartí un enlace de seguimiento real por WhatsApp para que el cliente consulte su pedido.',
    accent: 'bg-rose-50 text-rose-700 border-rose-200',
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Cotizás en 2 minutos',
    desc: 'Cargás medidas en mm, tela, mecanismo o motor y comisión. El sistema calcula tu costo real y precio de venta al instante.',
  },
  {
    num: '02',
    title: 'Confirmás seña y orden',
    desc: 'Con un clic el presupuesto pasa a Pedido, se imputa la seña en Caja y el cliente recibe su número de orden.',
  },
  {
    num: '03',
    title: 'Producís sin errores',
    desc: 'El taller trabaja con la Hoja de Corte, descuenta stock y aprovecha tubos de 6m y rollos con el Optimizador de Nesting.',
  },
  {
    num: '04',
    title: 'Instálás y cobrás el saldo',
    desc: 'Agendás la colocación en el Calendario, cerrás la obra con remito y liquidás el saldo pendiente desde Caja.',
  },
];

const FAQ_ITEMS = [
  {
    q: '¿Mis clientes, precios y costos están aislados de otras cortinerías?',
    a: 'Sí. WerkOS opera con arquitectura multitenant aislada por empresa y autenticación con contraseña y token JWT. Además podés asignar roles (Dueño, Vendedor, Taller, Instalador) para proteger los costos internos.',
  },
  {
    q: '¿Cuánto tardo en empezar a usar WerkOS en mi taller?',
    a: 'Creás tu cuenta en menos de 2 minutos con 14 días de prueba gratis. Cargás tus telas y márgenes base en el cotizador y ya podés emitir presupuestos y gestionar órdenes reales el mismo día.',
  },
  {
    q: '¿Funciona para cortinas roller, tradicionales, toldos y blanquería?',
    a: 'Sí. El motor de cotización y despiece está diseñado específicamente para el rubro: roller (manual y motorizada), cortinas tradicionales/onda perfecta, bandas verticales, toldos exteriores y blanquería.',
  },
  {
    q: '¿Cómo siguen sus pedidos mis clientes finales?',
    a: 'Cada orden tiene su propio código de seguimiento. Desde el pedido podés abrir WhatsApp con el mensaje listo y tu cliente consulta el estado real de producción e instalación sin llamarte al local.',
  },
  {
    q: '¿Puedo cambiar de plan o cancelar cuando quiera?',
    a: 'Sí, sin permanencia ni contratos forzosos. Podés actualizar tu plan o dar de baja tu cuenta en cualquier momento desde Mi Plan.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onOpenLogin,
  onOpenRegister,
  onOpenTrackingPortal,
}) => {
  const [showCheckoutModal, setShowCheckoutModal] = useState<boolean>(false);
  const [checkoutPlanId, setCheckoutPlanId] = useState<PlanTierId>('pro');
  const [showTerminosModal, setShowTerminosModal] = useState<boolean>(false);
  const [showPrivacidadModal, setShowPrivacidadModal] = useState<boolean>(false);
  const [trackingLookup, setTrackingLookup] = useState<string>('');

  const handleSelectPlan = (planId?: PlanTierId) => {
    const targetPlan = planId || 'pro';
    if (werkosStore.getCurrentUser()) {
      setCheckoutPlanId(targetPlan);
      setShowCheckoutModal(true);
    } else {
      onOpenRegister(targetPlan);
    }
  };

  const handleTrackingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingLookup.trim()) return;
    onOpenTrackingPortal?.(trackingLookup.trim());
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-base shadow-sm shadow-indigo-600/30">
              W
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-slate-900 leading-tight block">
                WerkOS
              </span>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                CRM & ERP para Cortinerías y Toldos
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#funcionalidades" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
              Funcionalidades
            </a>
            <a href="#como-funciona" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
              Cómo Funciona
            </a>
            <a href="#precios" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
              Planes
            </a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
              Preguntas
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Ingresar</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenRegister('pro')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/25 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Prueba Gratis 14 Días</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="relative pt-14 pb-16 lg:pb-24 overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-slate-50 to-slate-100/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-bold text-indigo-800">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span>Plataforma SaaS Multitenant diseñada para Cortinerías, Toldos y Blanquería</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight">
                Cotizá en minutos, controlá tu taller y{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600">
                  no pierdas un peso en la calle.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
                Unificá presupuestos a medida, órdenes de producción, stock de telas, optimizador de corte, caja de señas y seguimiento de obras en un solo sistema.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenRegister('pro')}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Crear Cuenta Gratis (14 días)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-indigo-600" />
                  <span>Ingresar a mi Workspace</span>
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Sin tarjeta de crédito para probar</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Datos aislados por empresa</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Acceso desde PC, tablet o celular</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE MODULES GRID */}
        <section id="funcionalidades" className="py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-2 mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Módulos Listos para Producción
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Todo lo que necesita tu cortinería para operar con orden
              </h2>
              <p className="text-sm text-slate-500">
                Sin funciones de adorno: cada pantalla está pensada para ahorrar horas de mostrador y evitar errores de corte e instalación.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CORE_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200 hover:border-indigo-300 hover:bg-white hover:shadow-md transition-all space-y-3"
                  >
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${mod.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{mod.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4-STEP REAL WORKFLOW */}
        <section id="como-funciona" className="py-16 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Flujo de Trabajo Real
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Del presupuesto al cobro final en 4 pasos
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-3"
                >
                  <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-mono font-black text-xs border border-indigo-100">
                    PASO {step.num}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>

            {/* Public Order Tracking Lookup Box */}
            {onOpenTrackingPortal && (
              <div className="mt-12 max-w-2xl mx-auto bg-slate-900 text-white rounded-2xl p-6 shadow-lg border border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      <Package className="w-4 h-4" />
                      <span>Portal Público de Clientes</span>
                    </div>
                    <h3 className="text-base font-bold">¿Sos cliente y tenés un número de orden?</h3>
                    <p className="text-xs text-slate-400">
                      Consultá el estado real de confección e instalación de tu pedido.
                    </p>
                  </div>
                  <form onSubmit={handleTrackingSubmit} className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-48">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={trackingLookup}
                        onChange={(e) => setTrackingLookup(e.target.value)}
                        placeholder="Ej: ORD-2026-0398"
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
                    >
                      Consultar
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* PRICING TABLE */}
        <PricingTable onOpenRegister={handleSelectPlan} />

        {/* FAQ SECTION */}
        <section id="faq" className="py-16 bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Preguntas Frecuentes
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Dudas comunes sobre WerkOS
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs"
                >
                  <h4 className="text-sm font-bold text-slate-900">{item.q}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA BANNER */}
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 text-white shadow-xl space-y-6 border border-indigo-800">
              <h2 className="text-2xl sm:text-4xl font-black leading-tight">
                Empezá a ordenar tu cortinería hoy mismo
              </h2>
              <p className="text-slate-300 text-sm max-w-xl mx-auto leading-relaxed">
                Creá tu espacio de trabajo en minutos, cargá tus telas y probá el sistema completo durante 14 días sin cargo.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenRegister('pro')}
                  className="px-8 py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
                >
                  Crear Cuenta Gratis (14 días)
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
                >
                  Ya tengo cuenta • Ingresar
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-8 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white font-black text-xs">
              W
            </div>
            <span className="font-bold text-slate-800">WerkOS</span>
            <span>• © 2026 WerkOS Technologies. Todos los derechos reservados.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <a href="#funcionalidades" className="hover:text-indigo-600 transition-colors">
              Funcionalidades
            </a>
            <a href="#precios" className="hover:text-indigo-600 transition-colors">
              Planes
            </a>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setShowTerminosModal(true)}
              className="text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Términos de Servicio
            </button>
            <button
              type="button"
              onClick={() => setShowPrivacidadModal(true)}
              className="text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Política de Privacidad
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={onOpenLogin}
              className="font-bold text-slate-800 hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Lock className="w-3 h-3 text-amber-500" />
              <span>Ingresar</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MODALES LEGALES Y CHECKOUT DE SUSCRIPCIÓN */}
      <SubscriptionCheckoutModal
        isOpen={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        initialPlanId={checkoutPlanId}
        onSuccessSubscription={(_plan) => {
          onEnterApp();
        }}
      />

      <TerminosCondicionesModal
        isOpen={showTerminosModal}
        onClose={() => setShowTerminosModal(false)}
      />

      <PoliticaPrivacidadModal
        isOpen={showPrivacidadModal}
        onClose={() => setShowPrivacidadModal(false)}
      />
    </div>
  );
};
