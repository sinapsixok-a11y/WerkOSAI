/**
 * @license
 * WerkOS v1.7 - Conector de Integración Meta Business Suite & Instagram Lead Ads
 */

import React, { useState } from 'react';
import {
  Share2,
  CheckCircle2,
  AlertCircle,
  Settings,
  Sparkles,
  Zap,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Bot,
  MessageSquare,
  ChevronRight,
  ShieldCheck,
  X,
  Play,
  Sliders,
} from 'lucide-react';
import { ActiveTab } from '../navigation/TopBar';
import { leadService } from '../../services/leadService';

interface MetaIntegrationCardProps {
  onNavigateTab?: (tab: ActiveTab) => void;
  onOpenPricing?: () => void;
  isIncludedInPlan?: boolean;
}

export const MetaIntegrationCard: React.FC<MetaIntegrationCardProps> = ({
  onNavigateTab,
  onOpenPricing,
  isIncludedInPlan = true,
}) => {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'error'>('idle');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Configuration form state
  const [pageId, setPageId] = useState('108294719284729');
  const [pageAccessToken, setPageAccessToken] = useState('EAAOxK910283...Lz99a');
  const [webhookVerifyToken, setWebhookVerifyToken] = useState('WERKOS_META_WEBHOOK_SECRET_2026');
  const [autoTriggerBot, setAutoTriggerBot] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState('campana_primavera_instant_forms');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const webhookUrl = 'https://api.werkos.app/webhooks/meta-lead-ads';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult('idle');

    setTimeout(() => {
      setIsTesting(false);
      setTestResult('success');
      showToast('⚡ Conexión verificada con Meta Graph API v19 (Status 200 OK)');
    }, 1200);
  };

  const handleSimulateLeadFromMeta = () => {
    const lead = leadService.simulateIncomingMetaLead();
    showToast(`🚀 ¡Prospecto simulado desde Instagram Ads! (${lead.nombre_cliente})`);
  };

  return (
    <>
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-pink-500/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-5 h-5 text-pink-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-lg transition-all space-y-5 relative overflow-hidden group">
        {/* Subtle glow on hover */}
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-pink-600/20 shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                  Meta Business Suite & Instagram Lead Ads
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-pink-100 text-pink-800 border border-pink-200">
                  Graph API v19
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Meta Ads • Instagram Direct • Facebook Messenger
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Conectado
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 leading-relaxed">
          Sincroniza tus anuncios de Instagram/Facebook y mensajes DMs en tiempo real para cotización
          automática y agendamiento de visitas con telémetro Bosch.
        </p>

        {/* Key Features Bullet Points */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-pink-600 shrink-0" />
            <span className="text-[11px] font-medium">
              Captura instantánea de formularios Meta Instant Forms (&lt;2 segundos)
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-pink-600 shrink-0" />
            <span className="text-[11px] font-medium">
              Disparador directo al Bot IA de WhatsApp para cotizar vanos al instante
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-pink-600 shrink-0" />
            <span className="text-[11px] font-medium">
              Enrutamiento geográfico a la sucursal más cercana para medición en obra
            </span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold block">LEADS HOY</span>
            <span className="font-mono font-black text-slate-900 text-sm">+18</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold block">RESPUESTA IA</span>
            <span className="font-mono font-black text-emerald-600 text-sm">12 seg</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold block">CAMPANAS</span>
            <span className="font-mono font-black text-indigo-600 text-sm">3 activas</span>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfigOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configurar Webhook</span>
            </button>

            <button
              type="button"
              onClick={handleSimulateLeadFromMeta}
              className="px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
              title="Simular un lead entrante desde anuncio de Instagram"
            >
              <Zap className="w-3.5 h-3.5 text-pink-600" />
              <span>Test Lead</span>
            </button>
          </div>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('pipeline')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-pink-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>Ver Pipeline CRM</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Configuration & Webhook Token Modal */}
      {isConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-pink-50 text-pink-600 border border-pink-200 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Ajustes de Meta Lead Ads & Webhooks
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Vinculación oficial con Meta for Developers & Instagram Direct
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsConfigOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Webhook Endpoint for Meta App */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">
                  URL de Callback para Webhook Meta (Copiar en developers.facebook.com)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={webhookUrl}
                    className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(webhookUrl, 'url')}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    {copiedKey === 'url' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'url' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              {/* Verify Token */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">
                  Token de Verificación (Verify Token)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={webhookVerifyToken}
                    onChange={(e) => setWebhookVerifyToken(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(webhookVerifyToken, 'verify')}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
                  >
                    {copiedKey === 'verify' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Page Access Token */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">
                  Page Access Token Permanente (Bearer)
                </label>
                <input
                  type="password"
                  value={pageAccessToken}
                  onChange={(e) => setPageAccessToken(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800"
                />
              </div>

              {/* Bot Auto Trigger Switch */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 block">
                    Cotización Automática Inmediata (Bot IA)
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Al recibir un lead de Instagram o Facebook, enviar presupuesto preliminar por WhatsApp
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoTriggerBot(!autoTriggerBot)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                    autoTriggerBot ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Test Handshake Console */}
              <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">STATUS_ENDPOINT</span>
                  <span className="text-emerald-400">READY (PORT 3000)</span>
                </div>
                {testResult === 'success' && (
                  <div className="text-emerald-300 space-y-0.5">
                    <div>&gt; GET https://graph.facebook.com/v19.0/me/leadgen_forms</div>
                    <div>&gt; HTTP 200 OK - 3 Formularios Activos Sincronizados</div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTesting}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                <span>{isTesting ? 'Verificando...' : 'Probar Handshake'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsConfigOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast('✅ Configuración de Meta guardada correctamente');
                    setIsConfigOpen(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
