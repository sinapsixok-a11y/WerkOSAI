/**
 * @license
 * WerkOS v1.4 - Showcase de Bot IA Vendedor 24/7 (WhatsApp Maestro)
 * Demostración Interactiva de Cotización en Vivo por Vanos + Cross-Selling + Enrutado Geográfico de Prospectos
 */

import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Sparkles,
  Bot,
  User,
  ArrowRight,
  Send,
  MapPin,
  Building2,
  TrendingUp,
  CheckCheck,
  ShieldCheck,
  Zap,
  ShoppingBag,
  RotateCcw,
  Play,
  Pause,
  PhoneCall,
  Clock,
  Coins,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface SalesBotShowcaseProps {
  onOpenRegister?: (planId?: PlanTierId) => void;
  onOpenBotConfig?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'client' | 'bot' | 'system';
  text: string;
  timestamp: string;
  badge?: string;
  isUpsell?: boolean;
  isRouting?: boolean;
}

const SCENARIOS = [
  {
    id: 'roller-blackout',
    title: 'Cotización Roller + Cross-Selling Screen',
    category: 'Cortinas Roller & Dobles',
    clientQuery: '¡Hola! Quiero cotizar una cortina roller blackout para mi living, la ventana mide 2.00 x 2.00 mts. ¿Cuánto me saldría?',
    messages: [
      {
        id: '1',
        sender: 'client' as const,
        text: '¡Hola! Quiero cotizar una cortina roller blackout para mi living, la ventana mide 2.00 x 2.00 mts. ¿Cuánto me saldría?',
        timestamp: '14:32',
      },
      {
        id: '2',
        sender: 'bot' as const,
        text: '¡Hola! Con gusto te paso el presupuesto al instante 📐✨\n\nCortina Roller Blackout Premium (2.00 x 2.00 m = 4.00 m²):\n• Tela Blackout 100% oscurecimiento (White / Gris)\n• Tubo de aluminio reforzado Ø41mm antitorsión\n• Zócalo de aluminio plano forrado y cadena metálica\n💰 Precio: $184.000 ARS (IVA inc.)',
        timestamp: '14:32',
        badge: 'Cotización Instantánea AI',
      },
      {
        id: '3',
        sender: 'bot' as const,
        text: '💡 Oportunidad Deco & Confort:\nEl 82% de nuestros clientes eligen Sistema Doble (Día & Noche) combinando este Blackout con una Sunscreen 5% para tener luz natural sin encandilar. La cortina Screen complementaria te queda en solo $112.000 adicionales.',
        timestamp: '14:33',
        badge: 'Venta Cruzada Inteligente (Cross-Selling)',
        isUpsell: true,
      },
      {
        id: '4',
        sender: 'client' as const,
        text: '¡Excelente propuesta! Me re interesa el sistema doble con la Screen 5%. Estoy en la zona de Nordelta / Tigre.',
        timestamp: '14:34',
      },
      {
        id: '5',
        sender: 'bot' as const,
        text: '🎯 ¡Excelente elección!\nPor tu ubicación en Nordelta/Tigre, he derivado tu solicitud con prioridad a nuestro Asesor Especializado de Sucursal Norte (Maximiliano Rossi).\n\nTe estará contactando por aquí en menos de 5 minutos para agendar la visita con muestrarios físicos y validar medidas con distanciómetro láser sin cargo.',
        timestamp: '14:34',
        badge: 'Enrutado Geográfico Automático',
        isRouting: true,
      },
    ],
  },
  {
    id: 'toldo-motorizado',
    title: 'Toldo Proyectante + Motor & Sensor Viento',
    category: 'Exterior & Motorización',
    clientQuery: 'Buenas tardes, necesito precio para un toldo de terraza de 4.00 m de ancho x 2.50 m de salida.',
    messages: [
      {
        id: '1',
        sender: 'client' as const,
        text: 'Buenas tardes, necesito precio para un toldo de terraza de 4.00 m de ancho x 2.50 m de salida.',
        timestamp: '16:05',
      },
      {
        id: '2',
        sender: 'bot' as const,
        text: '¡Hola! Qué buena medida para disfrutar la terraza ☀️🏖️\n\nToldo Brazo Invisible Premium (4.00 x 2.50 m = 10.00 m²):\n• Lona Acrílica Dickson 100% impermeable con protección UV\n• Brazos de aluminio con cadena de acero inoxidable y fijación reforzada\n💰 Inversión manual: $495.000 ARS',
        timestamp: '16:05',
        badge: 'Cotización Exterior',
      },
      {
        id: '3',
        sender: 'bot' as const,
        text: '⚡ Sugerencia de Motorización Somfy:\nPor el peso de la lona en 4 metros, te recomendamos el kit con Motor Tubular + Control Remoto + Sensor Automático de Viento (cierra el toldo si hay ráfagas) por $185.000 adicionales.',
        timestamp: '16:06',
        badge: 'Upselling de Automatización',
        isUpsell: true,
      },
      {
        id: '4',
        sender: 'client' as const,
        text: 'Me convence con motor y sensor. Estoy en Palermo Soho, CABA.',
        timestamp: '16:07',
      },
      {
        id: '5',
        sender: 'bot' as const,
        text: '📍 ¡Genial! Asignado a Sucursal Central Palermo. Te enviamos la ficha técnica digital y reservamos turno de relevamiento estructural para este Jueves a las 11:00 hs.',
        timestamp: '16:07',
        badge: 'Asignación Sucursal Palermo',
        isRouting: true,
      },
    ],
  },
  {
    id: 'tradicional-lino',
    title: 'Cortina Tradicional Pellizco en Lino Flamé',
    category: 'Confección Clásica',
    clientQuery: 'Hola, hacen cortinas de tela tradicional en lino? Tengo una ventana de 3.20 x 2.60 m de alto.',
    messages: [
      {
        id: '1',
        sender: 'client' as const,
        text: 'Hola, hacen cortinas de tela tradicional en lino? Tengo una ventana de 3.20 x 2.60 m de alto.',
        timestamp: '10:12',
      },
      {
        id: '2',
        sender: 'bot' as const,
        text: '¡Hola! Sí, somos especialistas en confección artesanal en taller propio 🧵🪡\n\nJuego de Cortinas Tradicionales (3.20 x 2.60 m):\n• Tela Lino Flamé / Gasa de Lino con caída pesada y dobladillo ciego\n• Fruncido Pellizco Triple a medida (factor de frunce 2.5x)\n• Riel europeo de aluminio anodizado blanco con correderas silenciosas\n💰 Total confección + riel: $265.000 ARS',
        timestamp: '10:12',
        badge: 'Cálculo de Paños & Metraje',
      },
      {
        id: '3',
        sender: 'client' as const,
        text: 'Excelente. Soy de Córdoba Capital, zona Villa Belgrano.',
        timestamp: '10:14',
      },
      {
        id: '4',
        sender: 'bot' as const,
        text: '📍 ¡Confirmado! Lead derivado al Showroom Córdoba Norte. Tu asesor asignado tiene las muestras de Lino Natural y Arena listas para coordinar la visita.',
        timestamp: '10:14',
        badge: 'Ruta Córdoba Capital',
        isRouting: true,
      },
    ],
  },
];

export const SalesBotShowcase: React.FC<SalesBotShowcaseProps> = ({
  onOpenRegister,
  onOpenBotConfig,
}) => {
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const [visibleMessageCount, setVisibleMessageCount] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isTyping, setIsTyping] = useState(false);

  const scenario = SCENARIOS[selectedScenarioIdx];

  // Auto-advance chat messages in current scenario
  useEffect(() => {
    setVisibleMessageCount(1);
    setIsTyping(true);
  }, [selectedScenarioIdx]);

  useEffect(() => {
    if (!isPlaying) return;

    if (visibleMessageCount < scenario.messages.length) {
      setIsTyping(true);
      const timer = setTimeout(() => {
        setIsTyping(false);
        setVisibleMessageCount((prev) => prev + 1);
      }, 2200);
      return () => clearTimeout(timer);
    } else {
      setIsTyping(false);
      // Loop or pause after finishing
      const loopTimer = setTimeout(() => {
        setVisibleMessageCount(1);
        setIsTyping(true);
      }, 7000);
      return () => clearTimeout(loopTimer);
    }
  }, [visibleMessageCount, scenario.messages.length, isPlaying]);

  return (
    <section id="bot-vendedor" className="py-20 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Background ambient glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold tracking-wide shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Bot className="w-4 h-4 text-emerald-400" />
            <span>NUEVO EN V1.4 • BOT IA VENDEDOR 24/7 WHATSAPP MAESTRO</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Tu mejor vendedor cotizando por WhatsApp{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">
              día y noche sin descanso.
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Nunca más pierdas un cliente por demorar en responder. La IA interpreta medidas de vanos, calcula precios con tu lista de materiales, realiza <strong className="text-white">venta cruzada automática</strong> y deriva el prospecto al vendedor o sucursal más cercana.
          </p>
        </div>

        {/* Interactive Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Live Phone Simulator (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Scenario Selector Tabs */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700/70">
              {SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSelectedScenarioIdx(idx);
                    setIsPlaying(true);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                    selectedScenarioIdx === idx
                      ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{sc.title}</span>
                </button>
              ))}
            </div>

            {/* Simulated Smartphone Screen */}
            <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl p-3 sm:p-4 shadow-2xl shadow-black/60 relative">
              {/* WhatsApp App Header */}
              <div className="bg-[#075E54] text-white p-3.5 rounded-2xl flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-emerald-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-inner">
                      W
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#075E54]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">WerkOS Sales Bot 24/7</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-400 text-slate-950">
                        IA OFICIAL
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/90 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping" />
                      <span>en línea • tiempo de respuesta: 1.2s</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-emerald-100">
                  <PhoneCall className="w-4 h-4 opacity-80" />
                  <div className="w-2 h-2 rounded-full bg-emerald-300" />
                </div>
              </div>

              {/* Chat Canvas / Messages Area */}
              <div className="bg-[#0b141a] p-4 sm:p-5 rounded-2xl my-3 min-h-[380px] max-h-[440px] overflow-y-auto space-y-3 font-sans relative border border-slate-800">
                {/* Wallpaper subtle pattern overlay */}
                <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                {/* Day Divider */}
                <div className="text-center my-2">
                  <span className="px-3 py-1 rounded-lg bg-slate-800/80 text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Hoy • Conversación en Vivo
                  </span>
                </div>

                {/* Messages Sequence */}
                {scenario.messages.slice(0, visibleMessageCount).map((msg) => {
                  const isClient = msg.sender === 'client';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isClient ? 'items-end' : 'items-start'} space-y-1 animate-fade-in`}
                    >
                      {/* Optional Badge */}
                      {msg.badge && (
                        <span
                          className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            msg.isUpsell
                              ? 'bg-amber-400 text-slate-950 shadow-xs'
                              : msg.isRouting
                              ? 'bg-indigo-400 text-slate-950 shadow-xs'
                              : 'bg-emerald-400 text-slate-950 shadow-xs'
                          }`}
                        >
                          {msg.badge}
                        </span>
                      )}

                      <div
                        className={`max-w-[88%] sm:max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-md whitespace-pre-line relative ${
                          isClient
                            ? 'bg-[#005c4b] text-emerald-50 rounded-tr-none'
                            : msg.isUpsell
                            ? 'bg-gradient-to-br from-slate-800 to-amber-950/50 text-slate-100 border border-amber-500/30 rounded-tl-none'
                            : msg.isRouting
                            ? 'bg-gradient-to-br from-slate-800 to-indigo-950/60 text-slate-100 border border-indigo-500/30 rounded-tl-none'
                            : 'bg-[#202c33] text-slate-100 rounded-tl-none'
                        }`}
                      >
                        {msg.text}

                        <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                          <span>{msg.timestamp}</span>
                          {isClient && <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#202c33] text-slate-300 text-xs w-fit rounded-tl-none border border-slate-700 animate-pulse">
                    <Bot className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                    <span className="text-[11px] font-medium">WerkOS Bot calculando cotización y cross-selling...</span>
                  </div>
                )}
              </div>

                {/* Simulation Control Bar */}
                <div className="flex items-center justify-between px-2 pt-1 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pausar' : 'Reanudar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleMessageCount(1);
                      setIsTyping(true);
                      setIsPlaying(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Reiniciar chat"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reiniciar</span>
                  </button>
                </div>

                <div className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Conector WhatsApp Cloud API Activo</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: High Impact Feature Cards (5 Cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Feature 1: Live Calculation */}
            <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 hover:border-emerald-500/50 transition-all shadow-xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">1. Cotización Instantánea por Vanos</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                El cliente escribe medidas aproximadas o exactas y la IA aplica automáticamente tu fórmula de m², holguras de corte, recargos de tubo y zócalo, entregando el precio final en menos de 2 segundos.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Reduce 45 minutos de cálculo manual por consulta</span>
              </div>
            </div>

            {/* Feature 2: Cross-Selling */}
            <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 hover:border-amber-500/50 transition-all shadow-xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">2. Venta Cruzada & Upselling Activo</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                No solo responde lo que piden: si piden Blackout ofrece el sistema doble con Sunscreen; si piden toldo manual sugiere motorización Somfy o sensores de viento. Aumenta el ticket promedio hasta un <strong>+35%</strong>.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-amber-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Conversión automática de leads dormidos</span>
              </div>
            </div>

            {/* Feature 3: Lead Routing */}
            <div className="p-6 rounded-2xl bg-slate-800/90 border border-slate-700 hover:border-indigo-500/50 transition-all shadow-xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">3. Enrutado Geográfico de Prospectos</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                El bot identifica la localidad o barrio del cliente (Nordelta, Palermo, Córdoba, etc.) y transfiere el chat y la ficha del lead en el CRM al asesor comercial o sucursal con cuadrilla disponible.
              </p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-indigo-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Multi-sucursal y asignación balanceada de comisiones</span>
              </div>
            </div>

            {/* CTA Box */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenRegister && onOpenRegister('premium')}
                className="w-full py-3.5 px-6 rounded-xl font-black text-sm bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Probar Bot Vendedor en Plan Premium</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
