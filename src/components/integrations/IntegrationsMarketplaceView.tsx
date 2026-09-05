/**
 * @license
 * WerkOS v1.6 - Marketplace de Integraciones & Conectores Modulares
 */

import React, { useState, useEffect } from 'react';
import {
  Plug,
  Blocks,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  Settings,
  Search,
  Zap,
  Sparkles,
  ShieldCheck,
  Server,
  Activity,
  ChevronRight,
  ExternalLink,
  Crown,
  Lock,
  RefreshCw,
  Copy,
  Check,
  Info,
  Radio,
  Sliders,
  X,
  Play,
  MessageSquare,
  ShoppingBag,
  Bluetooth,
  ScanFace,
  Truck,
  Receipt,
  Cloud,
  Share2,
} from 'lucide-react';
import { ActiveTab } from '../navigation/TopBar';
import {
  IntegrationCategory,
  IntegrationConnector,
  IntegrationStatus,
} from '../../types/integrations';
import { INITIAL_INTEGRATIONS_CATALOG } from '../../services/integrationsCatalog';
import { werkosStore } from '../../services/store';

interface IntegrationsMarketplaceViewProps {
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenPricing?: () => void;
}

export const IntegrationsMarketplaceView: React.FC<IntegrationsMarketplaceViewProps> = ({
  onNavigateTab,
  onOpenPricing,
}) => {
  const [integrations, setIntegrations] = useState<IntegrationConnector[]>(INITIAL_INTEGRATIONS_CATALOG);
  const [selectedCategory, setSelectedCategory] = useState<IntegrationCategory>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [activeConfigModal, setActiveConfigModal] = useState<IntegrationConnector | null>(null);
  const [activeUpsellModal, setActiveUpsellModal] = useState<IntegrationConnector | null>(null);
  const [testConnectionStatus, setTestConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testLog, setTestLog] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Tenant Plan awareness
  const currentTenant = werkosStore.getCurrentTenant();
  const currentPlan = (currentTenant?.plan_tier || 'pro') as 'starter' | 'pro' | 'premium' | 'factory';
  const effectivePlan: 'starter' | 'pro' | 'premium' =
    currentPlan === 'factory' ? 'premium' : (currentPlan as 'starter' | 'pro' | 'premium');

  // Helper to check if current plan satisfies the minimum required
  const isIncludedInTenantPlan = (connector: IntegrationConnector): boolean => {
    if (effectivePlan === 'premium') return true;
    if (effectivePlan === 'pro') {
      return connector.minPlan === 'starter' || connector.minPlan === 'pro';
    }
    // starter
    return connector.minPlan === 'starter';
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered connectors
  const filteredIntegrations = integrations.filter((item) => {
    // Category filter
    if (selectedCategory === 'conectadas' && item.status !== 'conectado') {
      return false;
    }
    if (
      selectedCategory !== 'todas' &&
      selectedCategory !== 'conectadas' &&
      item.category !== selectedCategory
    ) {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchBrand = item.partnerBrand.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchBadge = item.badge.toLowerCase().includes(q);
      return matchName || matchBrand || matchDesc || matchBadge;
    }

    return true;
  });

  // Action handlers
  const handleConnectOrConfigure = (connector: IntegrationConnector) => {
    const included = isIncludedInTenantPlan(connector);

    if (!included && connector.status !== 'conectado') {
      // Trigger Up-sell Modal required by prompt
      setActiveUpsellModal(connector);
      return;
    }

    // Open configuration modal
    setTestConnectionStatus('idle');
    setTestLog([]);
    setActiveConfigModal(connector);
  };

  const handleActivateTrial = (connector: IntegrationConnector) => {
    // Temporarily grant premium tier for this tenant in store
    if (currentTenant) {
      currentTenant.plan_tier = 'premium';
      currentTenant.plan_type = 'premium';
      currentTenant.dias_trial_restantes = 14;
      werkosStore.switchTenant(currentTenant.id);
    }

    // Update connector status to conectado
    setIntegrations((prev) =>
      prev.map((it) => (it.id === connector.id ? { ...it, status: 'conectado' } : it))
    );

    setActiveUpsellModal(null);
    showToast(`¡Prueba de 14 días activada con éxito para ${connector.shortName}!`);
  };

  const handleRunConnectionTest = (connector: IntegrationConnector) => {
    setTestConnectionStatus('testing');
    setTestLog(['1. Verificando conectividad IP y DNS con partner...']);

    setTimeout(() => {
      setTestLog((prev) => [
        ...prev,
        `2. Negociando apretón de manos TLS 1.3 con ${connector.partnerBrand}...`,
      ]);
    }, 600);

    setTimeout(() => {
      setTestLog((prev) => [
        ...prev,
        '3. Autenticación de credenciales y tokens validada (HTTP 200 OK)',
        '4. Canal de webhooks y eventos en tiempo real OPERACIONAL (Latencia: 18ms)',
      ]);
      setTestConnectionStatus('success');
    }, 1300);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Helper for Lucide icons
  const renderIcon = (iconName: string, className: string = 'w-6 h-6') => {
    switch (iconName) {
      case 'MessageSquare':
        return <MessageSquare className={className} />;
      case 'ShoppingBag':
        return <ShoppingBag className={className} />;
      case 'Bluetooth':
        return <Bluetooth className={className} />;
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'ScanFace':
        return <ScanFace className={className} />;
      case 'Truck':
        return <Truck className={className} />;
      case 'Receipt':
        return <Receipt className={className} />;
      case 'Cloud':
        return <Cloud className={className} />;
      case 'Share2':
        return <Share2 className={className} />;
      default:
        return <Plug className={className} />;
    }
  };

  const activeConnectedCount = integrations.filter((i) => i.status === 'conectado').length;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl border border-indigo-500/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Header & Breadcrumb */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-50 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-10 w-48 h-48 bg-emerald-50 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
                  <Blocks className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Marketplace de Integraciones & Conectores
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-violet-100 text-violet-800 border border-violet-200">
                      v1.6 Modular
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Ecosistema abierto que conecta el hardware de tu fábrica (Bosch, Hikvision, Traccar) con tus canales digitales (WhatsApp, Tiendanube, AFIP).
                  </p>
                </div>
              </div>
            </div>

            {/* Status & Plan Info */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-slate-500">Conectores Activos:</span>
                  <span className="font-black text-slate-900 font-mono">
                    {activeConnectedCount} / {integrations.length}
                  </span>
                </div>
                <span className="text-slate-300">|</span>
                <div className="flex items-center gap-1 text-xs text-indigo-700 font-bold">
                  <Crown className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Tu Plan: {effectivePlan.toUpperCase()}</span>
                </div>
              </div>

              {onOpenPricing && (
                <button
                  type="button"
                  onClick={onOpenPricing}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Gestionar Suscripción</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Eventos Procesados (24h)
              </span>
              <span className="text-base font-black text-slate-900 font-mono">15,876 calls</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Disponibilidad Ecosistema
              </span>
              <span className="text-base font-black text-emerald-600 font-mono">99.98% Uptime</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Latencia Promedio API
              </span>
              <span className="text-base font-black text-indigo-600 font-mono">18 ms</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Protocolos Soportados
              </span>
              <span className="text-base font-black text-slate-800">ISAPI • BLE • REST • Webhook</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSelectedCategory('todas')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'todas'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Todas ({integrations.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('ventas_clientes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'ventas_clientes'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Venta y Atención ({integrations.filter((i) => i.category === 'ventas_clientes').length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('medicion_taller')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'medicion_taller'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Medición y Taller ({integrations.filter((i) => i.category === 'medicion_taller').length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('logistica_hardware')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'logistica_hardware'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Logística y Hardware ({integrations.filter((i) => i.category === 'logistica_hardware').length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('conectadas')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === 'conectadas'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              Solo Conectadas ({activeConnectedCount})
            </button>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar conector o partner..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Connectors Grid - App Store style cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((connector) => {
            const isIncluded = isIncludedInTenantPlan(connector);
            const isConnected = connector.status === 'conectado';

            return (
              <div
                key={connector.id}
                className={`rounded-2xl border transition-all duration-200 flex flex-col justify-between bg-white relative overflow-hidden ${
                  isConnected
                    ? 'border-emerald-200/80 shadow-xs hover:shadow-md hover:border-emerald-300'
                    : isIncluded
                    ? 'border-slate-200 shadow-xs hover:shadow-md hover:border-indigo-300'
                    : 'border-slate-200/80 shadow-xs hover:border-purple-300'
                }`}
              >
                {/* Status indicator pill on top corner */}
                <div className="p-5 pb-3">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    {/* Icon container */}
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border ${
                        connector.id === 'meta_lead_ads'
                          ? 'bg-gradient-to-tr from-pink-500/10 via-purple-500/10 to-indigo-500/10 text-pink-600 border-pink-200'
                          : connector.id === 'whatsapp_bot'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : connector.id === 'ecommerce_sync'
                          ? 'bg-amber-50 text-amber-600 border-amber-200'
                          : connector.id === 'bosch_smart_measure'
                          ? 'bg-blue-50 text-blue-600 border-blue-200'
                          : connector.id === 'ai_vision_measure'
                          ? 'bg-purple-50 text-purple-600 border-purple-200'
                          : connector.id === 'access_control_biometric'
                          ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
                          : connector.id === 'gps_traccar_telematics'
                          ? 'bg-teal-50 text-teal-600 border-teal-200'
                          : connector.id === 'afip_facturacion'
                          ? 'bg-cyan-50 text-cyan-600 border-cyan-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {renderIcon(connector.iconName, 'w-6 h-6')}
                    </div>

                    {/* Status Badge */}
                    <div className="text-right space-y-1">
                      {isConnected ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Conectado
                        </span>
                      ) : isIncluded ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <CheckCircle2 className="w-3 h-3 text-blue-500" />
                          Incluido en tu Plan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                          <Crown className="w-3 h-3 text-purple-600" />
                          Requiere {connector.minPlan.toUpperCase()}
                        </span>
                      )}

                      <div className="flex items-center justify-end gap-1">
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${connector.badgeColor}`}
                        >
                          {connector.badge}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Partner Brand & Name */}
                  <div className="space-y-1 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      {connector.partnerBrand}
                    </span>
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {connector.name}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {connector.description}
                  </p>

                  {/* Key Highlights list */}
                  <div className="space-y-1.5 py-2 border-t border-slate-100 mb-2">
                    {connector.features.slice(0, 2).map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Telemetry snippet if connected */}
                  {isConnected && (
                    <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Sync: {connector.lastSync || 'Reciente'}
                      </span>
                      <span className="text-emerald-700 font-bold">
                        {connector.uptime || '99.9%'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 pt-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {connector.navigateTab && isConnected && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab(connector.navigateTab!)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                        title="Ir a la pantalla del módulo"
                      >
                        <span>Abrir</span>
                        <ArrowUpRight className="w-3 h-3 text-slate-500" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isConnected ? (
                      <button
                        type="button"
                        onClick={() => handleConnectOrConfigure(connector)}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Configurar</span>
                      </button>
                    ) : isIncluded ? (
                      <button
                        type="button"
                        onClick={() => handleConnectOrConfigure(connector)}
                        className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Plug className="w-3.5 h-3.5" />
                        <span>Conectar</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConnectOrConfigure(connector)}
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Conectar (Add-on)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty Search State */}
        {filteredIntegrations.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Search className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No se encontraron integraciones</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No hay conectores que coincidan con &quot;{searchQuery}&quot;. Probá buscando por Bosch,
              Hikvision, WhatsApp o cambiá de categoría.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('todas');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Restablecer Filtros
            </button>
          </div>
        )}

        {/* Architecture Value Banner: Open Ecosystem */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 relative overflow-hidden shadow-xl">
          <div className="absolute right-0 bottom-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
              <Zap className="w-3.5 h-3.5" />
              <span>ARQUITECTURA MODULAR WERKOS V1.6</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Sin encierros propietarios: Conectá tu taller a través de protocolos abiertos
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              WerkOS no te ata a una sola marca de hardware. Podés usar telémetros Bosch o Leica por Bluetooth BLE,
              terminales faciales Hikvision o molinetes ZKTeco por Webhook ISAPI, y telemetría Teltonika u OBD-II con
              servidores Traccar autohospedados.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" /> Web Bluetooth API 5.0
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" /> Hikvision ISAPI XML/JSON
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" /> Meta WhatsApp Cloud v19
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" /> AFIP WebServices SOAP / WSFE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: UP-SELL TRIAL DIALOG (REQUIRED BY USER SPECIFICATION)            */}
      {/* ========================================================================= */}
      {activeUpsellModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 pb-4 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white relative">
              <button
                type="button"
                onClick={() => setActiveUpsellModal(null)}
                className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 mb-3">
                <Crown className="w-6 h-6 text-amber-400" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 font-mono">
                  MEJORA DE PLAN • CORPORATIVO
                </span>
                <h3 className="text-xl font-black text-white">
                  {activeUpsellModal.name}
                </h3>
                <p className="text-xs text-indigo-200">
                  {activeUpsellModal.partnerBrand}
                </p>
              </div>
            </div>

            {/* Modal Body: Up-sell Statement */}
            <div className="p-6 space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs leading-relaxed">
                <p className="font-bold text-amber-950 mb-1 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-600" />
                  Esta función requiere el Plan Premium o el Add-on de Integración Hardware.
                </p>
                <p>
                  Tu fábrica está actualmente en el <strong>Plan {effectivePlan.toUpperCase()}</strong>. Para
                  conectar terminales biométricos, bots inteligentes o telemetría satelital, podés solicitar una prueba
                  gratuita por 14 días.
                </p>
              </div>

              {/* What is included in this connector */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Lo que desbloqueás con este conector:
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {activeUpsellModal.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleActivateTrial(activeUpsellModal)}
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-black text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Activar Prueba de 14 Días Ahora</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveUpsellModal(null);
                    onOpenPricing?.();
                  }}
                  className="w-full sm:w-auto py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer text-center"
                >
                  Ver Planes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CONFIGURATION & LIVE HANDSHAKE PING SIMULATOR                    */}
      {/* ========================================================================= */}
      {activeConfigModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                  {renderIcon(activeConfigModal.iconName, 'w-5 h-5')}
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Configuración: {activeConfigModal.shortName}
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {activeConfigModal.partnerBrand} • {activeConfigModal.badge}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveConfigModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeConfigModal.longDescription}
              </p>

              {/* Form Fields */}
              <div className="space-y-3.5 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Parámetros de Conexión & Credenciales
                </h4>

                {activeConfigModal.configFields.map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      {field.label}
                    </label>

                    {field.type === 'text' || field.type === 'password' || field.type === 'url' ? (
                      <div className="relative">
                        <input
                          type={field.type}
                          defaultValue={
                            (activeConfigModal.currentConfig &&
                              activeConfigModal.currentConfig[field.key]) ||
                            (field.defaultValue as string) ||
                            ''
                          }
                          placeholder={field.placeholder}
                          className="w-full text-xs font-mono px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                        {field.type === 'url' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                (field.defaultValue as string) || '',
                                field.key
                              )
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-indigo-600"
                            title="Copiar URL Webhook"
                          >
                            {copiedKey === field.key ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    ) : field.type === 'select' ? (
                      <select
                        defaultValue={
                          (activeConfigModal.currentConfig &&
                            activeConfigModal.currentConfig[field.key]) ||
                          (field.defaultValue as string) ||
                          ''
                        }
                        className="w-full text-xs font-medium px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'boolean' ? (
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          defaultChecked={
                            activeConfigModal.currentConfig?.[field.key] !== undefined
                              ? Boolean(activeConfigModal.currentConfig[field.key])
                              : Boolean(field.defaultValue)
                          }
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>Activar automáticamente en las operaciones diarias</span>
                      </label>
                    ) : null}

                    {field.description && (
                      <p className="text-[11px] text-slate-400">{field.description}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Handshake & Ping Simulator */}
              <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Diagnóstico de Conexión en Vivo
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRunConnectionTest(activeConfigModal)}
                    disabled={testConnectionStatus === 'testing'}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${
                        testConnectionStatus === 'testing' ? 'animate-spin' : ''
                      }`}
                    />
                    <span>
                      {testConnectionStatus === 'testing' ? 'Probando...' : 'Probar Conexión'}
                    </span>
                  </button>
                </div>

                {testLog.length > 0 ? (
                  <div className="bg-black/60 rounded-xl p-3 font-mono text-[11px] space-y-1 border border-slate-800">
                    {testLog.map((line, idx) => (
                      <div
                        key={idx}
                        className={`${
                          line.includes('OPERACIONAL') || line.includes('validada')
                            ? 'text-emerald-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Presioná &quot;Probar Conexión&quot; para enviar un paquete de prueba al endpoint y
                    verificar la latencia y los tokens configurados.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              {activeConfigModal.navigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveConfigModal(null);
                    onNavigateTab(activeConfigModal.navigateTab!);
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>Ir al panel de {activeConfigModal.shortName}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setActiveConfigModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cerrar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveConfigModal(null);
                    showToast('¡Configuración guardada y sincronizada correctamente!');
                  }}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
