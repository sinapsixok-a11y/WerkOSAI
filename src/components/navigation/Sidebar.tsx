import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Calculator,
  Smartphone,
  Coins,
  Database,
  Warehouse,
  Bell,
  GitMerge,
  Users,
  Calendar as CalendarIcon,
  Navigation,
  Truck,
  Ruler,
  Factory,
  Cloud,
  MessageSquare,
  ScanFace,
  Blocks,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Building2,
  Crown,
  Settings,
  Briefcase,
} from 'lucide-react';
import { ActiveTab } from './TopBar';
import { SidebarItem, SidebarItemProps } from './SidebarItem';
import { werkosStore } from '../../services/store';
import { FEATURE_FLAGS, EXPERIMENTAL_TABS } from '../../config/featureFlags';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  unreadIncidenciasCount?: number;
  unreadNotificacionesCount?: number;
  lowStockCount?: number;
  onOpenSuperAdmin?: () => void;
}

interface SidebarGroup {
  id: 'ventas' | 'campo' | 'taller' | 'gestion' | 'herramientas';
  title: string;
  items: Omit<SidebarItemProps, 'isActive' | 'isCollapsed' | 'onClick'>[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  unreadIncidenciasCount = 0,
  unreadNotificacionesCount = 0,
  lowStockCount = 0,
  onOpenSuperAdmin,
}) => {
  const isStrictlyInstaller = werkosStore.isCurrentStrictlyInstaller();
  const isSuperAdmin = werkosStore.getCurrentUser()?.rol === 'superadmin';

  const groups: SidebarGroup[] = [
    {
      id: 'ventas',
      title: 'Ventas & Comercial',
      items: [
        {
          id: 'cotizador',
          label: 'Cotizador Rápido & Muestrario',
          shortLabel: 'Cotizador',
          icon: Calculator,
          description: 'Cálculo paramétrico de cortinas, toldos y paños con telas',
          category: 'ventas',
        },
        {
          id: 'pedidos',
          label: 'Pedidos & Órdenes de Obra',
          shortLabel: 'Pedidos',
          icon: ClipboardList,
          description: 'Gestión de órdenes activas, confección y entregas',
          category: 'ventas',
        },
        {
          id: 'crm_leads',
          label: 'Captación Omnicanal Leads & Meta Ads',
          shortLabel: 'Leads & Meta Ads',
          icon: Share2,
          description: 'Recepción en vivo de Instagram Ads, DMs y WhatsApp',
          category: 'ventas',
          badge: 'Meta v1.7',
          badgeColor: 'bg-pink-100 text-pink-700',
        },
        {
          id: 'pipeline',
          label: 'Pipeline Comercial Kanban',
          shortLabel: 'Pipeline',
          icon: GitMerge,
          description: 'Embudo de ventas en 9 etapas (Desde visita hasta colocación)',
          category: 'ventas',
          badge: '9 Etapas',
          badgeColor: 'bg-indigo-100 text-indigo-800',
        },
        {
          id: 'contactos',
          label: 'Clientes & Base CRM',
          shortLabel: 'Clientes CRM',
          icon: Users,
          description: 'Historial de compras, direcciones de obra y WhatsApp directo',
          category: 'ventas',
        },
      ],
    },
    {
      id: 'campo',
      title: 'Relevamiento & Campo',
      items: [
        {
          id: 'campo',
          label: 'App de Campo (Láser & AI)',
          shortLabel: 'App de Campo',
          icon: Smartphone,
          description: 'Medición uniendo puntos, Bluetooth y remito con firma',
          category: 'campo',
          badge: 'Láser AI',
          badgeColor: 'bg-emerald-600 text-white',
        },
        {
          id: 'calendario',
          label: 'Calendario & Hojas de Ruta',
          shortLabel: 'Calendario',
          icon: CalendarIcon,
          description: 'Turnos programados de relevamiento e instalación',
          category: 'campo',
        },
        {
          id: 'gps_campo',
          label: 'GPS & Seguimiento en Vivo',
          shortLabel: 'GPS en Vivo',
          icon: Navigation,
          description: 'Ubicación en tiempo real de móviles e instaladores en obra',
          category: 'campo',
          badge: 'VIVO',
          badgeColor: 'bg-emerald-500 text-white',
        },
        {
          id: 'flota',
          label: 'Flotas, Telemetría & Combustible',
          shortLabel: 'Flotas & GPS',
          icon: Truck,
          description: 'Rastreo por hardware GPS, odómetros y cargas de combustible',
          category: 'campo',
          badge: 'HW GPS',
          badgeColor: 'bg-indigo-600 text-white',
        },
      ],
    },
    {
      id: 'taller',
      title: 'Taller & Stock',
      items: [
        {
          id: 'inventario',
          label: 'Inventario, Telas & Kardex',
          shortLabel: 'Inventario',
          icon: Warehouse,
          description: 'Control de rollos de tela, motores, tubos y alertas de stock',
          category: 'taller',
          badge: lowStockCount > 0 ? `${lowStockCount} Bajo` : undefined,
          badgeColor: 'bg-amber-500 text-white',
        },
        {
          id: 'proveedores',
          label: 'Proveedores & Compras',
          shortLabel: 'Proveedores',
          icon: Building2,
          description: 'Órdenes de compra de insumos, listas de precios y facturas',
          category: 'taller',
        },
      ],
    },
    {
      id: 'gestion',
      title: 'Gestión & Operativa',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard 4 Cuadrantes',
          shortLabel: 'Dashboard 4Q',
          icon: LayoutDashboard,
          description: 'Métricas de facturación, demoras, puestos de taller e incidencias',
          category: 'admin',
          badge: unreadIncidenciasCount > 0 ? unreadIncidenciasCount : undefined,
          badgeColor: 'bg-rose-500 text-white',
        },
        {
          id: 'caja',
          label: 'Caja, Cobranzas & Señas',
          shortLabel: 'Caja & Cobros',
          icon: Coins,
          description: 'Arqueos, transferencias, efectivo y cuentas corrientes',
          category: 'admin',
        },
        {
          id: 'notificaciones',
          label: 'Centro de Alertas & Push',
          shortLabel: 'Notificaciones',
          icon: Bell,
          description: 'Avisos en tiempo real, vencimientos y novedades de obra',
          category: 'admin',
          badge: unreadNotificacionesCount > 0 ? unreadNotificacionesCount : undefined,
          badgeColor: 'bg-rose-500 text-white',
        },
      ],
    },
    {
      id: 'herramientas',
      title: 'Configuración & Integraciones',
      items: [
        {
          id: 'bot_whatsapp',
          label: 'Chatbot WhatsApp 24/7 & Tracking',
          shortLabel: 'Bot WhatsApp',
          icon: MessageSquare,
          description: 'Auto-respuestas, seguimiento en vivo con GPS y derivación humana',
          category: 'admin',
          badge: '24/7',
          badgeColor: 'bg-emerald-600 text-white',
        },
        {
          id: 'workspace',
          label: 'Google Workspace & Firebase Hub',
          shortLabel: 'Google Suite',
          icon: Cloud,
          description: 'Calendar, Drive, Maps, Firebase, Gmail, Tasks & Sheets',
          category: 'admin',
          badge: 'Google',
          badgeColor: 'bg-blue-600 text-white',
        },
        {
          id: 'control_acceso',
          label: 'Control de Acceso Biométrico & Presentismo',
          shortLabel: 'Biometría',
          icon: ScanFace,
          description: 'Terminales Hikvision ISAPI, stream facial en vivo',
          category: 'admin',
        },
        {
          id: 'integraciones',
          label: 'Marketplace de Integraciones',
          shortLabel: 'Integraciones',
          icon: Blocks,
          description: 'WhatsApp API, Bosch Láser, Hikvision, GPS Traccar y AFIP',
          category: 'admin',
        },
        {
          id: 'sql',
          label: 'Esquema SQL & Database',
          shortLabel: 'Esquema SQL',
          icon: Database,
          description: 'Diccionario de datos relacionales y diseño de base de datos',
          category: 'admin',
        },
      ],
    },
  ];

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: FEATURE_FLAGS.experimentalModules
        ? group.items
        : group.items.filter((item) => !EXPERIMENTAL_TABS.has(item.id)),
    }))
    .filter((group) => group.items.length > 0);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (isMobileOpen) {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 shadow-sm select-none">
      {/* Header section with branding & collapse toggle */}
      <div className={`flex items-center justify-between h-14 px-3 border-b border-slate-200 shrink-0 ${isCollapsed ? 'justify-center' : ''}`}>
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-sm shadow-xs shadow-indigo-600/30">
              W
            </div>
            <div>
              <span className="font-black text-sm text-slate-900 tracking-tight block leading-tight">WerkOS</span>
              <span className="text-[10px] text-slate-400 font-medium block">Navegación ERP</span>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-sm shadow-xs shadow-indigo-600/30">
            W
          </div>
        )}

        {/* Collapse toggle button for Desktop */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden md:flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title={isCollapsed ? 'Expandir Sidebar' : 'Colapsar Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Close button for Mobile Drawer */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Installer Mode Banner if applicable */}
      {isStrictlyInstaller && !isCollapsed && (
        <div className="mx-2 my-2 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-bold">
          📌 Modo Operativo de Campo (Rol Instalador)
        </div>
      )}

      {/* Navigation Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4 scrollbar-none">
        {visibleGroups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
            )}
            {isCollapsed && (
              <div className="h-px bg-slate-100 mx-2 my-1" />
            )}
            {group.items.map((item) => (
              <SidebarItem
                key={item.id}
                {...item}
                isActive={activeTab === item.id}
                isCollapsed={isCollapsed}
                onClick={() => handleSelectTab(item.id)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Footer Section */}
      <div className="p-2 border-t border-slate-200 shrink-0 space-y-1">
        {isSuperAdmin && onOpenSuperAdmin && (
          <button
            type="button"
            onClick={onOpenSuperAdmin}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 cursor-pointer ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title="SuperAdmin Backoffice"
          >
            <Crown className="w-4 h-4 text-purple-600 shrink-0" />
            {!isCollapsed && <span>SuperAdmin</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (fixed width according to collapsed state) */}
      <aside
        className={`hidden md:block fixed left-0 top-0 bottom-0 z-30 transition-all duration-300 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Off-canvas Drawer with Backdrop */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <div className="relative flex-1 max-w-xs w-full bg-white z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
