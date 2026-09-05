import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Send,
  Radio,
  Clock,
  MapPin,
  CheckCircle2,
  Navigation,
  Volume2,
  AlertCircle,
  Plus,
  Trash2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { DispositivoOperarioPush, RegistroPushEnviado, Pedido } from '../../types/werkos';
import { pushNotificationService } from '../../services/pushNotificationService';
import { werkosStore } from '../../services/store';

interface PushSimulatorModalProps {
  onClose?: () => void;
}

export const PushSimulatorModal: React.FC<PushSimulatorModalProps> = ({ onClose }) => {
  const [dispositivos, setDispositivos] = useState<DispositivoOperarioPush[]>([]);
  const [registros, setRegistros] = useState<RegistroPushEnviado[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [selectedPedidoId, setSelectedPedidoId] = useState<string>('');
  const [selectedOperarioNombre, setSelectedOperarioNombre] = useState<string>('Carlos "Carlitos" Méndez');
  const [tipoEvento, setTipoEvento] = useState<'nueva_asignacion' | 'reprogramacion' | 'urgente_demora'>('nueva_asignacion');
  const [notasAdicionales, setNotasAdicionales] = useState<string>('Llevar escalera de 4 metros y tarugos Fischer 8mm.');
  const [delaySeconds, setDelaySeconds] = useState<number>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showAddDevice, setShowAddDevice] = useState(false);

  // New device form state
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceOperario, setNewDeviceOperario] = useState('Carlos "Carlitos" Méndez');
  const [newDevicePlatform, setNewDevicePlatform] = useState<'android' | 'ios' | 'pwa_chrome'>('android');

  const reloadData = () => {
    setDispositivos(pushNotificationService.getDispositivos());
    setRegistros(pushNotificationService.getRegistros());
    const state = werkosStore.getState();
    setPedidos(state.pedidos);
    if (!selectedPedidoId && state.pedidos.length > 0) {
      setSelectedPedidoId(state.pedidos[0].id);
    }
  };

  useEffect(() => {
    reloadData();
    const unsub = pushNotificationService.subscribe(reloadData);
    return unsub;
  }, []);

  const handleSendPush = async () => {
    const targetPedido = pedidos.find((p) => p.id === selectedPedidoId) || pedidos[0];
    if (!targetPedido) return;

    if (delaySeconds > 0) {
      setIsSending(true);
      setCountdown(delaySeconds);
      await pushNotificationService.simulateDelayedBackgroundPush(
        delaySeconds,
        targetPedido,
        selectedOperarioNombre,
        (secondsLeft) => {
          setCountdown(secondsLeft);
        }
      );
      setIsSending(false);
      setCountdown(null);
    } else {
      setIsSending(true);
      await pushNotificationService.sendPushAsignacionObra({
        pedido: targetPedido,
        operarioNombre: selectedOperarioNombre,
        tipoEvento,
        notasAdicionales,
      });
      setIsSending(false);
    }
  };

  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName.trim()) return;

    const op = werkosStore.getState().operarios.find((o) => o.nombre === newDeviceOperario);

    pushNotificationService.addDispositivo({
      operario_id: op?.id || 'op-carlitos',
      operario_nombre: newDeviceOperario,
      nombre_dispositivo: newDeviceName.trim(),
      plataforma: newDevicePlatform,
      activo: true,
      permiso_notificaciones: 'granted',
    });

    setNewDeviceName('');
    setShowAddDevice(false);
  };

  const selectedPedido = pedidos.find((p) => p.id === selectedPedidoId);

  return (
    <div className="space-y-6">
      {/* Banner info */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-2xl border border-indigo-500/30 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Zap className="w-6 h-6 animate-pulse" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Servicio Push FCM para Medidores e Instaladores</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                  ACTIVO
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Despacha alertas nativas en tiempo real a los dispositivos móviles de los técnicos de campo cuando se les asigna o reprograma una obra. Funciona con el Service Worker incluso con la app cerrada o en segundo plano.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => pushNotificationService.requestPushPermission()}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              Solicitar Permiso Push OS
            </button>
            <button
              onClick={() => pushNotificationService.playPushAlertChime(false)}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors border border-slate-700 flex items-center gap-1.5"
              title="Probar sonido de sirena/chime de alerta"
            >
              <Volume2 className="w-4 h-4 text-indigo-400" />
              Probar Tono
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Push Dispatcher Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Disparador de Alertas Push (FCM Dispatch Console)</h3>
                <p className="text-xs text-slate-500">Configura y envía una alerta de prueba al personal de campo.</p>
              </div>
              <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-[11px] font-bold rounded-lg flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /> FCM Gateway
              </span>
            </div>

            {/* Select Order */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Seleccionar Orden de Trabajo / Obra:
              </label>
              <select
                value={selectedPedidoId}
                onChange={(e) => setSelectedPedidoId(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {pedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.numero_orden} - {p.cliente?.nombre || 'Cliente'} ({p.direccion_obra}, {p.localidad_obra || 'GBA'})
                  </option>
                ))}
              </select>
              {selectedPedido && (
                <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">{selectedPedido.cliente?.nombre}</span>
                    <span className="text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-indigo-600" /> {selectedPedido.direccion_obra} ({selectedPedido.localidad_obra || 'GBA'})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-indigo-600 font-bold block">{selectedPedido.numero_orden}</span>
                    <span className="text-[10px] text-slate-400">Total: ${selectedPedido.total.toLocaleString('es-AR')}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Select Target Technician */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Técnico / Instalador Destinatario:
                </label>
                <select
                  value={selectedOperarioNombre}
                  onChange={(e) => setSelectedOperarioNombre(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Carlos &quot;Carlitos&quot; Méndez">Carlos "Carlitos" Méndez (Móvil Fiorino #04)</option>
                  <option value="Lucas Vignolo">Lucas Vignolo (Móvil Partner #02)</option>
                  <option value="Martín Gómez">Martín Gómez (Moto Express #01)</option>
                  <option value="Todos los instaladores">📢 Todos los dispositivos en calle</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tipo de Alerta:
                </label>
                <select
                  value={tipoEvento}
                  onChange={(e: any) => setTipoEvento(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="nueva_asignacion">🔔 Nueva Obra Asignada</option>
                  <option value="reprogramacion">⚠️ Obra Reprogramada / Cambio Horario</option>
                  <option value="urgente_demora">🚨 Asistencia Urgente en Campo</option>
                </select>
              </div>
            </div>

            {/* Extra Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Instrucciones Técnicas / Notas para el Celular:
              </label>
              <input
                type="text"
                value={notasAdicionales}
                onChange={(e) => setNotasAdicionales(e.target.value)}
                placeholder="Ej: Pasar a retirar zócalos por depósito antes de ir a obra"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Delay background simulation */}
            <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                <div>
                  <span className="text-xs font-bold text-indigo-950 block">Simular Alerta con Retardo (Background Test)</span>
                  <span className="text-[11px] text-indigo-700">
                    Te da tiempo para minimizar el navegador o bloquear la pantalla para ver la notificación nativa.
                  </span>
                </div>
              </div>

              <select
                value={delaySeconds}
                onChange={(e) => setDelaySeconds(Number(e.target.value))}
                className="text-xs font-semibold bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-indigo-900 focus:ring-2 focus:ring-indigo-500"
              >
                <option value={0}>Envío Inmediato</option>
                <option value={5}>En 5 segundos</option>
                <option value={10}>En 10 segundos</option>
                <option value={15}>En 15 segundos</option>
              </select>
            </div>

            {/* Submit Action */}
            <button
              onClick={handleSendPush}
              disabled={isSending}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs text-white transition-all shadow-md flex items-center justify-center gap-2 ${
                isSending
                  ? 'bg-amber-600 animate-pulse'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]'
              }`}
            >
              {countdown !== null && countdown > 0 ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  Minimiza ahora: Enviando en {countdown} segundos...
                </>
              ) : isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Despachando Alerta a Servidores FCM...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Despachar Alerta Push a Dispositivos de Campo
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Mobile Device Simulation & Active Registered Devices */}
        <div className="lg:col-span-5 space-y-6">
          {/* Registered Devices Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Dispositivos FCM Registrados</h3>
                <p className="text-xs text-slate-500">{dispositivos.length} teléfonos y tablets vinculados</p>
              </div>
              <button
                onClick={() => setShowAddDevice(!showAddDevice)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Vincular Dispositivo
              </button>
            </div>

            {/* Add Device Form */}
            {showAddDevice && (
              <form onSubmit={handleCreateDevice} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                <span className="font-bold text-slate-800 block">Vincular Nuevo Teléfono / Tablet</span>
                <input
                  type="text"
                  placeholder="Modelo (ej: Motorola Edge 40 Pro)"
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDeviceOperario}
                    onChange={(e) => setNewDeviceOperario(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg p-2 text-slate-800"
                  >
                    <option value="Carlos &quot;Carlitos&quot; Méndez">Carlos Méndez</option>
                    <option value="Lucas Vignolo">Lucas Vignolo</option>
                    <option value="Martín Gómez">Martín Gómez</option>
                  </select>
                  <select
                    value={newDevicePlatform}
                    onChange={(e: any) => setNewDevicePlatform(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg p-2 text-slate-800"
                  >
                    <option value="android">Android (FCM)</option>
                    <option value="ios">iOS (APNs)</option>
                    <option value="pwa_chrome">PWA Chrome</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddDevice(false)}
                    className="px-2.5 py-1 text-slate-500 hover:text-slate-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            )}

            {/* List of registered devices */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {dispositivos.map((dev) => (
                <div
                  key={dev.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 block truncate max-w-[170px]">{dev.nombre_dispositivo}</span>
                      <span className="text-[11px] text-slate-500">{dev.operario_nombre}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase">
                      {dev.plataforma}
                    </span>
                    <button
                      onClick={() => pushNotificationService.deleteDispositivo(dev.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                      title="Desvincular"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smartphone Mockup Preview */}
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-white shadow-md">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
              <span className="flex items-center gap-1 font-semibold">
                <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                Vista Previa en Smartphone de Campo
              </span>
              <span className="text-[10px] font-mono">Android 14 / OneUI</span>
            </div>

            {/* Simulated Notification Box on Phone */}
            <div className="bg-slate-800/90 rounded-xl p-3 border border-slate-700/80 shadow-lg space-y-2">
              <div className="flex items-center justify-between text-[10px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-indigo-600 flex items-center justify-center text-[9px] font-bold text-white">W</span>
                  <span className="font-bold text-slate-200">WerkOS Campo</span>
                </div>
                <span className="text-slate-400">Ahora</span>
              </div>

              <div>
                <h5 className="text-xs font-bold text-white">
                  🔔 ¡Nueva Obra Asignada! {selectedPedido?.numero_orden || 'ORD-2026-102'}
                </h5>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  👤 {selectedPedido?.cliente?.nombre || 'Familia Morales'} • 📍 {selectedPedido?.direccion_obra || 'Coronel Díaz 2150'}. Cita programada para relevamiento/instalación.
                </p>
                {notasAdicionales && (
                  <p className="text-[10px] text-indigo-300 mt-1 italic">
                    📝 "{notasAdicionales}"
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex items-center justify-end gap-2">
                <span className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 px-2 py-1 bg-indigo-950/60 rounded flex items-center gap-1">
                  <Navigation className="w-3 h-3" /> Abrir GPS
                </span>
                <span className="text-[10px] font-bold text-slate-300 hover:text-white px-2 py-1 bg-slate-700/60 rounded">
                  Ver Obra
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Push Dispatch History Logs */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Historial de Alertas Push Despachadas</h3>
            <p className="text-xs text-slate-500">Registro de entrega a servidores Firebase Cloud Messaging</p>
          </div>
          {registros.length > 0 && (
            <button
              onClick={() => pushNotificationService.clearLogs()}
              className="text-xs text-slate-400 hover:text-rose-600 font-medium transition-colors"
            >
              Limpiar Historial
            </button>
          )}
        </div>

        {registros.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-100">
            <Radio className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No se han registrado envíos de push aún.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Usa la consola superior para enviar tu primera alerta de prueba.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {registros.map((reg) => (
              <div
                key={reg.id}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{reg.titulo}</span>
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {reg.estado.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px]">{reg.cuerpo}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
                    <span>🗓️ {new Date(reg.fecha_envio).toLocaleString('es-AR')}</span>
                    <span>👤 Destinatario: <strong>{reg.operario_nombre}</strong></span>
                    <span>📱 {reg.dispositivo_nombre}</span>
                    <span className="font-mono text-indigo-600">{reg.token_fcm_resumen}</span>
                  </div>
                </div>

                {reg.datos_extra?.direccion_obra && (
                  <button
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                          reg.datos_extra!.direccion_obra
                        )}`,
                        '_blank'
                      )
                    }
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Abrir Google Maps
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
