/**
 * @license
 * WerkOS - ERP/CRM Multitenant para Cortinerías, Toldos y Blanquería
 * "La Casa de las Cortinas" & SaaS Platform Architecture
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { werkosStore } from './services/store';
import { ActiveTab, TopBar } from './components/navigation/TopBar';
import { Sidebar } from './components/navigation/Sidebar';
import { GlobalDashboard } from './components/dashboard/GlobalDashboard';
import { MobileFieldApp } from './components/campo/MobileFieldApp';
import { CotizadorObra } from './components/cotizador/CotizadorObra';
import { PedidosManager } from './components/pedidos/PedidosManager';
import { CajaManager } from './components/caja/CajaManager';
import { PipelineClientes } from './components/pipeline/PipelineClientes';
import { ContactosManager } from './components/contactos/ContactosManager';
import { ProveedoresManager } from './components/proveedores/ProveedoresManager';
import { InventarioManager } from './components/inventario/InventarioManager';
import { NotificationsCenter } from './components/notifications/NotificationsCenter';
import { PushToastBanner } from './components/notifications/PushToastBanner';
import { PinAuthModal } from './components/auth/PinAuthModal';
import { GlobalSearchSpotlightModal } from './components/search/GlobalSearchSpotlightModal';
import { LandingPage } from './components/landing/LandingPage';
import { MiPlanModal } from './components/suscripcion/MiPlanModal';
import { AuthModal } from './components/auth/AuthModal';
import { RegisterModal } from './components/auth/RegisterModal';
import { ClientTrackingPortal } from './components/tracking/ClientTrackingPortal';
import { InviteAcceptPage } from './components/InviteAcceptPage';
import { CustomerLookupModal } from './components/lookup/CustomerLookupModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Operario, PlanTierId } from './types/werkos';
import { FEATURE_FLAGS } from './config/featureFlags';

// Lazy loaded heavy secondary modules for optimal bundle size and LCP performance
const SchemaStudio = lazy(() => import('./components/sql/SchemaStudio').then((m) => ({ default: m.SchemaStudio })));
const CalendarAgendaManager = lazy(() => import('./components/calendar/CalendarAgendaManager').then((m) => ({ default: m.CalendarAgendaManager })));
const SeguimientoCampoMap = lazy(() => import('./components/campo/SeguimientoCampoMap').then((m) => ({ default: m.SeguimientoCampoMap })));
const GoogleWorkspaceHub = lazy(() => import('./components/workspace/GoogleWorkspaceHub').then((m) => ({ default: m.GoogleWorkspaceHub })));
const SuperAdminBackoffice = lazy(() => import('./components/superadmin/SuperAdminBackoffice').then((m) => ({ default: m.SuperAdminBackoffice })));
const BotConfigSettings = lazy(() => import('./components/settings/BotConfigSettings').then((m) => ({ default: m.BotConfigSettings })));
const FleetManagementView = lazy(() => import('./components/fleet/FleetManagementView').then((m) => ({ default: m.FleetManagementView })));
const AccessControlView = lazy(() => import('./components/hr/AccessControlView').then((m) => ({ default: m.AccessControlView })));
const IntegrationsMarketplaceView = lazy(() => import('./components/integrations/IntegrationsMarketplaceView').then((m) => ({ default: m.IntegrationsMarketplaceView })));
const LeadPipelineView = lazy(() => import('./components/crm/LeadPipelineView').then((m) => ({ default: m.LeadPipelineView })));

const ViewLoadingFallback = () => (
  <div className="w-full min-h-[400px] flex flex-col items-center justify-center space-y-4 p-8 bg-white/60 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-sm animate-pulse">
    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Cargando Módulo WerkOS...</div>
  </div>
);

import { apiClient } from './services/apiClient';

export type AppMode = 'app' | 'landing' | 'superadmin' | 'tracking' | 'invite';

export default function App() {
  const [storeState, setStoreState] = useState(werkosStore.getState());
  // Landing Page is the default entry point for public visitors
  const [appMode, setAppMode] = useState<AppMode>('landing');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Session Hydration on reload: validate Bearer token with backend GET /api/v1/auth/me
  useEffect(() => {
    const token = apiClient.getToken();
    if (token) {
      apiClient.getMe().then((res) => {
        if (res.success && res.user) {
          werkosStore.setCurrentUser(res.user);
          if (res.user.rol === 'superadmin') {
            setAppMode('superadmin');
          } else {
            setAppMode('app');
          }
        } else {
          // Token expired or invalid: clear session
          apiClient.clearToken();
          werkosStore.logout();
          setAppMode('landing');
        }
      });
    }
  }, []);

  // Sidebar responsive & collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('werkos_sidebar_collapsed') === 'true';
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('werkos_sidebar_collapsed', String(next));
      return next;
    });
  };

  // Modals state
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [isMiPlanModalOpen, setIsMiPlanModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerInitialPlan, setRegisterInitialPlan] = useState<PlanTierId>('pro');
  const [publicTrackingId, setPublicTrackingId] = useState<string>('TRK-0398-F8X');
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  // Navigation filters
  const [campoInitialPedidoId, setCampoInitialPedidoId] = useState<string | undefined>(undefined);
  const [pedidosFilter, setPedidosFilter] = useState<string | undefined>(undefined);
  const [cajaInitialPedidoId, setCajaInitialPedidoId] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Listen to window location hash for direct public tracking links (#/tracking/:id)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;
      if (hash.startsWith('#/tracking/')) {
        const trackingId = hash.replace('#/tracking/', '');
        if (trackingId) {
          setPublicTrackingId(trackingId);
          setAppMode('tracking');
        }
      } else if (path.startsWith('/invite/')) {
        const token = path.replace('/invite/', '');
        if (token) {
          setInviteToken(token);
          setAppMode('invite');
        }
      } else if (
        hash.startsWith('#/superadmin') ||
        hash.startsWith('#/admin-saas') ||
        hash.startsWith('#/backoffice') ||
        hash.startsWith('#/master-admin') ||
        hash.startsWith('#/login') ||
        hash.startsWith('#/ingresar')
      ) {
        // Enlace directo al Panel de Control de Dueño de WerkOS-AI (SuperAdmin Backoffice)
        const current = werkosStore.getCurrentUser();
        if (current && current.rol === 'superadmin') {
          setAppMode('superadmin');
        } else {
          setIsAuthModalOpen(true);
        }
      } else if (
        hash.startsWith('#/acceso-seguro') ||
        hash.startsWith('#/secure-workspace') ||
        hash.startsWith('#/acceso-privado')
      ) {
        // Enlace superseguro exclusivo para ingresar
        const urlParams = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
        const key = urlParams.get('key') || urlParams.get('token') || hash.split('/')[2];
        if (key && werkosStore.validateSecureAccessKey(key)) {
          const current = werkosStore.getCurrentUser();
          if (current) {
            if (current.rol === 'superadmin') {
              setAppMode('superadmin');
            } else {
              setAppMode('app');
            }
          } else {
            setIsAuthModalOpen(true);
          }
        } else {
          alert('Acceso no autorizado: la clave o enlace de seguridad del workspace es incorrecta.');
        }
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Subscribe to store updates
  useEffect(() => {
    const unsubscribe = werkosStore.subscribe(() => {
      setStoreState({ ...werkosStore.getState() });
    });
    return unsubscribe;
  }, []);

  // Global keyboard shortcut for 360° Customer Lookup (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCustomerLookupOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Isolated tenant data getters
  const currentTenantId = werkosStore.getCurrentEmpresaId();
  const tenantContactos = werkosStore.getTenantContactos(currentTenantId);
  const tenantPedidos = werkosStore.getTenantPedidos(currentTenantId);
  const tenantOperarios = werkosStore.getTenantOperarios(currentTenantId);
  const tenantMateriales = werkosStore.getTenantMateriales(currentTenantId);
  const tenantPresupuestos = werkosStore.getTenantPresupuestos(currentTenantId);
  const tenantTransacciones = werkosStore.getTenantTransacciones(currentTenantId);
  const tenantIncidencias = werkosStore.getTenantIncidencias(currentTenantId);

  const unreadIncidencias = tenantIncidencias.filter((i) => i.estado !== 'resuelto').length;
  const unreadNotificaciones = storeState.notificaciones.filter((n) => !n.leida).length;
  const lowStockCount = tenantMateriales.filter((m) => m.stock_actual <= m.stock_minimo).length;

  const handleNavigateToCampo = (pedidoId?: string) => {
    setCampoInitialPedidoId(pedidoId);
    setActiveTab('campo');
  };

  // WerkOS - Granular Multi-Role Redirection:
  const isStrictlyInstaller = werkosStore.isCurrentStrictlyInstaller();
  useEffect(() => {
    if (isStrictlyInstaller) {
      const targetTab: ActiveTab = FEATURE_FLAGS.experimentalModules ? 'campo' : 'pedidos';
      if (activeTab !== targetTab && activeTab !== 'calendario') {
        setActiveTab(targetTab);
      }
    }
  }, [isStrictlyInstaller, activeTab]);

  const handleNavigateToPedidos = (filter?: string) => {
    setPedidosFilter(filter);
    setActiveTab('pedidos');
  };

  const handleRegisterPayment = (pedidoId: string) => {
    setCajaInitialPedidoId(pedidoId);
    setActiveTab('caja');
  };

  const handleOrderCreated = (_newPedidoId: string) => {
    setPedidosFilter(undefined);
    setActiveTab('pedidos');
  };

  const handleResetData = () => {
    if (confirm('¿Restablecer todos los datos a la demostración inicial multitenant de WerkOS?')) {
      werkosStore.resetToSeeds();
    }
  };

  const handleOpenRegister = (planId: PlanTierId = 'pro') => {
    setRegisterInitialPlan(planId);
    setIsRegisterModalOpen(true);
  };

  const handleOpenSuperAdmin = () => {
    if (storeState.currentUser?.rol === 'superadmin') {
      setAppMode('superadmin');
    } else {
      setIsAuthModalOpen(true);
    }
  };

  // 1. PUBLIC LANDING PAGE MODE (Entry Gate)
  if (appMode === 'landing') {
    return (
      <>
        <LandingPage
          onEnterApp={() => {
            if (werkosStore.getCurrentUser()) {
              setAppMode('app');
            } else {
              handleOpenRegister('premium');
            }
          }}
          onOpenLogin={() => {
            setIsAuthModalOpen(true);
          }}
          onOpenRegister={handleOpenRegister}
          onOpenFleetDemo={() => {
            if (werkosStore.getCurrentUser()) {
              setActiveTab('flota');
              setAppMode('app');
            } else {
              handleOpenRegister('premium');
            }
          }}
          onOpenAccessControlDemo={() => {
            if (werkosStore.getCurrentUser()) {
              setActiveTab('control_acceso');
              setAppMode('app');
            } else {
              handleOpenRegister('premium');
            }
          }}
          onOpenIntegrationsDemo={() => {
            if (werkosStore.getCurrentUser()) {
              setActiveTab('integraciones');
              setAppMode('app');
            } else {
              handleOpenRegister('premium');
            }
          }}
          onOpenTrackingPortal={(trkId) => {
            setPublicTrackingId(trkId || 'TRK-0398-F8X');
            setAppMode('tracking');
          }}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={(user) => {
            setIsAuthModalOpen(false);
            if (user.rol === 'superadmin') {
              setAppMode('superadmin');
            } else {
              setAppMode('app');
            }
          }}
          onOpenRegister={() => {
            setIsAuthModalOpen(false);
            handleOpenRegister();
          }}
        />

        <RegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
          initialPlanId={registerInitialPlan}
          onSuccess={() => {
            setIsRegisterModalOpen(false);
            setAppMode('app');
          }}
        />
      </>
    );
  }

  // 2. PUBLIC TRACKING PORTAL (Client Tracking Mode)
  if (appMode === 'tracking') {
    return (
      <ClientTrackingPortal
        trackingId={publicTrackingId}
        onClose={() => setAppMode(storeState.currentUser ? 'app' : 'landing')}
      />
    );
  }

  // 2.5 PUBLIC INVITE ACCEPT PAGE
  if (appMode === 'invite' && inviteToken) {
    return (
      <InviteAcceptPage 
        token={inviteToken}
        onSuccess={() => {
          // Clean URL and go to app
          window.history.replaceState({}, document.title, '/');
          setAppMode('app');
        }}
        onGoHome={() => {
          window.history.replaceState({}, document.title, '/');
          setAppMode('landing');
        }}
      />
    );
  }

  // 3. SUPERADMIN BACKOFFICE MODE
  if (appMode === 'superadmin') {
    // SECURITY CHECK: Superadmin role required
    if (storeState.currentUser?.rol !== 'superadmin') {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto text-2xl">
              🔒
            </div>
            <h2 className="text-xl font-black text-white">Acceso Restringido a SuperAdmin</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              El panel de backoffice está reservado exclusivamente para la administración SaaS de la plataforma. Debes iniciar sesión con clave de SuperAdmin.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAppMode('landing');
                  setIsAuthModalOpen(true);
                }}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs rounded-xl cursor-pointer"
              >
                Iniciar Sesión con Clave
              </button>
              <button
                type="button"
                onClick={() => setAppMode('landing')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Volver al Inicio
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <Suspense fallback={<ViewLoadingFallback />}>
        <SuperAdminBackoffice
          onExitSuperAdmin={() => {
            setAppMode('app');
          }}
        />

        <RegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
          initialPlanId={registerInitialPlan}
          onSuccess={() => {
            setIsRegisterModalOpen(false);
          }}
        />
      </Suspense>
    );
  }

  // 4. PRIVATE ERP / WORKSPACE APP MODE - REQUIRES PASSWORD / AUTH
  if (!storeState.currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/10 text-amber-400 flex items-center justify-center mx-auto text-2xl">
            🔐
          </div>
          <h2 className="text-xl font-black text-white">Ingreso al Workspace con Clave</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            El ingreso al espacio de trabajo de tu taller requiere autenticación con clave para proteger la confidencialidad y privacidad de tus clientes y pedidos.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs rounded-xl cursor-pointer"
            >
              Iniciar Sesión con Clave
            </button>
            <button
              type="button"
              onClick={() => setAppMode('landing')}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
            >
              Volver a la Portada
            </button>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={(user) => {
            setIsAuthModalOpen(false);
            if (user.rol === 'superadmin') {
              setAppMode('superadmin');
            } else {
              setAppMode('app');
            }
          }}
          onOpenRegister={() => {
            setIsAuthModalOpen(false);
            handleOpenRegister();
          }}
        />

        <RegisterModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
          initialPlanId={registerInitialPlan}
          onSuccess={() => {
            setIsRegisterModalOpen(false);
            setAppMode('app');
          }}
        />
      </div>
    );
  }

  // 4. PRIVATE ERP / WORKSPACE APP MODE
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased selection:bg-indigo-600 selection:text-white">
      {/* Sidebar for Desktop & Mobile */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        unreadIncidenciasCount={unreadIncidencias}
        unreadNotificacionesCount={unreadNotificaciones}
        lowStockCount={lowStockCount}
        onOpenSuperAdmin={handleOpenSuperAdmin}
      />

      {/* Main Layout Container adjusting for Sidebar width */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        {/* Top Navigation Bar */}
        <TopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeOperario={storeState.activeOperario}
          onOpenPinModal={() => setIsPinModalOpen(true)}
          onResetData={handleResetData}
          unreadIncidenciasCount={unreadIncidencias}
          unreadNotificacionesCount={unreadNotificaciones}
          lowStockCount={lowStockCount}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenSpotlightSearch={() => setIsCustomerLookupOpen(true)}
          onOpenSuperAdmin={handleOpenSuperAdmin}
          onOpenMiPlan={() => setIsMiPlanModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
          <ErrorBoundary key={activeTab} onGoHome={() => setActiveTab('dashboard')}>
            <Suspense fallback={<ViewLoadingFallback />}>
              {activeTab === 'dashboard' && (
                <GlobalDashboard
                  onNavigateToCampo={handleNavigateToCampo}
                  onNavigateToPedidos={handleNavigateToPedidos}
                  onNavigateToCotizador={() => setActiveTab('cotizador')}
                  onOpenPinModal={() => setIsPinModalOpen(true)}
                />
              )}

              {activeTab === 'calendario' && (
                <CalendarAgendaManager
                  pedidos={tenantPedidos}
                  operarios={tenantOperarios}
                  onOpenPedidoDetails={(_pedidoId) => {
                    handleNavigateToPedidos();
                  }}
                />
              )}

              {activeTab === 'gps_campo' && <SeguimientoCampoMap />}

              {activeTab === 'flota' && <FleetManagementView />}

              {activeTab === 'crm_leads' && (
                <LeadPipelineView
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onSelectLeadForQuote={() => {
                    setActiveTab('cotizador');
                  }}
                />
              )}

              {activeTab === 'pipeline' && (
                <PipelineClientes
                  onSelectPedidoForCampo={handleNavigateToCampo}
                  onRegisterPayment={handleRegisterPayment}
                />
              )}

              {activeTab === 'contactos' && (
                <ContactosManager
                  onSelectContactoForQuote={(_contactoId) => {
                    setActiveTab('cotizador');
                  }}
                  onSelectContactoForPipeline={(_contactoId) => {
                    setActiveTab('pipeline');
                  }}
                />
              )}

              {activeTab === 'campo' && (
                <MobileFieldApp
                  initialPedidoId={campoInitialPedidoId}
                  onOpenPinModal={() => setIsPinModalOpen(true)}
                />
              )}

              {activeTab === 'cotizador' && (
                <CotizadorObra
                  onOrderCreated={handleOrderCreated}
                  onOpenPinModal={() => setIsPinModalOpen(true)}
                />
              )}

              {activeTab === 'pedidos' && (
                <PedidosManager
                  initialFilter={pedidosFilter}
                  onOpenPinModal={() => setIsPinModalOpen(true)}
                  onSelectPedidoForCampo={handleNavigateToCampo}
                  onRegisterPayment={handleRegisterPayment}
                  searchFilter={searchQuery}
                />
              )}

              {activeTab === 'proveedores' && (
                <ProveedoresManager
                  proveedores={storeState.proveedores}
                  materiales={tenantMateriales}
                  ordenesCompra={storeState.ordenesCompra}
                  facturasProveedor={storeState.facturasProveedor}
                />
              )}

              {activeTab === 'inventario' && (
                <InventarioManager
                  materiales={tenantMateriales}
                  movimientosStock={storeState.movimientosStock}
                  proveedores={storeState.proveedores}
                />
              )}

              {activeTab === 'caja' && (
                <CajaManager
                  initialPedidoId={cajaInitialPedidoId}
                  onOpenPinModal={() => setIsPinModalOpen(true)}
                />
              )}

              {activeTab === 'notificaciones' && (
                <NotificationsCenter
                  notificaciones={storeState.notificaciones}
                  preferencias={storeState.preferenciasNotificaciones}
                />
              )}

              {activeTab === 'sql' && <SchemaStudio />}

              {activeTab === 'workspace' && <GoogleWorkspaceHub />}

              {activeTab === 'bot_whatsapp' && (
                <BotConfigSettings
                  onOpenTrackingPortal={(id) => {
                    setPublicTrackingId(id);
                    setAppMode('tracking');
                  }}
                />
              )}

              {activeTab === 'control_acceso' && <AccessControlView />}

              {activeTab === 'integraciones' && (
                <IntegrationsMarketplaceView
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onOpenPricing={() => setIsMiPlanModalOpen(true)}
                />
              )}
            </Suspense>
          </ErrorBoundary>
        </main>

        {/* Global Foreground Push Notification Banner */}
        <PushToastBanner />

        {/* Professional Polish System Footer */}
        <footer className="h-10 border-t border-slate-200 bg-white px-4 sm:px-6 text-[11px] font-medium text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <span>TENANT RLS: {werkosStore.getCurrentTenant()?.nombre_comercial} ({currentTenantId})</span>
            </span>
            <span className="hidden sm:inline">PLAN: {werkosStore.getCurrentTenant()?.plan_tier.toUpperCase()}</span>
            <span className="hidden sm:inline">LATENCY: 12ms</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setPublicTrackingId('TRK-0398-F8X');
                setAppMode('tracking');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors cursor-pointer"
              title="Abrir Portal Público de Tracking para Clientes"
            >
              Portal Tracking
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                apiClient.logout();
                werkosStore.logout();
                setAppMode('landing');
              }}
              className="hover:text-slate-600 transition-colors cursor-pointer"
              title="Cerrar sesión y volver al sitio público"
            >
              Cerrar Sesión
            </button>
            {storeState.currentUser?.rol === 'superadmin' && (
              <>
                <span>•</span>
                <button
                  type="button"
                  onClick={handleOpenSuperAdmin}
                  className="hover:text-purple-600 font-bold transition-colors cursor-pointer"
                >
                  SuperAdmin
                </button>
              </>
            )}
            <span>•</span>
            <span>© 2026 WerkOS Platform</span>
          </div>
        </footer>
      </div>

      {/* Quick-PIN Operator Auth Modal */}
      <PinAuthModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={(_operario: Operario) => {
          // Success callback
        }}
      />

      {/* 360° Customer Lookup & Logistics Modal (Cmd+K / Ctrl+K) */}
      <CustomerLookupModal
        isOpen={isCustomerLookupOpen}
        onClose={() => setIsCustomerLookupOpen(false)}
        onSelectPedido={(_pedidoId) => {
          setIsCustomerLookupOpen(false);
          setPedidosFilter(undefined);
          setActiveTab('pedidos');
        }}
        onOpenPublicTracking={(trkId) => {
          setIsCustomerLookupOpen(false);
          setPublicTrackingId(trkId);
          setAppMode('tracking');
        }}
      />

      {/* Global Universal "Mental Health" Spotlight Search Modal */}
      <GlobalSearchSpotlightModal
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
        onNavigateToOrder={(_pedidoId) => {
          setIsSpotlightOpen(false);
          setPedidosFilter(undefined);
          setActiveTab('pedidos');
        }}
        onNavigateToClient={(_clienteId) => {
          setIsSpotlightOpen(false);
          setActiveTab('pipeline');
        }}
      />

      {/* Mi Plan & Suscripción Modal */}
      <MiPlanModal
        isOpen={isMiPlanModalOpen}
        onClose={() => setIsMiPlanModalOpen(false)}
        onAccountDeleted={() => {
          setIsMiPlanModalOpen(false);
          apiClient.clearToken();
          werkosStore.logout();
          setAppMode('landing');
          alert('Tu cuenta y suscripción han sido dadas de baja exitosamente. Todos los datos de tu taller han sido eliminados.');
        }}
      />

      {/* Auth & Role Switcher Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          setIsAuthModalOpen(false);
          if (user.rol === 'superadmin') {
            setAppMode('superadmin');
          }
        }}
        onOpenRegister={() => {
          setIsAuthModalOpen(false);
          handleOpenRegister();
        }}
      />

      {/* Self-Service 3-Step Registration Onboarding */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        initialPlanId={registerInitialPlan}
        onSuccess={() => {
          setIsRegisterModalOpen(false);
          setAppMode('app');
        }}
      />
    </div>
  );
}
