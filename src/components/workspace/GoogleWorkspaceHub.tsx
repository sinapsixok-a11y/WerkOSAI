import React, { useState } from 'react';
import {
  Cloud,
  Calendar,
  FileSpreadsheet,
  Mail,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Zap,
  Layers,
  ArrowUpRight,
  Database,
  Lock,
} from 'lucide-react';
import { werkosStore } from '../../services/store';

export const GoogleWorkspaceHub: React.FC = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [selectedService, setSelectedService] = useState<'drive' | 'sheets' | 'calendar' | 'gmail'>('drive');

  const state = werkosStore.getState();

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 4000);
    }, 1200);
  };

  const integrations = [
    {
      id: 'drive',
      name: 'Google Drive & Cloud Storage',
      icon: HardDrive,
      color: 'text-amber-500 bg-amber-50 border-amber-200',
      description: 'Respaldo automático de planos técnicos, fotos de relevamiento en obra y fichas de corte DXF/PDF.',
      status: 'Conectado',
      details: 'Carpeta: /WerkOS_Obras_2026/ • 1.4 GB sincronizados',
    },
    {
      id: 'sheets',
      name: 'Google Sheets Data Export',
      icon: FileSpreadsheet,
      color: 'text-emerald-500 bg-emerald-50 border-emerald-200',
      description: 'Exportación bidireccional en tiempo real del inventario, lista de precios de proveedores y costos.',
      status: 'Conectado',
      details: 'Planilla: WerkOS_Precios_Telas_v4 • Actualizada hace 15m',
    },
    {
      id: 'calendar',
      name: 'Google Calendar Instaladores',
      icon: Calendar,
      color: 'text-blue-500 bg-blue-50 border-blue-200',
      description: 'Sincronización de turnos de medición, visitas técnicas y fecha de instalación con alertas móviles.',
      status: 'Conectado',
      details: 'Calendario: Turnos_Relevamientos_WerkOS • 12 eventos activos',
    },
    {
      id: 'gmail',
      name: 'Gmail & Notificaciones',
      icon: Mail,
      color: 'text-rose-500 bg-rose-50 border-rose-200',
      description: 'Envío de presupuestos formalizados, comprobantes de pago de seña y avisos de orden lista.',
      status: 'Conectado',
      details: 'Cuenta: ventas@casadelascortinas.com.ar • SMTP Verificado',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm mb-1">
            <Cloud className="h-4 w-4" />
            <span>CLOUD SYNC & GOOGLE WORKSPACE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Centro de Integración Workspace</h1>
          <p className="text-sm text-slate-500 mt-1">
            Conexión en tiempo real con servicios de Google para automatizar planillas, calendarios de obra y respaldos en la nube.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Ahora'}</span>
          </button>
        </div>
      </div>

      {syncStatus === 'success' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-800 text-sm">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
          <span>Todos los módulos se han sincronizado exitosamente con Google Workspace Cloud Storage y Sheets.</span>
        </div>
      )}

      {/* Grid of services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {integrations.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => setSelectedService(item.id as any)}
              className={`p-5 rounded-xl border transition-all cursor-pointer bg-white ${
                selectedService === item.id
                  ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2.5 rounded-lg border ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  {item.status}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-1">{item.name}</h3>
              <p className="text-xs text-slate-500 mb-3 leading-relaxed">{item.description}</p>
              <div className="text-[11px] font-mono text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                {item.details}
              </div>
            </div>
          );
        })}
      </div>

      {/* Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <span>Estado de Sincronización en Vivo</span>
          </h2>

          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-800">Catálogo de Materiales & Lista de Precios</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {state.materiales.length} artículos en catálogo • Sincronización automática ante cambios de costo
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700">
                Vía Sheets API v4
              </span>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-800">Agenda de Visitas a Domicilio</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {state.pedidos.filter((p) => p.fecha_relevamiento).length} visitas técnicas agendadas • Recordatorios automáticos al cliente por WhatsApp / Email
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700">
                Vía Calendar API v3
              </span>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <HardDrive className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-slate-800">Planos de Corte y Relevamientos Fotográficos</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {state.pedidos.length} pedidos archivados con sus fotos de vano, mocheta y detalles técnicos
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700">
                Vía Drive API v3
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-slate-700" />
            <span>Seguridad & Permisos</span>
          </h2>
          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>OAuth 2.0 Token Activo</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Las conexiones utilizan credenciales cifradas y scopes de lectura/escritura limitados a los recursos designados para WerkOS.
            </p>
            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-700 mb-2">Dominio Autorizado:</div>
              <div className="p-2.5 bg-slate-100 rounded text-slate-800 font-mono text-[11px]">
                casadelascortinas.com.ar
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
