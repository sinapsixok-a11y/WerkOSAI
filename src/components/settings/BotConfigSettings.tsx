/**
 * @license
 * WerkOS - Configuración de Chatbot WhatsApp 24/7 & Simulador de Conversación
 * Panel de control para auto-respuestas, derivación humana y webhook API.
 */

import React, { useState } from 'react';
import {
  MessageSquare,
  Bot,
  Settings,
  Send,
  Sparkles,
  Phone,
  Clock,
  ShieldAlert,
  Code2,
  CheckCircle2,
  Copy,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  Smartphone,
  RefreshCw,
  Search,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { botService } from '../../services/botService';
import { BotConfig, BotInteraction, TrackingAPIResponse } from '../../types/bot';
import { UpgradePlanModal } from '../suscripcion/UpgradePlanModal';
import { Lock } from 'lucide-react';

interface BotConfigSettingsProps {
  onOpenTrackingPortal?: (trackingId: string) => void;
}

export const BotConfigSettings: React.FC<BotConfigSettingsProps> = ({ onOpenTrackingPortal }) => {
  const currentEmpresaId = werkosStore.getCurrentEmpresaId();
  const [config, setConfig] = useState<BotConfig>(() => botService.getBotConfig(currentEmpresaId));
  const [interactions, setInteractions] = useState<BotInteraction[]>(() =>
    botService.getInteractions(currentEmpresaId)
  );

  // Chatbot Simulator state
  const [simPhone, setSimPhone] = useState('+54 9 11 4821-9988');
  const [simInput, setSimInput] = useState('');
  const [simChatMessages, setSimChatMessages] = useState<
    Array<{ from: 'user' | 'bot'; text: string; time: string; trackingUrl?: string; escalado?: boolean }>
  >([
    {
      from: 'bot',
      text: '👋 ¡Hola! Soy el Asistente Virtual 24/7 de La Casa de las Cortinas. ¿En qué puedo ayudarte hoy?',
      time: '14:00',
    },
  ]);
  const [simLoading, setSimLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'config' | 'simulator' | 'logs' | 'api'>('simulator');
  const [selectedWebhookPayload, setSelectedWebhookPayload] = useState<TrackingAPIResponse | null>(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const hasBotModule = werkosStore.hasModule('bot_whatsapp_24_7');

  // Handle saving config
  const handleSaveConfig = () => {
    botService.updateBotConfig(currentEmpresaId, config);
    werkosStore.addNotificacion(
      'stock_actualizado',
      'baja',
      '⚙️ Configuración de Chatbot Guardada',
      'Se actualizaron las respuestas automáticas 24/7 y reglas de escalado humano.'
    );
  };

  // Handle sending simulator message
  const handleSendSimulatorMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!simInput.trim()) return;

    const userText = simInput.trim();
    setSimInput('');

    const now = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

    setSimChatMessages((prev) => [...prev, { from: 'user', text: userText, time: now }]);
    setSimLoading(true);

    setTimeout(() => {
      const result = botService.processInboundWhatsAppMessage(simPhone, userText, currentEmpresaId);

      setSimChatMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: result.respuesta,
          time: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
          trackingUrl: result.trackingUrl,
          escalado: result.escalado,
        },
      ]);
      setInteractions(botService.getInteractions(currentEmpresaId));
      setSimLoading(false);
    }, 450);
  };

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(config.webhook_api_key || 'werkos_live_wh_k98234ab8723f');
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleGenerateSampleWebhook = () => {
    const pedidos = werkosStore.getAllPedidos();
    if (pedidos.length > 0) {
      const payload = botService.generateTrackingPayload(pedidos[0].id);
      setSelectedWebhookPayload(payload);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Locked Plan Banner if not Premium */}
      {!hasBotModule && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/60 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-400 text-slate-950 font-black">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Módulo Bot Vendedor 24/7 Exclusivo Plan Premium</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
                  FÁBRICA PRO
                </span>
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Tu plan actual no incluye respuestas automáticas ni cotizaciones de vanos por WhatsApp en vivo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsUpgradeModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md shadow-amber-400/20 flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Desbloquear en Plan Premium</span>
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold mb-2">
            <Bot className="w-3.5 h-3.5" /> MOTOR LOGÍSTICO & CHATBOT WHATSAPP 24/7
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Asistente Virtual & API de Tracking
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mt-1">
            Responde consultas de estado de pedidos, coordenadas GPS de instaladores y cotas láser automáticamente las 24 horas por WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.activo}
              onChange={(e) => {
                const updated = { ...config, activo: e.target.checked };
                setConfig(updated);
                botService.updateBotConfig(currentEmpresaId, updated);
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            <span className="ml-3 text-xs font-bold text-slate-300">
              {config.activo ? 'Bot WhatsApp ACTIVO' : 'Bot En Pausa'}
            </span>
          </label>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('simulator')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'simulator'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          Simulador WhatsApp en Vivo
        </button>

        <button
          onClick={() => setActiveSubTab('config')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'config'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          Reglas de Mensajería & Escalado
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'logs'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Historial de Interacciones ({interactions.length})
        </button>

        <button
          onClick={() => {
            setActiveSubTab('api');
            if (!selectedWebhookPayload) handleGenerateSampleWebhook();
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'api'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Code2 className="w-4 h-4" />
          Webhook API & Integraciones
        </button>
      </div>

      {/* Tab 1: Live Interactive WhatsApp Simulator */}
      {activeSubTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Phone Frame Mockup */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-md bg-slate-950 border-4 border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[620px] ring-1 ring-slate-700/50">
              {/* WhatsApp Header */}
              <div className="bg-emerald-800 px-4 py-3 text-white flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-sm text-emerald-100 border border-emerald-500/40">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold leading-tight">Asistente WerkOS</h4>
                    <span className="text-[11px] text-emerald-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                      en línea 24/7
                    </span>
                  </div>
                </div>

                <div className="text-right text-[11px] text-emerald-200">
                  <span>Simulador</span>
                </div>
              </div>

              {/* Chat Body */}
              <div
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0b141a]"
                style={{
                  backgroundImage: 'radial-gradient(#1f2c34 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                {simChatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex flex-col max-w-[85%] ${
                      msg.from === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed shadow-md ${
                        msg.from === 'user'
                          ? 'bg-[#005c4b] text-white rounded-tr-none'
                          : 'bg-[#202c33] text-slate-100 rounded-tl-none border border-slate-700/60'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {msg.trackingUrl && onOpenTrackingPortal && (
                        <button
                          onClick={() => onOpenTrackingPortal('TRK-0398-F8X')}
                          className="mt-2.5 w-full py-1.5 px-3 bg-indigo-600/40 hover:bg-indigo-600 text-indigo-200 hover:text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border border-indigo-500/40 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Abrir Portal con Mapa GPS
                        </button>
                      )}

                      {msg.escalado && (
                        <div className="mt-2 p-1.5 bg-amber-500/10 border border-amber-500/30 rounded text-[10px] text-amber-300 flex items-center gap-1 font-semibold">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          Alerta de derivación humana enviada al taller
                        </div>
                      )}

                      <span className="text-[10px] text-slate-400 block text-right mt-1 opacity-70">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}

                {simLoading && (
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#202c33] text-slate-400 text-xs w-28">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>Escribiendo...</span>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendSimulatorMessage} className="p-2.5 bg-[#202c33] flex items-center gap-2">
                <input
                  type="text"
                  value={simInput}
                  onChange={(e) => setSimInput(e.target.value)}
                  placeholder="Escribe un mensaje de prueba..."
                  className="flex-1 px-3.5 py-2 bg-[#2a3942] border-0 rounded-full text-xs text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={simLoading || !simInput.trim()}
                  className="p-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Quick Prompts to Test */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Pruebas Rápidas de Intención
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Haz clic en cualquiera de estas frases típicas para probar la IA del Bot y la respuesta automática:
              </p>

              <div className="space-y-2">
                {[
                  {
                    label: 'Quiero cotizar cortina roller blackout de 2.20 x 1.80 motorizada',
                    tag: 'Cotización IA & Upsell',
                  },
                  {
                    label: 'Cotizar sunscreen 5% 1.50 x 2.10 manual',
                    tag: 'Cotización Directa',
                  },
                  {
                    label: 'Precio cortina tradicional lino 3.00 x 2.60 con riel',
                    tag: 'Confección Tradicional',
                  },
                  {
                    label: '¿A qué hora viene el instalador hoy?',
                    tag: 'Fecha & GPS',
                  },
                  {
                    label: 'Quería saber el estado de mi pedido de cortinas roller',
                    tag: 'Tracking 360°',
                  },
                  {
                    label: 'URGENTE se trabó la cadena y necesito un técnico',
                    tag: 'Escalado Humano',
                  },
                  {
                    label: '¿Cuáles son los horarios del showroom para ver telas?',
                    tag: 'FAQ Showroom',
                  },
                  {
                    label: '¿Cómo puedo pagar el saldo restante?',
                    tag: 'FAQ Pagos',
                  },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSimInput(item.label);
                      setTimeout(() => handleSendSimulatorMessage(), 50);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-200 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <span className="font-medium group-hover:text-white">"{item.label}"</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold shrink-0">
                      {item.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Config Phone Number for Simulator */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h4 className="text-xs font-bold text-white mb-2">Simular Número de Teléfono del Cliente</h4>
              <input
                type="text"
                value={simPhone}
                onChange={(e) => setSimPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[11px] text-slate-500 block mt-1.5">
                El bot vinculará automáticamente las órdenes asociadas a este número telefónico.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Messaging Rules & Human Escalation */}
      {activeSubTab === 'config' && (
        <div className="space-y-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Welcome Message */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Mensaje de Bienvenida Automático
                </label>
                <textarea
                  rows={3}
                  value={config.mensaje_bienvenida}
                  onChange={(e) => setConfig({ ...config, mensaje_bienvenida: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[11px] text-slate-500">
                  Usa <code className="text-indigo-400">&#123;&#123;EMPRESA_NOMBRE&#125;&#125;</code> para insertar el nombre del taller.
                </span>
              </div>

              {/* Escalation Message */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Mensaje de Derivación / Escalado Humano
                </label>
                <textarea
                  rows={3}
                  value={config.mensaje_escalado_humano}
                  onChange={(e) => setConfig({ ...config, mensaje_escalado_humano: e.target.value })}
                  className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[11px] text-slate-500">
                  Se envía cuando el cliente pide un asesor humano o reporta una urgencia.
                </span>
              </div>
            </div>

            {/* Escalation Phone & Keywords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Teléfono de Guardia Técnica / Urgencias
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={config.telefono_guardia_humana}
                    onChange={(e) => setConfig({ ...config, telefono_guardia_humana: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Palabras Clave de Escalado Automático
                </label>
                <input
                  type="text"
                  value={config.palabras_clave_escalado.join(', ')}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      palabras_clave_escalado: e.target.value.split(',').map((s) => s.trim()),
                    })
                  }
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[11px] text-slate-500">Separadas por comas (ej: humano, urgente, rotura, reclamo).</span>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={handleSaveConfig}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Guardar Configuración
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Interaction Logs History */}
      {activeSubTab === 'logs' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Registro de Consultas de Clientes por WhatsApp
            </h3>
            <span className="text-xs text-slate-400">Total: {interactions.length} conversaciones</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Fecha / Hora</th>
                  <th className="p-3">Cliente & Teléfono</th>
                  <th className="p-3">Pregunta Entrante</th>
                  <th className="p-3">Intención Detectada</th>
                  <th className="p-3">Estado / Derivación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {interactions.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-850/50">
                    <td className="p-3 text-slate-400 whitespace-nowrap">
                      {new Date(it.fecha_hora).toLocaleString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="p-3">
                      <strong className="text-white block">{it.cliente_nombre}</strong>
                      <span className="text-slate-400 font-mono text-[11px]">{it.cliente_telefono}</span>
                    </td>
                    <td className="p-3 max-w-xs text-slate-300 truncate">
                      "{it.mensaje_entrante}"
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-medium text-[11px]">
                        {it.intencion_detectada.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3">
                      {it.escalado_humano ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30 flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" /> Escalado a Agente
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium text-[10px] border border-emerald-500/30 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" /> Respondido Auto
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Webhook API & External Integrations */}
      {activeSubTab === 'api' && (
        <div className="space-y-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  API Endpoint de Tracking en Tiempo Real
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Esquema JSON optimizado para bots de Twilio, WAPI, Evolution API o Meta Cloud API.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyApiKey}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey ? 'API Key Copiada' : 'Copiar API Key'}
                </button>
              </div>
            </div>

            {/* Sample Payload */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Respuesta JSON de Ejemplo (GET /api/tracking/:trackingIdOrPhone)
              </span>
              <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto max-h-96">
                {JSON.stringify(selectedWebhookPayload || {}, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      <UpgradePlanModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        requiredModule="bot_whatsapp_24_7"
        featureName="Bot Vendedor & Cotizador 24/7 WhatsApp"
        featureDescription="Responde consultas de clientes día y noche, calcula cotizaciones por vanos en tiempo real y ofrece sugerencias automáticas de upselling."
        onSuccessUpgrade={() => {
          setConfig(botService.getBotConfig(currentEmpresaId));
        }}
      />
    </div>
  );
};
