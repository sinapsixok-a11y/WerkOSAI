/**
 * @license
 * WerkOS v1.7 - CRM & Pipeline de Prospectos Omnicanal
 */

export * from './lead';

export interface CrmFunnelMetric {
  totalLeads: number;
  nuevosHoy: number;
  cotizadosPorBot: number;
  visitasAgendadas: number;
  ventasCerradas: number;
  tasaConversionPorcentaje: number;
  tiempoRespuestaPromedioMinutos: number;
  pipelineValorTotal: number;
}

export interface LeadActivityLog {
  id: string;
  lead_id: string;
  timestamp: string;
  tipo:
    | 'lead_ingresado'
    | 'bot_cotizacion_enviada'
    | 'visita_tecnica_agendada'
    | 'medicion_bosch_registrada'
    | 'pedido_cerrado'
    | 'mensaje_cliente'
    | 'nota_interna';
  descripcion: string;
  autor: string; // 'Bot IA Gemini' | nombre operario | 'Meta Webhook'
}
