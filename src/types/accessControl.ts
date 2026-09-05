/**
 * @license
 * WerkOS Cortinas & Toldos - Control de Acceso, Fichado Biométrico y Presentismo
 * Soporte de Hardware: Hikvision (ISAPI / MinMoe) & ZKTeco (Webhooks / Push Protocol)
 */

export type MarcaDispositivoAcceso = 'hikvision' | 'zkteco' | 'dahua' | 'genérico';
export type ProtocoloDispositivoAcceso = 'ISAPI' | 'OpenAPI' | 'Webhook';
export type EstadoDispositivoAcceso = 'online' | 'offline';

export type TipoEventoFichada = 'entrada' | 'salida' | 'almuerzo_inicio' | 'almuerzo_fin';
export type MetodoValidacionFichada = 'facial' | 'huella' | 'tarjeta' | 'pin';

export interface DispositivoAcceso {
  id: string;
  empresa_id: string;
  nombre: string; // ej. "Lector Facial - Puerta Taller", "Molinete Acceso Principal"
  marca: MarcaDispositivoAcceso;
  ipLocal: string;
  serialNumber: string;
  protocolo: ProtocoloDispositivoAcceso;
  estado: EstadoDispositivoAcceso;
  puerta_zona: string; // ej. "Taller Confección", "Acceso Principal Oficinas", "Depósito Telas"
  puerto: number; // ej. 80 o 443 o 8000
  ultimoPing?: string;
  modelo?: string; // ej. "DS-K1T673DX (Hikvision MinMoe Facial Terminal)", "SpeedFace-V5L"
  firmware?: string; // ej. "V3.2.30_build230815"
  capacidadRostros?: number;
  rostrosRegistrados?: number;
  macAddress?: string;
}

export interface RegistroFichada {
  id: string;
  usuarioId: string; // ID de Operario en WerkOS
  dispositivoId: string;
  timestamp: string; // Fecha y hora exacta ISO (ej. 2026-09-02T08:02:15.000Z)
  tipoEvento: TipoEventoFichada;
  metodo: MetodoValidacionFichada;
  fotoCapturaUrl?: string; // Instantánea tomada por la cámara del fichador
  operarioNombre: string;
  operarioRol: string;
  dispositivoNombre: string;
  dispositivoPuerta?: string;
  tarjetaNumero?: string;
  temperatura?: number; // ej: 36.4 °C
  mascarilla?: boolean;
  scoreFacial?: number; // ej: 99.4 %
  esTardanza?: boolean;
  minutosTardanza?: number;
  horaTurnoEsperada?: string; // ej: "08:00"
}

export interface ResumenLiquidacionHoras {
  operarioId: string;
  operarioNombre: string;
  rol: string;
  avatarColor: string;
  diasTrabajados: number;
  totalHorasTrabajadas: number;
  totalHorasNormales: number;
  totalHorasExtra: number;
  minutosTardanzaTotal: number;
  tardanzasConteo: number;
  fichadasTotal: number;
  porcentajePresentismo: number;
  estadoHoy: 'presente' | 'en_pausa' | 'salida' | 'ausente';
  primeraEntradaHoy?: string;
  ultimaSalidaHoy?: string;
  disponibleCuadrilla: boolean;
  fichadas: RegistroFichada[];
}

export interface HikvisionIsapiEventPayload {
  ipAddress?: string;
  portNo?: number;
  protocol?: string;
  macAddress?: string;
  channelID?: number;
  dateTime?: string;
  activePostCount?: number;
  eventType?: string; // 'AccessControllerEvent'
  AccessControllerEvent?: {
    majorEventType?: number; // 5 = Access Control
    subEventType?: number; // 75 = Face Recognition Verification Passed, 1 = Card passed
    employeeNoString?: string;
    cardNo?: string;
    cardType?: number;
    name?: string;
    currentVerifyMode?: 'face' | 'fingerPrint' | 'card' | 'pin' | string;
    serialNo?: number;
    userType?: string;
    attendanceStatus?: 'checkIn' | 'checkOut' | 'breakOut' | 'breakIn' | string;
    statusValue?: number;
    mask?: string;
    faceScore?: number;
    pictureURL?: string;
    label?: string;
  };
}
