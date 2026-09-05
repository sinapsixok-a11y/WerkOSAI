/**
 * @license
 * WerkOS - Top Navigation Bar & Categorized Navigation System
 * "La Casa de las Cortinas" - Modular Architecture & Role Navigation
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Calculator,
  Smartphone,
  Coins,
  Database,
  Search,
  ChevronDown,
  RotateCcw,
  Building2,
  Warehouse,
  Bell,
  GitMerge,
  Users,
  Calendar as CalendarIcon,
  Navigation,
  Plus,
  Sparkles,
  Zap,
  Briefcase,
  Ruler,
  Factory,
  BarChart3,
  Check,
  Compass,
  CreditCard,
  Layers,
  Menu,
  X,
  Cloud,
  ShieldCheck,
  Globe,
  Crown,
  LogOut,
  UserCheck,
  MessageSquare,
  Truck,
  Fuel,
  ScanFace,
  Blocks,
  Plug,
  Share2,
} from 'lucide-react';
import { Operario, EmpresaTenant, UsuarioAuth } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { FsmHubModal } from '../fsm/FsmHubModal';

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

export type RoleFilter = 'todos' | 'ventas' | 'campo' | 'taller' | 'admin';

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
}

interface NavCategory {
  id: 'ventas' | 'campo' | 'taller' | 'admin';
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  color: string;
  accentBg: string;
  activeBg: string;
  items: NavItemConfig[];
}

interface NavItemConfig {
  id: ActiveTab;
  label: string;
  shortLabel?: string;
  icon: React.ElementType;
  description: string;
  category: 'ventas' | 'campo' | 'taller' | 'admin';
  badge?: string | number;
  badgeColor?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  activeOperario,
  onOpenPinModal,
  onResetData,
  unreadIncidenciasCount,
  unreadNotificacionesCount = 0,
  lowStockCount = 0,
  searchQuery = '',
  onSearchChange,
  onOpenSpotlightSearch,
  onOpenSuperAdmin,
  onOpenMiPlan,
  onOpenAuthModal,
}) => {
  const [selectedRole, setSelectedRole] = useState<RoleFilter>('todos');
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [openDropdownCategory, setOpenDropdownCategory] = useState<string | null>(null);
  const [isFsmHubOpen, setIsFsmHubOpen] = useState(false);

  const quickActionsRef = useRef<HTMLDivElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickActionsRef.current && !quickActionsRef.current.contains(event.target as Node)) {
        setIsQuickActionsOpen(false);
      }
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target as Node)) {
        setOpenDropdownCategory(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Comprehensive Menu Structure Grouped by Business Department
  const navCategories: NavCategory[] = [
    {
      id: 'ventas',
      label: 'Ventas & Comercial',
      shortLabel: 'Ventas',
      icon: Briefcase,
      color: 'indigo',
      accentBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      activeBg: 'bg-indigo-600 text-white',
      items: [
        {
          id: 'cotizador' as ActiveTab,
          label: 'Cotizador Rápido & Muestrario',
          shortLabel: 'Cotizador',
          icon: Calculator,
          description: 'Cálculo paramétrico de cortinas, toldos y paños con telas',
          category: 'ventas' as const,
        },
        {
          id: 'pedidos' as ActiveTab,
          label: 'Pedidos & Órdenes de Obra',
          shortLabel: 'Pedidos',
          icon: ClipboardList,
          description: 'Gestión de órdenes activas, confección y entregas',
          category: 'ventas' as const,
        },
        {
          id: 'crm_leads' as ActiveTab,
          label: 'Captación Omnicanal Leads & Meta Ads',
          shortLabel: 'Leads & Meta Ads',
          icon: Share2,
          description: 'Recepción en vivo de Instagram Ads, DMs y WhatsApp con Bot IA y agendamiento Bosch',
          category: 'ventas' as const,
          badge: 'Meta v1.7',
          badgeColor: 'bg-pink-100 text-pink-700',
        },
        {
          id: 'pipeline' as ActiveTab,
          label: 'Pipeline Comercial Kanban',
          shortLabel: 'Pipeline',
          icon: GitMerge,
          description: 'Embudo de ventas en 8 etapas (Desde visita hasta colocación)',
          category: 'ventas' as const,
          badge: '8 Etapas',
          badgeColor: 'bg-indigo-100 text-indigo-800',
        },
        {
          id: 'contactos' as ActiveTab,
          label: 'Clientes & Base CRM',
          shortLabel: 'Clientes CRM',
          icon: Users,
          description: 'Historial de compras, direcciones de obra y WhatsApp directo',
          category: 'ventas' as const,
        },
      ],
    },
    {
      id: 'campo',
      label: 'Relevamiento & Campo',
      shortLabel: 'Campo & Obra',
      icon: Ruler,
      color: 'emerald',
      accentBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      activeBg: 'bg-emerald-600 text-white',
      items: [
        {
          id: 'campo' as ActiveTab,
          label: 'App de Campo (Láser & AI)',
          shortLabel: 'App de Campo',
          icon: Smartphone,
          description: 'Medición uniendo puntos, Bluetooth y remito con firma',
          category: 'campo' as const,
          badge: 'Láser AI',
          badgeColor: 'bg-rose-500 text-white animate-pulse',
        },
        {
          id: 'calendario' as ActiveTab,
          label: 'Calendario & Hojas de Ruta',
          shortLabel: 'Calendario',
          icon: CalendarIcon,
          description: 'Turnos programados de relevamiento e instalación',
          category: 'campo' as const,
        },
        {
          id: 'gps_campo' as ActiveTab,
          label: 'GPS & Seguimiento en Vivo',
          shortLabel: 'GPS en Vivo',
          icon: Navigation,
          description: 'Ubicación en tiempo real de móviles e instaladores en obra',
          category: 'campo' as const,
          badge: 'VIVO',
          badgeColor: 'bg-emerald-500 text-white',
        },
        {
          id: 'flota' as ActiveTab,
          label: 'Flotas, Telemetría & Combustible',
          shortLabel: 'Flotas & GPS',
          icon: Truck,
          description: 'Rastreo por hardware GPS (Teltonika/Traccar), odómetros y cargas de combustible',
          category: 'campo' as const,
          badge: 'HW GPS',
          badgeColor: 'bg-indigo-600 text-white',
        },
      ],
    },
    {
      id: 'taller',
      label: 'Taller & Stock',
      shortLabel: 'Taller & Stock',
      icon: Factory,
      color: 'amber',
      accentBg: 'bg-amber-50 text-amber-800 border-amber-200',
      activeBg: 'bg-amber-600 text-white',
      items: [
        {
          id: 'inventario' as ActiveTab,
          label: 'Inventario, Telas & Kardex',
          shortLabel: 'Inventario',
          icon: Warehouse,
          description: 'Control de rollos de tela, motores, tubos y alertas de stock',
          category: 'taller' as const,
          badge: lowStockCount > 0 ? `${lowStockCount} Bajo` : undefined,
          badgeColor: 'bg-amber-500 text-white',
        },
        {
          id: 'proveedores' as ActiveTab,
          label: 'Proveedores & Compras',
          shortLabel: 'Proveedores',
          icon: Building2,
          description: 'Órdenes de compra de insumos, listas de precios y facturas',
          category: 'taller' as const,
        },
      ],
    },
    {
      id: 'admin',
      label: 'Administración & Métricas',
      shortLabel: 'Gestión',
      icon: BarChart3,
      color: 'slate',
      accentBg: 'bg-slate-100 text-slate-800 border-slate-300',
      activeBg: 'bg-slate-800 text-white',
      items: [
        {
          id: 'dashboard' as ActiveTab,
          label: 'Dashboard 4 Cuadrantes',
          shortLabel: 'Dashboard 4Q',
          icon: LayoutDashboard,
          description: 'Métricas de facturación, demoras, puestos de taller e incidencias',
          category: 'admin' as const,
          badge: unreadIncidenciasCount > 0 ? unreadIncidenciasCount : undefined,
          badgeColor: 'bg-rose-500 text-white',
        },
        {
          id: 'caja' as ActiveTab,
          label: 'Caja, Cobranzas & Señas',
          shortLabel: 'Caja & Cobros',
          icon: Coins,
          description: 'Arqueos, transferencias, efectivo y cuentas corrientes',
          category: 'admin' as const,
        },
        {
          id: 'notificaciones' as ActiveTab,
          label: 'Centro de Alertas & Push',
          shortLabel: 'Notificaciones',
          icon: Bell,
          description: 'Avisos en tiempo real, vencimientos y novedades de obra',
          category: 'admin' as const,
          badge: unreadNotificacionesCount > 0 ? unreadNotificacionesCount : undefined,
          badgeColor: 'bg-rose-500 text-white',
        },
        {
          id: 'sql' as ActiveTab,
          label: 'Esquema SQL & Database',
          shortLabel: 'Esquema SQL',
          icon: Database,
          description: 'Diccionario de datos relacionales y diseño de base de datos',
          category: 'admin' as const,
        },
        {
          id: 'workspace' as ActiveTab,
          label: 'Google Workspace & Firebase Hub',
          shortLabel: 'Google & Nube',
          icon: Cloud,
          description: 'Calendar, Drive, Maps, Firebase, Gmail, Tasks, Contacts, Keep, Sheets, Docs & Slides',
          category: 'admin' as const,
          badge: 'Google Suite',
          badgeColor: 'bg-blue-600 text-white',
        },
        {
          id: 'bot_whatsapp' as ActiveTab,
          label: 'Chatbot WhatsApp 24/7 & Tracking',
          shortLabel: 'Bot WhatsApp',
          icon: MessageSquare,
          description: 'Auto-respuestas, seguimiento en vivo con GPS y derivación humana',
          category: 'admin' as const,
          badge: '24/7 Live',
          badgeColor: 'bg-emerald-600 text-white',
        },
        {
          id: 'control_acceso' as ActiveTab,
          label: 'Control de Acceso Biométrico & Presentismo',
          shortLabel: 'Biometría & Molinetes',
          icon: ScanFace,
          description: 'Terminales Hikvision ISAPI, stream facial en vivo y liquidación de horas',
          category: 'admin' as const,
          badge: 'Hikvision Ready',
          badgeColor: 'bg-indigo-600 text-white',
        },
        {
          id: 'integraciones' as ActiveTab,
          label: 'Marketplace de Integraciones & Conectores',
          shortLabel: 'Integraciones',
          icon: Blocks,
          description: 'WhatsApp API, Bosch Láser, Hikvision, GPS Traccar, Tiendanube y AFIP',
          category: 'admin' as const,
          badge: 'Ecosistema',
          badgeColor: 'bg-violet-600 text-white',
        },
      ],
    },
  ];

  // Flattened items for role filtering
  const allNavItems: NavItemConfig[] = navCategories.flatMap((c) => c.items);

  const displayedItems =
    selectedRole === 'todos'
      ? allNavItems
      : allNavItems.filter((item) => item.category === selectedRole);

  const activeCategory = navCategories.find((cat) =>
    cat.items.some((it) => it.id === activeTab)
  );

  // WerkOS v1.8 - Granular Multi-Role: Check if strictly installer
  const isStrictlyInstaller = werkosStore.isCurrentStrictlyInstaller();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* 1. TOP HEADER BRAND & GLOBAL ACTIONS */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-2 sm:gap-4">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-base shadow-sm shadow-indigo-600/30">
              W
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 leading-tight">
                  WerkOS
                </h1>
                {/* Dynamic Tenant Name & Plan Badge */}
                <button
                  type="button"
                  onClick={onOpenMiPlan}
                  className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 transition-colors cursor-pointer"
                  title="Gestionar 'Mi Plan' y Suscripción"
                >
                  <span>{werkosStore.getCurrentTenant()?.nombre_comercial || 'La Casa de las Cortinas'}</span>
                  <span className="bg-indigo-600 text-white px-1 rounded text-[9px]">
                    {werkosStore.getCurrentTenant()?.plan_tier.toUpperCase()}
                  </span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                SaaS Multitenant para Cortinerías & Toldos
              </p>
            </div>
          </div>

          {/* Quick Universal Search / Spotlight Mental Health Search */}
          <div className="hidden lg:flex items-center flex-1 max-w-sm mx-4">
            <button
              type="button"
              onClick={() => onOpenSpotlightSearch?.()}
              className="relative h-9 w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/90 hover:bg-white hover:border-indigo-300 pl-3 pr-2 text-xs text-slate-500 transition-all shadow-2xs cursor-pointer group"
              title="Buscador Universal de Salud Mental (⌘K / Ctrl+K)"
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                <span className="truncate">Buscar orden, cliente, tela o dirección...</span>
              </div>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-white border border-slate-200 rounded shadow-2xs">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Action Zone: SuperAdmin, Mi Plan, Operario PIN & Quick Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* SuperAdmin Backoffice Button */}
            <button
              type="button"
              onClick={onOpenSuperAdmin}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-colors cursor-pointer shadow-xs"
              title="Modo SuperAdmin (Backoffice de WerkOS)"
            >
              <Crown className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden md:inline">SuperAdmin</span>
            </button>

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
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs shadow-indigo-600/30 transition-all cursor-pointer"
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
                </div>
              )}
            </div>

            {/* FSM Hub Quick Button */}
            <button
              type="button"
              onClick={() => setIsFsmHubOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors cursor-pointer"
              title="Centro FSM • Trabajo de Campo (Auvo / Orderry)"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>FSM Suite</span>
            </button>

            {/* Google Workspace & Firebase Hub Button */}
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
              <span className="hidden xl:inline text-xs font-semibold">Google Suite</span>
            </button>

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
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              title="Cambiar usuario o iniciar sesión"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">
                {werkosStore.getCurrentUser()?.nombre.split(' ')[0] || 'Cuenta'}
              </span>
            </button>

            {/* Reset Seeds Button */}
            <button
              type="button"
              onClick={onResetData}
              title="Restablecer datos de muestra"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. CATEGORIZED ROLE & DEPARTMENT FILTER BAR OR STRICT INSTALLER SIMPLIFIED VIEW */}
        {isStrictlyInstaller ? (
          <div className="flex items-center justify-between gap-3 py-2.5 border-t border-slate-100 bg-emerald-50/70 px-3 rounded-xl my-1 border border-emerald-200/80">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-black text-emerald-950">
                Mi Ruta y Obras de Hoy • Modo Operativo de Campo
              </span>
              <span className="hidden sm:inline-block text-[11px] text-emerald-800 bg-emerald-100/90 border border-emerald-300/80 px-2 py-0.5 rounded-md font-bold">
                Navegación ERP oculta (Rol: Instalador)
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
        ) : (
          <>
            <div className="hidden md:flex items-center justify-between gap-3 py-2 border-t border-slate-100">
              {/* Department / Role Selector Pills */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setSelectedRole('todos')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedRole === 'todos'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('ventas')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'ventas'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-600'
                  }`}
                >
                  <Briefcase className="w-3 h-3" />
                  <span>Ventas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('campo')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'campo'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  <Ruler className="w-3 h-3" />
                  <span>Campo & Obras</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('taller')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'taller'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-amber-800'
                  }`}
                >
                  <Factory className="w-3 h-3" />
                  <span>Taller & Stock</span>
                  {lowStockCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('admin')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    selectedRole === 'admin'
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="w-3 h-3" />
                  <span>Gestión</span>
                </button>
              </div>

              {/* Quick Department Summary / Active Context Tag */}
              <div className="flex items-center gap-2 text-xs text-slate-400">
                {activeCategory && (
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] border ${activeCategory.accentBg}`}>
                    Área Activa: {activeCategory.label}
                  </span>
                )}
              </div>
            </div>

            {/* 3. HORIZONTAL SCROLLABLE TAB NAVIGATION ITEMS */}
            <div className="flex items-center gap-1 overflow-x-auto py-1.5 border-t border-slate-100 scrollbar-none text-xs">
              {displayedItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? item.category === 'campo'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : item.category === 'taller'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : item.category === 'admin'
                          ? 'bg-slate-800 text-white shadow-xs'
                          : 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-100'
                    }`}
                    title={item.description}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span>{item.shortLabel || item.label}</span>
                    {item.badge && (
                      <span
                        className={`ml-1 px-1.5 py-0.2 text-[10px] font-black rounded-full ${
                          isActive ? 'bg-white/20 text-white' : item.badgeColor || 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* 4. MOBILE DRAWER NAVIGATION (ACORDIONES POR CATEGORÍA) */}
      {isMobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex">
          <div className="w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-200">
            <div>
              {/* Mobile Drawer Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black flex items-center justify-center">
                    W
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Menú de Navegación</h2>
                    <p className="text-[11px] text-slate-400">WerkOS • La Casa de las Cortinas</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Categorized Sections */}
              <div className="p-3 space-y-4">
                {(isStrictlyInstaller
                  ? navCategories.filter((c) => c.id === 'campo').map((c) => ({
                      ...c,
                      items: c.items.filter((i) => i.id === 'campo'),
                    }))
                  : navCategories
                ).map((category) => {
                  const CategoryIcon = category.icon;
                  return (
                    <div key={category.id} className="space-y-1">
                      <div className="px-2 py-1 flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-slate-400">
                        <CategoryIcon className="w-3.5 h-3.5" />
                        <span>{category.label}</span>
                      </div>

                      <div className="space-y-0.5">
                        {category.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActiveTab(item.id);
                                setIsMobileDrawerOpen(false);
                              }}
                              className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs font-bold transition-all ${
                                isActive
                                  ? `${category.activeBg} shadow-xs`
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                                <span>{item.label}</span>
                              </div>
                              {item.badge && (
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                                    isActive
                                      ? 'bg-white/20 text-white'
                                      : item.badgeColor || 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500 flex items-center justify-between">
              <span>Operario: <strong>{activeOperario ? activeOperario.nombre : 'Maximiliano'}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  onOpenPinModal();
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold hover:bg-slate-300"
              >
                PIN
              </button>
            </div>
          </div>

          <div className="flex-1" onClick={() => setIsMobileDrawerOpen(false)} />
        </div>
      )}

      {/* Global FSM Hub Modal */}
      <FsmHubModal
        isOpen={isFsmHubOpen}
        onClose={() => setIsFsmHubOpen(false)}
        onSelectPedido={(pId) => {
          setActiveTab('campo');
        }}
      />
    </header>
  );
};
