/**
 * @license
 * WerkOS - ERP/CRM Multitenant para Cortinerías, Toldos y Blanquería
 * Esquema de Tipos TypeScript rigurosos (DDL Mirror)
 */

import type { RolGranular, PermisoModulo, PerfilUsuario } from './auth';
export type { RolGranular, PermisoModulo, PerfilUsuario };

export type PlanSuscripcion = 'active' | 'trialing' | 'cancelled';

export type TipoContacto =
  | 'cliente_final'
  | 'cliente_empresa'
  | 'arquitecto'
  | 'decorador'
  | 'interiorista'
  | 'proveedor_telas'
  | 'proveedor_mecanismos'
  | 'proveedor_motores'
  | 'proveedor_taller'
  | 'proveedor_general'
  | 'instalador'
  | 'costurera_taller'
  | 'colaborador_externo'
  | 'empresa_constructora';

export type CategoriaRolContacto = 'cliente' | 'profesional' | 'proveedor' | 'colaborador';

export type CondicionIva =
  | 'consumidor_final'
  | 'responsable_inscripto'
  | 'monotributo'
  | 'exento';

export type EstadoLogisticoPedido =
  | 'contacto_inicial'
  | 'relevamiento_pendiente'
  | 'presupuesto_emitido'
  | 'sena_confirmada'
  | 'en_produccion'
  | 'listo_deposito'
  | 'obra_demorada'
  | 'instalado_parcial'
  | 'pendiente_saldo'
  | 'finalizado';

export type NivelAlertaCliente = 'optimo' | 'precaucion' | 'critico';

export interface AlertaClienteDetalle {
  tipo: 'retraso_fecha' | 'incidencia_audio' | 'saldo_impago' | 'estancado' | 'falta_stock' | 'sin_alerta';
  nivel: NivelAlertaCliente;
  mensaje: string;
}

export type EstadoSLAEntrega = 'en_termino' | 'alerta_urgente' | 'vencido_critico';

export interface SLAEntregaInfo {
  plazo_prometido_dias: number;
  tipo_plazo: string;
  fecha_prometida: string | null;
  fecha_prometida_formateada: string;
  dias_restantes: number | null;
  dias_transcurridos: number;
  porcentaje_plazo: number; // 0 - 100%
  estado_sla: EstadoSLAEntrega;
  mensaje_sla: string;
  es_atrasado: boolean;
  es_urgente: boolean;
}

export type TipoProductoCortineria =
  | 'roller'
  | 'tradicional'
  | 'bandas'
  | 'toldo'
  | 'blanco_extra';

export type EstadoItemPedido =
  | 'medicion'
  | 'confeccion'
  | 'listo'
  | 'dejado_en_obra'
  | 'rebotado_falla';

export type DestinoPago = 'sena' | 'materiales' | 'instalacion';

export type MedioPago = 'efectivo' | 'transferencia' | 'cheque';

export type RolOperario = 'admin' | 'ventas' | 'taller' | 'instalador_medidor' | 'gerente';

export type TipoAbertura =
  | 'standard'
  | 'paño fijo'
  | 'corrediza 2 hojas'
  | '4 hojas'
  | 'L'
  | 'Bay Window'
  | 'paño fijo+corrediza'
  | 'lucarna_techo'
  | 'puerta_balcon';

export type SistemaMando =
  | 'manual_cadena_metal'
  | 'manual_cadena_plastica'
  | 'manual_manivela'
  | 'motorizado_somfy'
  | 'motorizado_tubular_rf'
  | 'sin_mando_tirador';

export type LadoMando = 'izq' | 'der' | 'central' | 'ambos';

export type CaidaTela = 'por_delante' | 'por_detras';

export type TipoConfeccion =
  | 'pellizco_doble'
  | 'pellizco_triple'
  | 'onda_perfecta'
  | 'tabla_encontrada'
  | 'presillas'
  | 'ojalillos'
  | 'bolsillo_pasabarral';

export interface DetalleTecnicoItem {
  ancho_mm: number;
  alto_mm: number;
  tipo_abertura: TipoAbertura;
  tela_sku: string;
  color_tela?: string;
  codigo_color?: string;
  mermas_porcentaje: number;
  taller_asignado_id?: string;
  taller_nombre?: string;
  sistema_mando?: SistemaMando;
  lado_mando?: LadoMando;
  caida_tela?: CaidaTela;
  tipo_confeccion?: TipoConfeccion;
  diametro_tubo_mm?: number;
  tipo_soporte?: 'intermedio' | 'doble_combinado' | 'lateral_techo' | 'lateral_pared';
  cenefa_fascia?: boolean;
  guias_laterales_u?: boolean;
  motor_voltaje?: string;
  control_remoto_canales?: number;
  observaciones_tecnicas?: string;
  fecha_prometida_taller?: string;
}

export interface DatosComprobante {
  numero_transferencia?: string;
  numero_factura?: string;
  banco_origen?: string;
  cbu_alias_destino?: string;
  url_foto_ticket?: string;
  notas?: string;
}

export interface Empresa {
  id: string;
  nombre_comercial: string;
  cuit: string;
  plan_suscripcion: PlanSuscripcion;
  plan_type?: 'starter' | 'pro' | 'premium' | 'factory';
  active_modules?: string[];
  telefono: string;
  email: string;
  direccion: string;
  ciudad: string;
  logo_url?: string;
  creado_at: string;
}

export interface CheckinVisitaObra {
  id: string;
  pedido_id: string;
  pedido_numero: string;
  operario_id: string;
  operario_nombre: string;
  tipo: 'llegada_obra' | 'inicio_medicion' | 'inicio_instalacion' | 'completado_con_firma' | 'incidencia_pausa';
  fecha_hora: string;
  direccion: string;
  coordenadas?: { lat: number; lng: number };
  notas?: string;
}

export type EstadoCampoTecnico =
  | 'en_viaje'
  | 'en_obra_medicion'
  | 'en_obra_instalacion'
  | 'disponible_base'
  | 'pausa_almuerzo';

export interface Operario {
  id: string;
  empresa_id: string;
  nombre: string;
  rol: RolOperario;
  pin_code: string; // 4 dígitos
  avatar_color: string;
  telefono?: string;
  activo: boolean;
  // Telemetría GPS en vivo de campo
  ubicacion_gps?: {
    lat: number;
    lng: number;
    direccion_cercana?: string;
    ultima_actualizacion?: string;
    velocidad_kmh?: number;
    bateria_pct?: number;
  };
  estado_campo?: EstadoCampoTecnico;
  vehiculo_asignado?: string; // Ej: "Fiorino WerkOS #04", "Partner #02"
  pedido_actual_id?: string;
  pedido_actual_numero?: string;
  pedido_actual_cliente?: string;
  eta_minutos?: number;
  checkins_historial?: CheckinVisitaObra[];
  // Control de Acceso Biométrico & Presentismo (Hikvision / ZKTeco)
  presente?: boolean;
  disponible_cuadrilla?: boolean;
  fichada_hoy?: {
    entrada?: string;
    salida?: string;
    ultimo_fichado?: string;
    dispositivo_nombre?: string;
    metodo?: 'facial' | 'huella' | 'tarjeta' | 'pin';
    tipoEvento?: 'entrada' | 'salida' | 'almuerzo_inicio' | 'almuerzo_fin';
    fotoCapturaUrl?: string;
    esTardanza?: boolean;
    minutosTardanza?: number;
  };
  credencial_biometrica?: {
    employeeNoString?: string;
    cardNo?: string;
    fotoRostroRegistrado?: string;
    huellaRegistrada?: boolean;
  };
}

export interface CampoPersonalizado {
  id: string;
  clave: string;
  valor: string;
  tipo?: 'texto' | 'numero' | 'fecha' | 'link' | 'opcion';
}

export type TipoRegistroComunicacion =
  | 'whatsapp'
  | 'llamada'
  | 'email'
  | 'visita_obra'
  | 'reunion_showroom'
  | 'nota_interna'
  | 'envio_presupuesto'
  | 'reclamo_garantia';

export interface RegistroComunicacion {
  id: string;
  contacto_id: string;
  tipo: TipoRegistroComunicacion;
  fecha: string;
  operario_nombre: string;
  resumen: string;
  resultado?: 'exitoso' | 'pendiente_respuesta' | 'visita_agendada' | 'presupuesto_solicitado' | 'conformidad' | 'en_proceso';
  proxima_accion?: string;
}

export interface Contacto {
  id: string;
  empresa_id: string;
  nombre: string;
  apellido?: string;
  telefono: string;
  telefono_secundario?: string;
  email: string;
  direccion: string;
  ciudad?: string;
  cuit_cuil?: string;
  tipo_contacto: TipoContacto;
  categoria_rol?: CategoriaRolContacto;
  especialidad_o_rubro?: string;
  comision_base_porcentaje: number; // Ej: 10.00% para arquitectos/decoradores
  estudio_o_empresa?: string;
  condicion_iva?: CondicionIva;
  terminos_pago?: string;
  activo?: boolean;
  etiquetas?: string[];
  notas?: string;
  // Profesional referido si es recomendado por arquitecto / decorador
  profesional_referido_id?: string;
  profesional_referido_nombre?: string;
  profesional_comision_pct?: number;
  // Campos dinámicos / personalizados
  campos_personalizados?: CampoPersonalizado[];
  // Historial de comunicaciones y CRM
  comunicaciones?: RegistroComunicacion[];
  creado_at?: string;
  updated_at?: string;
}

export type ZonaGeografica =
  | 'Zona Norte'
  | 'CABA'
  | 'Zona Oeste'
  | 'Zona Sur'
  | 'Barrio Cerrado / Country'
  | 'Interior / Otra';

export interface PuntoMedicion {
  x: number; // 0-100% de la imagen
  y: number; // 0-100% de la imagen
  label?: string;
}

export interface SegmentoMedicion {
  id: string;
  p1: PuntoMedicion;
  p2: PuntoMedicion;
  tipo:
    | 'ancho_vano'
    | 'alto_vano'
    | 'diagonal'
    | 'antepecho'
    | 'taparrollo'
    | 'despeje_manija'
    | 'altura_techo'
    | 'distancia_libre'
    | 'mocheta_izq'
    | 'mocheta_der'
    | 'dintel_techo'
    | 'antepecho_piso'
    | 'pared_total'
    | 'calibracion_referencia'
    | 'otra';
  etiqueta: string;
  valor_mm: number;
  es_calibracion?: boolean;
  color?: string;
  confianza_ai?: number; // 0 a 1
  origen: 'manual_puntos' | 'ia_vision' | 'laser_bluetooth';
}

export interface ObstaculoInterferencia {
  id: string;
  tipo:
    | 'aire_acondicionado'
    | 'caja_persiana'
    | 'taparrollo'
    | 'enchufe_llave'
    | 'moldura_zócalo'
    | 'radiador'
    | 'manija_saliente'
    | 'columna'
    | 'otro';
  etiqueta: string;
  posicion: { x: number; y: number }; // % 0-100
  boundingBox?: { xMin: number; yMin: number; xMax: number; yMax: number }; // % 0-100
  gravedad: 'alta' | 'media' | 'baja';
  distancia_al_vano_mm?: number;
  posicion_relativa?: 'superior' | 'inferior' | 'lateral_izq' | 'lateral_der' | 'sobre_vano';
  descripcion: string;
  recomendacion_tecnica: string;
  color?: string;
}

export interface CalibracionHibridaLaser {
  puntal_origen: 'laser_bosch_ble' | 'laser_leica' | 'patron_manual' | 'ai_estimada';
  dimension_ancla: 'ancho' | 'alto';
  medida_real_mm: number;
  distancia_px: number;
  proporcion_px_por_mm: number; // px / mm
  escala_mm_por_px: number; // mm / px
  fecha_calibracion: string;
  dispositivo_nombre?: string;
}

export interface AnalisisAiAmbiente {
  tipo_ambiente_detectado?: string;
  tipo_abertura_detectada?: string;
  recomendacion_producto?: string;
  recomendacion_sistema?: string;
  observaciones_obstaculos?: string[];
  obstaculos_detectados?: ObstaculoInterferencia[];
  calibracion_hibrida?: CalibracionHibridaLaser;
  ancho_estimado_mm?: number;
  alto_estimado_mm?: number;
  distancia_izquierda_mocheta_mm?: number; // Distancia de abertura a pared/esquina izquierda
  distancia_derecha_mocheta_mm?: number; // Distancia de abertura a pared/esquina derecha
  distancia_techo_dintel_mm?: number; // Distancia de abertura al techo / cielo raso
  distancia_piso_antepecho_mm?: number; // Distancia de abertura al piso
  ancho_pared_total_mm?: number; // Ancho total de la pared
  alto_pared_total_mm?: number; // Altura total de la pared (piso a techo)
  posicion_abertura_en_pared?: 'centrada' | 'desplazada_izquierda' | 'desplazada_derecha' | 'de_piso_a_techo' | 'rinconera';
  espacio_suficiente_instalacion?: boolean;
  mermas_o_adiciones_sugeridas?: {
    ancho_adicion_mm: number;
    alto_adicion_mm: number;
    motivo: string;
  };
  confianza?: number;
  puntos_clave?: Array<{ nombre: string; x: number; y: number; descripcion?: string }>;
  segmentos_sugeridos?: SegmentoMedicion[];
}

export interface CotaLaser {
  id: string;
  tipo:
    | 'ancho_vano'
    | 'alto_vano'
    | 'ancho_cortina'
    | 'alto_cortina'
    | 'taparrollo'
    | 'despeje_manija'
    | 'diagonal'
    | 'distancia_libre'
    | 'otra';
  etiqueta: string;
  valor_mm: number;
  posX: number; // % 0-100 (posición del pin o punto medio del segmento)
  posY: number; // % 0-100
  p1?: PuntoMedicion; // Punto de inicio para cotas de segmento (unir puntos)
  p2?: PuntoMedicion; // Punto final para cotas de segmento
  origen_trazo?: 'pin_simple' | 'segmento_puntos' | 'polilinea' | 'ia_auto';
  color?: string;
}

export interface FotoMedicionLaser {
  id: string;
  pedido_id: string;
  item_id?: string;
  ambiente_nombre: string;
  imagen_url: string;
  origen: 'bosch_measure_on' | 'camara_directa' | 'galeria_archivo' | 'ia_medidor';
  cotas: CotaLaser[];
  segmentos?: SegmentoMedicion[];
  escala_mm_por_px?: number; // Relación calibrada de milímetros por píxel
  calibracion_referencia?: {
    longitud_px: number;
    longitud_mm: number;
    objeto_referencia?: string;
  };
  analisis_ai?: AnalisisAiAmbiente;
  notas?: string;
  creado_at: string;
}

export interface RemitoFirmado {
  numero_remito: string;
  firma_base64: string;
  firmado_por: string;
  dni?: string;
  fecha_hora: string;
  saldo_abonado: number;
  observaciones?: string;
  operario_entrega: string;
}

export interface Pedido {
  id: string;
  numero_orden: string; // Ej: ORD-2026-0842
  empresa_id: string;
  cliente_id: string;
  cliente?: Contacto;
  profesional_id?: string | null;
  profesional?: Contacto | null;
  comision_especifica_porcentaje: number;
  estado_logistico: EstadoLogisticoPedido;
  subtotal_materiales: number;
  subtotal_instalacion: number;
  descuento_aplicado?: number;
  total: number;
  saldo_pendiente: number;
  creado_by_operario: string;
  direccion_obra: string;
  localidad_obra?: string;
  zona_geografica?: ZonaGeografica;
  piso_departamento?: string;
  coordenadas_gps?: { lat: number; lng: number };
  fecha_relevamiento?: string;
  fecha_prometida_taller?: string;
  fecha_instalacion_pactada?: string;
  // Promesa de Plazo al Cliente (SLA de Entrega: 15 días, 30 días, etc.)
  plazo_prometido_dias?: number; // Ej: 15, 30, 7, 45
  tipo_plazo_prometido?: '15_dias' | '30_dias' | '7_dias_express' | '45_dias_importado' | 'personalizado';
  fecha_prometida_entrega?: string; // Fecha límite comprometida con el cliente
  motivo_reprogramacion_entrega?: string;
  instalador_asignado_id?: string;
  instalador_nombre?: string;
  operario_instalador_id?: string;
  operario_instalador_nombre?: string;
  operario_medidor_id?: string;
  operario_medidor_nombre?: string;
  instalador_foto_url?: string;
  instalador_telefono?: string;
  tracking_id?: string; // UUID corto o código único de rastreo público (Ej: TRK-842X)
  eta_instalacion?: string; // Horario estimado de arribo (Ej: "14:30 hs" o "En 20 minutos")
  instalador_gps?: {
    lat: number;
    lng: number;
    ultima_actualizacion: string;
    velocidad_kmh?: number;
    en_movimiento?: boolean;
    bateria_pct?: number;
  };
  public_tracking_url?: string;
  notas_obra?: string;
  remito_firmado?: RemitoFirmado;
  fotos_medicion_laser?: FotoMedicionLaser[];
  faltantes_materiales?: FaltanteMaterialObra[];
  creado_at: string;
  updated_at: string;
}

export interface PedidoItem {
  id: string;
  pedido_id: string;
  ambiente: string; // Ej: "Living Principal", "Cocina Comedor", "Master Suite"
  tipo_producto: TipoProductoCortineria;
  detalle_tecnico: DetalleTecnicoItem;
  estado_item: EstadoItemPedido;
  subtotal_item: number;
  fotos_ambiente?: string[];
}

export type ItemPedido = PedidoItem;

export interface HistorialAuditoria {
  id: number;
  pedido_id: string;
  operario_nombre: string;
  pin_hash_usado: string;
  accion: string;
  notas: string;
  creado_at: string;
}

export interface TransaccionCaja {
  id: string;
  empresa_id?: string;
  pedido_id: string;
  monto: number;
  destino: DestinoPago;
  medio_pago: MedioPago;
  datos_comprobante: DatosComprobante;
  creado_by: string;
  creado_at: string;
}

export interface IncidenciaAudio {
  id: string;
  empresa_id?: string;
  pedido_id: string;
  item_id?: string;
  operario_nombre: string;
  motivo: string;
  audio_url?: string;
  audio_base64?: string;
  duracion_segundos: number;
  estado: 'abierto' | 'en_revision' | 'resuelto';
  accion_tomada?: string;
  creado_at: string;
}

export interface LaserMeasurementEvent {
  ancho_mm: number;
  alto_mm?: number;
  timestamp: number;
  dispositivo_nombre: string;
}

// ==========================================
// MÓDULO DE PROVEEDORES & COMPRAS
// ==========================================

export type TerminoPagoProveedor =
  | 'contado'
  | '15_dias'
  | '30_dias'
  | '60_dias'
  | '90_dias_echeq'
  | 'anticipo_50_saldo_entrega';

export type TerminoPago = TerminoPagoProveedor;
export type UnidadMedidaMaterial = UnidadMedida;

export type EstadoOrdenCompra =
  | 'borrador'
  | 'enviada'
  | 'recibida_parcial'
  | 'recibida_total'
  | 'cancelada';

export type EstadoFacturaProveedor = 'pendiente' | 'pagada_parcial' | 'pagada';

export interface Proveedor {
  id: string;
  empresa_id: string;
  nombre?: string; // Nombre / Razón Social
  nombre_comercial: string;
  cuit: string;
  contacto_nombre: string;
  telefono: string;
  email: string;
  direccion: string;
  ciudad: string;
  terminos_pago: TerminoPagoProveedor;
  categoria_insumos: string[];
  cuenta_bancaria_cbu?: string;
  calificacion?: number; // 1 a 5 estrellas
  notas?: string;
  activo: boolean;
  creado_at: string;
}

export interface OrdenCompraItem {
  id: string;
  material_id: string;
  material_sku: string;
  descripcion: string;
  unidad_medida: UnidadMedida;
  cantidad_pedida: number;
  cantidad_recibida: number;
  precio_unitario: number;
  subtotal: number;
}

export interface RecepcionMaterial {
  id: string;
  orden_compra_id: string;
  numero_remito: string;
  fecha_recepcion: string;
  recibido_por: string;
  items_recibidos: Array<{
    material_id: string;
    cantidad: number;
    costo_unitario: number;
  }>;
  estado_inspeccion: 'aprobado' | 'con_observaciones' | 'rechazado';
  observaciones?: string;
}

export interface FacturaProveedor {
  id: string;
  proveedor_id: string;
  orden_compra_id?: string;
  tipo_comprobante: 'FA-A' | 'FA-B' | 'NC-A' | 'ND-A' | 'Recibo';
  numero_factura: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  monto_neto: number;
  monto_iva: number;
  monto_total: number;
  estado_pago: EstadoFacturaProveedor;
  saldo_a_pagar: number;
  notas?: string;
  creado_at: string;
}

export interface OrdenCompra {
  id: string;
  numero_oc: string; // Ej: OC-2026-0089
  empresa_id: string;
  proveedor_id: string;
  proveedor?: Proveedor;
  estado: EstadoOrdenCompra;
  items: OrdenCompraItem[];
  subtotal: number;
  iva: number;
  total: number;
  fecha_orden?: string; // Fecha de creación de orden (alias de fecha_emision)
  fecha_emision: string;
  fecha_entrega_estimada: string;
  condicion_pago: TerminoPagoProveedor;
  facturas_asociadas?: FacturaProveedor[];
  recepciones?: RecepcionMaterial[];
  notas?: string;
  creado_by: string;
  creado_at: string;
}

// ==========================================
// MÓDULO DE INVENTARIO & STOCK
// ==========================================

export type CategoriaMaterial =
  | 'tela'
  | 'herraje_perfil'
  | 'mecanismo_motor'
  | 'producto_terminado'
  | 'confeccion_insumo';

export type UnidadMedida = 'm2' | 'metros' | 'unidades' | 'rollos' | 'kilos' | 'pares';

export type TipoMovimientoStock =
  | 'entrada_compra'
  | 'ajuste_positivo'
  | 'salida_orden_trabajo'
  | 'merma_desperdicio'
  | 'ajuste_negativo';

export interface MaterialItem {
  id: string;
  empresa_id: string;
  sku: string;
  nombre: string;
  categoria: CategoriaMaterial;
  unidad_medida: UnidadMedida;
  proveedor_principal_id: string;
  proveedor_principal_nombre?: string;
  stock_actual: number;
  stock_minimo: number; // Nivel mínimo / Punto de reorden
  stock_reservado: number; // Comprometido en obras activas
  stock_en_transito: number; // En órdenes de compra pendientes
  costo_unitario_promedio: number; // Costo Promedio Ponderado (PPP)
  ultimo_costo_compra: number;
  precio_referencia_venta: number;
  ubicacion_deposito: string;
  activo: boolean;
  creado_at: string;
}

export interface MovimientoStock {
  id: string;
  material_id: string;
  material_nombre: string;
  material_sku: string;
  tipo_movimiento: TipoMovimientoStock;
  cantidad: number; // Positivo para ingresos, negativo para egresos
  stock_resultante: number;
  costo_unitario: number;
  referencia_origen: string; // Ej: "OC-2026-0089", "ORD-2026-0412", "Ajuste Físico"
  operario_nombre: string;
  motivo?: string;
  fecha: string;
}

// ==========================================
// MÓDULO DE FALTANTES E INSUMOS EN CAMPO / OBRA
// ==========================================

export type CriticidadFaltante = 'bloqueante' | 'parcial' | 'menor';
export type EstadoFaltanteObra = 'pendiente' | 'en_camino' | 'resuelto_obra' | 'derivado_remate';
export type CategoriaFaltanteMaterial =
  | 'herraje_fijacion'
  | 'mecanismo_motor'
  | 'tela'
  | 'aluminio_perfil'
  | 'accesorio_terminacion'
  | 'tornilleria_anclaje'
  | 'otro';

export type AccionSugeridaFaltante =
  | 'despacho_moto_express'
  | 'retirar_deposito'
  | 'compra_ferreteria_caja_chica'
  | 'visita_remate_posterior';

export interface FaltanteMaterialObra {
  id: string;
  pedido_id: string;
  pedido_numero?: string;
  item_id?: string;
  ambiente?: string;
  insumo_nombre: string;
  categoria: CategoriaFaltanteMaterial;
  cantidad_faltante: number;
  unidad_medida: string; // ej: 'unidades', 'metros', 'pares', 'juegos'
  criticidad: CriticidadFaltante;
  estado: EstadoFaltanteObra;
  accion_sugerida: AccionSugeridaFaltante;
  reportado_por: string;
  fecha_reporte: string;
  notas?: string;
  resuelto_at?: string;
  resuelto_por?: string;
  nota_resolucion?: string;
}

// ==========================================
// SISTEMA DE NOTIFICACIONES PUSH & ALERTAS
// ==========================================

export type TipoNotificacion =
  | 'nueva_orden_venta'
  | 'cambio_estado_pedido'
  | 'retraso_produccion'
  | 'alerta_stock_bajo'
  | 'stock_actualizado'
  | 'recordatorio_entrega'
  | 'recepcion_proveedor'
  | 'nuevo_contacto_creado'
  | 'incidencia_audio'
  | 'asignacion_obra_instalador'
  | 'reprogramacion_obra'
  | 'faltante_material_obra'
  | 'relevamiento'
  | 'remito';

export type PrioridadNotificacion = 'baja' | 'media' | 'alta' | 'urgente';

export interface DispositivoOperarioPush {
  id: string;
  operario_id: string;
  operario_nombre: string;
  nombre_dispositivo: string; // Ej: "Samsung Galaxy A54 (Fiorino)", "iPhone 14 Pro"
  plataforma: 'android' | 'ios' | 'pwa_chrome' | 'pwa_safari';
  token_fcm: string;
  activo: boolean;
  ultima_conexion: string;
  bateria_nivel?: number;
  permiso_notificaciones: 'granted' | 'denied' | 'default';
}

export interface RegistroPushEnviado {
  id: string;
  pedido_id: string;
  pedido_numero: string;
  operario_id: string;
  operario_nombre: string;
  dispositivo_nombre: string;
  titulo: string;
  cuerpo: string;
  fecha_envio: string;
  estado: 'entregado' | 'leido' | 'abierto_gps' | 'pendiente';
  token_fcm_resumen: string;
  datos_extra?: {
    direccion_obra: string;
    cliente_nombre: string;
    fecha_agenda: string;
    coordenadas?: { lat: number; lng: number };
  };
}

export interface Notificacion {
  id: string;
  tipo: TipoNotificacion;
  prioridad: PrioridadNotificacion;
  titulo: string;
  mensaje: string;
  referencia_id?: string;
  referencia_tipo?: 'pedido' | 'material' | 'orden_compra' | 'incidencia';
  leida: boolean;
  creada_at: string;
}

export interface PreferenciasNotificaciones {
  push_browser_enabled: boolean;
  sonido_enabled: boolean;
  in_app_toasts_enabled: boolean;
  asignacion_obra_instalador: boolean;
  nueva_orden_venta: boolean;
  cambio_estado_pedido: boolean;
  retraso_produccion: boolean;
  alerta_stock_bajo: boolean;
  recordatorio_entrega: boolean;
  recepcion_proveedor: boolean;
  incidencia_audio: boolean;
  faltante_material_obra?: boolean;
}

// ----------------------------------------------------
// NEW OPERATIONAL ADVANCED TYPES: RETAZOS, OFFLINE & NESTING
// ----------------------------------------------------

export interface RetazoMaterial {
  id: string;
  material_id: string;
  nombre_tela: string;
  codigo_color: string;
  ancho_mm: number;
  alto_mm: number;
  ubicacion_estante: string;
  pedido_origen_id?: string;
  pedido_origen_numero?: string;
  fecha_creacion: string;
  disponible: boolean;
  notas?: string;
}

export interface ItemSincronizacionOffline {
  id: string;
  tipo: 'medicion' | 'foto_obra' | 'remito_firma' | 'cambio_estado' | 'incidencia_audio';
  pedido_id: string;
  pedido_numero: string;
  titulo: string;
  timestamp: string;
  estado: 'pendiente' | 'sincronizado' | 'error';
  detalles: Record<string, any>;
}

export interface AjusteMasivoHistorial {
  id: string;
  fecha: string;
  porcentaje: number;
  tipo_ajuste: 'aumento' | 'descuento';
  rubro: 'todos' | 'telas' | 'tubos_aluminio' | 'motores' | 'accesorios';
  proveedor_id?: string;
  proveedor_nombre?: string;
  motivo: string;
  operario_nombre: string;
  materiales_afectados: number;
}

export interface NestingCorteItem {
  id: string;
  pedido_id: string;
  pedido_numero: string;
  cliente_nombre: string;
  ambiente: string;
  ancho_mm: number;
  alto_mm: number;
  tela: string;
  tubo_mm: number;
  rotacion_permitida: boolean;
}

export interface BarraNestingResultado {
  barra_index: number;
  longitud_total_mm: number;
  cortes: {
    item_id: string;
    pedido_numero: string;
    ambiente: string;
    longitud_mm: number;
    posicion_inicio_mm: number;
  }[];
  desperdicio_mm: number;
  porcentaje_aprovechamiento: number;
}

// ==========================================
// MÓDULO DE GESTIÓN DE PRESUPUESTOS (COTIZACIONES)
// ==========================================

export type EstadoPresupuesto = 'borrador' | 'enviado' | 'aceptado' | 'rechazado';

export interface HistorialEnvioPresupuesto {
  id: string;
  fecha: string;
  medio: 'whatsapp' | 'email' | 'impreso' | 'link_portal';
  destinatario: string;
  operario_nombre: string;
  notas?: string;
}

export interface PresupuestoItem {
  id: string;
  presupuesto_id: string;
  ambiente: string;
  tipo_producto: TipoProductoCortineria;
  ancho_mm: number;
  alto_mm: number;
  tela_sku: string;
  tela_nombre?: string;
  color_tela?: string;
  sistema_mando?: SistemaMando;
  lado_mando?: LadoMando;
  caida_tela?: CaidaTela;
  tipo_confeccion?: TipoConfeccion;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  detalle_tecnico?: DetalleTecnicoItem;
  observaciones?: string;
}

export interface Presupuesto {
  id: string;
  numero_presupuesto: string; // Ej: COT-2026-0520
  empresa_id: string;
  cliente_id: string;
  cliente?: Contacto;
  cliente_nombre?: string;
  cliente_telefono?: string;
  cliente_email?: string;
  direccion_obra: string;
  localidad_obra?: string;
  zona_geografica?: ZonaGeografica;
  profesional_id?: string | null;
  profesional?: Contacto | null;
  comision_profesional_porcentaje?: number;
  fecha_emision: string;
  fecha_validez: string; // Fecha hasta la cual se mantiene el precio
  estado: EstadoPresupuesto;
  items: PresupuestoItem[];
  subtotal_materiales: number;
  subtotal_instalacion: number;
  subtotal: number;
  descuento_porcentaje: number;
  descuento_monto: number;
  iva_porcentaje: number; // 21% o 0% si consumidor final
  iva_monto: number;
  total: number;
  forma_pago_propuesta?: string; // Ej: "50% de seña para inicio y 50% contra entrega e instalación"
  tiempo_entrega_estimado_dias?: number; // Ej: 15 días hábiles
  notas_comerciales?: string;
  observaciones_obra?: string;
  pedido_convertido_id?: string | null; // ID del Pedido cuando se convierte
  pedido_convertido_numero?: string | null; // Ej: ORD-2026-0425
  historial_envios?: HistorialEnvioPresupuesto[];
  creado_by: string;
  creado_at: string;
  updated_at?: string;
}

// ============================================================================
// SAAS MULTITENANT, AUTHENTICATION & SUPERADMIN TYPES
// ============================================================================

export type RolUsuarioSaaS =
  | 'superadmin'
  | 'owner'
  | 'admin'
  | 'gerente'
  | 'vendedor'
  | 'medidor'
  | 'instalador'
  | 'taller'
  | 'operario_campo';

export type PlanTierId = 'starter' | 'pro' | 'premium' | 'factory';

export type EstadoSuscripcion = 'active' | 'trialing' | 'past_due' | 'suspended' | 'cancelled';

export interface PlanConfig {
  id: PlanTierId;
  nombre: string;
  tagline: string;
  precio_mensual_usd: number;
  precio_mensual_ars: number;
  precio_anual_usd: number;
  precio_anual_ars: number;
  destacado?: boolean;
  limite_usuarios: number | 'unlimited';
  limite_vehiculos_gps: number | 'unlimited';
  limite_cotizaciones_ia: number | 'unlimited';
  limite_almacenamiento_gb: number;
  soporte: string;
  caracteristicas: string[];
}

export interface FacturaSuscripcion {
  id: string;
  numero_factura: string;
  empresa_id: string;
  fecha: string;
  monto_usd: number;
  monto_ars: number;
  estado: 'pagada' | 'pendiente' | 'fallida';
  metodo_pago: string;
  pdf_url?: string;
}

export interface EmpresaTenant {
  id: string;
  nombre_comercial: string;
  cuit: string;
  rubro?: string;
  plan_tier: PlanTierId;
  plan_type?: 'starter' | 'pro' | 'premium' | 'factory';
  active_modules?: string[];
  estado_suscripcion: EstadoSuscripcion;
  dias_trial_restantes?: number;
  fecha_registro: string;
  fecha_vencimiento_trial?: string;
  proximo_cobro: string;
  ciclo_facturacion: 'mensual' | 'anual';
  metodo_pago_resumen?: string;
  telefono: string;
  email: string;
  direccion: string;
  ciudad: string;
  pais: string;
  logo_url?: string;
  owner_nombre: string;
  owner_email: string;
  limite_usuarios: number;
  limite_vehiculos: number;
  activo: boolean;
  motivo_suspension?: string;
  token_acceso_seguro?: string;
  // Métricas acumuladas del tenant
  total_pedidos_historicos?: number;
  total_cotizaciones_historicas?: number;
}

export interface UsuarioAuth {
  id: string;
  empresa_id: string;
  empresa_nombre?: string;
  nombre: string;
  email: string;
  rol: RolUsuarioSaaS;
  roles?: RolGranular[];
  verMárgenesYCostos?: boolean;
  verMargenesYCostos?: boolean;
  filtrarSoloAsignados?: boolean;
  permisos?: PermisoModulo[];
  activo?: boolean;
  avatar_color?: string;
  telefono?: string;
  ultimo_login?: string;
  cargo?: string;
}

export interface SuperAdminMetrics {
  mrr_usd: number;
  arr_usd: number;
  total_empresas: number;
  empresas_activas: number;
  empresas_trialing: number;
  empresas_suspendidas: number;
  total_pedidos_plataforma: number;
  total_usuarios_activos: number;
  churn_rate_pct: number;
}

// ============================================================================
// FIELD SERVICE MANAGEMENT (FSM) ADVANCED TYPES: AUVO/ORDERRY INTEGRATION
// ============================================================================

// 1. "Auvo Desk" / Central de Reclamos y Postventa (QR en Producto/Obra)
export interface EtiquetaQrProducto {
  id: string;
  empresa_id: string;
  pedido_id: string;
  pedido_numero: string;
  cliente_id: string;
  cliente_nombre: string;
  cliente_telefono: string;
  item_id?: string;
  ambiente: string;
  tipo_producto: TipoProductoCortineria;
  tela: string;
  color: string;
  medidas_ancho_mm: number;
  medidas_alto_mm: number;
  sistema_mando: string;
  lado_mando?: string;
  tubo_mm?: number;
  caida?: string;
  motor_modelo?: string;
  instalador_nombre: string;
  fecha_instalacion: string;
  garantia_meses: number;
  garantia_hasta: string;
  manual_limpieza: string;
  qr_code_url: string;
  codigo_seguridad: string;
  total_tickets_abiertos?: number;
}

export type TipoSolicitudPostventa =
  | 'reparacion_mecanismo'
  | 'cambio_tela'
  | 'motor_desprogramado'
  | 'mantenimiento_preventivo'
  | 'limpieza_especializada'
  | 'garantia_defecto'
  | 'cadena_cortada'
  | 'reinstalacion_soporte';

export type EstadoTicketPostventa =
  | 'nuevo'
  | 'en_revision'
  | 'visita_agendada'
  | 'visita_programada'
  | 'en_taller'
  | 'reparado'
  | 'cerrado';

export interface TicketPostventaReclamo {
  id: string;
  empresa_id: string;
  etiqueta_qr_id: string;
  pedido_id: string;
  pedido_numero: string;
  cliente_id?: string;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_direccion?: string;
  ambiente?: string;
  producto_descripcion: string;
  tipo_solicitud: TipoSolicitudPostventa;
  prioridad: 'baja' | 'media' | 'alta' | 'urgente';
  descripcion_problema: string;
  foto_url?: string;
  audio_url?: string;
  estado: EstadoTicketPostventa;
  fecha_creacion: string;
  fecha_visita_programada?: string;
  tecnico_asignado_id?: string;
  tecnico_asignado_nombre?: string;
  diagnostico_resolucion?: string;
  fecha_resolucion?: string;
  costo_reparacion_ars?: number;
  cubre_garantia?: boolean;
  notas_internas_taller?: string;
}

// 2. Check-in / Check-out con Geocerca en Obra
export interface RegistroGeocercaObra {
  id: string;
  empresa_id: string;
  pedido_id: string;
  pedido_numero: string;
  cliente_nombre: string;
  direccion_obra: string;
  operario_id: string;
  operario_nombre: string;
  lat_destino: number;
  lng_destino: number;
  distancia_metros: number;
  dentro_geocerca: boolean;
  checkin_at: string;
  checkin_lat: number;
  checkin_lng: number;
  checkout_at?: string;
  checkout_lat?: number;
  checkout_lng?: number;
  duracion_minutos?: number;
  foto_final_url?: string;
  firma_cliente_url?: string;
  nombre_firma?: string;
  dni_firma?: string;
  observaciones?: string;
  notificacion_enviada: boolean;
  items_instalados_count: number;
}

// 3. Control de Km y Gastos de Vehículos (Fiorino / Camionetas)
export interface VehiculoFlota {
  id: string;
  empresa_id: string;
  marca?: string;
  modelo: string; // Ej: "Fiat Fiorino EVO 1.4", "Renault Kangoo Maxi"
  patente: string; // Ej: "AF 823 KL"
  anio: number;
  capacidad_carga_kg?: number;
  chofer_habitual_id: string;
  chofer_habitual_nombre: string;
  odometro_actual_km: number;
  estado: 'en_ruta' | 'disponible' | 'en_taller' | 'taller';
  tipo_combustible: 'nafta' | 'gnc' | 'diesel';
  consumo_promedio_km_l: number;
  ultimo_service_km: number;
  proximo_service_km: number;
}

export interface JornadaVehicular {
  id: string;
  empresa_id: string;
  vehiculo_id: string;
  vehiculo_patente: string;
  vehiculo_modelo: string;
  operario_id: string;
  operario_nombre: string;
  fecha: string;
  odometro_inicio_km: number;
  odometro_fin_km?: number;
  km_recorridos?: number;
  pedidos_asignados_ids: string[];
  estado: 'abierta' | 'cerrada';
  total_gastos_ars: number;
}

export type TipoGastoVehicular =
  | 'combustible_nafta'
  | 'combustible_gnc'
  | 'combustible_diesel'
  | 'combustible'
  | 'peaje'
  | 'estacionamiento'
  | 'lavado'
  | 'mantenimiento_menor'
  | 'mantenimiento'
  | 'seguro'
  | 'viaticos';

export interface GastoRutaVehiculo {
  id: string;
  empresa_id: string;
  jornada_id?: string;
  vehiculo_id: string;
  vehiculo_patente: string;
  operario_id: string;
  operario_nombre: string;
  pedido_id?: string;
  pedido_numero?: string;
  tipo_gasto: TipoGastoVehicular;
  monto_ars: number;
  litros_combustible?: number;
  odometro_al_cargar_km?: number;
  numero_comprobante?: string;
  comprobante_foto_url?: string;
  fecha: string;
  notas?: string;
}

// 4. Encuesta de Satisfacción Automatizada (NPS)
export interface EncuestaNpsObra {
  id: string;
  empresa_id: string;
  pedido_id: string;
  pedido_numero: string;
  cliente_id: string;
  cliente_nombre: string;
  cliente_telefono: string;
  operario_instalador_id: string;
  operario_instalador_nombre: string;
  puntuacion_estrellas: number; // 1 a 5
  nps_categoria: 'promotor' | 'neutro' | 'detractor';
  feedback_texto?: string;
  tags_positivos: string[];
  tags_negativos: string[];
  fecha_envio: string;
  fecha_respuesta?: string;
  estado: 'enviada' | 'respondida' | 'expirada';
  redirigido_google_maps: boolean;
  alerta_calidad_disparada: boolean;
}

// 5. Catálogo Digital de Muestrarios Offline & Simulador de Telas
export type CategoriaTelaMuestrario =
  | 'blackout'
  | 'screen_1'
  | 'screen_3'
  | 'screen_5'
  | 'screen_10'
  | 'deco_traslucida'
  | 'toldo_acrilico';

export interface MuestrarioTelaDigital {
  id: string;
  nombre: string;
  nombre_coleccion?: string;
  codigo_articulo?: string;
  coleccion: string;
  categoria: CategoriaTelaMuestrario;
  apertura_porcentaje: number; // 0, 1, 3, 5, 10
  factor_apertura_porcentaje?: number;
  composicion: string;
  peso_g_m2: number;
  espesor_mm: number;
  ancho_rollo_m: number;
  factor_uv_bloqueo_pct: number; // Ej: 95%, 99%, 100%
  bloqueo_uv_porcentaje?: number;
  coeficiente_termico_reduccion_pct: number; // Ej: 35%, 45%
  transparencia_dia: 'alta' | 'media' | 'baja' | 'nula';
  privacidad_noche: 'alta' | 'media' | 'baja' | 'nula';
  color_nombre: string;
  color_hex: string;
  color_secundario_hex?: string;
  textura_visual_tipo: 'liso' | 'texturado_lino' | 'trama_bicolor' | 'metalizado' | 'acrilico_rayado';
  descripcion_beneficio: string;
  descripcion_comercial?: string;
  rango_precio_categoria: 'economica' | 'estandar' | 'premium' | 'ultra_exclusive';
  precio_m2_estimado_ars: number;
  precio_m2_ars?: number;
  stock_disponible_ml?: number;
  ignifugo_certificado: boolean;
  apto_humedad_bano: boolean;
  facilidad_limpieza: 'muy_alta' | 'alta' | 'media';
  origen_fabricacion: string;
}

// Re-export Fleet Telemetry & Hardware GPS types
export * from './fleet';

// Re-export Access Control & Time Attendance types
export * from './accessControl';
