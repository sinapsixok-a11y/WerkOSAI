/**
 * @license
 * WerkOS - Módulo de Gestión de Flotas, Rastreo GPS por Hardware y Telemetría
 * Tipos TypeScript rigurosos para integración con Traccar, Teltonika y Sensores OBD-II
 */

export type EstadoVehiculo = 'en_ruta' | 'estacionado' | 'en_mantenimiento';

export type MetodoAsignacion = 'manual' | 'recurrente' | 'proximidad';

export type TipoCombustible =
  | 'nafta_super'
  | 'nafta_premium'
  | 'diesel_comun'
  | 'diesel_premium'
  | 'gnc';

export type TipoDispositivoGps =
  | 'teltonika_fmb920'
  | 'traccar_protocol'
  | 'queclink_gv300'
  | 'obd2_dongle'
  | 'app_cuadrilla_gps';

export interface HorarioTurnoVehiculo {
  inicio: string; // "08:00"
  fin: string; // "17:30"
  dias: string[]; // ["Lun", "Mar", "Mie", "Jue", "Vie"]
}

export interface UltimaUbicacionVehiculo {
  lat: number;
  lng: number;
  velocidadKmH: number;
  ignicionOn: boolean;
  rumbo: number; // 0 - 360 grados
  direccionAproximada?: string;
  timestamp: string;
  tiempoEnRalentiMin?: number;
}

export interface Vehiculo {
  id: string;
  empresa_id: string;
  patente: string;
  modelo: string; // ej: "Fiat Fiorino 1.4 Fire EVO", "Renault Kangoo Maxi", "Peugeot Partner HDi"
  anio: number;
  odometroKm: number; // lectura acumulada en vivo
  consumoPromedioTeorico: number; // litros cada 100km (ej: 7.8 L/100km)
  dispositivoGpsId: string; // ID / IMEI del tracker hardware (ej: "TELT-8649201948", "TRACCAR-UNIT-04")
  tipoTracker?: TipoDispositivoGps;
  estado: EstadoVehiculo;
  proximoServiceKm: number; // Kilometraje límite del próximo service
  intervaloServiceKm?: number; // Cada cuántos km se hace service (ej: 10000 km)
  capacidadTanqueLitros?: number;
  nivelCombustiblePorcentaje?: number;
  bateriaVoltaje?: number;
  
  // 3 Niveles de Asignación (Manual > Recurrente > Proximidad)
  conductorHabitualId?: string; // ID de Operario para asignación recurrente fija
  horarioTurno?: HorarioTurnoVehiculo;
  operarioAsignadoId?: string; // ID de Operario activo (override manual o resuelto)
  asigModo?: MetodoAsignacion; // Modo de resolución actual
  
  ultimaUbicacion?: UltimaUbicacionVehiculo;
  colorIconoHex?: string;
  notasMantenimiento?: string;
}

export interface RegistroTelemetria {
  id: string;
  vehiculoId: string;
  lat: number;
  lng: number;
  velocidadKmH: number;
  ignicionOn: boolean;
  timestamp: string;
  rumbo?: number;
  satelites?: number;
  bateriaVoltaje?: number;
  temperaturaMotorC?: number;
  evento?:
    | 'posicion_periodica'
    | 'ignicion_on'
    | 'ignicion_off'
    | 'exceso_velocidad'
    | 'ralenti_excesivo'
    | 'geocerca_arribo'
    | 'geocerca_egreso';
}

export interface CargaCombustible {
  id: string;
  empresa_id: string;
  vehiculoId: string;
  fecha: string;
  litros: number;
  montoTotal: number;
  odometroMomento: number;
  tipoCombustible: TipoCombustible;
  estacionServicio?: string; // ej: "YPF Directo Nordelta", "Axion Energy Panamericana"
  operarioId?: string;
  comprobanteFotoUrl?: string;
  rendimientoCalculadoKmPorLitro?: number;
  desvioConsumoPorcentaje?: number; // % de diferencia con el consumo teórico
  notas?: string;
  ubicacionGpsCarga?: {
    lat: number;
    lng: number;
    direccionDetectada?: string;
    distanciaEstacionMetros?: number;
    esUbicacionValida?: boolean;
    alertaFraudePosible?: boolean;
  };
}

export type TipoInfraccion =
  | 'exceso_velocidad'
  | 'estacionamiento_indebido'
  | 'semaforo_rojo'
  | 'giro_indebido'
  | 'uso_celular'
  | 'falta_cinturon'
  | 'documentacion_vencida'
  | 'peaje_sin_tag'
  | 'otro';

export type EstadoInfraccion =
  | 'pendiente_pago'
  | 'pagada_empresa'
  | 'descontada_chofer'
  | 'apelada'
  | 'anulada';

export interface InfraccionTransito {
  id: string;
  empresa_id: string;
  vehiculoId: string;
  vehiculoPatente: string;
  operarioId?: string;
  operarioNombre?: string;
  operarioDni?: string;
  operarioLegajo?: string;
  fechaHoraInfraccion: string; // ISO datetime
  organismoEmisor: string; // ej: "Gobierno de la Ciudad de Buenos Aires (GCBA)", "PBA Seguridad Vial", "Municipalidad de San Isidro", "Vialidad Nacional"
  numeroActa?: string;
  concepto: string; // ej: "Exceso de velocidad (>80 km/h en Panamericana km 18)", "Estacionar en zona prohibida / ochava"
  tipoInfraccion: TipoInfraccion;
  importeArs: number;
  fechaVencimientoPago?: string;
  estado: EstadoInfraccion;
  ubicacionGps?: {
    lat: number;
    lng: number;
    direccionAproximada: string;
    velocidadRegistradaKmH?: number;
    velocidadMaximaPermitidaKmH?: number;
  };
  comprobanteNotificacionUrl?: string;
  notasDescargo?: string;
  responsabilidadImputada: 'chofer' | 'empresa' | 'compartida' | 'en_revision';
  descontadoEnLiquidacion: boolean;
  registradoPor: string;
  creadoAt: string;
}

export interface LegajoConductor {
  operarioId: string;
  nombreCompleto: string;
  dni: string;
  numeroLegajo: string;
  licenciaNumero: string;
  licenciaCategoria: string; // ej: "B.1 (Automóviles y utilitarios hasta 3500kg)", "B.2"
  licenciaVencimiento: string;
  licenciaVencida: boolean;
  diasParaVencimientoLicencia: number;
  puntosScoring: number; // Sistema de puntos (base 20 puntos)
  totalInfraccionesHistorico: number;
  infraccionesPendientesPago: number;
  montoTotalMultasArs: number;
  scoreConduccion: number; // 0 - 100% de conducción segura
  kmConducidosTotal: number;
  incidentesLeves: number;
  infracciones: InfraccionTransito[];
  capacitacionesSeguridadVial: Array<{
    id: string;
    titulo: string;
    fecha: string;
    estado: 'completada' | 'pendiente';
  }>;
}

export interface EventoGeocercaObra {
  id: string;
  empresa_id: string;
  vehiculoId: string;
  pedidoId: string;
  clienteNombre: string;
  direccionObra: string;
  tipoEvento: 'arribo_detectado' | 'permanencia_confirmada' | 'partida_obra';
  timestamp: string;
  distanciaMetros: number;
  ignicionApagada: boolean;
  minutosEnPunto: number;
  autoCheckInEjecutado: boolean;
}

export interface ResumenKpiFlota {
  totalVehiculos: number;
  vehiculosEnRuta: number;
  vehiculosEstacionados: number;
  vehiculosEnMantenimiento: number;
  kmTotalesMes: number;
  gastoCombustibleMes: number;
  litrosTotalesMes: number;
  eficienciaPromedioRealL100Km: number;
  eficienciaTeoricaL100Km: number;
  desvioEficienciaPorcentaje: number;
  vehiculosServiceUrgenteCount: number;
}
