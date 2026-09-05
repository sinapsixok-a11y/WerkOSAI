/**
 * @license
 * WerkOS v1.6 - Showcase Comercial: Un Ecosistema Abierto y Conectado
 * Destaca la arquitectura de integración con Bosch, Hikvision, WhatsApp, Tiendanube, Traccar, AFIP y Google.
 */

import React, { useState } from 'react';
import {
  Blocks,
  Plug,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Bluetooth,
  ScanFace,
  MessageSquare,
  ShoppingBag,
  Truck,
  Receipt,
  Cloud,
  Layers,
  Activity,
  Cpu,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface IntegrationsEcosystemShowcaseProps {
  onOpenRegister: () => void;
  onOpenIntegrationsDemo?: () => void;
}

interface PartnerCard {
  id: string;
  brand: string;
  product: string;
  category: string;
  protocolBadge: string;
  protocolColor: string;
  icon: any;
  iconBg: string;
  iconColor: string;
  headline: string;
  description: string;
  flowSteps: [string, string, string];
  keyMetric: string;
  status: string;
}

export const IntegrationsEcosystemShowcase: React.FC<IntegrationsEcosystemShowcaseProps> = ({
  onOpenRegister,
  onOpenIntegrationsDemo,
}) => {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('bosch');

  const partners: PartnerCard[] = [
    {
      id: 'bosch',
      brand: 'Bosch Professional',
      product: 'Telémetros Láser Inteligentes (GLM 50 C / 120 C)',
      category: 'Medición en Campo',
      protocolBadge: 'Bluetooth BLE 5.0 Direct',
      protocolColor: 'bg-blue-500/10 text-blue-700 border-blue-200',
      icon: Bluetooth,
      iconBg: 'bg-blue-50 border-blue-200',
      iconColor: 'text-blue-600',
      headline: 'Medición milimétrica en obra sin tocar un lápiz ni papel',
      description:
        'El instalador dispara el telémetro láser en el vano; el ancho y alto en milímetros ingresan en tiempo real al presupuesto y calculan automáticamente el corte de tela y tubo.',
      flowSteps: [
        'Disparo Láser en Obra (mm)',
        'Inyección BLE a Cotizador WerkOS',
        'Despiece de Corte Automático',
      ],
      keyMetric: '0% errores de digitación en taller',
      status: 'Conexión Nativa Web Bluetooth',
    },
    {
      id: 'hikvision',
      brand: 'Hikvision & ZKTeco',
      product: 'Terminales MinMoe & Molinetes de Taller',
      category: 'Seguridad & RRHH',
      protocolBadge: 'Hikvision ISAPI Ready',
      protocolColor: 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
      icon: ScanFace,
      iconBg: 'bg-indigo-50 border-indigo-200',
      iconColor: 'text-indigo-600',
      headline: 'Fichado facial <0.2s, presentismo y liquidación de horas',
      description:
        'Validación biométrica instantánea de operarios en molinetes. Sincroniza al instante el presentismo y habilita al colocador en la flota para salir a instalar cortinas.',
      flowSteps: [
        'Fichado Facial en MinMoe (<0.2s)',
        'Webhook ISAPI a Servidor WerkOS',
        'Habilitación de Cuadrilla & Liquidación',
      ],
      keyMetric: '100% control de puntualidad y horas extra',
      status: 'Escucha Webhook HTTP en Vivo',
    },
    {
      id: 'whatsapp',
      brand: 'WhatsApp Business API',
      product: 'Meta Cloud API Oficial & Bot IA 24/7',
      category: 'Venta & Atención',
      protocolBadge: 'Meta Cloud API v19',
      protocolColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
      icon: MessageSquare,
      iconBg: 'bg-emerald-50 border-emerald-200',
      iconColor: 'text-emerald-600',
      headline: 'Cotizador automático y seguimiento de pedidos por chat',
      description:
        'El cliente envía las medidas de su ventana por WhatsApp y recibe el presupuesto al instante con fotos de tela, cálculo de motorización y botón de pago integrado.',
      flowSteps: [
        'Mensaje de Cliente con Medidas',
        'Cálculo de Precios por Gemini IA',
        'Presupuesto con Link de Pago',
      ],
      keyMetric: '+42% tasa de conversión de prospectos',
      status: 'Webhook Bidireccional Activo',
    },
    {
      id: 'ecommerce',
      brand: 'Tiendanube & Mercado Shops',
      product: 'E-Commerce Sync & WooCommerce API',
      category: 'Canales Digitales',
      protocolBadge: 'REST API Sync',
      protocolColor: 'bg-amber-500/10 text-amber-700 border-amber-200',
      icon: ShoppingBag,
      iconBg: 'bg-amber-50 border-amber-200',
      iconColor: 'text-amber-600',
      headline: 'Inventario de telas y órdenes sincronizadas en tiempo real',
      description:
        'Cuando un cliente compra en tu tienda online, WerkOS descuenta de inmediato los metros de tela de tu stock central y genera la orden de confección en taller.',
      flowSteps: [
        'Venta Online en Tiendanube / Meli',
        'Reserva de Tela en Stock WerkOS',
        'Orden de Fabricación a Mesa de Corte',
      ],
      keyMetric: '0 quiebres de stock en temporada alta',
      status: 'Sincronización Bidireccional',
    },
    {
      id: 'traccar',
      brand: 'Traccar & Teltonika GPS',
      product: 'Dispositivos AVL & Rastreadores OBD-II',
      category: 'Logística de Flota',
      protocolBadge: 'Telemetría Satelital CANBus',
      protocolColor: 'bg-teal-500/10 text-teal-700 border-teal-200',
      icon: Truck,
      iconBg: 'bg-teal-50 border-teal-200',
      iconColor: 'text-teal-600',
      headline: 'Geocercas de obra automáticas y auditoría de combustible',
      description:
        'Telemetría en vivo cada 10 segundos. Detecta cuándo la camioneta llegó al domicilio del cliente, audita los litros de nafta y envía alertas de exceso de velocidad.',
      flowSteps: [
        'Coordenadas Satelitales GPS',
        'Detección de Entrada a Geocerca',
        'Notificación de Llegada al Comprador',
      ],
      keyMetric: '-28% consumo innecesario de combustible',
      status: 'Stream GPS cada 10s',
    },
    {
      id: 'afip',
      brand: 'AFIP / ARCA Argentina',
      product: 'Facturación Electrónica WSFE & CAE Legal',
      category: 'Fiscal & Facturación',
      protocolBadge: 'WebServices SOAP Oficial',
      protocolColor: 'bg-cyan-500/10 text-cyan-700 border-cyan-200',
      icon: Receipt,
      iconBg: 'bg-cyan-50 border-cyan-200',
      iconColor: 'text-cyan-600',
      headline: 'Facturas A, B, C y remitos legales emitidos al instante',
      description:
        'Emite comprobantes con CAE legal y código QR de AFIP desde el taller o directamente en el celular del colocador al terminar la instalación en la casa del cliente.',
      flowSteps: [
        'Cobro de Anticipo / Saldo de Obra',
        'Solicitud de CAE a Servidores AFIP',
        'Factura Legal con QR y Envío por WhatsApp',
      ],
      keyMetric: '100% cumplimiento fiscal sin demoras',
      status: 'Homologado y Producción',
    },
  ];

  const currentPartner = partners.find((p) => p.id === selectedPartnerId) || partners[0];
  const CurrentIcon = currentPartner.icon;

  return (
    <section className="py-20 bg-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Glow effects in background */}
      <div className="absolute top-0 left-1/4 -mt-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 -mb-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
            <Blocks className="w-3.5 h-3.5" />
            <span>UN ECOSISTEMA ABIERTO Y CONECTADO • V1.6</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
            WerkOS es el cerebro que conecta todo el hardware y software de tu comercio
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Sin encierros propietarios ni incompatibilidades. Conectá tus distanciómetros láser, terminales biométricos,
            flotas con GPS, canales de venta digital y facturación fiscal en una única plataforma orquestada.
          </p>
        </div>

        {/* Interactive Partner Bar (Logos & Brands Tabs) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
          {partners.map((partner) => {
            const Icon = partner.icon;
            const isSelected = partner.id === selectedPartnerId;

            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => setSelectedPartnerId(partner.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white/10 border-indigo-400/80 shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500/30'
                    : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center border ${
                      isSelected ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-700 text-slate-300 border-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">
                    {partner.brand}
                  </h4>
                  <span className="text-[10px] text-slate-400 block truncate">
                    {partner.category}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Deep Dive Spotlight Box for Selected Partner */}
        <div className="bg-slate-800/80 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl relative overflow-hidden backdrop-blur-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Col: Partner Value Proposition */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${currentPartner.protocolColor}`}>
                  {currentPartner.protocolBadge}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {currentPartner.status}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {currentPartner.headline}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {currentPartner.description}
                </p>
              </div>

              {/* Data Flow Architecture Diagram */}
              <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    Flujo de Datos Automatizado
                  </span>
                  <span className="text-emerald-400 font-mono">Latencia &lt;50ms</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {currentPartner.flowSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center gap-2 relative"
                    >
                      <span className="h-5 w-5 rounded-full bg-indigo-500/30 text-indigo-300 text-[10px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-[11px] font-medium text-slate-200 leading-tight">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Metric Callout */}
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-medium pt-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Impacto medible en fábrica: <strong>{currentPartner.keyMetric}</strong>
                </span>
              </div>
            </div>

            {/* Right Col: Interactive Hardware Simulator Preview */}
            <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-indigo-950 p-6 rounded-2xl border border-indigo-500/30 shadow-inner flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                    <CurrentIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white">{currentPartner.brand}</h5>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {currentPartner.product}
                    </span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                  ONLINE
                </span>
              </div>

              {/* Dynamic visual preview box */}
              <div className="p-4 rounded-xl bg-black/40 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-400 text-[10px]">
                  <span>INTERFACE_STATUS</span>
                  <span className="text-indigo-400">HANDSHAKE_OK</span>
                </div>
                <div className="text-slate-300 text-[11px]">
                  &gt; Sincronizando con bus de eventos WerkOS...
                </div>
                <div className="text-emerald-400 text-[11px]">
                  &gt; Evento emitido: {currentPartner.keyMetric}
                </div>
                <div className="text-slate-400 text-[10px] pt-1">
                  DRIVER: {currentPartner.protocolBadge}
                </div>
              </div>

              {/* Action buttons inside spotlight */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                {onOpenIntegrationsDemo && (
                  <button
                    type="button"
                    onClick={onOpenIntegrationsDemo}
                    className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plug className="w-3.5 h-3.5" />
                    <span>Ver en Marketplace</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer text-center"
                >
                  Probar 14 Días
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Callout & Partnership Seal */}
        <div className="mt-12 text-center space-y-4">
          <p className="text-xs text-slate-400 font-medium">
            ¿Utilizás otro fabricante de telémetros, molinetes o ERP contable?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenIntegrationsDemo || onOpenRegister}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Blocks className="w-4 h-4" />
              <span>Explorar el Marketplace de Integraciones Completo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
