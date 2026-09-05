/**
 * @license
 * WerkOS v1.7 - Servicio de Captación Omnicanal de Leads & CRM
 */

import { Lead, OrigenLead, EstadoLead, CrmFunnelMetric, LeadActivityLog } from '../types/crm';

const STORAGE_KEY = 'werkos_crm_leads_v17';
const LOGS_STORAGE_KEY = 'werkos_crm_lead_logs_v17';

const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-meta-001',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Valentina Rossi',
    telefono: '+54 9 11 4829-1029',
    email: 'valentina.rossi@gmail.com',
    origen: 'instagram_ads',
    estado: 'nuevo_prospecto',
    monto_estimado: 485000,
    conversacion_id: 'conv-ig-8921',
    sucursal_asignada_id: 'suc-nordelta',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 18).toISOString(), // hace 18 min
    producto_interes: 'Cortinas Roller Dobles (Blackout + Sunscreen 4%)',
    ambientes_o_vanos: 3,
    medidas_aproximadas: 'Living (2.40 x 2.20m), Dormitorio (1.80 x 1.60m)',
    direccion_aproximada: 'Av. del Puerto 240, Nordelta Bahía Grande',
    zona_geografica: 'Nordelta / Tigre',
    nombre_campana_meta: 'Campaña Primavera - IG Stories Instant Forms',
    anuncio_id: 'ad_ig_99281726',
    formulario_id: 'form_lead_cortinas_2026',
    notas: 'Vio el video de cortinas motorizadas en Instagram Reels. Preguntó por control remoto multicanal.',
    ultimo_mensaje_bot: '¡Hola Valentina! Vimos que completaste el formulario en Instagram. ¿Tenés las medidas aprox de tus vanos?',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'lead-meta-002',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Esteban Di Meglio',
    telefono: '+54 9 11 5928-4411',
    email: 'esteban.dimeglio@arquitectura.com',
    origen: 'instagram_dm',
    estado: 'cotizado_bot',
    monto_estimado: 920000,
    conversacion_id: 'conv-dm-4401',
    sucursal_asignada_id: 'suc-belgrano',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    producto_interes: 'Sistema Roller Blackout Premium Motorizado Somfy',
    ambientes_o_vanos: 5,
    medidas_aproximadas: 'Suite principal y ventanales doble altura (5.20 x 2.80m)',
    direccion_aproximada: 'Av. Libertador 6340, Piso 14, Belgrano',
    zona_geografica: 'CABA - Belgrano Chico',
    nombre_campana_meta: 'Mensajes Directos Instagram - Perfil Oficial',
    notas: 'Arquitecto a cargo de remodelación de departamento. Requiere ficha técnica de motores tubulares.',
    ultimo_mensaje_bot: 'Cotización preliminar enviada por WhatsApp: $920.000 (Incluye 5 motores Somfy RTS y tela Mermet).',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    plantilla_bot_enviada: 'cotizacion_instantanea_vanos',
  },
  {
    id: 'lead-meta-003',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Mariana Zavaleta',
    telefono: '+54 9 11 6301-9284',
    email: 'marianazava@outlook.com',
    origen: 'whatsapp',
    estado: 'visita_agendada',
    monto_estimado: 640000,
    conversacion_id: 'conv-wpp-1029',
    sucursal_asignada_id: 'suc-pilar',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    producto_interes: 'Toldos Verticales Guiados por Cable de Acero',
    ambientes_o_vanos: 2,
    medidas_aproximadas: 'Galería exterior semicubierta (4.00 x 2.60m c/u)',
    direccion_aproximada: 'Barrio La Lomada, Lote 118, Pilar',
    zona_geografica: 'Pilar / Panamericana Km 45',
    nombre_campana_meta: 'WhatsApp Click-to-Chat Meta Ads',
    anuncio_id: 'ad_wpp_toldos_verano',
    notas: 'El bot IA le calculó el valor estimado y Mariana confirmó fecha para relevamiento en obra.',
    fecha_visita_agendada: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().split('T')[0], // Mañana
    hora_visita_agendada: '10:30 AM',
    operario_visita_id: 'op-01',
    operario_visita_nombre: 'Carlos Gómez (Técnico Láser Bosch)',
    vehiculo_patente: 'AF 892 PL (Renault Kangoo)',
    ultimo_mensaje_bot: 'Visita técnica agendada con éxito para mañana a las 10:30 hs. Carlos llevará muestrarios de lona acrílica.',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'lead-meta-004',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Gonzalo Peñaloza',
    telefono: '+54 9 11 3918-7722',
    email: 'g.penaloza@estudio-p.com.ar',
    origen: 'facebook_lead',
    estado: 'convertido',
    monto_estimado: 1350000,
    conversacion_id: 'conv-fb-7712',
    sucursal_asignada_id: 'suc-nordelta',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    producto_interes: 'Equipamiento Integral Oficinas - Cortinas Screen 5%',
    ambientes_o_vanos: 8,
    medidas_aproximadas: 'Salas de reuniones y puestos operativos',
    direccion_aproximada: 'Edificio Skyglass 3, Of 402, Nordelta',
    zona_geografica: 'Nordelta / Centro Comercial',
    nombre_campana_meta: 'Meta Lead Ads B2B - Soluciones Corporativas',
    formulario_id: 'form_lead_b2b_empresas',
    notas: 'Se realizó la medición con Bosch GLM 50 C, aceptó el presupuesto y abonó el 50% de anticipo por AFIP.',
    pedido_generado_id: 'PED-2026-089',
    ultimo_mensaje_bot: 'Anticipo acreditado. Tu pedido PED-2026-089 ingresó a la mesa de corte en taller.',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
  {
    id: 'lead-meta-005',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Luciana Herrera',
    telefono: '+54 9 11 2837-1940',
    email: 'luciana.herrera88@gmail.com',
    origen: 'instagram_ads',
    estado: 'nuevo_prospecto',
    monto_estimado: 310000,
    conversacion_id: 'conv-ig-9912',
    sucursal_asignada_id: 'suc-belgrano',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 8).toISOString(), // hace 8 min
    producto_interes: 'Cortina Roller Blackout Textil Gris Perla',
    ambientes_o_vanos: 2,
    medidas_aproximadas: 'Dormitorio principal (2.00 x 1.40m)',
    direccion_aproximada: 'Virrey Loreto 2100, Colegiales / Belgrano',
    zona_geografica: 'CABA - Colegiales',
    nombre_campana_meta: 'Campaña Primavera - IG Stories Instant Forms',
    anuncio_id: 'ad_ig_99281726',
    formulario_id: 'form_lead_cortinas_2026',
    notas: 'Lead entrante hace instantes desde Instagram Ads.',
    ultimo_mensaje_bot: 'Disparador automático enviado: Template de bienvenida con catálogo de telas.',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
  },
  {
    id: 'lead-meta-006',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Ignacio Fontán',
    telefono: '+54 9 351 512-8833',
    email: 'ignacio.fontan@cordobabusiness.com',
    origen: 'google_business',
    estado: 'cotizado_bot',
    monto_estimado: 780000,
    conversacion_id: 'conv-gb-3310',
    sucursal_asignada_id: 'suc-cordoba',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    producto_interes: 'Cortinas Bandas Verticales y Toldos Brazos Invisibles',
    ambientes_o_vanos: 4,
    medidas_aproximadas: 'Casa en country - Galería y living',
    direccion_aproximada: 'Country Las Delicias, Córdoba Capital',
    zona_geografica: 'Córdoba - Zona Norte',
    notas: 'Buscó "Fábrica de cortinas a medida" en Google Maps. El bot le pasó valores referenciales.',
    ultimo_mensaje_bot: 'Cotización preliminar enviada por WhatsApp: $780.000.',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    plantilla_bot_enviada: 'cotizacion_instantanea_vanos',
  },
  {
    id: 'lead-meta-007',
    empresa_id: 'empresa-default',
    nombre_cliente: 'Camila Benítez',
    telefono: '+54 9 11 4099-2811',
    email: 'camilab@disenointerior.com',
    origen: 'manual',
    estado: 'visita_agendada',
    monto_estimado: 540000,
    conversacion_id: 'conv-man-119',
    sucursal_asignada_id: 'suc-belgrano',
    fecha_creacion: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    producto_interes: 'Cortinas Roller Sunscreen 1% ignífugas',
    ambientes_o_vanos: 3,
    medidas_aproximadas: '3 Ventanales a la calle',
    direccion_aproximada: 'Gorriti 4900, Palermo Soho',
    zona_geografica: 'CABA - Palermo',
    notas: 'Cliente ingresó por recomendación de decoradora amiga. Se agendó visita para mañana por la tarde.',
    fecha_visita_agendada: new Date(Date.now() + 1000 * 60 * 60 * 28).toISOString().split('T')[0],
    hora_visita_agendada: '15:00 PM',
    operario_visita_id: 'op-02',
    operario_visita_nombre: 'Martín Varela (Técnico Relevador)',
    vehiculo_patente: 'AD 492 LK (Peugeot Partner)',
    ultimo_mensaje_bot: 'Recordatorio de visita confirmado para mañana a las 15:00 hs.',
    fecha_ultimo_contacto: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
];

export class LeadService {
  private leads: Lead[] = [];
  private logs: LeadActivityLog[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.leads = JSON.parse(stored);
      } else {
        this.leads = INITIAL_LEADS;
        this.saveToStorage();
      }

      const storedLogs = localStorage.getItem(LOGS_STORAGE_KEY);
      if (storedLogs) {
        this.logs = JSON.parse(storedLogs);
      } else {
        this.logs = [
          {
            id: 'log-01',
            lead_id: 'lead-meta-001',
            timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
            tipo: 'lead_ingresado',
            descripcion: 'Prospecto capturado automáticamente desde Meta Lead Ads (Instagram Stories)',
            autor: 'Meta Webhook API v19',
          },
          {
            id: 'log-02',
            lead_id: 'lead-meta-002',
            timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
            tipo: 'bot_cotizacion_enviada',
            descripcion: 'Bot IA Gemini calculó y envió presupuesto preliminar de 5 vanos ($920.000)',
            autor: 'Bot IA Gemini',
          },
          {
            id: 'log-03',
            lead_id: 'lead-meta-003',
            timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
            tipo: 'visita_tecnica_agendada',
            descripcion: 'Visita agendada para Carlos Gómez con distanciómetro Bosch GLM 50 C',
            autor: 'Asesor Comercial WerkOS',
          },
        ];
        this.saveLogsToStorage();
      }
    } catch (e) {
      console.warn('Error loading leads from storage, fallback to defaults', e);
      this.leads = INITIAL_LEADS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.leads));
      this.notify();
    } catch (e) {
      console.warn('Error saving leads to storage', e);
    }
  }

  private saveLogsToStorage() {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(this.logs));
    } catch (e) {
      console.warn('Error saving logs to storage', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public getLeads(): Lead[] {
    return [...this.leads];
  }

  public getLeadById(id: string): Lead | undefined {
    return this.leads.find((l) => l.id === id);
  }

  public addLead(leadData: Omit<Lead, 'id' | 'fecha_creacion'>): Lead {
    const newLead: Lead = {
      ...leadData,
      id: `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      fecha_creacion: new Date().toISOString(),
    };

    this.leads.unshift(newLead);
    this.saveToStorage();

    this.addLog({
      lead_id: newLead.id,
      tipo: 'lead_ingresado',
      descripcion: `Nuevo prospecto registrado vía ${newLead.origen.toUpperCase()}`,
      autor: 'Sistema WerkOS',
    });

    return newLead;
  }

  public updateLead(id: string, updates: Partial<Lead>): Lead | null {
    const index = this.leads.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const previousState = this.leads[index].estado;
    const updatedLead = {
      ...this.leads[index],
      ...updates,
    };

    this.leads[index] = updatedLead;
    this.saveToStorage();

    // Log status transitions
    if (updates.estado && updates.estado !== previousState) {
      let desc = `Estado actualizado a "${updates.estado.replace('_', ' ').toUpperCase()}"`;
      let tipo: LeadActivityLog['tipo'] = 'nota_interna';

      if (updates.estado === 'cotizado_bot') {
        tipo = 'bot_cotizacion_enviada';
        desc = 'Presupuesto automático derivado y enviado al cliente por Bot IA';
      } else if (updates.estado === 'visita_agendada') {
        tipo = 'visita_tecnica_agendada';
        desc = `Visita técnica agendada para ${updatedLead.fecha_visita_agendada || 'obra'} (${updatedLead.operario_visita_nombre || 'Técnico Relevador'})`;
      } else if (updates.estado === 'convertido') {
        tipo = 'pedido_cerrado';
        desc = `Venta cerrada exitosamente. Monto: $${updatedLead.monto_estimado.toLocaleString('es-AR')}`;
      }

      this.addLog({
        lead_id: id,
        tipo,
        descripcion: desc,
        autor: 'Asesor Comercial / WerkOS',
      });
    }

    return updatedLead;
  }

  public deleteLead(id: string): boolean {
    const beforeCount = this.leads.length;
    this.leads = this.leads.filter((l) => l.id !== id);
    if (this.leads.length !== beforeCount) {
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public addLog(logData: Omit<LeadActivityLog, 'id' | 'timestamp'>): LeadActivityLog {
    const newLog: LeadActivityLog = {
      ...logData,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    this.logs.unshift(newLog);
    this.saveLogsToStorage();
    return newLog;
  }

  public getLogsForLead(leadId: string): LeadActivityLog[] {
    return this.logs.filter((l) => l.lead_id === leadId);
  }

  /**
   * Acción Rápida: Derivar a Bot IA para cotizar
   */
  public derivarABotIACotizar(leadId: string): Lead | null {
    const lead = this.getLeadById(leadId);
    if (!lead) return null;

    const montoCalculado = lead.monto_estimado || 450000;
    const templateMsg = `Hola ${lead.nombre_cliente.split(' ')[0]} 👋 Recibimos tu consulta por ${lead.producto_interes || 'cortinas a medida'}. Según las medidas estimadas, el presupuesto es de aproximadamente $${montoCalculado.toLocaleString('es-AR')} (con tela premium y garantía oficial). ¿Querés que agendemos una visita para medir con láser Bosch sin costo?`;

    return this.updateLead(leadId, {
      estado: 'cotizado_bot',
      monto_estimado: montoCalculado,
      ultimo_mensaje_bot: templateMsg,
      plantilla_bot_enviada: 'cotizacion_instantanea_vanos',
      fecha_ultimo_contacto: new Date().toISOString(),
    });
  }

  /**
   * Acción Rápida: Agendar Visita Técnica con Láser Bosch
   */
  public agendarVisitaTecnica(
    leadId: string,
    fecha: string,
    hora: string,
    operarioNombre: string,
    patente?: string
  ): Lead | null {
    const lead = this.getLeadById(leadId);
    if (!lead) return null;

    const confirmacionMsg = `🗓️ Visita agendada para el ${fecha} a las ${hora}. El técnico ${operarioNombre} concurrirá con distanciómetro láser Bosch GLM para tomar cotas milimétricas y mostrar muestrario de telas.`;

    return this.updateLead(leadId, {
      estado: 'visita_agendada',
      fecha_visita_agendada: fecha,
      hora_visita_agendada: hora,
      operario_visita_nombre: operarioNombre,
      vehiculo_patente: patente || 'AF 892 PL',
      ultimo_mensaje_bot: confirmacionMsg,
      fecha_ultimo_contacto: new Date().toISOString(),
    });
  }

  /**
   * Simulador: Inyecta un Lead instantáneo como si viniera en vivo de Meta Lead Ads
   */
  public simulateIncomingMetaLead(): Lead {
    const simulatedNames = [
      'Sofía Menéndez',
      'Nicolás Casares',
      'Florencia Varela',
      'Joaquín Albarracín',
      'Paula Echeverría',
    ];
    const simulatedZones = [
      { zona: 'Nordelta / Santa Bárbara', sucursal: 'suc-nordelta' },
      { zona: 'CABA - Palermo Nuevo', sucursal: 'suc-belgrano' },
      { zona: 'Pilar del Este', sucursal: 'suc-pilar' },
      { zona: 'CABA - Núñez', sucursal: 'suc-belgrano' },
    ];
    const simulatedProducts = [
      'Cortinas Roller Blackout Premium 100% Oscuridad',
      'Combo Cortinas Dobles Sunscreen 5% + Blackout Textil',
      'Sistema Motorizado a Batería Somfy WireFree',
      'Toldos Verticales de Exterior para Galería',
    ];

    const randomName = simulatedNames[Math.floor(Math.random() * simulatedNames.length)];
    const randomLoc = simulatedZones[Math.floor(Math.random() * simulatedZones.length)];
    const randomProduct = simulatedProducts[Math.floor(Math.random() * simulatedProducts.length)];
    const randomMonto = Math.round((350000 + Math.random() * 500000) / 1000) * 1000;

    const newLead: Lead = {
      id: `lead-sim-${Date.now()}`,
      empresa_id: 'empresa-default',
      nombre_cliente: randomName,
      telefono: `+54 9 11 ${Math.floor(2000 + Math.random() * 7000)}-${Math.floor(1000 + Math.random() * 8999)}`,
      email: `${randomName.toLowerCase().replace(' ', '.')}@gmail.com`,
      origen: 'instagram_ads',
      estado: 'nuevo_prospecto',
      monto_estimado: randomMonto,
      conversacion_id: `conv-meta-live-${Date.now()}`,
      sucursal_asignada_id: randomLoc.sucursal,
      fecha_creacion: new Date().toISOString(),
      producto_interes: randomProduct,
      ambientes_o_vanos: Math.floor(2 + Math.random() * 4),
      zona_geografica: randomLoc.zona,
      nombre_campana_meta: 'Campaña Primavera 2026 - Instant Form Meta Ads',
      anuncio_id: `ad_meta_${Math.floor(100000 + Math.random() * 899999)}`,
      formulario_id: 'form_lead_cortinas_2026',
      notas: 'Lead entrante simulado en tiempo real vía Webhook Meta Graph API v19.',
      ultimo_mensaje_bot: 'Lead capturado. Listo para derivar a Bot IA o agendar visita técnica.',
      fecha_ultimo_contacto: new Date().toISOString(),
    };

    this.leads.unshift(newLead);
    this.saveToStorage();

    this.addLog({
      lead_id: newLead.id,
      tipo: 'lead_ingresado',
      descripcion: `Webhook Meta Ads: Nuevo lead recibido desde formulario instantáneo (${randomName} - ${randomLoc.zona})`,
      autor: 'Meta Webhook API v19',
    });

    return newLead;
  }

  public getFunnelMetrics(): CrmFunnelMetric {
    const totalLeads = this.leads.length;
    const nuevosHoy = this.leads.filter((l) => {
      const createdDate = new Date(l.fecha_creacion);
      const today = new Date();
      return (
        createdDate.getDate() === today.getDate() &&
        createdDate.getMonth() === today.getMonth() &&
        createdDate.getFullYear() === today.getFullYear()
      );
    }).length;

    const cotizadosPorBot = this.leads.filter((l) => l.estado === 'cotizado_bot').length;
    const visitasAgendadas = this.leads.filter((l) => l.estado === 'visita_agendada').length;
    const ventasCerradas = this.leads.filter((l) => l.estado === 'convertido').length;

    const tasaConversionPorcentaje =
      totalLeads > 0 ? Math.round((ventasCerradas / totalLeads) * 100) : 0;

    const pipelineValorTotal = this.leads
      .filter((l) => l.estado !== 'perdido')
      .reduce((acc, curr) => acc + (curr.monto_estimado || 0), 0);

    return {
      totalLeads,
      nuevosHoy,
      cotizadosPorBot,
      visitasAgendadas,
      ventasCerradas,
      tasaConversionPorcentaje,
      tiempoRespuestaPromedioMinutos: 0.3, // 18 segundos promedio con bot IA
      pipelineValorTotal,
    };
  }

  public resetToDefaults() {
    this.leads = INITIAL_LEADS;
    this.saveToStorage();
  }
}

export const leadService = new LeadService();
