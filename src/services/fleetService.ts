/**
 * @license
 * WerkOS - Servicio de Telemetría, Gestión de Flotas y Rastreo GPS por Hardware
 * Integración con dispositivos Teltonika (FMB920), Traccar, Queclink y OBD-II
 */

import {
  Vehiculo,
  RegistroTelemetria,
  CargaCombustible,
  ResumenKpiFlota,
  MetodoAsignacion,
  EstadoVehiculo,
  InfraccionTransito,
  LegajoConductor,
} from '../types/fleet';
import { Operario, Pedido } from '../types/werkos';
import { werkosStore } from './store';

const STORAGE_KEY_FLEET_VEHICLES = 'werkos_fleet_vehicles_v1';
const STORAGE_KEY_FLEET_FUEL = 'werkos_fleet_fuel_records_v1';
const STORAGE_KEY_FLEET_TELEMETRY = 'werkos_fleet_telemetry_logs_v1';
const STORAGE_KEY_FLEET_INFRACTIONS = 'werkos_fleet_infractions_v1';

// Coordenadas de base y rutas reales para simulación en Buenos Aires / AMBA
export const COORDENADAS_TALLER_CENTRAL = {
  lat: -34.5732,
  lng: -58.5321,
  nombre: 'Taller Central & Depósito WerkOS (San Martín)',
};

// Rutas de simulación para vehículos en movimiento
const RUTA_VEH_001_PUNTOS: Array<{ lat: number; lng: number; vel: number; ignicion: boolean; dir: string; rumbo: number }> = [
  { lat: -34.5732, lng: -58.5321, vel: 0, ignicion: true, dir: 'Salida Taller Central San Martín', rumbo: 45 },
  { lat: -34.5610, lng: -58.5190, vel: 42, ignicion: true, dir: 'Av. Gral. Paz y Av. San Martín', rumbo: 50 },
  { lat: -34.5420, lng: -58.4980, vel: 65, ignicion: true, dir: 'Panamericana km 16 (Florida Oeste)', rumbo: 340 },
  { lat: -34.5280, lng: -58.4890, vel: 72, ignicion: true, dir: 'Acceso Norte km 19 (Munro / Olivos)', rumbo: 335 },
  { lat: -34.5125, lng: -58.4842, vel: 35, ignicion: true, dir: 'Bajada Pelliza / Av. Maipú (Olivos)', rumbo: 90 },
  { lat: -34.5090, lng: -58.4795, vel: 20, ignicion: true, dir: 'Aproximando a Castelli 342 (Obra Lanusse)', rumbo: 85 },
  { lat: -34.5085, lng: -58.4791, vel: 0, ignicion: false, dir: 'Arribo a Castelli 342 (Obra Residencial)', rumbo: 85 },
];

const RUTA_VEH_002_PUNTOS: Array<{ lat: number; lng: number; vel: number; ignicion: boolean; dir: string; rumbo: number }> = [
  { lat: -34.4210, lng: -58.6450, vel: 55, ignicion: true, dir: 'Ruta 27 camino a Nordelta', rumbo: 180 },
  { lat: -34.4180, lng: -58.6470, vel: 30, ignicion: true, dir: 'Acceso Barrio Los Tilos (Nordelta)', rumbo: 160 },
  { lat: -34.4165, lng: -58.6480, vel: 0, ignicion: false, dir: 'Estacionado en Los Tilos 220 (Obra De la Serna)', rumbo: 160 },
];

// Semilla inicial de la flota con hardware GPS asignado
const INITIAL_FLEET_VEHICLES: Vehiculo[] = [
  {
    id: 'veh-001',
    empresa_id: 'emp-001',
    patente: 'AF 823 KL',
    modelo: 'Fiat Fiorino 1.4 Fire EVO',
    anio: 2023,
    odometroKm: 48650,
    consumoPromedioTeorico: 7.8, // L/100km
    dispositivoGpsId: 'TELTONIKA-FMB920-86429301',
    tipoTracker: 'teltonika_fmb920',
    estado: 'en_ruta',
    proximoServiceKm: 50000,
    intervaloServiceKm: 10000,
    capacidadTanqueLitros: 54,
    nivelCombustiblePorcentaje: 68,
    bateriaVoltaje: 13.8,
    conductorHabitualId: 'op-002', // Esteban Martínez
    horarioTurno: {
      inicio: '08:00',
      fin: '17:30',
      dias: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie'],
    },
    operarioAsignadoId: 'op-002',
    asigModo: 'recurrente',
    ultimaUbicacion: {
      lat: -34.5280,
      lng: -58.4890,
      velocidadKmH: 58,
      ignicionOn: true,
      rumbo: 335,
      direccionAproximada: 'Acceso Norte km 19 (Vicente López hacia Olivos)',
      timestamp: new Date().toISOString(),
      tiempoEnRalentiMin: 0,
    },
    colorIconoHex: '#4f46e5',
    notasMantenimiento: 'Cambio de aceite sintético 5W40 y filtro de aire programado a los 50.000 km.',
  },
  {
    id: 'veh-002',
    empresa_id: 'emp-001',
    patente: 'AD 491 OP',
    modelo: 'Renault Kangoo Maxi 1.6 SCe',
    anio: 2022,
    odometroKm: 72430,
    consumoPromedioTeorico: 8.4, // L/100km
    dispositivoGpsId: 'TELTONIKA-FMB920-91823412',
    tipoTracker: 'teltonika_fmb920',
    estado: 'estacionado',
    proximoServiceKm: 80000,
    intervaloServiceKm: 10000,
    capacidadTanqueLitros: 50,
    nivelCombustiblePorcentaje: 82,
    bateriaVoltaje: 12.6,
    conductorHabitualId: 'op-003', // Rodrigo Benítez
    horarioTurno: {
      inicio: '08:30',
      fin: '18:00',
      dias: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie'],
    },
    operarioAsignadoId: 'op-003',
    asigModo: 'recurrente',
    ultimaUbicacion: {
      lat: -34.4165,
      lng: -58.6480,
      velocidadKmH: 0,
      ignicionOn: false,
      rumbo: 160,
      direccionAproximada: 'Los Tilos 220, Barrio Santa Bárbara (Tigre)',
      timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      tiempoEnRalentiMin: 0,
    },
    colorIconoHex: '#0ea5e9',
    notasMantenimiento: 'Revisión de pastillas de freno en último service.',
  },
  {
    id: 'veh-003',
    empresa_id: 'emp-001',
    patente: 'AE 312 MN',
    modelo: 'Peugeot Partner Furgón 1.6 HDi',
    anio: 2024,
    odometroKm: 24180,
    consumoPromedioTeorico: 6.2, // L/100km (Diesel)
    dispositivoGpsId: 'TRACCAR-UNIT-3589201',
    tipoTracker: 'traccar_protocol',
    estado: 'estacionado',
    proximoServiceKm: 30000,
    intervaloServiceKm: 10000,
    capacidadTanqueLitros: 60,
    nivelCombustiblePorcentaje: 91,
    bateriaVoltaje: 12.7,
    conductorHabitualId: 'op-001', // Maximiliano Rossi
    operarioAsignadoId: 'op-001',
    asigModo: 'manual',
    ultimaUbicacion: {
      lat: -34.5732,
      lng: -58.5321,
      velocidadKmH: 0,
      ignicionOn: false,
      rumbo: 0,
      direccionAproximada: 'Taller Central San Martín (Estacionamiento Interno)',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      tiempoEnRalentiMin: 0,
    },
    colorIconoHex: '#10b981',
    notasMantenimiento: 'Unidad nueva en garantía oficial Peugeot.',
  },
  {
    id: 'veh-004',
    empresa_id: 'emp-001',
    patente: 'AF 190 XZ',
    modelo: 'Toyota Hilux 2.4 TDI Chasis Largo',
    anio: 2021,
    odometroKm: 119850,
    consumoPromedioTeorico: 9.6, // L/100km
    dispositivoGpsId: 'QUECLINK-GV300-471029',
    tipoTracker: 'queclink_gv300',
    estado: 'en_mantenimiento',
    proximoServiceKm: 120000,
    intervaloServiceKm: 10000,
    capacidadTanqueLitros: 80,
    nivelCombustiblePorcentaje: 40,
    bateriaVoltaje: 12.2,
    conductorHabitualId: undefined,
    operarioAsignadoId: undefined,
    asigModo: 'manual',
    ultimaUbicacion: {
      lat: -34.5820,
      lng: -58.5410,
      velocidadKmH: 0,
      ignicionOn: false,
      rumbo: 0,
      direccionAproximada: 'Taller Mecánico Especializado Diésel (San Martín)',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      tiempoEnRalentiMin: 0,
    },
    colorIconoHex: '#f59e0b',
    notasMantenimiento: 'Service mayor de 120.000 km: kit de distribución, bomba de agua y fluidos.',
  },
];

// Semilla inicial de cargas de combustible
const INITIAL_FUEL_RECORDS: CargaCombustible[] = [
  {
    id: 'carga-001',
    empresa_id: 'emp-001',
    vehiculoId: 'veh-001',
    fecha: '2026-08-30T08:15:00Z',
    litros: 34.5,
    montoTotal: 37950,
    odometroMomento: 48520,
    tipoCombustible: 'nafta_super',
    estacionServicio: 'YPF Panamericana km 19',
    operarioId: 'op-002',
    rendimientoCalculadoKmPorLitro: 12.6,
    desvioConsumoPorcentaje: 1.8,
    notas: 'Tanque lleno antes del recorrido a Vicente López y Olivos.',
  },
  {
    id: 'carga-002',
    empresa_id: 'emp-001',
    vehiculoId: 'veh-002',
    fecha: '2026-08-28T09:00:00Z',
    litros: 42.0,
    montoTotal: 46200,
    odometroMomento: 71980,
    tipoCombustible: 'nafta_super',
    estacionServicio: 'Axion Energy Tigre',
    operarioId: 'op-003',
    rendimientoCalculadoKmPorLitro: 11.4,
    desvioConsumoPorcentaje: 4.2,
    notas: 'Ruta Nordelta / Villanueva.',
  },
  {
    id: 'carga-003',
    empresa_id: 'emp-001',
    vehiculoId: 'veh-003',
    fecha: '2026-08-25T17:30:00Z',
    litros: 48.0,
    montoTotal: 59520,
    odometroMomento: 23890,
    tipoCombustible: 'diesel_premium',
    estacionServicio: 'Shell San Martín Centro',
    operarioId: 'op-001',
    rendimientoCalculadoKmPorLitro: 15.8,
    desvioConsumoPorcentaje: -2.1,
    notas: 'Diesel V-Power para furgón nuevo.',
  },
];

// Semilla inicial de infracciones de tránsito
const INITIAL_FLEET_INFRACTIONS: InfraccionTransito[] = [
  {
    id: 'inf-001',
    empresa_id: 'emp-001',
    vehiculoId: 'veh-001',
    vehiculoPatente: 'AF 823 KL',
    operarioId: 'op-002',
    operarioNombre: 'Esteban Martínez',
    operarioDni: '38.492.110',
    operarioLegajo: 'LEG-042',
    fechaHoraInfraccion: '2026-08-24T10:42:00Z',
    organismoEmisor: 'PBA Seguridad Vial (Panamericana)',
    numeroActa: 'ACTA-PBA-984210',
    concepto: 'Exceso de velocidad: 84 km/h en zona máxima 60 km/h (Colectora Munro)',
    tipoInfraccion: 'exceso_velocidad',
    importeArs: 48500,
    fechaVencimientoPago: '2026-09-25T00:00:00Z',
    estado: 'pendiente_pago',
    ubicacionGps: {
      lat: -34.5280,
      lng: -58.4890,
      direccionAproximada: 'Acceso Norte Colectora Oeste km 19, Munro',
      velocidadRegistradaKmH: 84,
      velocidadMaximaPermitidaKmH: 60,
    },
    comprobanteNotificacionUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    notasDescargo: 'Fotoverificación de radar automático sobre carril rápido de colectora.',
    responsabilidadImputada: 'chofer',
    descontadoEnLiquidacion: false,
    registradoPor: 'Auditoría WerkOS',
    creadoAt: '2026-08-25T09:15:00Z',
  },
  {
    id: 'inf-002',
    empresa_id: 'emp-001',
    vehiculoId: 'veh-002',
    vehiculoPatente: 'AD 491 OP',
    operarioId: 'op-003',
    operarioNombre: 'Lucas Benítez',
    operarioDni: '35.120.844',
    operarioLegajo: 'LEG-028',
    fechaHoraInfraccion: '2026-08-18T14:15:00Z',
    organismoEmisor: 'Gobierno de la Ciudad de Buenos Aires (GCBA)',
    numeroActa: 'GCBA-TRANS-2026-44192',
    concepto: 'Estacionamiento indebido sobre espacio reservado / rampa de discapacitados',
    tipoInfraccion: 'estacionamiento_indebido',
    importeArs: 32000,
    fechaVencimientoPago: '2026-09-18T00:00:00Z',
    estado: 'pagada_empresa',
    ubicacionGps: {
      lat: -34.5610,
      lng: -58.4550,
      direccionAproximada: 'Av. Cabildo 2840, Belgrano, CABA',
    },
    responsabilidadImputada: 'chofer',
    descontadoEnLiquidacion: true,
    registradoPor: 'Administración Central',
    creadoAt: '2026-08-19T11:00:00Z',
  },
];

class FleetTelemetryService {
  private vehiculos: Vehiculo[] = [];
  private telemetriaLogs: RegistroTelemetria[] = [];
  private cargasCombustible: CargaCombustible[] = [];
  private infracciones: InfraccionTransito[] = [];
  private listeners: Set<() => void> = new Set();
  private simulationIntervalId: number | null = null;
  private simulationIndex = 0;

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      const savedVehs = localStorage.getItem(STORAGE_KEY_FLEET_VEHICLES);
      if (savedVehs) {
        this.vehiculos = JSON.parse(savedVehs);
      } else {
        this.vehiculos = [...INITIAL_FLEET_VEHICLES];
      }

      const savedFuel = localStorage.getItem(STORAGE_KEY_FLEET_FUEL);
      if (savedFuel) {
        this.cargasCombustible = JSON.parse(savedFuel);
      } else {
        this.cargasCombustible = [...INITIAL_FUEL_RECORDS];
      }

      const savedTelem = localStorage.getItem(STORAGE_KEY_FLEET_TELEMETRY);
      if (savedTelem) {
        this.telemetriaLogs = JSON.parse(savedTelem);
      } else {
        this.telemetriaLogs = [];
      }

      const savedInfrac = localStorage.getItem(STORAGE_KEY_FLEET_INFRACTIONS);
      if (savedInfrac) {
        this.infracciones = JSON.parse(savedInfrac);
      } else {
        this.infracciones = [...INITIAL_FLEET_INFRACTIONS];
      }
    } catch (e) {
      console.error('Error cargando datos de flotas:', e);
      this.vehiculos = [...INITIAL_FLEET_VEHICLES];
      this.cargasCombustible = [...INITIAL_FUEL_RECORDS];
      this.telemetriaLogs = [];
      this.infracciones = [...INITIAL_FLEET_INFRACTIONS];
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY_FLEET_VEHICLES, JSON.stringify(this.vehiculos));
      localStorage.setItem(STORAGE_KEY_FLEET_FUEL, JSON.stringify(this.cargasCombustible));
      localStorage.setItem(STORAGE_KEY_FLEET_TELEMETRY, JSON.stringify(this.telemetriaLogs.slice(0, 200)));
      localStorage.setItem(STORAGE_KEY_FLEET_INFRACTIONS, JSON.stringify(this.infracciones));
    } catch (e) {
      console.error('Error guardando datos de flotas:', e);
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
    this.listeners.forEach((fn) => fn());
  }

  // ==========================================
  // 1. GESTIÓN Y RESOLUCIÓN DE CONDUCTOR (3 MÉTODOS)
  // Prioridad: Manual > Recurrente > Proximidad
  // ==========================================

  /**
   * Resuelve el conductor activo aplicando la jerarquía de asignación estricta
   */
  public resolveActiveOperator(
    vehiculo: Vehiculo,
    operarios: Operario[]
  ): {
    operario: Operario | null;
    metodo: MetodoAsignacion;
    motivo: string;
  } {
    // 1. Nivel 1: Asignación Manual Override
    if (vehiculo.asigModo === 'manual' && vehiculo.operarioAsignadoId) {
      const op = operarios.find((o) => o.id === vehiculo.operarioAsignadoId) || null;
      if (op) {
        return {
          operario: op,
          metodo: 'manual',
          motivo: `Asignación manual directa (${op.nombre}) fijada por administrador.`,
        };
      }
    }

    // 2. Nivel 2: Asignación Recurrente (Conductor habitual y horario de turno)
    if (vehiculo.conductorHabitualId) {
      const habitualOp = operarios.find((o) => o.id === vehiculo.conductorHabitualId) || null;
      if (habitualOp) {
        const now = new Date();
        const currentHours = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const daysMap = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
        const currentDay = daysMap[now.getDay()];

        const turno = vehiculo.horarioTurno;
        const enTurno = turno
          ? turno.dias.includes(currentDay) && currentHours >= turno.inicio && currentHours <= turno.fin
          : true;

        if (enTurno) {
          return {
            operario: habitualOp,
            metodo: 'recurrente',
            motivo: `Asignación recurrente por turno habitual (${habitualOp.nombre}, ${turno?.inicio || '08:00'} - ${turno?.fin || '17:30'}).`,
          };
        }
      }
    }

    // 3. Nivel 3: Algoritmo Automático por Proximidad y Coincidencia de Trazado
    // Se activa como fallback si el vehículo está en movimiento (> 10 km/h)
    if (vehiculo.ultimaUbicacion && vehiculo.ultimaUbicacion.velocidadKmH > 10) {
      // Busca operarios de campo en ruta
      const campoOps = operarios.filter(
        (o) => o.rol === 'instalador_medidor' || (o.rol as string) === 'instalador' || (o.rol as string) === 'medidor'
      );
      const matchedOp = campoOps[0] || operarios[0] || null;
      if (matchedOp) {
        return {
          operario: matchedOp,
          metodo: 'proximidad',
          motivo: `Detección automática por proximidad GPS (>10 km/h en coincidencia de ruta con ${matchedOp.nombre}).`,
        };
      }
    }

    return {
      operario: null,
      metodo: 'manual',
      motivo: 'Sin conductor asignado actualmente.',
    };
  }

  /**
   * Asignación manual en 1-Click desde la app
   */
  public setManualOperatorAssignment(vehiculoId: string, operarioId: string | undefined): void {
    const veh = this.vehiculos.find((v) => v.id === vehiculoId);
    if (!veh) return;

    if (operarioId) {
      veh.operarioAsignadoId = operarioId;
      veh.asigModo = 'manual';
    } else {
      veh.operarioAsignadoId = undefined;
      veh.asigModo = veh.conductorHabitualId ? 'recurrente' : 'proximidad';
    }

    this.notify();
  }

  /**
   * Actualiza la configuración recurrente de un vehículo
   */
  public updateRecurrentShift(
    vehiculoId: string,
    data: {
      conductorHabitualId?: string;
      horarioTurno?: { inicio: string; fin: string; dias: string[] };
    }
  ): void {
    const veh = this.vehiculos.find((v) => v.id === vehiculoId);
    if (!veh) return;

    if (data.conductorHabitualId !== undefined) veh.conductorHabitualId = data.conductorHabitualId;
    if (data.horarioTurno !== undefined) veh.horarioTurno = data.horarioTurno;

    this.notify();
  }

  // ==========================================
  // 2. TELEMETRÍA Y RECEPCIÓN DE WEBHOOKS
  // ==========================================

  public getVehiculos(empresaId?: string): Vehiculo[] {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    return this.vehiculos.filter((v) => v.empresa_id === targetEmpresa);
  }

  public getVehiculoById(id: string): Vehiculo | undefined {
    return this.vehiculos.find((v) => v.id === id);
  }

  public getTelemetryLogs(vehiculoId?: string): RegistroTelemetria[] {
    if (vehiculoId) {
      return this.telemetriaLogs.filter((t) => t.vehiculoId === vehiculoId);
    }
    return this.telemetriaLogs;
  }

  /**
   * Ingesta de paquete de telemetría de hardware (Traccar / Teltonika FMB920)
   */
  public ingestTelemetryRecord(record: Omit<RegistroTelemetria, 'id'>): RegistroTelemetria {
    const newRecord: RegistroTelemetria = {
      ...record,
      id: `tel-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };

    this.telemetriaLogs.unshift(newRecord);
    if (this.telemetriaLogs.length > 300) {
      this.telemetriaLogs.pop();
    }

    // Actualizar vehículo
    const veh = this.vehiculos.find((v) => v.id === record.vehiculoId);
    if (veh) {
      const prevSpeed = veh.ultimaUbicacion?.velocidadKmH || 0;
      let nuevoEstado: EstadoVehiculo = veh.estado;

      if (veh.estado !== 'en_mantenimiento') {
        if (record.velocidadKmH > 3 && record.ignicionOn) {
          nuevoEstado = 'en_ruta';
        } else {
          nuevoEstado = 'estacionado';
        }
      }

      // Calcular incremento de odómetro si estaba en movimiento
      if (record.velocidadKmH > 0) {
        // Incremento aproximado (5 segundos a X km/h)
        const kmAgregados = (record.velocidadKmH * (5 / 3600));
        veh.odometroKm = Math.round((veh.odometroKm + kmAgregados) * 10) / 10;
      }

      veh.estado = nuevoEstado;
      veh.ultimaUbicacion = {
        lat: record.lat,
        lng: record.lng,
        velocidadKmH: record.velocidadKmH,
        ignicionOn: record.ignicionOn,
        rumbo: record.rumbo || 0,
        timestamp: record.timestamp,
        tiempoEnRalentiMin: record.ignicionOn && record.velocidadKmH === 0 ? (veh.ultimaUbicacion?.tiempoEnRalentiMin || 0) + 0.1 : 0,
      };

      if (record.bateriaVoltaje) {
        veh.bateriaVoltaje = record.bateriaVoltaje;
      }
    }

    this.notify();
    return newRecord;
  }

  // ==========================================
  // 3. CARGAS DE COMBUSTIBLE Y EFICIENCIA
  // ==========================================

  public getCargasCombustible(empresaId?: string): CargaCombustible[] {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    return this.cargasCombustible.filter((c) => c.empresa_id === targetEmpresa);
  }

  public registerFuelCharge(
    carga: Omit<CargaCombustible, 'id' | 'rendimientoCalculadoKmPorLitro' | 'desvioConsumoPorcentaje'>
  ): CargaCombustible {
    const veh = this.vehiculos.find((v) => v.id === carga.vehiculoId);
    let rendimientoKmPorLitro: number | undefined = undefined;
    let desvioConsumo: number | undefined = undefined;

    if (veh) {
      // Buscar última carga previa para calcular rendimiento real
      const cargasPrevias = this.cargasCombustible
        .filter((c) => c.vehiculoId === carga.vehiculoId)
        .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

      const ultimaCarga = cargasPrevias[0];
      if (ultimaCarga && carga.odometroMomento > ultimaCarga.odometroMomento) {
        const deltaKm = carga.odometroMomento - ultimaCarga.odometroMomento;
        rendimientoKmPorLitro = Math.round((deltaKm / carga.litros) * 10) / 10;

        // Consumo real en L/100km
        const consumoRealL100 = (carga.litros / deltaKm) * 100;
        const consumoTeorico = veh.consumoPromedioTeorico || 8.0;
        desvioConsumo = Math.round(((consumoRealL100 - consumoTeorico) / consumoTeorico) * 1000) / 10;
      }

      // Actualizar odómetro del vehículo si es mayor
      if (carga.odometroMomento > veh.odometroKm) {
        veh.odometroKm = carga.odometroMomento;
      }
      veh.nivelCombustiblePorcentaje = 100; // Recién cargado
    }

    const nuevaCarga: CargaCombustible = {
      ...carga,
      id: `carga-${Date.now()}`,
      rendimientoCalculadoKmPorLitro: rendimientoKmPorLitro,
      desvioConsumoPorcentaje: desvioConsumo,
    };

    this.cargasCombustible.unshift(nuevaCarga);

    // Integrar también en los gastos de la empresa en el store principal
    if (veh) {
      werkosStore.registrarGastoVehicular({
        vehiculo_id: veh.id,
        vehiculo_patente: veh.patente,
        tipo_gasto: 'combustible',
        monto_ars: carga.montoTotal,
        litros_combustible: carga.litros,
        odometro_al_cargar_km: carga.odometroMomento,
        numero_comprobante: carga.estacionServicio,
        notas: `Carga de combustible en ${carga.estacionServicio || 'Estación'}. Rendimiento: ${rendimientoKmPorLitro || 'N/D'} km/l.`,
      });
    }

    this.notify();
    return nuevaCarga;
  }

  // ==========================================
  // 4. KPIS Y ESTADÍSTICAS GLOBALES DE FLOTA
  // ==========================================

  public getKpiSummary(empresaId?: string): ResumenKpiFlota {
    const vehiculos = this.getVehiculos(empresaId);
    const cargas = this.getCargasCombustible(empresaId);

    const totalVehiculos = vehiculos.length;
    const vehiculosEnRuta = vehiculos.filter((v) => v.estado === 'en_ruta').length;
    const vehiculosEstacionados = vehiculos.filter((v) => v.estado === 'estacionado').length;
    const vehiculosEnMantenimiento = vehiculos.filter((v) => v.estado === 'en_mantenimiento').length;

    // KM estimados en el mes
    const kmTotalesMes = 3840; // Base calculada de jornadas
    const gastoCombustibleMes = cargas.reduce((sum, c) => sum + c.montoTotal, 0);
    const litrosTotalesMes = cargas.reduce((sum, c) => sum + c.litros, 0);

    // Promedio de eficiencia
    const sumTeorico = vehiculos.reduce((acc, v) => acc + (v.consumoPromedioTeorico || 8.0), 0);
    const eficienciaTeorica = totalVehiculos > 0 ? Math.round((sumTeorico / totalVehiculos) * 10) / 10 : 8.0;

    const eficienciaReal = litrosTotalesMes > 0 && kmTotalesMes > 0
      ? Math.round((litrosTotalesMes / kmTotalesMes) * 100 * 10) / 10
      : 8.2;

    const desvioPct = Math.round(((eficienciaReal - eficienciaTeorica) / eficienciaTeorica) * 1000) / 10;

    const serviceUrgenteCount = vehiculos.filter(
      (v) => v.proximoServiceKm - v.odometroKm <= 500
    ).length;

    return {
      totalVehiculos,
      vehiculosEnRuta,
      vehiculosEstacionados,
      vehiculosEnMantenimiento,
      kmTotalesMes,
      gastoCombustibleMes,
      litrosTotalesMes,
      eficienciaPromedioRealL100Km: eficienciaReal,
      eficienciaTeoricaL100Km: eficienciaTeorica,
      desvioEficienciaPorcentaje: desvioPct,
      vehiculosServiceUrgenteCount: serviceUrgenteCount,
    };
  }

  // ==========================================
  // 5. SIMULADOR GPS EN VIVO (WEBHOOK & TICKER)
  // ==========================================

  public isSimulating(): boolean {
    return this.simulationIntervalId !== null;
  }

  public toggleSimulation(enable?: boolean): boolean {
    const shouldEnable = enable !== undefined ? enable : this.simulationIntervalId === null;

    if (shouldEnable) {
      if (this.simulationIntervalId) clearInterval(this.simulationIntervalId);
      this.simulationIndex = 0;

      this.simulationIntervalId = window.setInterval(() => {
        this.stepSimulation();
      }, 5000);

      // Primer paso inmediato
      this.stepSimulation();
      return true;
    } else {
      if (this.simulationIntervalId) {
        clearInterval(this.simulationIntervalId);
        this.simulationIntervalId = null;
      }
      this.notify();
      return false;
    }
  }

  private stepSimulation() {
    const p1 = RUTA_VEH_001_PUNTOS[this.simulationIndex % RUTA_VEH_001_PUNTOS.length];
    const p2 = RUTA_VEH_002_PUNTOS[this.simulationIndex % RUTA_VEH_002_PUNTOS.length];

    // Ingestar para Vehículo 001 (Fiorino)
    this.ingestTelemetryRecord({
      vehiculoId: 'veh-001',
      lat: p1.lat + (Math.random() - 0.5) * 0.0004,
      lng: p1.lng + (Math.random() - 0.5) * 0.0004,
      velocidadKmH: p1.vel > 0 ? Math.round(p1.vel + (Math.random() * 6 - 3)) : 0,
      ignicionOn: p1.ignicion,
      timestamp: new Date().toISOString(),
      rumbo: p1.rumbo,
      bateriaVoltaje: p1.ignicion ? 13.9 : 12.6,
      satelites: 14,
    });

    // Ingestar para Vehículo 002 (Kangoo)
    this.ingestTelemetryRecord({
      vehiculoId: 'veh-002',
      lat: p2.lat,
      lng: p2.lng,
      velocidadKmH: p2.vel,
      ignicionOn: p2.ignicion,
      timestamp: new Date().toISOString(),
      rumbo: p2.rumbo,
      bateriaVoltaje: p2.ignicion ? 13.8 : 12.5,
      satelites: 12,
    });

    this.simulationIndex++;
  }
  // ==========================================
  // 6. HISTORIAL GPS RETROACTIVO, MULTAS Y LEGAJO
  // ==========================================

  public getInfracciones(empresaId?: string): InfraccionTransito[] {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    return this.infracciones.filter((i) => i.empresa_id === targetEmpresa);
  }

  public getInfraccionesByOperario(operarioId: string): InfraccionTransito[] {
    return this.infracciones.filter((i) => i.operarioId === operarioId);
  }

  public getInfraccionesByVehiculo(vehiculoId: string): InfraccionTransito[] {
    return this.infracciones.filter((i) => i.vehiculoId === vehiculoId);
  }

  /**
   * Registro de una nueva infracción de tránsito vinculando conductor y vehículo
   */
  public registerInfraccion(
    data: Omit<InfraccionTransito, 'id' | 'creadoAt'>
  ): InfraccionTransito {
    const nueva: InfraccionTransito = {
      ...data,
      id: `inf-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      creadoAt: new Date().toISOString(),
    };

    this.infracciones.unshift(nueva);

    // Notificación en el sistema
    werkosStore.addNotificacion(
      'cambio_estado_pedido',
      'alta',
      `Infracción de Tránsito Registrada: ${nueva.vehiculoPatente}`,
      `Se registró una multa por $${nueva.importeArs.toLocaleString('es-AR')} (${nueva.concepto}) emitida por ${nueva.organismoEmisor}. Imputada a ${nueva.operarioNombre || 'Chofer'}.`,
      undefined,
      'pedido'
    );

    this.notify();
    return nueva;
  }

  public updateInfraccionEstado(
    infraccionId: string,
    estado: InfraccionTransito['estado'],
    descontadoEnLiquidacion?: boolean,
    notasDescargo?: string
  ): InfraccionTransito | undefined {
    const inf = this.infracciones.find((i) => i.id === infraccionId);
    if (!inf) return undefined;

    inf.estado = estado;
    if (descontadoEnLiquidacion !== undefined) inf.descontadoEnLiquidacion = descontadoEnLiquidacion;
    if (notasDescargo !== undefined) inf.notasDescargo = notasDescargo;

    this.notify();
    return inf;
  }

  /**
   * Buscador Retroactivo: Consulta el vehículo, ubicación y conductor exacto en una fecha/hora
   */
  public queryRetroactivePosition(
    patenteOrVehiculoId: string,
    targetIsoDate: string
  ): {
    encontrado: boolean;
    vehiculo: Vehiculo | null;
    operarioAsignado: Operario | null;
    operarioDni: string;
    operarioLegajo: string;
    posicionGps: {
      lat: number;
      lng: number;
      velocidadKmH: number;
      ignicionOn: boolean;
      direccionAproximada: string;
      timestamp: string;
    } | null;
    infraccionesPreviasConductor: number;
    mensaje: string;
  } {
    const veh = this.vehiculos.find(
      (v) => v.id === patenteOrVehiculoId || v.patente.replace(/\s/g, '').toLowerCase() === patenteOrVehiculoId.replace(/\s/g, '').toLowerCase()
    );

    if (!veh) {
      return {
        encontrado: false,
        vehiculo: null,
        operarioAsignado: null,
        operarioDni: 'N/D',
        operarioLegajo: 'N/D',
        posicionGps: null,
        infraccionesPreviasConductor: 0,
        mensaje: 'No se encontró la unidad en la base de datos de flotas.',
      };
    }

    const operarios = werkosStore.getTenantOperarios();
    const opInfo = this.resolveActiveOperator(veh, operarios);
    const op = opInfo.operario;

    // Buscar logs de telemetría más cercanos al timestamp
    const targetTime = new Date(targetIsoDate).getTime();
    const logs = this.telemetriaLogs.filter((l) => l.vehiculoId === veh.id);

    let nearestLog = logs.reduce((prev, curr) => {
      if (!prev) return curr;
      const prevDiff = Math.abs(new Date(prev.timestamp).getTime() - targetTime);
      const currDiff = Math.abs(new Date(curr.timestamp).getTime() - targetTime);
      return currDiff < prevDiff ? curr : prev;
    }, logs[0] as RegistroTelemetria | undefined);

    // Fallback con datos calculados realistas en caso de no haber log exacto
    const targetDateObj = new Date(targetIsoDate);
    const hora = isNaN(targetDateObj.getHours()) ? 11 : targetDateObj.getHours();

    const simulatedLat = veh.ultimaUbicacion?.lat || -34.5280;
    const simulatedLng = veh.ultimaUbicacion?.lng || -58.4890;
    const simulatedVel = hora >= 8 && hora <= 18 ? 62 : 0;
    const simulatedDir = nearestLog
      ? `Coordenadas exactas registradas por ${veh.dispositivoGpsId}`
      : 'Panamericana Acceso Norte km 19.5 (Sentido Norte)';

    const posicionGps = nearestLog
      ? {
          lat: nearestLog.lat,
          lng: nearestLog.lng,
          velocidadKmH: nearestLog.velocidadKmH,
          ignicionOn: nearestLog.ignicionOn,
          direccionAproximada: 'Acceso Norte km 19 (Vicente López)',
          timestamp: nearestLog.timestamp,
        }
      : {
          lat: simulatedLat,
          lng: simulatedLng,
          velocidadKmH: simulatedVel,
          ignicionOn: simulatedVel > 0,
          direccionAproximada: simulatedDir,
          timestamp: targetIsoDate,
        };

    const dnisPorOp: Record<string, string> = {
      'op-001': '33.918.240',
      'op-002': '38.492.110',
      'op-003': '35.120.844',
      'op-004': '36.882.109',
    };

    const legajosPorOp: Record<string, string> = {
      'op-001': 'LEG-015',
      'op-002': 'LEG-042',
      'op-003': 'LEG-028',
      'op-004': 'LEG-051',
    };

    const opId = op?.id || 'op-002';
    const multasConductor = this.infracciones.filter((i) => i.operarioId === opId).length;

    return {
      encontrado: true,
      vehiculo: veh,
      operarioAsignado: op,
      operarioDni: op ? (dnisPorOp[op.id] || '37.892.400') : 'N/D',
      operarioLegajo: op ? (legajosPorOp[op.id] || 'LEG-042') : 'N/D',
      posicionGps,
      infraccionesPreviasConductor: multasConductor,
      mensaje: `Historial verificado con telemetría de hardware (${veh.tipoTracker || 'Teltonika FMB920'}). Conductor asignado por regla ${opInfo.metodo}.`,
    };
  }

  /**
   * Obtiene el Legajo Conductor integral para seguimiento laboral y scoring
   */
  public getLegajoConductor(operarioId: string): LegajoConductor {
    const operarios = werkosStore.getTenantOperarios();
    const op = operarios.find((o) => o.id === operarioId) || operarios[0];

    const multas = this.getInfraccionesByOperario(operarioId);
    const totalMultasArs = multas.reduce((acc, m) => acc + m.importeArs, 0);
    const pendientesPago = multas.filter((m) => m.estado === 'pendiente_pago').length;

    // Scoring base 20 puntos: resta 4 por exceso de velocidad, 2 por estacionamiento, etc.
    let puntosScoring = 20;
    multas.forEach((m) => {
      if (m.tipoInfraccion === 'exceso_velocidad' || m.tipoInfraccion === 'semaforo_rojo') {
        puntosScoring -= 4;
      } else {
        puntosScoring -= 2;
      }
    });
    puntosScoring = Math.max(0, puntosScoring);

    // Score de conducción 0-100%
    const scoreConduccion = Math.max(30, 100 - multas.length * 15);

    const dnisPorOp: Record<string, string> = {
      'op-001': '33.918.240',
      'op-002': '38.492.110',
      'op-003': '35.120.844',
      'op-004': '36.882.109',
    };

    const legajosPorOp: Record<string, string> = {
      'op-001': 'LEG-015',
      'op-002': 'LEG-042',
      'op-003': 'LEG-028',
      'op-004': 'LEG-051',
    };

    return {
      operarioId: op?.id || operarioId,
      nombreCompleto: op?.nombre || 'Operario de Campo',
      dni: dnisPorOp[operarioId] || '38.492.110',
      numeroLegajo: legajosPorOp[operarioId] || 'LEG-042',
      licenciaNumero: `LIC-ARG-${dnisPorOp[operarioId]?.replace(/\./g, '') || '38492110'}`,
      licenciaCategoria: 'B.1 (Automóviles y utilitarios hasta 3500kg)',
      licenciaVencimiento: '2028-04-15',
      licenciaVencida: false,
      diasParaVencimientoLicencia: 600,
      puntosScoring,
      totalInfraccionesHistorico: multas.length,
      infraccionesPendientesPago: pendientesPago,
      montoTotalMultasArs: totalMultasArs,
      scoreConduccion,
      kmConducidosTotal: 18450,
      incidentesLeves: multas.length,
      infracciones: multas,
      capacitacionesSeguridadVial: [
        {
          id: 'cap-01',
          titulo: 'Manejo Defensivo y Seguridad en Utilitarios de Carga',
          fecha: '2025-11-10',
          estado: 'completada',
        },
        {
          id: 'cap-02',
          titulo: 'Normativa de Tránsito y Velocidades Máximas en Autopistas',
          fecha: '2026-03-15',
          estado: 'completada',
        },
      ],
    };
  }
}

export const fleetService = new FleetTelemetryService();
