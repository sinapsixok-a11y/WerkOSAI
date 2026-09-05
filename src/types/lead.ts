/**
 * @license
 * WerkOS v1.7 - Omnichannel Lead Capture & CRM Data Model
 * Modelo unificado para prospectos procedentes de Meta Lead Ads, Instagram DM,
 * Facebook Messenger, WhatsApp, Google Business y carga manual.
 */

export type OrigenLead =
  | 'instagram_ads'
  | 'instagram_dm'
  | 'facebook_lead'
  | 'google_business'
  | 'whatsapp'
  | 'manual';

export type EstadoLead =
  | 'nuevo_prospecto'
  | 'cotizado_bot'
  | 'visita_agendada'
  | 'convertido'
  | 'perdido';

export interface Lead {
  id: string;
  empresa_id: string;
  nombre_cliente: string;
  telefono: string;
  email: string;
  origen: OrigenLead;
  estado: EstadoLead;
  monto_estimado: number;
  conversacion_id: string; // Vínculo con el historial de mensajes del Bot IA
  sucursal_asignada_id: string; // Para enrutamiento geográfico inteligente

  // Metadatos de prospección y campañas Meta / Google
  fecha_creacion: string;
  producto_interes?: string;
  ambientes_o_vanos?: number;
  medidas_aproximadas?: string;
  direccion_aproximada?: string;
  zona_geografica?: string;
  nombre_campana_meta?: string;
  anuncio_id?: string;
  formulario_id?: string;
  notas?: string;

  // Agendamiento de Visita Técnica en Obra (Láser Bosch)
  fecha_visita_agendada?: string;
  hora_visita_agendada?: string;
  operario_visita_id?: string;
  operario_visita_nombre?: string;
  vehiculo_patente?: string;

  // Seguimiento comercial y bot
  ultimo_mensaje_bot?: string;
  fecha_ultimo_contacto?: string;
  plantilla_bot_enviada?: string;
  pedido_generado_id?: string;
}

export interface LeadFilterState {
  busqueda: string;
  origen: 'todos' | OrigenLead;
  estado: 'todos' | EstadoLead;
  sucursal: 'todas' | string;
}

export interface LeadKanbanColumn {
  id: EstadoLead;
  titulo: string;
  subtitulo: string;
  badgeColor: string;
  borderColor: string;
  headerBg: string;
}
