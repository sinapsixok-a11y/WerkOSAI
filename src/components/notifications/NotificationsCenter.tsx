import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  ShoppingCart,
  Mic,
  Package,
  Settings,
  Trash2,
  Check,
  Volume2,
  Globe,
  Sliders,
  Send,
  X,
  Radio,
  Smartphone,
  Zap,
} from 'lucide-react';
import {
  Notificacion,
  PreferenciasNotificaciones,
  TipoNotificacion,
  PrioridadNotificacion,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { PushSimulatorModal } from './PushSimulatorModal';
import { FEATURE_FLAGS } from '../../config/featureFlags';

interface NotificationsCenterProps {
  notificaciones: Notificacion[];
  preferencias: PreferenciasNotificaciones;
  onClose?: () => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notificaciones,
  preferencias,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'centro' | 'push_fcm' | 'configuracion'>('centro');
  const [filterTipo, setFilterTipo] = useState<string>('todas');
  const [filterPrioridad, setFilterPrioridad] = useState<string>('todas');
  const [pushStatus, setPushStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  // Request browser permission
  const requestBrowserPushPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      setPushStatus(permission);
      if (permission === 'granted') {
        werkosStore.updatePreferenciasNotificaciones({ push_browser_enabled: true });
        new Notification('WerkOS ERP', {
          body: '¡Notificaciones push del sistema activadas correctamente!',
        });
      }
    }
  };

  // Test simulation trigger
  const handleTriggerTest = (tipo: TipoNotificacion) => {
    switch (tipo) {
      case 'nueva_orden_venta':
        werkosStore.addNotificacion(
          'nueva_orden_venta',
          'media',
          'Nueva Venta: ORD-2026-904',
          'Cliente Arq. Solís confirmó 4 cortinas Roller Sunscreen 5% por $620.000.',
          'ped-test',
          'pedido'
        );
        break;
      case 'cambio_estado_pedido':
        werkosStore.addNotificacion(
          'cambio_estado_pedido',
          'alta',
          '¡Listo para Instalación! ORD-2026-102',
          'Taller finalizó confección de cortinas tradicionales para Familia Morales.',
          'ped-102',
          'pedido'
        );
        break;
      case 'retraso_produccion':
        werkosStore.addNotificacion(
          'retraso_produccion',
          'urgente',
          'Retraso en Instalación: ORD-2026-104',
          'Obra reprogramada por falta de tiempo en Nordelta.',
          'ped-104',
          'pedido'
        );
        break;
      case 'alerta_stock_bajo':
        werkosStore.addNotificacion(
          'alerta_stock_bajo',
          'urgente',
          'Alerta de Stock Crítico: Zócalos Blancos',
          'Quedan solo 8 metros en depósito (Mínimo requerido: 30m).',
          'mat-005',
          'material'
        );
        break;
      case 'recepcion_proveedor':
        werkosStore.addNotificacion(
          'recepcion_proveedor',
          'media',
          'Mercadería Ingresada: R-9942',
          'Rollos de Blackout Vinílico recibidos de Texlar. Costo PPP recalculado.',
          'oc-001',
          'orden_compra'
        );
        break;
    }
  };

  const filteredNotifs = notificaciones.filter((n) => {
    const matchesTipo = filterTipo === 'todas' || n.tipo === filterTipo;
    const matchesPrioridad = filterPrioridad === 'todas' || n.prioridad === filterPrioridad;
    return matchesTipo && matchesPrioridad;
  });

  const noLeidasCount = notificaciones.filter((n) => !n.leida).length;

  const getIconForType = (tipo: TipoNotificacion) => {
    switch (tipo) {
      case 'nueva_orden_venta':
        return <ShoppingCart className="w-4 h-4 text-indigo-600" />;
      case 'cambio_estado_pedido':
        return <Truck className="w-4 h-4 text-blue-600" />;
      case 'retraso_produccion':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'recordatorio_entrega':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'alerta_stock_bajo':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'recepcion_proveedor':
        return <Package className="w-4 h-4 text-indigo-600" />;
      case 'incidencia_audio':
        return <Mic className="w-4 h-4 text-purple-600" />;
      case 'asignacion_obra_instalador':
      case 'reprogramacion_obra':
        return <Smartphone className="w-4 h-4 text-emerald-600" />;
    }
  };

  const getPriorityBadge = (prioridad: PrioridadNotificacion) => {
    switch (prioridad) {
      case 'urgente':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">URGENTE</span>;
      case 'alta':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">ALTA</span>;
      case 'media':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700">MEDIA</span>;
      case 'baja':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">INFO</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <BellRing className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Centro de Notificaciones y Alertas en Vivo</h1>
              <p className="text-xs text-slate-500">
                Alertas push inmediatas de ventas, producción, demoras en obra, inventario y compras.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {noLeidasCount > 0 && (
            <button
              onClick={() => werkosStore.marcarTodasNotificacionesLeidas()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 font-semibold rounded-lg text-xs hover:bg-indigo-100 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Marcar todas leídas ({noLeidasCount})
            </button>
          )}
          <button
            onClick={() => setActiveTab(activeTab === 'centro' ? 'configuracion' : 'centro')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 font-semibold rounded-lg text-xs hover:bg-slate-200 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            {activeTab === 'centro' ? 'Configurar Preferencias' : 'Ver Notificaciones'}
          </button>
        </div>
      </div>

      {/* TABS */}
      <div className="flex items-center border-b border-slate-200 space-x-6 text-sm">
        <button
          onClick={() => setActiveTab('centro')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'centro'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Bandeja de Alertas ({notificaciones.length})
            {noLeidasCount > 0 && (
              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-bold">
                {noLeidasCount}
              </span>
            )}
          </span>
        </button>

        {FEATURE_FLAGS.experimentalModules && (
          <button
            onClick={() => setActiveTab('push_fcm')}
            className={`pb-3 font-semibold transition-all relative ${
              activeTab === 'push_fcm'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-600" />
              Push FCM (Medidores & Instaladores)
              <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[9px] font-bold">
                ACTIVO
              </span>
            </span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('configuracion')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'configuracion'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sliders className="w-4 h-4" />
            Configuración de Alertas & Sonidos
          </span>
        </button>
      </div>

      {/* TAB 2: PUSH FCM SIMULATOR & DEVICE MANAGER */}
      {FEATURE_FLAGS.experimentalModules && activeTab === 'push_fcm' && (
        <PushSimulatorModal />
      )}

      {/* TAB 1: BANDEJA DE ALERTAS */}
      {activeTab === 'centro' && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-2 w-full">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Evento:</span>
                <select
                  value={filterTipo}
                  onChange={(e) => setFilterTipo(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
                >
                  <option value="todas">Todos los eventos</option>
                  <option value="nueva_orden_venta">Nuevas Cotizaciones / Ventas</option>
                  <option value="cambio_estado_pedido">Cambios de Estado de Pedido</option>
                  <option value="retraso_produccion">Retrasos en Obra / Taller</option>
                  <option value="alerta_stock_bajo">Stock Bajo / Crítico</option>
                  <option value="recepcion_proveedor">Recepción de Proveedores</option>
                  <option value="incidencia_audio">Notas de Voz en Obra</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Prioridad:</span>
                <select
                  value={filterPrioridad}
                  onChange={(e) => setFilterPrioridad(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
                >
                  <option value="todas">Todas las prioridades</option>
                  <option value="urgente">Urgente</option>
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Informativa</option>
                </select>
              </div>
            </div>

            {/* Quick Test Trigger Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-slate-400 font-medium mr-1">Probar Alerta:</span>
              <button
                onClick={() => handleTriggerTest('nueva_orden_venta')}
                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-semibold transition-colors"
              >
                + Venta
              </button>
              <button
                onClick={() => handleTriggerTest('cambio_estado_pedido')}
                className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-semibold transition-colors"
              >
                + Listo Taller
              </button>
              <button
                onClick={() => handleTriggerTest('retraso_produccion')}
                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded text-[10px] font-semibold transition-colors"
              >
                + Retraso
              </button>
              <button
                onClick={() => handleTriggerTest('alerta_stock_bajo')}
                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[10px] font-semibold transition-colors"
              >
                + Stock Crítico
              </button>
            </div>
          </div>

          {/* List of Notifications */}
          <div className="space-y-2">
            {filteredNotifs.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700 text-sm">No hay notificaciones con los filtros seleccionados</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Las alertas automáticas aparecerán aquí cuando ocurran eventos operativos.
                </p>
              </div>
            ) : (
              filteredNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                    !notif.leida
                      ? 'bg-white border-indigo-200 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200 opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-slate-100 rounded-lg shrink-0 mt-0.5">
                      {getIconForType(notif.tipo)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm ${!notif.leida ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                          {notif.titulo}
                        </h4>
                        {getPriorityBadge(notif.prioridad)}
                        {!notif.leida && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{notif.mensaje}</p>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                        <span>{new Date(notif.creada_at).toLocaleString('es-AR')}</span>
                        {notif.referencia_id && (
                          <span className="font-mono text-indigo-600 font-medium">Ref: {notif.referencia_id}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!notif.leida ? (
                      <button
                        onClick={() => werkosStore.marcarNotificacionLeida(notif.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                      >
                        Marcar leída
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" /> Leída
                      </span>
                    )}
                    <button
                      onClick={() => werkosStore.clearNotificacion(notif.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CONFIGURACIÓN DE PREFERENCIAS */}
      {activeTab === 'configuracion' && (
        <div className="space-y-6 max-w-4xl">
          {/* Browser Web Push Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-lg">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Notificaciones Push del Navegador (Escritorio / Móvil)</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Recibe alertas emergentes en pantalla incluso cuando WerkOS esté en segundo plano o minimizado.
                  </p>
                  <div className="mt-2 text-xs">
                    Estado de Permiso:{' '}
                    <strong
                      className={`font-semibold uppercase ${
                        pushStatus === 'granted'
                          ? 'text-emerald-600'
                          : pushStatus === 'denied'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {pushStatus === 'granted' ? 'Habilitado' : pushStatus === 'denied' ? 'Bloqueado' : 'Sin solicitar'}
                    </strong>
                  </div>
                </div>
              </div>

              <div>
                {pushStatus !== 'granted' ? (
                  <button
                    onClick={requestBrowserPushPermission}
                    className="px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
                  >
                    Activar Push en este Dispositivo
                  </button>
                ) : (
                  <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 font-semibold text-xs rounded-lg inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Push Activo
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Granular Notification Rules */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              Eventos Operativos a Notificar
            </h3>

            <div className="space-y-3 text-xs">
              {/* Event 0: Asignación de Obra a Instaladores */}
              <div className="flex items-center justify-between p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 block">Alerta Push al Móvil de Medidores e Instaladores</span>
                      <span className="px-1.5 py-0.2 bg-emerald-200 text-emerald-900 text-[9px] font-bold rounded">
                        FCM NATIVO
                      </span>
                    </div>
                    <span className="text-slate-600">
                      Despachar notificación Push inmediata con sonido y GPS al teléfono del técnico cuando se le asigne o reagende una obra.
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.asignacion_obra_instalador}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ asignacion_obra_instalador: e.target.checked })
                  }
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
              </div>

              {/* Event 1: Nueva Orden */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Nueva Orden de Venta / Cotización</span>
                    <span className="text-slate-500">Notificar al crear una nueva cotización o confirmar pedido.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.nueva_orden_venta}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ nueva_orden_venta: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 2: Cambio Estado Pedido */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Cambio de Estado de Pedido (Ej: 'Listo para Depósito / Instalación')</span>
                    <span className="text-slate-500">Avisar cuando una orden pase de producción a depósito o a reparto.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.cambio_estado_pedido}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ cambio_estado_pedido: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 3: Retraso Produccion */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Retrasos en Producción y Reprogramaciones de Obra</span>
                    <span className="text-slate-500">Alerta de máxima prioridad cuando un instalador reprograma por falta de tiempo.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.retraso_produccion}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ retraso_produccion: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 4: Recordatorio Entrega */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Recordatorios de Entrega e Instalación</span>
                    <span className="text-slate-500">Avisos 24 horas antes de las visitas pactadas con el cliente.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.recordatorio_entrega}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ recordatorio_entrega: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 5: Alerta Stock Bajo */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Alertas de Stock Mínimo y Agotado</span>
                    <span className="text-slate-500">Avisar inmediatamente cuando un insumo caiga por debajo de la reserva de seguridad.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.alerta_stock_bajo}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ alerta_stock_bajo: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 6: Recepcion Proveedor */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Recepción de Mercadería de Proveedores (Remitos)</span>
                    <span className="text-slate-500">Notificar ingreso de compras y recálculo automático del costo promedio (PPP).</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.recepcion_proveedor}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ recepcion_proveedor: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>

              {/* Event 7: Incidencia Audio */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <Mic className="w-4 h-4 text-purple-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Notas de Voz e Incidencias en Obra</span>
                    <span className="text-slate-500">Notificar al instante cuando un instalador graba un audio reportando problemas técnicos.</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferencias.incidencia_audio}
                  onChange={(e) =>
                    werkosStore.updatePreferenciasNotificaciones({ incidencia_audio: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
