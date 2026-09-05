/**
 * @license
 * WerkOS - Matriz de Suscripciones, Planes & Feature Flags
 * Define los niveles de planes (Starter, Pro, Premium) y módulos activos
 */

export type PlanType = 'starter' | 'pro' | 'premium' | 'factory';

export type SubscriptionModule =
  | 'core_erp'
  | 'crm_contactos'
  | 'presupuestos_basicos'
  | 'pedidos_taller'
  | 'remitos_firma'
  | 'app_campo_medicion'
  | 'laser_bluetooth'
  | 'vision_ai_vanos'
  | 'flotas_gps'
  | 'kardex_mermas'
  | 'ordenes_compra_auto'
  | 'portal_seguimiento_cliente'
  | 'nps_satisfaccion'
  | 'bot_whatsapp_24_7'
  | 'facturacion_campo'
  | 'afip_facturacion_electronica'
  | 'telemetria_avanzada'
  | 'control_acceso_hikvision';

export interface PlanFeatureDetail {
  id: SubscriptionModule;
  nombre: string;
  descripcion: string;
  requiere_plan: PlanType;
}

export interface SubscriptionPlanDefinition {
  id: PlanType;
  nombre: string;
  badge: string;
  tagline: string;
  precio_mensual_usd: number;
  precio_mensual_ars: number;
  precio_anual_usd: number;
  precio_anual_ars: number;
  destacado?: boolean;
  limite_usuarios: number | 'unlimited';
  limite_vehiculos_gps: number | 'unlimited';
  limite_cotizaciones_ia: number | 'unlimited';
  modulos_incluidos: SubscriptionModule[];
  highlights: string[];
}

export const SUBSCRIPTION_MODULES_CATALOG: PlanFeatureDetail[] = [
  {
    id: 'crm_contactos',
    nombre: 'CRM de Clientes & Profesionales',
    descripcion: 'Base de datos 360°, historial de obras y vinculación con arquitectos/decoradores.',
    requiere_plan: 'starter',
  },
  {
    id: 'presupuestos_basicos',
    nombre: 'Cotizador de Obras & Márgenes',
    descripcion: 'Cálculo de m² mínimos, mermas de tela y cotizaciones en PDF.',
    requiere_plan: 'starter',
  },
  {
    id: 'pedidos_taller',
    nombre: 'Gestión de Pedidos & Circuito de Taller',
    descripcion: 'Órdenes de trabajo, corte de tela y despiece técnico.',
    requiere_plan: 'starter',
  },
  {
    id: 'remitos_firma',
    nombre: 'Remitos Digitales con Firma en Pantalla',
    descripcion: 'Conformidad de entrega en obra con firma táctil y control de saldo.',
    requiere_plan: 'starter',
  },
  {
    id: 'app_campo_medicion',
    nombre: 'App Móvil para Medidores e Instaladores',
    descripcion: 'Toma de medidas en locación, fotos de vanos y checklist offline.',
    requiere_plan: 'starter',
  },
  {
    id: 'laser_bluetooth',
    nombre: 'Conexión Láser Bluetooth (Bosch & Leica)',
    descripcion: 'Sincronización en vivo milimétrica desde distanciómetros láser.',
    requiere_plan: 'pro',
  },
  {
    id: 'vision_ai_vanos',
    nombre: 'Visión Artificial AI para Vanos',
    descripcion: 'Detección automática de ventanas, cotas y sugerencia de caída de tela.',
    requiere_plan: 'pro',
  },
  {
    id: 'flotas_gps',
    nombre: 'Telemetría GPS en Vivo de Cuadrillas',
    descripcion: 'Rastreo en mapa, cálculo de ETA a obra y control de vehículos.',
    requiere_plan: 'pro',
  },
  {
    id: 'kardex_mermas',
    nombre: 'Kardex de Rollos & Optimización de Mermas',
    descripcion: 'Control de stock por lote, trazabilidad de rollos y retazos útiles.',
    requiere_plan: 'pro',
  },
  {
    id: 'ordenes_compra_auto',
    nombre: 'Órdenes de Compra Automáticas',
    descripcion: 'Disparo de pedidos a proveedores ante faltantes de stock en taller.',
    requiere_plan: 'pro',
  },
  {
    id: 'portal_seguimiento_cliente',
    nombre: 'Portal Público de Tracking 360°',
    descripcion: 'Link para que el cliente final vea el estado y ETA del instalador con GPS.',
    requiere_plan: 'pro',
  },
  {
    id: 'nps_satisfaccion',
    nombre: 'Encuestas NPS Automatizadas',
    descripcion: 'Medición de satisfacción post-instalación y redirección a Google Maps.',
    requiere_plan: 'pro',
  },
  {
    id: 'bot_whatsapp_24_7',
    nombre: 'Bot Vendedor IA de WhatsApp 24/7',
    descripcion: 'Cotización automática en tiempo real, upselling inteligente y atención nocturna sin pausa.',
    requiere_plan: 'premium',
  },
  {
    id: 'facturacion_campo',
    nombre: 'Facturador Móvil & Cobro de Señas en Obra',
    descripcion: 'Emisión inmediata de recibos oficiales y facturación B con envío directo a WhatsApp.',
    requiere_plan: 'premium',
  },
  {
    id: 'afip_facturacion_electronica',
    nombre: 'Integración Fiscal AFIP / ARCA (CAE)',
    descripcion: 'Generación de comprobantes fiscales electrónicos con QR y código de barras oficial.',
    requiere_plan: 'premium',
  },
  {
    id: 'telemetria_avanzada',
    nombre: 'Historial GPS Retroactivo & Legajo de Chofer',
    descripcion: 'Scoring de conducción, control anti-fraude de combustible y geocercas automáticas.',
    requiere_plan: 'premium',
  },
  {
    id: 'control_acceso_hikvision',
    nombre: 'Control de Acceso Biométrico & Presentismo (Hikvision ISAPI)',
    descripcion: 'Integración nativa con lectores faciales y molinetes MinMoe. Stream en vivo, liquidación automática de horas y habilitación de cuadrillas.',
    requiere_plan: 'premium',
  },
];

export const STARTER_MODULES: SubscriptionModule[] = [
  'core_erp',
  'crm_contactos',
  'presupuestos_basicos',
  'pedidos_taller',
  'remitos_firma',
  'app_campo_medicion',
];

export const PRO_MODULES: SubscriptionModule[] = [
  ...STARTER_MODULES,
  'laser_bluetooth',
  'vision_ai_vanos',
  'flotas_gps',
  'kardex_mermas',
  'ordenes_compra_auto',
  'portal_seguimiento_cliente',
  'nps_satisfaccion',
];

export const PREMIUM_MODULES: SubscriptionModule[] = [
  ...PRO_MODULES,
  'bot_whatsapp_24_7',
  'facturacion_campo',
  'afip_facturacion_electronica',
  'telemetria_avanzada',
  'control_acceso_hikvision',
];

export const TIERED_PLANS: Record<'starter' | 'pro' | 'premium', SubscriptionPlanDefinition> = {
  starter: {
    id: 'starter',
    nombre: 'Plan Taller (Starter)',
    badge: 'Básico',
    tagline: 'Ideal para pequeños talleres de confección y colocadores independientes.',
    precio_mensual_usd: 49,
    precio_mensual_ars: 49000,
    precio_anual_usd: 39,
    precio_anual_ars: 39000,
    destacado: false,
    limite_usuarios: 2,
    limite_vehiculos_gps: 1,
    limite_cotizaciones_ia: 50,
    modulos_incluidos: STARTER_MODULES,
    highlights: [
      'Hasta 2 usuarios simultáneos',
      'Cotizador de obra con márgenes de seguridad',
      'Gestión de pedidos y remitos con firma digital',
      'App móvil de campo para medidores e instaladores',
      'Exportación de PDFs para clientes y taller',
      'Control básico de stock de telas y accesorios',
    ],
  },
  pro: {
    id: 'pro',
    nombre: 'Plan Pro (Recomendado)',
    badge: 'Popular',
    tagline: 'Para cortinerías, showrooms y fábricas medianas en constante crecimiento.',
    precio_mensual_usd: 99,
    precio_mensual_ars: 99000,
    precio_anual_usd: 79,
    precio_anual_ars: 79000,
    destacado: true,
    limite_usuarios: 'unlimited',
    limite_vehiculos_gps: 5,
    limite_cotizaciones_ia: 'unlimited',
    modulos_incluidos: PRO_MODULES,
    highlights: [
      'Usuarios y operarios ilimitados',
      'Visión AI para detección automática de vanos',
      'Conexión directa con distanciómetros láser Bluetooth (Bosch & Leica)',
      'Telemetría GPS en tiempo real de cuadrillas y vehículos',
      'Portal web en vivo de seguimiento para clientes finales',
      'Kardex de rollos de tela, cortes y cálculo de mermas',
      'Órdenes de compra automáticas ante faltantes de stock',
    ],
  },
  premium: {
    id: 'premium',
    nombre: 'Plan Fábrica Industrial (Premium)',
    badge: 'Enterprise',
    tagline: 'Para fábricas de cortinas, toldos, distribuidores y empresas de alta escala.',
    precio_mensual_usd: 199,
    precio_mensual_ars: 199000,
    precio_anual_usd: 159,
    precio_anual_ars: 159000,
    destacado: false,
    limite_usuarios: 'unlimited',
    limite_vehiculos_gps: 'unlimited',
    limite_cotizaciones_ia: 'unlimited',
    modulos_incluidos: PREMIUM_MODULES,
    highlights: [
      'Todo lo incluido en el Plan Pro',
      '🤖 Bot Vendedor IA 24/7 de WhatsApp con cotización automática en tiempo real',
      '🚀 Upselling automático (sistemas dobles, motorización inteligente WiFi)',
      '🧾 Facturador Móvil en Obra con emisión de comprobantes AFIP/CAE y envío instantáneo a WhatsApp',
      '⛽ Rendición express de combustible con OCR y control anti-fraude GPS',
      '🛡️ Historial GPS retroactivo & Legajo de conductores con scoring',
      '🪪 Control de Acceso Biométrico y Presentismo (Hikvision ISAPI Ready)',
      '🌐 API abierta para integración con e-commerce y CRM externo',
      '👨‍💼 Account Manager dedicado & Soporte VIP 24/7',
    ],
  },
};

/**
 * Helper para verificar si un tenant o empresa tiene habilitado un módulo
 */
export function isModuleActive(
  planType: PlanType = 'pro',
  activeModules: string[] = [],
  moduleToCheck: SubscriptionModule
): boolean {
  // Normalizar alias 'factory' a 'premium'
  const normalizedPlan = planType === 'factory' ? 'premium' : planType;

  // Si tiene el módulo explícitamente en active_modules
  if (activeModules && activeModules.includes(moduleToCheck)) {
    return true;
  }

  // De acuerdo al plan contratado
  if (normalizedPlan === 'premium') {
    return PREMIUM_MODULES.includes(moduleToCheck);
  }
  if (normalizedPlan === 'pro') {
    return PRO_MODULES.includes(moduleToCheck);
  }
  if (normalizedPlan === 'starter') {
    return STARTER_MODULES.includes(moduleToCheck);
  }

  return false;
}

/**
 * Obtener qué plan se necesita para desbloquear un módulo
 */
export function getRequiredPlanForModule(moduleName: SubscriptionModule): PlanType {
  const detail = SUBSCRIPTION_MODULES_CATALOG.find((m) => m.id === moduleName);
  return detail ? detail.requiere_plan : 'premium';
}
