/**
 * @license
 * WerkOS - Top Navigation Bar & Categorized Navigation System
 * "La Casa de las Cortinas" - Modular Architecture & Role Navigation
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Calculator,
  ClipboardList,
  Coins,
  Search,
  ChevronDown,
  RotateCcw,
  Bell,
  Plus,
  Sparkles,
  Ruler,
  Menu,
  Cloud,
  Crown,
  UserCheck,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Operario } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { FsmHubModal } from '../fsm/FsmHubModal';
import { FEATURE_FLAGS } from '../../config/featureFlags';

export type ActiveTab =
  | 'dashboard'
  | 'calendario'
  | 'gps_campo'
  | 'flota'
  | 'pipeline'
  | 'crm_leads'
  | 'contactos'
  | 'pedidos'
  | 'cotizador'
  | 'campo'
  | 'caja'
  | 'proveedores'
  | 'inventario'
  | 'notificaciones'
  | 'sql'
  | 'workspace'
  | 'bot_whatsapp'
  | 'control_acceso'
  | 'integraciones';

interface TopBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeOperario: Operario | null;
  onOpenPinModal: () => void;
  onResetData: () => void;
  unreadIncidenciasCount: number;
  unreadNotificacionesCount?: number;
  lowStockCount?: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenSpotlightSearch?: () => void;
  onOpenSuperAdmin?: () => void;
  onOpenMiPlan?: () => void;
  onOpenAuthModal?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileSidebar?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  activeOperario,
  onOpenPinModal,
  onResetData,
  unreadIncidenciasCount = 0,
  unreadNotificacionesCount = 0,
  lowStockCount = 0,
  searchQuery = '',
  onSearchChange,
  onOpenSpotlightSearch,
  onOpenSuperAdmin,
  onOpenMiPlan,
  onOpenAuthModal,
  isSidebarCollapsed = false,
  onToggleSidebar,
  onOpenMobileSidebar,
}) => {
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isFsmHubOpen, setIsFsmHubOpen] = useState(false);

  const quickActionsRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickActionsRef.current && !quickActionsRef.current.contains(event.target as Node)) {
        setIsQuickActionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isStrictlyInstaller = werkosStore.isCurrentStrictlyInstaller();
  const isSuperAdmin = werkosStore.getCurrentUser()?.rol === 'superadmin';

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-2xs">
      <div className="w-full px-3 sm:px-4 lg:px-6 overflow-x-clip">
        <div className="flex items-center justify-between h-14 gap-2 lg:gap-3 min-w-0">
          {/* Sidebar Toggle & Brand Info */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="md:hidden p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Abrir menú de navegación"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Sidebar Toggle Button */}
            <button
              type="button"
              onClick={onToggleSidebar}
              className="hidden md:flex p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title={isSidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>

            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-base shadow-xs shadow-indigo-600/30 shrink-0">
              W
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-base font-black tracking-tight text-slate-900 leading-tight shrink-0">
                  WerkOS
                </h1>
                {/* Dynamic Tenant Name & Plan Badge */}
                <button
                  type="button"
                  onClick={onOpenMiPlan}
                  className="hidden lg:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 transition-colors cursor-pointer max-w-[190px]"
                  title="Gestionar 'Mi Plan' y Suscripción"
                >
                  <span className="truncate">{werkosStore.getCurrentTenant()?.nombre_comercial || 'La Casa de las Cortinas'}</span>
                  <span className="bg-indigo-600 text-white px-1 rounded text-[9px] shrink-0">
                    {werkosStore.getCurrentTenant()?.plan_tier.toUpperCase()}
                  </span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden 2xl:block">
                SaaS Multitenant para Cortinerías & Toldos
              </p>
            </div>
          </div>

          {/* Quick Universal Search / Spotlight Search */}
          <div className="hidden lg:flex items-center flex-1 min-w-0 max-w-xs xl:max-w-sm mx-2">
            <button
              type="button"
              onClick={() => onOpenSpotlightSearch?.()}
              className="relative h-9 w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/90 hover:bg-white hover:border-indigo-300 pl-3 pr-2 text-xs text-slate-500 transition-all shadow-2xs cursor-pointer group min-w-0"
              title="Buscador Universal (⌘K / Ctrl+K)"
            >
              <div className="flex items-center gap-2 truncate min-w-0">
                <Search className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
                <span className="truncate">Buscar orden, cliente...</span>
              </div>
              <kbd className="hidden xl:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-white border border-slate-200 rounded shadow-2xs shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Action Zone: SuperAdmin, Mi Plan, Operario PIN & Quick Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* SuperAdmin Backoffice Button (SuperAdmin role only) */}
            {isSuperAdmin && onOpenSuperAdmin && (
              <button
                type="button"
                onClick={onOpenSuperAdmin}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                title="Modo SuperAdmin (Backoffice de WerkOS)"
              >
                <Crown className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden md:inline">SuperAdmin</span>
              </button>
            )}

            {/* Mi Plan Button */}
            <button
              type="button"
              onClick={onOpenMiPlan}
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition-colors cursor-pointer"
              title="Mi Plan & Suscripción"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              <span>Mi Plan</span>
            </button>

            {/* Quick Actions Dropdown (+ Nuevo) */}
            <div className="relative" ref={quickActionsRef}>
              <button
                type="button"
                onClick={() => setIsQuickActionsOpen(!isQuickActionsOpen)}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs shadow-indigo-600/30 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Nueva Acción</span>
                <ChevronDown className="w-3 h-3 text-indigo-200" />
              </button>

              {isQuickActionsOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                    Accesos Rápidos
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('cotizador');
                      setIsQuickActionsOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold">Nueva Cotización</div>
                      <div className="text-[10px] text-slate-400">Calcular presupuesto de obra</div>
                    </div>
                  </button>

                  {FEATURE_FLAGS.experimentalModules && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('campo');
                        setIsQuickActionsOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Ruler className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">Medir con Láser / AI</div>
                        <div className="text-[10px] text-slate-400">Relevamiento uniendo puntos</div>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('caja');
                      setIsQuickActionsOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <Coins className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold">Registrar Cobro / Seña</div>
                      <div className="text-[10px] text-slate-400">Caja y cuentas corrientes</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('pedidos');
                      setIsQuickActionsOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                      <ClipboardList className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold">Ver Órdenes de Producción</div>
                      <div className="text-[10px] text-slate-400">Hoja de taller y avance</div>
                    </div>
                  </button>

                  {FEATURE_FLAGS.experimentalModules && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsFsmHubOpen(true);
                        setIsQuickActionsOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 transition-colors cursor-pointer border-t border-slate-100 mt-1 pt-2"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold">Centro FSM • Campo</div>
                        <div className="text-[10px] text-emerald-700 font-medium">QR Producto, Geocercas & NPS</div>
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* FSM Hub Quick Button */}
            {FEATURE_FLAGS.experimentalModules && (
              <button
                type="button"
                onClick={() => setIsFsmHubOpen(true)}
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer"
                title="Centro FSM • Trabajo de Campo (Auvo / Orderry)"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>FSM Suite</span>
              </button>
            )}

            {/* Google Workspace & Firebase Hub Button */}
            {FEATURE_FLAGS.experimentalModules && (
              <button
                type="button"
                onClick={() => setActiveTab('workspace')}
                className={`relative p-2 rounded-xl border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'workspace'
                    ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
                title="Google Workspace & Firebase Cloud Hub"
              >
                <div className="flex -space-x-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                </div>
                <span className="hidden 2xl:inline text-xs font-semibold">Google Suite</span>
              </button>
            )}

            {/* Quick Notifications Button */}
            <button
              type="button"
              onClick={() => setActiveTab('notificaciones')}
              className={`relative p-2 rounded-xl border transition-colors cursor-pointer ${
                activeTab === 'notificaciones'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title="Centro de Alertas y Notificaciones Push"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificacionesCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs animate-pulse">
                  {unreadNotificacionesCount}
                </span>
              )}
            </button>

            {/* Operario PIN Switcher */}
            <button
              type="button"
              onClick={onOpenPinModal}
              className="flex items-center gap-1.5 sm:gap-2 rounded-xl bg-slate-100 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer border border-slate-200/80"
              title="Cambiar operario firmante con PIN"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate max-w-[90px] sm:max-w-[120px] uppercase font-bold tracking-wide text-[11px]">
                {activeOperario ? activeOperario.nombre.split(' ')[0] : 'MAXIMILIANO'}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400 shrink-0" />
            </button>

            {/* Auth / Account Profile Switcher */}
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Cambiar usuario o iniciar sesión"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">
                {werkosStore.getCurrentUser()?.nombre.split(' ')[0] || 'Cuenta'}
              </span>
            </button>

            {/* Reset Seeds Button (only in experimental/demo mode) */}
            {FEATURE_FLAGS.experimentalModules && (
              <button
                type="button"
                onClick={onResetData}
                title="Restablecer datos de muestra"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Installer Simplified Notice Banner */}
        {isStrictlyInstaller && (
          <div className="flex items-center justify-between gap-3 py-2 border-t border-slate-100 bg-emerald-50/70 px-3 rounded-xl my-1 border border-emerald-200/80">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-black text-emerald-950">
                Mi Ruta y Obras de Hoy • Modo Operativo de Campo
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
              >
                Cambiar Perfil
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Global FSM Hub Modal */}
      <FsmHubModal
        isOpen={isFsmHubOpen}
        onClose={() => setIsFsmHubOpen(false)}
        onSelectPedido={(_pId) => {
          setActiveTab('campo');
        }}
      />
    </header>
  );
};
