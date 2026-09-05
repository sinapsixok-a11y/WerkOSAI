/**
 * @license
 * WerkOS - Servicio de Chatbot WhatsApp 24/7 & API de Tracking
 */

import { BotConfig, BotInteraction, IntencionBotWhatsApp, TrackingAPIResponse } from '../types/bot';
import { werkosStore } from './store';
import { Pedido } from '../types/werkos';
import { pricingEngine, WhatsAppQuotePayload, InstantQuoteResult } from './pricingEngine';

const DEFAULT_BOT_CONFIG: BotConfig = {
  empresa_id: 'emp-001',
  activo: true,
  auto_responder_24_7: true,
  solo_fuera_de_horario: false,
  horario_atencion_inicio: '09:00',
  horario_atencion_fin: '18:30',
  mensaje_bienvenida: '👋 ¡Hola! Soy el Asistente Virtual 24/7 de *{{EMPRESA_NOMBRE}}*. ¿En qué puedo ayudarte hoy?',
  mensaje_no_encontrado: '🔍 No encontramos un pedido activo asociado a este número. Si tienes el número de orden (ej: *ORD-2026-0412*) o tu código de seguimiento, escríbelo por favor.',
  mensaje_escalado_humano: '👨‍💼 Entendido. He transferido tu consulta a nuestro equipo de atención comercial/taller. Te contactaremos a la brevedad a este número.',
  telefono_guardia_humana: '+54 9 11 5500-1122',
  palabras_clave_escalado: ['humano', 'persona', 'urgente', 'reclamo', 'problema', 'rotura', 'gerente', 'queja'],
  incluir_link_tracking_en_respuestas: true,
  faqs_personalizadas: [
    {
      id: 'faq-1',
      pregunta_clave: 'Horarios de Showroom y Atención',
      palabras_clave: ['horario', 'showroom', 'abierto', 'direccion', 'donde queda'],
      respuesta_texto: '🏢 Nuestro Showroom está abierto de Lunes a Viernes de 9:00 a 18:30 hs y Sábados de 9:30 a 13:00 hs. Te esperamos para ver los muestrarios de telas y motores en vivo.',
      activo: true,
    },
    {
      id: 'faq-2',
      pregunta_clave: 'Garantía y Servicio Postventa',
      palabras_clave: ['garantia', 'service', 'rotura', 'mantenimiento', 'cadena'],
      respuesta_texto: '🛡️ Todas nuestras cortinas cuentan con Garantía Oficial de 3 a 5 años en mecanismos y telas. Si tienes algún inconveniente, puedes escanear el QR pegado en el contrapeso o pedir asistencia aquí.',
      activo: true,
    },
    {
      id: 'faq-3',
      pregunta_clave: 'Medios de Pago y Seña',
      palabras_clave: ['pago', 'tarjeta', 'cuotas', 'transferencia', 'factura', 'seña'],
      respuesta_texto: '💳 Aceptamos transferencias bancarias, efectivo con descuento y tarjetas de crédito en cuotas fijas. El trabajo se inicia con el 50% de anticipo y el saldo contra entrega conforme.',
      activo: true,
    },
  ],
  webhook_api_key: 'werkos_live_wh_k98234ab8723f',
};

const INITIAL_BOT_INTERACTIONS: BotInteraction[] = [
  {
    id: 'bot-int-001',
    empresa_id: 'emp-001',
    cliente_telefono: '+54 9 11 4821-9988',
    cliente_nombre: 'María Eugenia Rossi',
    mensaje_entrante: 'Hola buenas tardes, quería saber a qué hora viene el instalador hoy con las cortinas roller',
    intencion_detectada: 'consultar_fecha_instalacion',
    respuesta_bot: '🚚 ¡Hola María Eugenia! Tu orden *ORD-2026-0398* está en camino. El instalador asignado es *Roberto Fernández* en la camioneta *Fiat Fiorino (AF 823 KL)*. Arribo estimado: *14:30 hs*. Puedes seguir el GPS en vivo aquí: https://werkos.app/tracking/TRK-0398-F8X',
    pedido_id_asociado: 'ped-102',
    pedido_numero_asociado: 'ORD-2026-0398',
    tracking_url_enviada: 'https://werkos.app/tracking/TRK-0398-F8X',
    fecha_hora: new Date(Date.now() - 3600000 * 2).toISOString(),
    escalado_humano: false,
    estado: 'respondido_auto',
    duracion_ms: 320,
  },
  {
    id: 'bot-int-002',
    empresa_id: 'emp-001',
    cliente_telefono: '+54 9 11 7711-2244',
    cliente_nombre: 'Gonzalo Rossi',
    mensaje_entrante: 'Buenas noches, necesito saber si ya cortaron las telas del toldo exterior',
    intencion_detectada: 'consultar_estado_pedido',
    respuesta_bot: '🏭 ¡Hola Gonzalo! Tu pedido *ORD-2026-0385* se encuentra en *Confección en Taller* (corte de tela microperforada y termosellado). Fecha estimada de entrega: *29 de Agosto*. Rastrear online: https://werkos.app/tracking/TRK-0385-L2Y',
    pedido_id_asociado: 'ped-103',
    pedido_numero_asociado: 'ORD-2026-0385',
    tracking_url_enviada: 'https://werkos.app/tracking/TRK-0385-L2Y',
    fecha_hora: new Date(Date.now() - 3600000 * 6).toISOString(),
    escalado_humano: false,
    estado: 'respondido_auto',
    duracion_ms: 280,
  },
  {
    id: 'bot-int-003',
    empresa_id: 'emp-001',
    cliente_telefono: '+54 9 11 3122-8765',
    cliente_nombre: 'Dr. Alejandro Paolucci',
    mensaje_entrante: 'URGENTE se trabó la cadena de la cortina del consultorio y no baja',
    intencion_detectada: 'reclamo_o_garantia',
    respuesta_bot: '⚠️ Entendido Dr. Paolucci. Detectamos un incidente prioritario. Hemos derivado tu caso con máxima urgencia a la guardia técnica de taller. Un técnico te llamará en los próximos 15 minutos.',
    pedido_id_asociado: 'ped-101',
    pedido_numero_asociado: 'ORD-2026-0412',
    fecha_hora: new Date(Date.now() - 3600000 * 12).toISOString(),
    escalado_humano: true,
    motivo_escalado: 'Palabra clave de urgencia y reclamo de mecanismo trabado.',
    estado: 'escalado_agente',
    duracion_ms: 190,
  },
];

class BotService {
  private configCache: Record<string, BotConfig> = {};
  private interactionsCache: BotInteraction[] = [...INITIAL_BOT_INTERACTIONS];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedConfig = localStorage.getItem('werkos_bot_config');
      if (savedConfig) {
        this.configCache = JSON.parse(savedConfig);
      }
      const savedInt = localStorage.getItem('werkos_bot_interactions');
      if (savedInt) {
        this.interactionsCache = JSON.parse(savedInt);
      }
    } catch {
      // fallback
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('werkos_bot_config', JSON.stringify(this.configCache));
      localStorage.setItem('werkos_bot_interactions', JSON.stringify(this.interactionsCache));
    } catch {
      // ignore
    }
  }

  public getBotConfig(empresaId: string): BotConfig {
    if (!this.configCache[empresaId]) {
      this.configCache[empresaId] = {
        ...DEFAULT_BOT_CONFIG,
        empresa_id: empresaId,
      };
    }
    return this.configCache[empresaId];
  }

  public updateBotConfig(empresaId: string, updates: Partial<BotConfig>): BotConfig {
    const current = this.getBotConfig(empresaId);
    const updated = { ...current, ...updates, empresa_id: empresaId };
    this.configCache[empresaId] = updated;
    this.saveToStorage();
    return updated;
  }

  public getInteractions(empresaId?: string): BotInteraction[] {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    return this.interactionsCache.filter((it) => it.empresa_id === targetEmpresa);
  }

  /**
   * Genera el payload optimizado JSON para consumo de APIs y Webhooks de WhatsApp
   */
  public generateTrackingPayload(pedidoIdOrTrackingId: string): TrackingAPIResponse | null {
    const pedidos = werkosStore.getAllPedidos();
    const cleanQuery = pedidoIdOrTrackingId.trim().toLowerCase();

    const pedido = pedidos.find((p) => {
      const matchId = p.id.toLowerCase() === cleanQuery;
      const matchTracking = p.tracking_id?.toLowerCase() === cleanQuery;
      const matchNum = p.numero_orden.toLowerCase().replace(/[^0-9a-z]/g, '').includes(cleanQuery.replace(/[^0-9a-z]/g, ''));
      return matchId || matchTracking || matchNum;
    });

    if (!pedido) return null;

    const tenant = werkosStore.getCurrentTenant();
    const cliente = pedido.cliente || werkosStore.getTenantContactos().find((c) => c.id === pedido.cliente_id);
    const items = werkosStore.getItemsByPedido(pedido.id);
    const vehiculo = werkosStore.getTenantVehiculos().find((v) => v.chofer_habitual_id === pedido.instalador_asignado_id);

    // Calcular paso logístico (1 a 5)
    let pasoActual = 1;
    let estadoLegible = '1. Medición Confirmada y Cotas Verificadas';
    let cuadrillaEnViaje = false;

    switch (pedido.estado_logistico) {
      case 'contacto_inicial':
      case 'relevamiento_pendiente':
      case 'presupuesto_emitido':
        pasoActual = 1;
        estadoLegible = '1. Medición Confirmada & Cotas Verificadas';
        break;
      case 'sena_confirmada':
      case 'en_produccion':
        pasoActual = 2;
        estadoLegible = '2. Insumos & Confección en Taller';
        break;
      case 'listo_deposito':
        pasoActual = 3;
        estadoLegible = '3. Control de Calidad & Embalaje Finalizado';
        break;
      case 'obra_demorada':
      case 'instalado_parcial':
        pasoActual = 4;
        estadoLegible = '4. En Viaje / Cuadrilla Asignada en Destino';
        cuadrillaEnViaje = true;
        break;
      case 'pendiente_saldo':
      case 'finalizado':
        pasoActual = 5;
        estadoLegible = '5. Instalado & Garantía Oficial Activa';
        break;
      default:
        pasoActual = 2;
        estadoLegible = '2. En Proceso en Taller';
        break;
    }

    const trackingId = pedido.tracking_id || `TRK-${pedido.numero_orden.replace(/[^0-9]/g, '') || '000'}-${pedido.id.slice(-3).toUpperCase()}`;
    const publicUrl = `https://werkos.app/tracking/${trackingId}`;

    const articulosResumen = items.map((itm) => ({
      ambiente: itm.ambiente || 'Principal',
      tipo_producto: itm.tipo_producto.toUpperCase(),
      sistema: itm.detalle_tecnico.sistema_mando || 'Manual cadena',
      medidas: `${(itm.detalle_tecnico.ancho_mm / 1000).toFixed(2)}m × ${(itm.detalle_tecnico.alto_mm / 1000).toFixed(2)}m`,
      estado: itm.estado_item || 'en_proceso',
    }));

    const mensajeFormateado = `📦 *ESTADO DE TU PEDIDO - ${tenant.nombre_comercial.toUpperCase()}*\n\n` +
      `🔢 *Orden:* ${pedido.numero_orden}\n` +
      `📍 *Destino:* ${pedido.direccion_obra}\n` +
      `📊 *Estado Actual:* ${estadoLegible}\n` +
      `📅 *Fecha Pactada:* ${pedido.fecha_prometida_entrega ? new Date(pedido.fecha_prometida_entrega).toLocaleDateString('es-AR') : 'A coordinar'}\n` +
      (cuadrillaEnViaje && pedido.eta_instalacion ? `⏱️ *ETA Instalador:* ${pedido.eta_instalacion}\n` : '') +
      (pedido.instalador_nombre ? `👷 *Técnico:* ${pedido.instalador_nombre}\n` : '') +
      `\n🔗 *Rastrea en vivo con mapa GPS:* ${publicUrl}`;

    return {
      success: true,
      empresa: {
        id: tenant.id,
        nombre: tenant.nombre_comercial,
        telefono_contacto: tenant.telefono || '+54 9 11 5500-1122',
        logo_url: tenant.logo_url,
      },
      cliente: {
        id: cliente?.id || pedido.cliente_id,
        nombre: cliente?.nombre || 'Cliente',
        telefono: cliente?.telefono || '',
        direccion_obra: pedido.direccion_obra,
      },
      pedido: {
        id: pedido.id,
        numero_orden: pedido.numero_orden,
        tracking_id: trackingId,
        public_url: publicUrl,
        estado_logistico: pedido.estado_logistico,
        estado_legible: estadoLegible,
        paso_actual: pasoActual,
        total_pasos: 5,
        fecha_prometida_entrega: pedido.fecha_prometida_entrega,
        fecha_instalacion_pactada: pedido.fecha_instalacion_pactada,
        eta_llegada: pedido.eta_instalacion || (cuadrillaEnViaje ? '14:30 hs (En 20 min)' : undefined),
        cuadrilla_en_viaje: cuadrillaEnViaje,
        instalador: pedido.instalador_nombre
          ? {
              nombre: pedido.instalador_nombre,
              telefono: pedido.instalador_telefono || '+54 9 11 3211-9876',
              vehiculo: vehiculo ? `${vehiculo.modelo}` : 'Fiat Fiorino EVO',
              patente: vehiculo?.patente || 'AF 823 KL',
              gps_activo: true,
            }
          : undefined,
        articulos_resumen: articulosResumen,
      },
      mensaje_whatsapp_formateado: mensajeFormateado,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Procesa un mensaje entrante simulando la IA del Bot de WhatsApp 24/7
   */
  public processInboundWhatsAppMessage(
    clienteTelefono: string,
    mensaje: string,
    empresaId?: string
  ): {
    respuesta: string;
    intencion: IntencionBotWhatsApp;
    escalado: boolean;
    pedidoAsociado?: Pedido;
    trackingUrl?: string;
  } {
    const targetEmpresa = empresaId || werkosStore.getCurrentEmpresaId();
    const config = this.getBotConfig(targetEmpresa);
    const tenant = werkosStore.getCurrentTenant();
    const cleanMsg = mensaje.toLowerCase().trim();
    const cleanPhone = clienteTelefono.replace(/[^0-9]/g, '');

    // Buscar si el cliente tiene pedidos activos
    const allPedidos = werkosStore.getTenantPedidos(targetEmpresa);
    const allContactos = werkosStore.getTenantContactos(targetEmpresa);

    // Buscar contacto por teléfono
    const contacto = allContactos.find((c) => {
      const cPhone = (c.telefono || '').replace(/[^0-9]/g, '');
      return cleanPhone.length > 6 && cPhone.length > 6 && (cPhone.includes(cleanPhone) || cleanPhone.includes(cPhone));
    });

    // Buscar pedido asociado
    let pedido: Pedido | undefined = allPedidos.find((p) => {
      if (contacto && p.cliente_id === contacto.id) return true;
      const pNum = p.numero_orden.toLowerCase().replace(/[^0-9]/g, '');
      const matchInMsg = pNum && cleanMsg.includes(pNum);
      return matchInMsg;
    });

    if (!pedido && allPedidos.length > 0) {
      // Tomar primer pedido como demostración si el mensaje pide explícitamente rastreo
      if (cleanMsg.includes('pedido') || cleanMsg.includes('orden') || cleanMsg.includes('cortina') || cleanMsg.includes('cuándo') || cleanMsg.includes('cuando')) {
        pedido = allPedidos[0];
      }
    }

    let intencion: IntencionBotWhatsApp = 'consulta_general';
    let escalado = false;
    let motivoEscalado = '';
    let respuesta = '';
    let trackingUrl = '';

    // 1. Verificar palabras de escalado humano
    const hasEscalationKeyword = config.palabras_clave_escalado.some((kw) => cleanMsg.includes(kw.toLowerCase()));
    if (hasEscalationKeyword || cleanMsg.includes('humano') || cleanMsg.includes('reclamo') || cleanMsg.includes('rotura') || cleanMsg.includes('urgente')) {
      intencion = 'hablar_con_humano';
      escalado = true;
      motivoEscalado = 'Solicitud de atención humana o reporte de incidencia/urgencia.';
      respuesta = `👨‍💼 *Atención Prioritaria - ${tenant.nombre_comercial}*\n\n` +
        `Entendido, he transferido tu consulta a nuestra guardia de soporte y taller. Un asesor humano te responderá de inmediato a este chat.\n\n` +
        `📞 Si es una urgencia en obra, también puedes comunicarte directo a nuestro teléfono de guardia: *${config.telefono_guardia_humana || tenant.telefono || '+54 9 11 5500-1122'}*.`;
    }
    // 2. Consultas de tracking / estado de pedido
    else if (
      cleanMsg.includes('estado') ||
      cleanMsg.includes('cuándo') ||
      cleanMsg.includes('cuando') ||
      cleanMsg.includes('instalador') ||
      cleanMsg.includes('llegar') ||
      cleanMsg.includes('rastreo') ||
      cleanMsg.includes('tracking') ||
      cleanMsg.includes('orden')
    ) {
      intencion = cleanMsg.includes('instalador') || cleanMsg.includes('llegar') ? 'consultar_fecha_instalacion' : 'consultar_estado_pedido';

      if (pedido) {
        const payload = this.generateTrackingPayload(pedido.id);
        if (payload) {
          respuesta = payload.mensaje_whatsapp_formateado;
          trackingUrl = payload.pedido.public_url;
        } else {
          respuesta = `📦 Tu pedido *${pedido.numero_orden}* está en proceso en *${tenant.nombre_comercial}*. Puedes ver todos los detalles aquí: https://werkos.app/tracking/${pedido.tracking_id || 'TRK-001'}`;
        }
      } else {
        respuesta = config.mensaje_no_encontrado.replace('{{EMPRESA_NOMBRE}}', tenant.nombre_comercial);
      }
    }
    // 3. Consultas de Cotización Automática y Presupuesto en Tiempo Real
    else if (
      cleanMsg.includes('cotiz') ||
      cleanMsg.includes('presupuest') ||
      cleanMsg.includes('precio') ||
      cleanMsg.includes('cuanto sale') ||
      cleanMsg.includes('cuánto sale') ||
      cleanMsg.includes('cuanto cuesta') ||
      cleanMsg.includes('cuánto cuesta') ||
      cleanMsg.includes('blackout') ||
      cleanMsg.includes('screen') ||
      cleanMsg.includes('roller') ||
      cleanMsg.includes('toldo') ||
      cleanMsg.includes('voile') ||
      cleanMsg.includes('lino')
    ) {
      intencion = 'solicitar_presupuesto';
      const parsedParams = pricingEngine.parseWhatsAppQuoteRequest(mensaje);
      const quoteParams = parsedParams || {
        ancho_mm: 2000,
        alto_mm: 1800,
        tipo_tela: 'blackout' as const,
        accionamiento: 'manual_cadena' as const,
      };

      const quoteResult = pricingEngine.calculateInstantQuote({
        ...quoteParams,
        cliente_nombre: contacto?.nombre || 'Cliente',
        empresa_nombre: tenant.nombre_comercial,
      });

      respuesta = quoteResult.mensaje_whatsapp_formateado;
    }
    // 4. Revisar FAQs personalizadas
    else {
      let matchedFaq = false;
      for (const faq of config.faqs_personalizadas) {
        if (!faq.activo) continue;
        const matches = faq.palabras_clave.some((kw) => cleanMsg.includes(kw.toLowerCase()));
        if (matches) {
          intencion = 'horario_y_showroom';
          respuesta = `ℹ️ *${faq.pregunta_clave}*\n\n${faq.respuesta_texto}`;
          matchedFaq = true;
          break;
        }
      }

      if (!matchedFaq) {
        // Saludo / Bienvenida por defecto
        intencion = 'consulta_general';
        respuesta = config.mensaje_bienvenida.replace('{{EMPRESA_NOMBRE}}', tenant.nombre_comercial) +
          `\n\n📌 *Opciones rápidas que puedes escribir:*\n` +
          `1️⃣ *"¿Cómo está mi pedido?"* (Rastreo 360° con GPS)\n` +
          `2️⃣ *"Horarios y dirección del showroom"*\n` +
          `3️⃣ *"Quiero cotizar cortinas o toldos"*\n` +
          `4️⃣ *"Hablar con un asesor comercial"*`;
      }
    }

    // Registrar interacción
    const newInteraction: BotInteraction = {
      id: `bot-int-${Date.now()}`,
      empresa_id: targetEmpresa,
      cliente_telefono: clienteTelefono,
      cliente_nombre: contacto?.nombre || (pedido?.cliente?.nombre) || 'Cliente WhatsApp',
      mensaje_entrante: mensaje,
      intencion_detectada: intencion,
      respuesta_bot: respuesta,
      pedido_id_asociado: pedido?.id,
      pedido_numero_asociado: pedido?.numero_orden,
      tracking_url_enviada: trackingUrl || undefined,
      fecha_hora: new Date().toISOString(),
      escalado_humano: escalado,
      motivo_escalado: motivoEscalado || undefined,
      estado: escalado ? 'escalado_agente' : 'respondido_auto',
      duracion_ms: Math.floor(180 + Math.random() * 220),
    };

    this.interactionsCache.unshift(newInteraction);
    this.saveToStorage();

    return {
      respuesta,
      intencion,
      escalado,
      pedidoAsociado: pedido,
      trackingUrl,
    };
  }
}

export const botService = new BotService();
