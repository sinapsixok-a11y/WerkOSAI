/**
 * @license
 * WerkOS - Servicio de Geocercas Vehiculares y Auto Check-in en Obra
 * Detecta automáticamente cuando un vehículo de la flota arriba a la dirección del cliente
 * e inicia la etapa de instalación sin requerir intervención manual del operario.
 */

import { Vehiculo, EventoGeocercaObra } from '../types/fleet';
import { Pedido, RegistroGeocercaObra } from '../types/werkos';
import { werkosStore } from './store';
import { pushNotificationService } from './pushNotificationService';

// Coordenadas conocidas de obras demo de clientes para geocerca
export const COORDENADAS_OBRAS_DEMO: Record<string, { lat: number; lng: number; radioMetros: number }> = {
  'ped-101': { lat: -34.5085, lng: -58.4791, radioMetros: 50 }, // Castelli 342, Olivos (Martín Lanusse)
  'ped-102': { lat: -34.5125, lng: -58.4842, radioMetros: 50 }, // Av. Maipú 2450, Olivos (Clínica OdontoSalud)
  'ped-103': { lat: -34.4720, lng: -58.5280, radioMetros: 50 }, // Av. Libertador 16400, San Isidro
  'ped-104': { lat: -34.4165, lng: -58.6480, radioMetros: 50 }, // Los Tilos 220, Santa Bárbara (Nordelta)
  'ped-105': { lat: -34.5820, lng: -58.4210, radioMetros: 50 }, // Humboldt 1980, Palermo (Palermo Hollywood)
};

const STORAGE_KEY_GEOFENCE_EVENTS = 'werkos_geofence_vehicular_events_v1';

class GeofenceVehicularService {
  private eventos: EventoGeocercaObra[] = [];
  private dwellTimeTracker: Map<string, { startTime: number; lastLat: number; lastLng: number }> = new Map();
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GEOFENCE_EVENTS);
      if (saved) {
        this.eventos = JSON.parse(saved);
      } else {
        this.eventos = [];
      }
    } catch (e) {
      console.error('Error cargando eventos de geocerca:', e);
      this.eventos = [];
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_GEOFENCE_EVENTS, JSON.stringify(this.eventos.slice(0, 100)));
    } catch (e) {
      console.error('Error guardando eventos de geocerca:', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.saveState();
    this.listeners.forEach((l) => l());
  }

  /**
   * Fórmula de Haversine para calcular distancia en metros entre dos coordenadas GPS
   */
  public calcularDistanciaMetros(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Radio de la Tierra en metros
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  /**
   * Analiza la telemetría reportada por un vehículo respecto a los pedidos asignados
   * Regla de Auto Check-in: Permanencia < 50m durante más de 3 min con ignición en false (o evento disparado)
   */
  public evaluarPosicionVehiculo(
    vehiculo: Vehiculo,
    latActual: number,
    lngActual: number,
    ignicionOn: boolean,
    forceImmediateCheckIn = false
  ): EventoGeocercaObra | null {
    const pedidos = werkosStore.getTenantPedidos();
    const trackerKey = `${vehiculo.id}`;

    // Buscar pedidos en estado previo a instalación o en producción/viaje
    for (const pedido of pedidos) {
      const coords = COORDENADAS_OBRAS_DEMO[pedido.id] || {
        lat: -34.5085,
        lng: -58.4791,
        radioMetros: 50,
      };

      const distancia = this.calcularDistanciaMetros(latActual, lngActual, coords.lat, coords.lng);

      if (distancia <= coords.radioMetros) {
        // El vehículo está dentro del radio de 50m de la obra
        const now = Date.now();
        let tracker = this.dwellTimeTracker.get(trackerKey);

        if (!tracker) {
          tracker = { startTime: now, lastLat: latActual, lastLng: lngActual };
          this.dwellTimeTracker.set(trackerKey, tracker);
        }

        const dwellMinutes = Math.round((now - tracker.startTime) / 60000);

        // Si ignición está apagada y ya pasaron >= 3 minutos (o si es forzado para demostración/simulador)
        if ((!ignicionOn && dwellMinutes >= 3) || forceImmediateCheckIn) {
          // Verificar si ya se registró check-in para este pedido recientemente
          const eventoExistente = this.eventos.find(
            (ev) => ev.pedidoId === pedido.id && ev.autoCheckInEjecutado
          );

          if (!eventoExistente || forceImmediateCheckIn) {
            return this.ejecutarAutoCheckIn(vehiculo, pedido, distancia, ignicionOn, Math.max(3, dwellMinutes));
          }
        }
      }
    }

    return null;
  }

  /**
   * Ejecuta el auto check-in en el ERP y despacha las notificaciones correspondientes
   */
  public ejecutarAutoCheckIn(
    vehiculo: Vehiculo,
    pedido: Pedido,
    distanciaMetros: number,
    ignicionOn: boolean,
    minutosEnPunto: number
  ): EventoGeocercaObra {
    const contacto = werkosStore.getTenantContactos().find((c) => c.id === pedido.cliente_id);
    const clienteNombre = contacto ? `${contacto.nombre} ${contacto.apellido || ''}`.trim() : 'Cliente';

    // 1. Crear evento de geocerca
    const evento: EventoGeocercaObra = {
      id: `ev-geo-${Date.now()}`,
      empresa_id: vehiculo.empresa_id,
      vehiculoId: vehiculo.id,
      pedidoId: pedido.id,
      clienteNombre: clienteNombre,
      direccionObra: pedido.direccion_obra,
      tipoEvento: 'permanencia_confirmada',
      timestamp: new Date().toISOString(),
      distanciaMetros: distanciaMetros,
      ignicionApagada: !ignicionOn,
      minutosEnPunto: minutosEnPunto,
      autoCheckInEjecutado: true,
    };

    this.eventos.unshift(evento);

    // 2. Actualizar estado del pedido en el ERP a "Cuadrilla en Obra / Instalación Iniciada"
    pedido.estado_logistico = 'instalado_parcial';

    // 3. Crear registro en la tabla de Geocercas del store
    werkosStore.registrarCheckinGeocerca({
      pedido_id: pedido.id,
      pedido_numero: pedido.numero_orden,
      cliente_nombre: clienteNombre,
      direccion_obra: pedido.direccion_obra,
      lat_destino: COORDENADAS_OBRAS_DEMO[pedido.id]?.lat || -34.5085,
      lng_destino: COORDENADAS_OBRAS_DEMO[pedido.id]?.lng || -34.4791,
      distancia_metros: distanciaMetros,
      dentro_geocerca: true,
      checkin_lat: vehiculo.ultimaUbicacion?.lat || -34.5085,
      checkin_lng: vehiculo.ultimaUbicacion?.lng || -34.4791,
    });

    // 4. Notificación general del sistema en el ERP
    werkosStore.addNotificacion(
      'relevamiento',
      'alta',
      `📍 Arribo a Obra: ${vehiculo.patente}`,
      `Vehículo ${vehiculo.patente} arribó a la obra de ${clienteNombre} (${pedido.direccion_obra}).`,
      pedido.id,
      'pedido'
    );

    // 5. Notificación push a supervisores e instaladores
    try {
      pushNotificationService.sendPushAsignacionObra({
        pedido,
        operarioNombre: `Cuadrilla ${vehiculo.patente}`,
        operarioId: vehiculo.operarioAsignadoId || 'op-002',
        tipoEvento: 'urgente_demora',
        notasAdicionales: `Auto check-in GPS: Vehículo arribó a menos de ${distanciaMetros}m de la obra.`,
      });
    } catch {
      // push fallback
    }

    this.notify();
    return evento;
  }

  public getEventos(empresaId?: string): EventoGeocercaObra[] {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    return this.eventos.filter((e) => e.empresa_id === targetEmpresa);
  }
}

export const geofenceService = new GeofenceVehicularService();
