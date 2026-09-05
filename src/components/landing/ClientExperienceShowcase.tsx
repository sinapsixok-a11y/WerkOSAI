import React, { useState } from 'react';
import {
  Smartphone,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  PhoneCall,
  MessageSquare,
  Truck,
  Layers,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  User,
  Building,
  Calendar,
  Zap,
} from 'lucide-react';

interface ClientExperienceShowcaseProps {
  onOpenTrackingPortal?: (trackingId: string) => void;
  onOpenRegister: () => void;
}

export const ClientExperienceShowcase: React.FC<ClientExperienceShowcaseProps> = ({
  onOpenTrackingPortal,
  onOpenRegister,
}) => {
  const [activeExperienceTab, setActiveExperienceTab] = useState<'portal' | 'spotlight'>('portal');
  const [activePortalStep, setActivePortalStep] = useState<number>(4); // 4 = En Camino
  const [searchTerm, setSearchTerm] = useState<string>('Marcela');

  return (
    <section id="experiencia-cliente" className="py-20 bg-slate-50 border-b border-slate-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Fidelización & Servicio Premium</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Experiencia de Rastreo 360° Estilo Amazon / Uber para tus Clientes
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
            Transforma la ansiedad del cliente en tranquilidad absoluta. Entrega un enlace público con seguimiento en vivo por WhatsApp y empodera a tu personal de recepción para responder cualquier consulta en 3 segundos.
          </p>
        </div>

        {/* Interactive Experience Showcase Container */}
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Top Switcher Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-100/70 p-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveExperienceTab('portal')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                activeExperienceTab === 'portal'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Smartphone className="w-4 h-4 text-indigo-600" />
              <span>1. Portal Público de Rastreo (WhatsApp Link)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveExperienceTab('spotlight')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                activeExperienceTab === 'spotlight'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Search className="w-4 h-4 text-emerald-600" />
              <span>2. Búsqueda 360° en 3 Segundos (Recepción & Taller)</span>
            </button>
          </div>

          {/* TAB 1: CLIENT PUBLIC TRACKING PORTAL */}
          {activeExperienceTab === 'portal' && (
            <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Explanatory Details */}
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    Autoservicio para el comprador
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900">
                    Tu cliente sabe exactamente qué pasa con su cortina sin llamar por teléfono
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Al confirmar la seña, el cliente recibe automáticamente un mensaje de WhatsApp con un enlace único y seguro con el branding de tu negocio.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Línea de Tiempo en Tiempo Real</div>
                      <p className="text-slate-500 mt-0.5">
                        Etapas visuales claras: <em>Medición validada → Confección en corte → Control de calidad → En camioneta → Instalador en camino</em>.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <Truck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Ubicación del Instalador & ETA en Vivo</div>
                      <p className="text-slate-500 mt-0.5">
                        El día de la colocación, el cliente ve la camioneta aproximándose en un mapa con tiempo estimado de llegada en minutos.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Reducción del 70% en Consultas de Estado</div>
                      <p className="text-slate-500 mt-0.5">
                        Elimina los constantes "¿Cómo viene lo mío?" y "¿A qué hora llega el colocador?".
                      </p>
                    </div>
                  </div>
                </div>

                {onOpenTrackingPortal && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenTrackingPortal('TRK-0398-F8X')}
                      className="px-5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200 inline-flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <span>Abrir Portal de Seguimiento Real en Vivo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Phone Mockup */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-[340px] bg-slate-900 rounded-[38px] p-3 shadow-2xl border-4 border-slate-800 relative">
                  {/* Phone Speaker & Notch */}
                  <div className="w-24 h-4 bg-slate-800 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-900 mr-2" />
                    <div className="w-8 h-1 bg-slate-700 rounded-full" />
                  </div>

                  {/* Phone Screen Container */}
                  <div className="bg-slate-50 rounded-[28px] overflow-hidden text-slate-900 p-4 space-y-3.5 text-xs">
                    {/* Header inside phone */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">
                          LC
                        </div>
                        <div>
                          <div className="font-bold text-[11px] text-slate-900 leading-tight">La Casa de las Cortinas</div>
                          <div className="text-[9px] text-slate-400">Portal de Seguimiento</div>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                        ORD #0042
                      </span>
                    </div>

                    {/* Active Status Card */}
                    <div className="bg-gradient-to-tr from-indigo-900 to-indigo-800 text-white p-3.5 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          Instalador en Camino
                        </span>
                        <span className="text-[10px] font-mono text-slate-300">ETA: 18 min</span>
                      </div>
                      <div className="text-sm font-bold">Llegando a Av. Libertador 4850</div>
                      <div className="text-[10px] text-indigo-200 flex items-center gap-1">
                        <Truck className="w-3 h-3 text-indigo-300" />
                        <span>Toyota Hilux (AF-892-KL) • Conductor: Roberto P.</span>
                      </div>
                    </div>

                    {/* Timeline Tracker */}
                    <div className="space-y-2 pt-1">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Progreso del Pedido:
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                            ✓
                          </div>
                          <span className="text-[11px] text-slate-700 font-semibold">1. Medición Láser Validada</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                            ✓
                          </div>
                          <span className="text-[11px] text-slate-700 font-semibold">2. Confección & Corte de Telas</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                            ✓
                          </div>
                          <span className="text-[11px] text-slate-700 font-semibold">3. Control de Calidad en Taller</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-bold animate-pulse">
                            4
                          </div>
                          <span className="text-[11px] text-indigo-700 font-bold">4. Cuadrilla en Camino a tu Domicilio</span>
                        </div>
                      </div>
                    </div>

                    {/* Item preview */}
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold text-slate-800">4x Roller Dobles Blackout White + Sunscreen 5%</div>
                      <div className="text-[9px] text-slate-500">Mecanismos reforzados Ø41mm • Motorización Somfy</div>
                    </div>

                    {/* WhatsApp Contact Action */}
                    <div className="pt-1">
                      <div className="w-full py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-2xs">
                        <MessageSquare className="w-3 h-3" />
                        <span>Avisar al Instalador por WhatsApp</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 3-SECOND 360° SPOTLIGHT SEARCH */}
          {activeExperienceTab === 'spotlight' && (
            <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Explanatory Details */}
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                    Recepción, Atención Telefónica & Taller
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900">
                    Búsqueda 360° en 3 Segundos: Cero Clientes en Espera
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Cuando un cliente llama al local o taller, tu secretaria o recepcionista presiona <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-slate-800 font-mono text-xs font-bold">⌘K</kbd> y escribe cualquier dato: nombre, teléfono, calle o patente.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Respuesta Inmediata al Teléfono</div>
                      <p className="text-slate-500 mt-0.5">
                        <em>"Hola Sra. Marcela, veo que su pedido está en la camioneta de Roberto y llega a su casa en 14 minutos"</em> sin tener que pedirle que espere en línea.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <Layers className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Vista Unificada en 1 Pantalla</div>
                      <p className="text-slate-500 mt-0.5">
                        Muestra simultáneamente el saldo en caja, rollos de tela cortados, fotos del vano tomadas con distanciómetro láser y ubicación GPS del vehículo.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Adiós a las Carpetas de Cartón y Planillas de Papel</div>
                      <p className="text-slate-500 mt-0.5">
                        Se acabaron las búsquedas manuales entre papeles o llamadas a los gritos al taller de corte.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Interactive Spotlight Mockup */}
              <div className="lg:col-span-6">
                <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-800 space-y-4">
                  {/* Spotlight Input Box */}
                  <div className="relative">
                    <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por cliente, teléfono, orden o patente..."
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 bg-slate-700 px-1.5 py-0.5 rounded">
                      ESC para cerrar
                    </span>
                  </div>

                  {/* Instant Result Card */}
                  <div className="bg-slate-950/80 rounded-xl border border-slate-800 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                          MG
                        </div>
                        <div>
                          <div className="font-bold text-sm text-white">Marcela Gómez</div>
                          <div className="text-xs text-slate-400 flex items-center gap-2">
                            <span>+54 9 11 4982-1100</span>
                            <span>•</span>
                            <span>Av. del Libertador 4850, 4to B</span>
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
                        ACTIVO (EN CAMINO)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Orden & Saldo</div>
                        <div className="font-mono text-white font-bold mt-0.5">ORD-0042 • $485.000</div>
                        <div className="text-[10px] text-emerald-400">Seña 50% cobrada ($242.500)</div>
                      </div>

                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Instalador & Vehículo</div>
                        <div className="font-bold text-white mt-0.5">Roberto P. • Hilux AF-892</div>
                        <div className="text-[10px] text-indigo-300">Llegada estimada: 18 min</div>
                      </div>
                    </div>

                    <div className="p-2 bg-indigo-950/40 border border-indigo-800/50 rounded-lg text-[11px] text-indigo-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>Coincidencia instantánea hallada en <strong>0.04 segundos</strong>.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom CTA Banner */}
        <div className="text-center pt-10">
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-7 py-3.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all inline-flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>Activar Experiencia 360° para tus Clientes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
