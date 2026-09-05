/**
 * @license
 * WerkOS - Servicio de Notificaciones Push & Firebase Cloud Messaging (FCM)
 * Permite despachar alertas de obras a medidores e instaladores incluso con la app cerrada.
 */

import { DispositivoOperarioPush, RegistroPushEnviado, Pedido, Operario } from '../types/werkos';
import { INITIAL_DISPOSITIVOS_PUSH } from './dbSeed';

const STORAGE_KEY_DEVICES = 'werkos_fcm_devices_v1';
const STORAGE_KEY_LOGS = 'werkos_fcm_push_logs_v1';

class PushNotificationService {
  private swRegistration: ServiceWorkerRegistration | null = null;
  private audioContext: AudioContext | null = null;
  private listeners: Set<() => void> = new Set();
  private dispositivos: DispositivoOperarioPush[] = [];
  private registrosPush: RegistroPushEnviado[] = [];

  constructor() {
    this.loadState();
    this.initServiceWorker();
  }

  private loadState() {
    try {
      const savedDevs = localStorage.getItem(STORAGE_KEY_DEVICES);
      if (savedDevs) {
        this.dispositivos = JSON.parse(savedDevs);
      } else {
        this.dispositivos = [...INITIAL_DISPOSITIVOS_PUSH];
      }

      const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
      if (savedLogs) {
        this.registrosPush = JSON.parse(savedLogs);
      } else {
        this.registrosPush = [];
      }
    } catch (e) {
      console.error('Error cargando estado de push:', e);
      this.dispositivos = [...INITIAL_DISPOSITIVOS_PUSH];
      this.registrosPush = [];
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_DEVICES, JSON.stringify(this.dispositivos));
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(this.registrosPush));
    } catch (e) {
      console.error('Error guardando estado de push:', e);
    }
  }

  private notify() {
    this.saveState();
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Initialize Service Worker
  public async initServiceWorker() {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js');
        this.swRegistration = reg;
        console.log('✅ WerkOS Service Worker de Push registrado con éxito:', reg.scope);

        // Listen for messages from SW
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data?.type === 'WERKOS_PUSH_NOTIFICATION_CLICK') {
            console.log('📲 Push Click recibido en app:', event.data);
            const { action, data } = event.data;
            if (action === 'abrir_gps' && data?.direccion) {
              window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(data.direccion)}`, '_blank');
            }
          }
        });
      } catch (err) {
        console.warn('⚠️ No se pudo registrar el Service Worker (esperable en iframe preview sin HTTPS nativo):', err);
      }
    }
  }

  // Request browser push permission
  public async requestPushPermission(): Promise<'granted' | 'denied' | 'default' | 'unsupported'> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const permission = await Notification.requestPermission();
      
      // Update local devices with updated permission
      this.dispositivos.forEach((d) => {
        d.permiso_notificaciones = permission;
      });
      this.notify();

      return permission;
    } catch (e) {
      console.error('Error solicitando permisos push:', e);
      return 'denied';
    }
  }

  public getPermissionStatus(): string {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  }

  // Play Audible Field Chime Tone (Synthesizer via Web Audio API)
  public playPushAlertChime(urgente: boolean = false) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = urgente ? 'sawtooth' : 'sine';
      osc2.type = 'sine';

      // Chime sequence: High beep then ascending harmonic
      if (urgente) {
        osc1.frequency.setValueAtTime(880, now);
        osc1.frequency.setValueAtTime(1174, now + 0.12);
        osc1.frequency.setValueAtTime(1480, now + 0.24);
      } else {
        osc1.frequency.setValueAtTime(587.33, now); // D5
        osc1.frequency.setValueAtTime(880, now + 0.15); // A5
      }

      osc2.frequency.setValueAtTime(440, now);
      osc2.frequency.setValueAtTime(659.25, now + 0.15);

      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + (urgente ? 0.6 : 0.45));

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + (urgente ? 0.6 : 0.45));
      osc2.stop(now + (urgente ? 0.6 : 0.45));
    } catch (e) {
      console.warn('Audio chime no reproducible sin interacción de usuario:', e);
    }
  }

  // DISPATCH PUSH NOTIFICATION TO AN OPERARIO (OR ALL FIELD CREW)
  public async sendPushAsignacionObra(params: {
    pedido: Pedido;
    operarioNombre: string;
    operarioId?: string;
    tipoEvento?: 'nueva_asignacion' | 'reprogramacion' | 'urgente_demora';
    notasAdicionales?: string;
  }): Promise<{ success: boolean; dispositivosNotificados: number; registro?: RegistroPushEnviado }> {
    const { pedido, operarioNombre, operarioId, tipoEvento = 'nueva_asignacion', notasAdicionales } = params;

    // Find registered devices for this technician or fallback to matched by name
    let targetDevices = this.dispositivos.filter(
      (d) =>
        d.activo &&
        (d.operario_nombre.toLowerCase().includes(operarioNombre.toLowerCase()) ||
          (operarioId && d.operario_id === operarioId))
    );

    // If no specific device registered for this technician, send to all field devices
    if (targetDevices.length === 0) {
      targetDevices = this.dispositivos.filter((d) => d.activo);
    }

    const clienteNombre = pedido.cliente?.nombre || 'Cliente';
    const fechaVisita = pedido.fecha_instalacion_pactada
      ? new Date(pedido.fecha_instalacion_pactada).toLocaleString('es-AR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      : pedido.fecha_relevamiento
      ? new Date(pedido.fecha_relevamiento).toLocaleString('es-AR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Fecha a coordinar';

    let titulo = `🔔 ¡Nueva Obra Asignada! ${pedido.numero_orden}`;
    let cuerpo = `👤 ${clienteNombre} • 📍 ${pedido.direccion_obra} (${pedido.localidad_obra || pedido.zona_geografica || 'GBA'}). 🗓️ Cita: ${fechaVisita}.`;

    if (tipoEvento === 'reprogramacion') {
      titulo = `⚠️ Obra Reprogramada: ${pedido.numero_orden}`;
      cuerpo = `Cambio de horario para ${clienteNombre} en ${pedido.direccion_obra}. Nueva fecha: ${fechaVisita}.`;
    } else if (tipoEvento === 'urgente_demora') {
      titulo = `🚨 Alerta Urgente en Obra: ${pedido.numero_orden}`;
      cuerpo = `Prioridad máxima: ${clienteNombre} requiere asistencia técnica inmediata en ${pedido.direccion_obra}.`;
    }

    if (notasAdicionales) {
      cuerpo += ` 📝 "${notasAdicionales}"`;
    }

    // Play field chime
    this.playPushAlertChime(tipoEvento === 'urgente_demora');

    // Display native OS push notification
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          if (this.swRegistration && this.swRegistration.showNotification) {
            await this.swRegistration.showNotification(titulo, {
              body: cuerpo,
              icon: '/favicon.ico',
              badge: '/favicon.ico',
              tag: `obra-${pedido.id}-${Date.now()}`,
              requireInteraction: true,
              data: {
                pedidoId: pedido.id,
                direccion: pedido.direccion_obra,
                url: '/',
              },
            });
          } else {
            new Notification(titulo, {
              body: cuerpo,
              icon: '/favicon.ico',
            });
          }
        } catch (e) {
          console.warn('Error al disparar notificación nativa del navegador:', e);
        }
      }
    }

    // Record in push logs
    const registro: RegistroPushEnviado = {
      id: `psh-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      pedido_id: pedido.id,
      pedido_numero: pedido.numero_orden,
      operario_id: operarioId || 'op-carlitos',
      operario_nombre: operarioNombre,
      dispositivo_nombre: targetDevices.map((d) => d.nombre_dispositivo).join(', ') || 'Móvil Campo Android/iOS',
      titulo,
      cuerpo,
      fecha_envio: new Date().toISOString(),
      estado: 'entregado',
      token_fcm_resumen: targetDevices.length > 0 ? targetDevices[0].token_fcm.slice(0, 16) + '...' : 'fcm_tok_field_mobile...',
      datos_extra: {
        direccion_obra: pedido.direccion_obra,
        cliente_nombre: clienteNombre,
        fecha_agenda: fechaVisita,
        coordenadas: pedido.coordenadas_gps,
      },
    };

    this.registrosPush.unshift(registro);
    this.notify();

    // Trigger in-app live push event banner for UI
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('WERKOS_PUSH_DISPATCHED', {
          detail: {
            registro,
            targetDevices,
          },
        })
      );
    }

    return {
      success: true,
      dispositivosNotificados: targetDevices.length,
      registro,
    };
  }

  // Simulate background Push with a delay (e.g. 5 seconds for testing with minimized browser)
  public simulateDelayedBackgroundPush(
    delaySeconds: number,
    pedido: Pedido,
    operarioNombre: string,
    onCountdownTick?: (secondsLeft: number) => void
  ): Promise<RegistroPushEnviado | undefined> {
    return new Promise((resolve) => {
      let secondsLeft = delaySeconds;
      if (onCountdownTick) onCountdownTick(secondsLeft);

      const interval = setInterval(() => {
        secondsLeft--;
        if (onCountdownTick) onCountdownTick(secondsLeft);

        if (secondsLeft <= 0) {
          clearInterval(interval);
          this.sendPushAsignacionObra({
            pedido,
            operarioNombre,
            tipoEvento: 'nueva_asignacion',
            notasAdicionales: 'Simulación de alerta en segundo plano FCM disparada con éxito.',
          }).then((res) => {
            resolve(res.registro);
          });
        }
      }, 1000);
    });
  }

  // Device Management
  public getDispositivos(): DispositivoOperarioPush[] {
    return this.dispositivos;
  }

  public getRegistros(): RegistroPushEnviado[] {
    return this.registrosPush;
  }

  public addDispositivo(dev: Omit<DispositivoOperarioPush, 'id' | 'token_fcm' | 'ultima_conexion'>): DispositivoOperarioPush {
    const newDev: DispositivoOperarioPush = {
      ...dev,
      id: `dev-${Date.now().toString().slice(-4)}`,
      token_fcm: `fcm_tok_${dev.operario_nombre.toLowerCase().replace(/[^a-z]/g, '_')}_${Math.random().toString(36).substring(2, 12)}`,
      ultima_conexion: 'Ahora mismo',
    };
    this.dispositivos.push(newDev);
    this.notify();
    return newDev;
  }

  public toggleDispositivoActivo(id: string) {
    const dev = this.dispositivos.find((d) => d.id === id);
    if (dev) {
      dev.activo = !dev.activo;
      this.notify();
    }
  }

  public deleteDispositivo(id: string) {
    this.dispositivos = this.dispositivos.filter((d) => d.id !== id);
    this.notify();
  }

  public clearLogs() {
    this.registrosPush = [];
    this.notify();
  }
}

export const pushNotificationService = new PushNotificationService();
