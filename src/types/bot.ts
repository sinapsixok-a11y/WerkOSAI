/**
 * @license
 * WerkOS - Tipos y Schemas para Chatbot WhatsApp 24/7 & API de Tracking
 */

import { EstadoLogisticoPedido } from './werkos';

export type IntencionBotWhatsApp =
  | 'consultar_estado_pedido'
  | 'solicitar_tracking_link'
  | 'consultar_fecha_instalacion'
  | 'solicitar_presupuesto'
  | 'reclamo_o_garantia'
  | 'horario_y_showroom'
  | 'cambio_de_horario'
  | 'hablar_con_humano'
  | 'consulta_general';

export type EstadoInteraccionBot = 'respondido_auto' | 'escalado_agente' | 'resuelto' | 'en_espera';

export interface BotInteraction {
  id: string;
  empresa_id: string;
  cliente_telefono: string;
  cliente_nombre: string;
  mensaje_entrante: string;
  intencion_detectada: IntencionBotWhatsApp;
  respuesta_bot: string;
  pedido_id_asociado?: string;
  pedido_numero_asociado?: string;
  tracking_url_enviada?: string;
  fecha_hora: string;
  escalado_humano: boolean;
  motivo_escalado?: string;
  estado: EstadoInteraccionBot;
  duracion_ms?: number;
}

/**
 * Payload optimizado para webhooks externos (WAPI, Twilio, Meta Cloud API, Evolution API)
 */
export interface TrackingAPIResponse {
  success: boolean;
  empresa: {
    id: string;
    nombre: string;
    telefono_contacto: string;
    logo_url?: string;
  };
  cliente: {
    id: string;
    nombre: string;
    telefono: string;
    direccion_obra: string;
  };
  pedido: {
    id: string;
    numero_orden: string;
    tracking_id: string;
    public_url: string;
    estado_logistico: EstadoLogisticoPedido;
    estado_legible: string;
    paso_actual: number; // 1 a 5
    total_pasos: 5;
    fecha_prometida_entrega?: string;
    fecha_instalacion_pactada?: string;
    eta_llegada?: string;
    cuadrilla_en_viaje: boolean;
    instalador?: {
      nombre: string;
      telefono?: string;
      vehiculo?: string;
      patente?: string;
      gps_activo: boolean;
    };
    articulos_resumen: Array<{
      ambiente: string;
      tipo_producto: string;
      sistema: string;
      medidas: string;
      estado: string;
    }>;
  };
  mensaje_whatsapp_formateado: string;
  timestamp: string;
}

export interface FaqBotRespuesta {
  id: string;
  pregunta_clave: string;
  palabras_clave: string[];
  respuesta_texto: string;
  activo: boolean;
}

export interface BotConfig {
  empresa_id: string;
  activo: boolean;
  auto_responder_24_7: boolean;
  solo_fuera_de_horario: boolean;
  horario_atencion_inicio: string; // "09:00"
  horario_atencion_fin: string; // "18:00"
  mensaje_bienvenida: string;
  mensaje_no_encontrado: string;
  mensaje_escalado_humano: string;
  telefono_guardia_humana: string;
  palabras_clave_escalado: string[];
  incluir_link_tracking_en_respuestas: boolean;
  faqs_personalizadas: FaqBotRespuesta[];
  webhook_api_key?: string;
  webhook_url_notificaciones?: string;
}
