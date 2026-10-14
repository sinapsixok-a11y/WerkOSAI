/**
 * @license
 * WerkOS v1.2 - Landing Page Comercial Pública para Cortinerías, Toldos y Blanquería
 * Showcase de Telemetría de Flotas por Hardware, Experiencia 360° de Rastreo y Calculadora de ROI
 * Hereda idénticamente el sistema de diseño, paleta y tipografía del ERP WerkOS
 */

import React, { useState } from 'react';
import {
  Sparkles,
  Shield,
  Zap,
  Smartphone,
  Navigation,
  CheckCircle,
  ArrowRight,
  Bluetooth,
  Ruler,
  Layers,
  BarChart3,
  Clock,
  Coins,
  Check,
  X,
  Play,
  Pause,
  RotateCcw,
  Star,
  Users,
  ChevronRight,
  FileText,
  Lock,
  Building,
  Mail,
  Phone,
  MapPin,
  HelpCircle,
  Laptop,
  Calculator,
  TrendingUp,
  DollarSign,
  Award,
  Sliders,
  CheckCircle2,
  Truck,
  Fuel,
  Radio,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { PLANS_CATALOG } from '../../services/dbSeed';
import { PlanTierId } from '../../types/werkos';
import { SalesBotShowcase } from './SalesBotShowcase';
import { FieldInvoicingEcommerceShowcase } from './FieldInvoicingEcommerceShowcase';
import { FleetLogisticsShowcase } from './FleetLogisticsShowcase';
import { ClientExperienceShowcase } from './ClientExperienceShowcase';
import { AccessControlShowcase } from './AccessControlShowcase';
import { IntegrationsEcosystemShowcase } from './IntegrationsEcosystemShowcase';
import { OmnichannelLeadCaptureShowcase } from './OmnichannelLeadCaptureShowcase';
import { MultiRolePrivacyShowcase } from './MultiRolePrivacyShowcase';
import { RoiCalculatorSection } from './RoiCalculatorSection';
import { PricingTable } from './PricingTable';
import { TerminosCondicionesModal } from '../legal/TerminosCondicionesModal';
import { PoliticaPrivacidadModal } from '../legal/PoliticaPrivacidadModal';
import { SubscriptionCheckoutModal } from '../suscripcion/SubscriptionCheckoutModal';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenLogin: () => void;
  onOpenRegister: (planId?: PlanTierId) => void;
  onOpenFleetDemo?: () => void;
  onOpenAccessControlDemo?: () => void;
  onOpenIntegrationsDemo?: () => void;
  onOpenTrackingPortal?: (trackingId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onOpenLogin,
  onOpenRegister,
  onOpenFleetDemo,
  onOpenAccessControlDemo,
  onOpenIntegrationsDemo,
  onOpenTrackingPortal,
}) => {
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'anual'>('mensual');
  const [activeDemoStep, setActiveDemoStep] = useState<number>(1);
  const [demoPlaying, setDemoPlaying] = useState<boolean>(true);
  const [laserReading, setLaserReading] = useState<number>(2450);

  // Legal & Subscription Checkout modals
  const [showCheckoutModal, setShowCheckoutModal] = useState<boolean>(false);
  const [checkoutPlanId, setCheckoutPlanId] = useState<PlanTierId>('pro');
  const [showTerminosModal, setShowTerminosModal] = useState<boolean>(false);
  const [showPrivacidadModal, setShowPrivacidadModal] = useState<boolean>(false);

  const handleOpenPlanCheckout = (planId?: PlanTierId) => {
    setCheckoutPlanId(planId || 'pro');
    setShowCheckoutModal(true);
  };

  // Auto-cycle demo steps
  React.useEffect(() => {
    if (!demoPlaying) return;
    const interval = setInterval(() => {
      setActiveDemoStep((prev) => (prev % 3) + 1);
    }, 4500);
    return () => clearInterval(interval);
  }, [demoPlaying]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* ==================================================================== */}
      {/* TOP NAVIGATION BAR */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo with exact TopBar Avatar */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-lg shadow-sm shadow-indigo-600/30">
              W
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-tight text-slate-900 leading-tight">
                  WerkOS
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  v1.8 Multirrol & Privacidad RLS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                ERP Cortinerías, Hardware Bosch/Hikvision, Meta Lead Ads, Privacidad de Costos y Bot 24/7
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-3.5 text-xs font-bold text-slate-600">
            <a href="#leads-omnicanal" className="hover:text-pink-600 transition-colors flex items-center gap-1.5 text-pink-700">
              <span>Leads Meta</span>
              <span className="px-1.5 py-0.2 rounded bg-pink-100 text-pink-700 text-[9px] font-black uppercase">
                v1.7
              </span>
            </a>
            <a href="#ecosistema" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
              <span>Ecosistema HW/SW</span>
            </a>
            <a href="#bot-vendedor" className="hover:text-emerald-600 transition-colors flex items-center gap-1.5">
              <span>Bot IA 24/7</span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
                IA
              </span>
            </a>
            <a href="#innovacion-campo" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
              <span>Facturación & E-Com</span>
            </a>
            <a href="#biometria" className="hover:text-indigo-400 transition-colors flex items-center gap-1.5">
              <span>Biometría</span>
            </a>
            <a href="#cerebro-logistico" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
              <span>Flotas & GPS</span>
            </a>
            <a href="#experiencia-cliente" className="hover:text-indigo-600 transition-colors flex items-center gap-1.5">
              <span>Portal 360°</span>
            </a>
            <a href="#demo" className="hover:text-indigo-600 transition-colors">
              Demo 30s
            </a>
            <a href="#calculadora" className="hover:text-indigo-600 transition-colors flex items-center gap-1">
              <span>Calculadora ROI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </a>
            <a href="#precios" className="hover:text-indigo-600 transition-colors">
              Planes
            </a>
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-sm transition-all cursor-pointer transform hover:-translate-y-0.5"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Ingresar</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenRegister('premium')}
              className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/25 transition-all cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>Prueba Gratis 14 Días</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
      {/* ==================================================================== */}
      {/* HERO SECTION */}
      {/* ==================================================================== */}
      <section className="relative pt-12 pb-16 lg:pb-24 overflow-hidden border-b border-slate-200/60 bg-gradient-to-b from-white via-slate-50 to-slate-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            {/* Top Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-bold text-emerald-800 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>NUEVO V1.4 • Bot WhatsApp 24/7 con Cross-Selling + Facturación al Instante en Obra</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight">
              El ERP que cotiza por WhatsApp, factura en obra y{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600">
                controla tu fábrica de cortinas.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
              Responde presupuestos en segundos con IA, cobra la seña en el living del cliente, corta paños sin papel y rastrea camionetas con telemetría de hardware GPS.
            </p>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenRegister('premium')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>Probar Plan Premium Gratis por 14 Días</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenFleetDemo || onEnterApp}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
              >
                <Truck className="w-4 h-4 text-indigo-600" />
                <span>Ver Demostración en Vivo</span>
              </button>
            </div>

            {/* Trust Proof Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Sin tarjeta de crédito requerida</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Configuración en 24 horas</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp API Ready & Homologado</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 0. NEW V1.7 HIGHLIGHT: CAPTACIÓN OMNICANAL DE LEADS & META ADS       */}
      {/* ==================================================================== */}
      <div id="leads-omnicanal">
        <OmnichannelLeadCaptureShowcase
          onOpenRegister={() => onOpenRegister('premium')}
          onEnterApp={onEnterApp}
        />
      </div>

      {/* ==================================================================== */}
      {/* 0.1 NEW V1.6 HIGHLIGHT: UN ECOSISTEMA ABIERTO Y CONECTADO            */}
      {/* ==================================================================== */}
      <div id="ecosistema">
        <IntegrationsEcosystemShowcase
          onOpenRegister={() => onOpenRegister('premium')}
          onOpenIntegrationsDemo={onOpenIntegrationsDemo}
        />
      </div>

      {/* ==================================================================== */}
      {/* 1. NEW HIGHLIGHT: BOT IA VENDEDOR 24/7 (WHATSAPP MAESTRO) */}
      {/* ==================================================================== */}
      <SalesBotShowcase
        onOpenRegister={onOpenRegister}
      />

      {/* ==================================================================== */}
      {/* 2. NEW HIGHLIGHT: COBRO Y FACTURACIÓN EN CAMPO + E-COMMERCE READY */}
      {/* ==================================================================== */}
      <FieldInvoicingEcommerceShowcase
        onOpenRegister={onOpenRegister}
      />

      {/* ==================================================================== */}
      {/* 3. NEW HIGHLIGHT: CONTROL DE ACCESO BIOMÉTRICO (HIKVISION ISAPI) */}
      {/* ==================================================================== */}
      <AccessControlShowcase
        onOpenRegister={onOpenRegister}
        onOpenAccessControlDemo={onOpenAccessControlDemo}
      />

      {/* ==================================================================== */}
      {/* 3.1 NEW V1.8 HIGHLIGHT: PERMISOS MULTIRROL Y PRIVACIDAD FINANCIERA   */}
      {/* ==================================================================== */}
      <MultiRolePrivacyShowcase
        onOpenRegister={() => onOpenRegister('pro')}
        onEnterApp={onEnterApp}
      />

      {/* ==================================================================== */}
      {/* 1. NEW SECTION: CEREBRO LOGÍSTICO Y CONTROL DE FLOTAS */}
      {/* ==================================================================== */}
      <FleetLogisticsShowcase
        onOpenFleetDemo={onOpenFleetDemo || onEnterApp}
        onOpenRegister={() => onOpenRegister('pro')}
      />

      {/* ==================================================================== */}
      {/* 2. NEW SECTION: IMPACTO EN EL CLIENTE FINAL - ESTILO AMAZON / UBER */}
      {/* ==================================================================== */}
      <ClientExperienceShowcase
        onOpenTrackingPortal={onOpenTrackingPortal}
        onOpenRegister={() => onOpenRegister('pro')}
      />

      {/* ==================================================================== */}
      {/* 3. INTERACTIVE 30-SECOND DEMO (BLE + AI Mermas + Cotizador) */}
      {/* ==================================================================== */}
      <section id="demo" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Demostración Interactiva de 30 Segundos
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              De la medición en obra al corte en taller sin tocar un solo papel
            </h2>
            <p className="text-slate-500 text-sm">
              Observa cómo interactúa el distanciómetro láser Bluetooth con el motor inteligente de mermas y confección.
            </p>
          </div>

          {/* Interactive Demo Player Mockup */}
          <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5">
            {/* Step Navigation Pill Selector */}
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setActiveDemoStep(1);
                  setDemoPlaying(false);
                }}
                className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeDemoStep === 1
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Bluetooth className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">1. Medición BLE Bosch</span>
                <span className="sm:hidden">1. BLE</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveDemoStep(2);
                  setDemoPlaying(false);
                }}
                className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeDemoStep === 2
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">2. Botón Mágico AI</span>
                <span className="sm:hidden">2. AI Mermas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveDemoStep(3);
                  setDemoPlaying(false);
                }}
                className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeDemoStep === 3
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">3. Presupuesto & Seña QR</span>
                <span className="sm:hidden">3. Seña QR</span>
              </button>
            </div>

            {/* Demo Screen Stage */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 min-h-[300px] flex flex-col justify-between relative overflow-hidden">
              {/* Step 1: Laser BLE */}
              {activeDemoStep === 1 && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-xs font-mono font-bold text-emerald-700">
                        CONECTADO BLE: Bosch GLM 50-27 C
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">Ambiente: Living Principal</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-2xs">
                      <div className="text-[11px] uppercase font-bold text-slate-400">Lectura Láser Directa</div>
                      <div className="text-4xl font-mono font-black text-indigo-600 tracking-tight">
                        {laserReading.toLocaleString('es-AR')} mm
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                        <Ruler className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Ancho transferido al milímetro en 0.2s</span>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setLaserReading(2450)}
                          className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold border transition-colors ${
                            laserReading === 2450 ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          2.450 mm
                        </button>
                        <button
                          type="button"
                          onClick={() => setLaserReading(1820)}
                          className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold border transition-colors ${
                            laserReading === 1820 ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          1.820 mm
                        </button>
                        <button
                          type="button"
                          onClick={() => setLaserReading(3100)}
                          className={`px-2.5 py-1 text-xs rounded-lg font-mono font-bold border transition-colors ${
                            laserReading === 3100 ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          3.100 mm
                        </button>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-600 shadow-2xs">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>Cero Errores de Transcripción</span>
                      </div>
                      <p className="text-slate-500 leading-relaxed">
                        El instalador no anota en libretas ni papeles sueltos. Las cotas viajan directo desde el distanciómetro a la ficha técnica digital con fotos del vano.
                      </p>
                      <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-mono font-bold">
                        ✓ Tolerancia de corte calibrada: +/- 1 mm
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: AI Magic Button */}
              {activeDemoStep === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-bold text-indigo-700">
                        Motor de Mermas & Confección WerkOS AI
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">Blackout White 3000 + Sunscreen 5%</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Adición de Ancho</div>
                      <div className="text-base font-mono font-bold text-slate-900 mt-1">+100 mm (50+50)</div>
                      <p className="text-[11px] text-slate-500 mt-1">Cubre luz lateral para evitar filtraciones solares.</p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Tubo & Reducción</div>
                      <div className="text-base font-mono font-bold text-indigo-600 mt-1">Tubo Alum. Ø41mm</div>
                      <p className="text-[11px] text-slate-500 mt-1">Descuento de mecanismos: -35 mm de tela exactos.</p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Caída & Sentido</div>
                      <div className="text-base font-mono font-bold text-emerald-600 mt-1">Caída por detrás</div>
                      <p className="text-[11px] text-slate-500 mt-1">Evita choque con picaportes de carpintería.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Instant Quote & QR Deposit */}
              {activeDemoStep === 3 && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-emerald-700">
                        Cierre Comercial Inmediato en la Misma Visita
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">COT-2026-0520</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-2xs">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Presupuesto Formal (4 vanos):</span>
                        <span className="font-mono font-bold text-slate-900">$485.000 ARS</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-emerald-700 font-semibold">
                        <span>Seña 50% para congelar precio:</span>
                        <span className="font-mono font-bold">$242.500 ARS</span>
                      </div>
                      <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-700 font-medium">
                        📲 Enlace de WhatsApp generado con PDF y link de pago automático.
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs shadow-2xs">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        <span>SLA de Entrega Prometido</span>
                      </div>
                      <p className="text-slate-500 leading-relaxed">
                        El sistema valida stock de rollos y asigna fecha compromiso: <strong>15 días hábiles</strong> con portal de seguimiento online para el cliente.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Player Bottom Control */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => setDemoPlaying(!demoPlaying)}
                  className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors font-medium cursor-pointer"
                >
                  {demoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar animación</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Reanudar reproducción automática</span>
                    </>
                  )}
                </button>
                <div className="flex items-center gap-2 font-bold text-slate-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Paso {activeDemoStep} de 3</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. UPDATED ROI CALCULATOR (With Fleet & Logistics Costs) */}
      {/* ==================================================================== */}
      <RoiCalculatorSection onOpenRegister={onOpenRegister} />

      {/* ==================================================================== */}
      {/* 5. FEATURES MATRIX */}
      {/* ==================================================================== */}
      <section id="caracteristicas" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-2 mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Centro de Comando Integral V1.2
            </span>
            <h2 className="text-3xl font-bold text-slate-900">
              Diseñado exclusivamente para el rubro de cortinas y toldos
            </h2>
            <p className="text-slate-500 text-sm">
              Elimina los dolores de cabeza de anotar vanos en papeles, desperdiciar rollos de tela y coordinar cuadrillas a ciegas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-indigo-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-2xs">
                <Bluetooth className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Medición Láser BLE & Modo Sol</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Conexión nativa con Bosch y Leica. Interfaz de alto contraste para trabajar bajo luz solar directa en balcones y jardines.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-indigo-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shadow-2xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Visión AI & Botón Mágico de Mermas</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Detecta mochetas, obstáculos y calcula anchos con holgura de seguridad para roller, romanas, tradicionales y toldos.
              </p>
            </div>

            {/* Feature 3: Hardware GPS Flotas */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-emerald-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shadow-2xs">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Telemetría de Flotas por Hardware</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Rastreo con dispositivos Teltonika/Traccar, auto check-in geocercado de 50m en obras y control estricto de combustible (L/100km).
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-indigo-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shadow-2xs">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Kardex de Rollos & Telas por SKU</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Control estricto de metros disponibles, retazos aprovechables y generación automática de órdenes de compra al proveedor.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-indigo-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shadow-2xs">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Portal Público de Rastreo para Clientes</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Tus clientes consultan en vivo si su pedido está en confección o en camino, reduciendo consultas telefónicas un 70%.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 hover:border-indigo-300 hover:shadow-md transition-all shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shadow-2xs">
                <Coins className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Caja, Señas QR & Búsqueda 360°</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Cobranza en obra con firma digital, arqueos de caja y spotlight search instantáneo con ⌘K para recepción.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 6. SOCIAL PROOF & TESTIMONIALS */}
      {/* ==================================================================== */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Testimonios Reales</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Lo que dicen los dueños de talleres</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Antes perdíamos 2 o 3 paños de blackout por semana por cotas mal leídas. Desde que conectamos el Bosch con WerkOS, los errores de corte bajaron a cero."
              </p>
              <div className="pt-2 border-t border-slate-100">
                <div className="font-bold text-xs text-slate-900">Martín Benítez</div>
                <div className="text-[11px] text-slate-400">La Casa de las Cortinas (Córdoba)</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "El portal de seguimiento que enviamos por WhatsApp a los clientes nos ahorró 3 horas diarias de llamados. Los clientes quedan fascinados viendo la camioneta llegar."
              </p>
              <div className="pt-2 border-t border-slate-100">
                <div className="font-bold text-xs text-slate-900">Valeria Rossi</div>
                <div className="text-[11px] text-slate-400">DecoRoller Nordelta</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Conectar los GPS Teltonika a las 4 camionetas nos bajó un 15% el gasto de combustible mensual. La geocerca de auto check-in valida las instalaciones al instante."
              </p>
              <div className="pt-2 border-t border-slate-100">
                <div className="font-bold text-xs text-slate-900">Carlos G. Morales</div>
                <div className="text-[11px] text-slate-400">Toldos & Cerramientos San Isidro</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 7. PRICING TABLE (V1.8 TIERED PLANS: STARTER, PRO, PREMIUM, FACTORY) */}
      {/* ==================================================================== */}
      <PricingTable onOpenRegister={handleOpenPlanCheckout} />

      {/* ==================================================================== */}
      {/* 8. FAQ SECTION */}
      {/* ==================================================================== */}
      <section id="faq" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Preguntas Frecuentes</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">¿Tienes dudas sobre WerkOS v1.4?</h2>
          </div>

          <div className="space-y-3">
            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs">
              <h4 className="text-sm font-bold text-slate-900">¿Cómo funciona el Bot IA Vendedor 24/7 de WhatsApp?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                El bot se conecta de forma oficial a la API de WhatsApp Cloud de Meta. Cuando un cliente consulta por medidas de vanos o modelos, la IA aplica las fórmulas de tu lista de precios en tiempo real, sugiere combinaciones (cross-selling) y transfiere el prospecto calificado a la sucursal o vendedor más cercano.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs">
              <h4 className="text-sm font-bold text-slate-900">¿Cómo se emiten facturas y recibos en el celular del instalador?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                La aplicación móvil de campo permite seleccionar el pedido, cobrar la seña o el saldo con código QR de Mercado Pago / transferencia, registrar la firma digital del cliente y emitir comprobante con CAE de AFIP o recibo digital enviado a su WhatsApp al instante.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs">
              <h4 className="text-sm font-bold text-slate-900">¿Cómo se integran los rastreadores GPS de las camionetas?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                WerkOS cuenta con endpoints HTTP/TCP telemáticos listos para dispositivos Teltonika (FMB920), servidores Traccar, Queclink o dispositivos OBD-II de conexión directa al puerto del auto. No requiere servidores externos.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs">
              <h4 className="text-sm font-bold text-slate-900">¿Qué distanciómetros láser Bluetooth son compatibles?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                WerkOS se conecta de forma inalámbrica mediante Web Bluetooth API con distanciómetros Bosch GLM (50-27 C, 100-25 C, 120 C) y Leica DISTO (D1, D2, X3, X4). No necesitas instalar aplicaciones de terceros.
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-2 shadow-2xs">
              <h4 className="text-sm font-bold text-slate-900">¿Puedo sincronizar mi tienda online en Tiendanube o Mercado Shops?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sí. En el Plan Premium conectas tu catálogo de productos estándar y blanquería (sábanas, almohadones, mantas, barrales). El stock se actualiza en tiempo real automáticamente con cada venta online o en taller.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 9. FINAL CTA BANNER */}
      {/* ==================================================================== */}
      <section className="py-16 bg-white relative">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 text-white shadow-xl space-y-6 border border-indigo-800">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              <span>WERKOS V1.4 • SALES BOT, FIELD INVOICING & GPS READY</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              Comienza a transformar y automatizar tu cortinería hoy
            </h2>
            <p className="text-slate-300 text-sm max-w-xl mx-auto leading-relaxed">
              Únete a más de 350 fábricas y talleres que aceleraron sus cotizaciones, eliminaron la morosidad en campo y escalaron sus ventas 24/7.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleOpenPlanCheckout('premium')}
                className="px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer transform hover:-translate-y-0.5 font-black"
              >
                Probar Plan Premium Gratis por 14 Días
              </button>
              <button
                type="button"
                onClick={onOpenFleetDemo || onEnterApp}
                className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              >
                Solicitar Demo de Flotas & Bot 24/7
              </button>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* ==================================================================== */}
      {/* 10. FOOTER */}
      {/* ==================================================================== */}
      <footer className="py-8 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white font-black text-xs">
              W
            </div>
            <span className="font-bold text-slate-800">WerkOS Platform v1.8</span>
            <span>• © 2026 WerkOS Technologies. Todos los derechos reservados.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <a href="#bot-vendedor" className="hover:text-emerald-600 transition-colors">Bot IA 24/7</a>
            <a href="#innovacion-campo" className="hover:text-indigo-600 transition-colors">Facturación</a>
            <a href="#cerebro-logistico" className="hover:text-indigo-600 transition-colors">Flotas & GPS</a>
            <a href="#experiencia-cliente" className="hover:text-indigo-600 transition-colors">Portal 360°</a>
            <a href="#permisos-privacidad" className="hover:text-emerald-600 transition-colors">Multirrol</a>
            <a href="#precios" className="hover:text-indigo-600 transition-colors">Planes</a>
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
              <span>Ingresar al Sistema</span>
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
