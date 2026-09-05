/**
 * @license
 * WerkOS - Motor de Cotización Automática, Regla de 3 Compuesta & Upselling IA
 * Genera presupuestos instantáneos y payloads estructurados para el Bot Vendedor de WhatsApp
 */

export type TipoTelaCotizador =
  | 'blackout'
  | 'screen_1'
  | 'screen_3'
  | 'screen_5'
  | 'screen_10'
  | 'tradicional_lino'
  | 'tradicional_voile'
  | 'toldo_acrilico'
  | 'bandas_verticales';

export type TipoAccionamientoCotizador =
  | 'manual_cadena'
  | 'motorizado_rf'
  | 'motorizado_somfy_rts'
  | 'motorizado_wifi_smart';

export interface QuoteInputParams {
  ancho_mm: number;
  alto_mm: number;
  tipo_tela: TipoTelaCotizador;
  accionamiento: TipoAccionamientoCotizador;
  sistema_soporte?: 'simple' | 'doble_combinado';
  cliente_nombre?: string;
  cliente_telefono?: string;
  empresa_nombre?: string;
  descuento_porcentaje?: number;
}

export interface UpsellingSuggestion {
  id: 'sistema_doble' | 'motorizacion_smart' | 'segundo_ambiente' | 'mando_somfy_vip';
  titulo: string;
  subtitulo: string;
  beneficio_clave: string;
  precio_diferencial_ars: number;
  precio_diferencial_usd: number;
  precio_total_con_upgrade_ars: number;
  precio_total_con_upgrade_usd: number;
  texto_whatsapp_propuesta: string;
}

export interface QuoteBreakdown {
  m2_reales: number;
  m2_computados_minimos: number; // Mínimo 1.50 m²
  factor_merma_aplicado: number; // 1.10
  precio_tela_ars: number;
  precio_mecanismo_perfiles_ars: number;
  precio_confeccion_taller_ars: number;
  precio_accionamiento_motor_ars: number;
  subtotal_sin_descuento_ars: number;
  descuento_aplicado_ars: number;
  precio_final_ars: number;
  precio_final_usd: number;
  anticipo_sena_50_pct_ars: number;
  saldo_contra_entrega_50_pct_ars: number;
  cuotas_estimadas_3_ars: number;
  cuotas_estimadas_6_ars: number;
}

export interface InstantQuoteResult {
  quote_id: string;
  fecha_generacion: string;
  medidas_formateadas: string;
  ancho_m: number;
  alto_m: number;
  tela_nombre: string;
  accionamiento_nombre: string;
  breakdown: QuoteBreakdown;
  upselling_options: UpsellingSuggestion[];
  mensaje_whatsapp_formateado: string;
  quick_order_payload: {
    ambiente: string;
    ancho_mm: number;
    alto_mm: number;
    tela_sku: string;
    sistema_mando: string;
    subtotal: number;
  };
}

export interface WhatsAppQuotePayload {
  version: '1.4';
  timestamp: string;
  tenant: {
    nombre: string;
    cuit?: string;
    telefono: string;
  };
  prospecto: {
    nombre: string;
    telefono: string;
  };
  cotizacion: {
    id: string;
    ancho_m: number;
    alto_m: number;
    m2_facturados: number;
    tela: string;
    accionamiento: string;
    precio_ars: number;
    precio_usd: number;
    sena_requerida_ars: number;
    validez_dias: number;
  };
  upselling_destacado: {
    tipo: string;
    propuesta: string;
    adicional_ars: number;
  };
  copia_whatsapp_directa: string;
  cta_url_confirmar_sena: string;
}

// Precios base por m² según tela (en ARS)
const PRECIOS_TELA_M2_ARS: Record<TipoTelaCotizador, { precio_m2: number; nombre: string }> = {
  blackout: { precio_m2: 78000, nombre: 'Blackout Vinílico 100% Bloqueo Térmico' },
  screen_1: { precio_m2: 89000, nombre: 'Sunscreen 1% Máxima Privacidad & Filtro UV' },
  screen_3: { precio_m2: 86000, nombre: 'Sunscreen 3% Confort Visual Balanceado' },
  screen_5: { precio_m2: 84000, nombre: 'Sunscreen 5% Visión Panorámica & Luminosidad' },
  screen_10: { precio_m2: 81000, nombre: 'Sunscreen 10% Ultra Transparencia Diurna' },
  tradicional_lino: { precio_m2: 95000, nombre: 'Confección Tradicional en Lino Soft' },
  tradicional_voile: { precio_m2: 88000, nombre: 'Confección Tradicional en Voile Traslúcido' },
  toldo_acrilico: { precio_m2: 145000, nombre: 'Lona Acrílica Náutica para Toldo Exterior' },
  bandas_verticales: { precio_m2: 68000, nombre: 'Bandas Verticales 89mm/127mm' },
};

// Costo adicional por accionamiento
const COSTOS_ACCIONAMIENTO_ARS: Record<TipoAccionamientoCotizador, { costo: number; nombre: string }> = {
  manual_cadena: { costo: 0, nombre: 'Manual con Cadena Metálica Reforzada' },
  motorizado_rf: { costo: 145000, nombre: 'Motor Tubular RF con Control Remoto Multicanal' },
  motorizado_somfy_rts: { costo: 210000, nombre: 'Motor Somfy Altus RTS Ultra Silencioso' },
  motorizado_wifi_smart: { costo: 175000, nombre: 'Motor Inteligente WiFi (App Celular + Alexa/Google)' },
};

const USD_EXCHANGE_RATE = 1200; // Tasa representativa ARS/USD

export class PricingEngineService {
  /**
   * Realiza el cálculo matemático riguroso de cotización por regla de 3 compuesta y m²
   */
  public calculateInstantQuote(params: QuoteInputParams): InstantQuoteResult {
    const quoteId = `COT-${Date.now().toString().slice(-6)}`;
    const anchoM = Math.max(0.4, params.ancho_mm / 1000);
    const altoM = Math.max(0.4, params.alto_mm / 1000);

    // 1. Cálculo de m² con factor merma estándar (10%)
    const factorMerma = 1.10;
    const m2Reales = Math.round(anchoM * altoM * 100) / 100;
    const m2CalculadosConMerma = Math.round(m2Reales * factorMerma * 100) / 100;
    // Unidad mínima de facturación: 1.50 m² para asegurar costos fijos de perfiles y corte
    const m2ComputadosMinimos = Math.max(1.50, m2CalculadosConMerma);

    // 2. Costo de tela
    const telaInfo = PRECIOS_TELA_M2_ARS[params.tipo_tela] || PRECIOS_TELA_M2_ARS.blackout;
    const precioTela = Math.round(m2ComputadosMinimos * telaInfo.precio_m2);

    // 3. Mecanismo, tubo de aluminio ranurado y zócalo contrapeso
    const costoBaseMecanismo = 45000;
    const costoPerfilPorMetro = anchoM > 2.2 ? 22000 : 18000;
    const precioMecanismoPerfiles = Math.round(costoBaseMecanismo + anchoM * costoPerfilPorMetro);

    // 4. Confección en taller, termosellado y control de calidad
    const precioConfeccion = 32000;

    // 5. Accionamiento motorizado o manual
    const accionamientoInfo = COSTOS_ACCIONAMIENTO_ARS[params.accionamiento] || COSTOS_ACCIONAMIENTO_ARS.manual_cadena;
    const precioMotor = accionamientoInfo.costo;

    // 6. Subtotales y descuentos
    const subtotalBruto = precioTela + precioMecanismoPerfiles + precioConfeccion + precioMotor;
    const pctDesc = params.descuento_porcentaje || 0;
    const descuentoMonto = Math.round((subtotalBruto * pctDesc) / 100);
    const precioFinalArs = subtotalBruto - descuentoMonto;
    const precioFinalUsd = Math.round((precioFinalArs / USD_EXCHANGE_RATE) * 10) / 10;

    const anticipoSena = Math.round(precioFinalArs * 0.5);
    const saldoContraEntrega = precioFinalArs - anticipoSena;

    const breakdown: QuoteBreakdown = {
      m2_reales: m2Reales,
      m2_computados_minimos: m2ComputadosMinimos,
      factor_merma_aplicado: factorMerma,
      precio_tela_ars: precioTela,
      precio_mecanismo_perfiles_ars: precioMecanismoPerfiles,
      precio_confeccion_taller_ars: precioConfeccion,
      precio_accionamiento_motor_ars: precioMotor,
      subtotal_sin_descuento_ars: subtotalBruto,
      descuento_aplicado_ars: descuentoMonto,
      precio_final_ars: precioFinalArs,
      precio_final_usd: precioFinalUsd,
      anticipo_sena_50_pct_ars: anticipoSena,
      saldo_contra_entrega_50_pct_ars: saldoContraEntrega,
      cuotas_estimadas_3_ars: Math.round(precioFinalArs / 3),
      cuotas_estimadas_6_ars: Math.round((precioFinalArs * 1.15) / 6),
    };

    // 7. Generar Sugerencias de Upselling Inteligentes
    const upsellingOptions = this.generateUpsellingSuggestions(params, breakdown);

    // 8. Formatear mensaje para WhatsApp
    const cliente = params.cliente_nombre || 'Estimado/a cliente';
    const empresa = params.empresa_nombre || 'La Casa de las Cortinas';
    const medidasStr = `${anchoM.toFixed(2)}m (ancho) × ${altoM.toFixed(2)}m (alto)`;

    const mensajeWhatsApp = this.formatWhatsAppQuoteMessage({
      cliente,
      empresa,
      quoteId,
      medidasStr,
      telaNombre: telaInfo.nombre,
      accionamientoNombre: accionamientoInfo.nombre,
      breakdown,
      upsellingOptions,
    });

    return {
      quote_id: quoteId,
      fecha_generacion: new Date().toISOString(),
      medidas_formateadas: medidasStr,
      ancho_m: anchoM,
      alto_m: altoM,
      tela_nombre: telaInfo.nombre,
      accionamiento_nombre: accionamientoInfo.nombre,
      breakdown,
      upselling_options: upsellingOptions,
      mensaje_whatsapp_formateado: mensajeWhatsApp,
      quick_order_payload: {
        ambiente: 'Ambiente Principal',
        ancho_mm: params.ancho_mm,
        alto_mm: params.alto_mm,
        tela_sku: telaInfo.nombre,
        sistema_mando: params.accionamiento,
        subtotal: precioFinalArs,
      },
    };
  }

  /**
   * Genera las opciones de upselling personalizadas según el producto cotizado
   */
  private generateUpsellingSuggestions(params: QuoteInputParams, baseBreakdown: QuoteBreakdown): UpsellingSuggestion[] {
    const suggestions: UpsellingSuggestion[] = [];
    const baseArs = baseBreakdown.precio_final_ars;

    // Opción 1: Sistema Doble Combinado (si cotizó paño simple)
    if (!params.sistema_soporte || params.sistema_soporte === 'simple') {
      const isBlackout = params.tipo_tela === 'blackout';
      const telaComplementaria = isBlackout ? 'Sunscreen 5%' : 'Blackout Vinílico';
      // Descuento del 35% en el segundo paño
      const costoSegundoPano = Math.round(baseBreakdown.precio_tela_ars * 0.65 + 35000);
      const totalDobleArs = baseArs + costoSegundoPano;

      suggestions.push({
        id: 'sistema_doble',
        titulo: '🌓 Upgrade a Sistema Doble Día & Noche',
        subtitulo: `Combina ${telaComplementaria} + ${PRECIOS_TELA_M2_ARS[params.tipo_tela].nombre} en un único soporte`,
        beneficio_clave: 'Privacidad total de noche y máxima luminosidad diurna sin cambiar de ventana.',
        precio_diferencial_ars: costoSegundoPano,
        precio_diferencial_usd: Math.round(costoSegundoPano / USD_EXCHANGE_RATE),
        precio_total_con_upgrade_ars: totalDobleArs,
        precio_total_con_upgrade_usd: Math.round(totalDobleArs / USD_EXCHANGE_RATE),
        texto_whatsapp_propuesta: `💡 *Opción Recomendada Doble Día & Noche:* Llévate el soporte doble con paño adicional de *${telaComplementaria}* por solo *+$${costoSegundoPano.toLocaleString('es-AR')}* (Ahorras 35% en la segunda cortina). Total: *$${totalDobleArs.toLocaleString('es-AR')}*.`,
      });
    }

    // Opción 2: Motorización Smart WiFi (si cotizó manual)
    if (params.accionamiento === 'manual_cadena') {
      const costoMotorSmart = COSTOS_ACCIONAMIENTO_ARS.motorizado_wifi_smart.costo;
      const totalMotorArs = baseArs + costoMotorSmart;

      suggestions.push({
        id: 'motorizacion_smart',
        titulo: '⚡ Upgrade a Motorización Smart WiFi',
        subtitulo: 'Control por voz con Alexa, Google Home y App Móvil desde cualquier lugar',
        beneficio_clave: 'Elimina cadenas peligrosas para niños y automatiza horarios de apertura solar.',
        precio_diferencial_ars: costoMotorSmart,
        precio_diferencial_usd: Math.round(costoMotorSmart / USD_EXCHANGE_RATE),
        precio_total_con_upgrade_ars: totalMotorArs,
        precio_total_con_upgrade_usd: Math.round(totalMotorArs / USD_EXCHANGE_RATE),
        texto_whatsapp_propuesta: `⚡ *Upgrade Motorizado Smart WiFi:* Automatiza la apertura desde tu celular o con la voz (Alexa/Google) por *+$${costoMotorSmart.toLocaleString('es-AR')}*. Total: *$${totalMotorArs.toLocaleString('es-AR')}*.`,
      });
    }

    // Opción 3: Pack Segundo Ambiente con Instalación Bonificada
    const descuentoCombo = Math.round(baseArs * 0.85); // 15% off en la segunda unidad
    const totalCombo = baseArs + descuentoCombo;

    suggestions.push({
      id: 'segundo_ambiente',
      titulo: '🏡 Promo Combo 2do Ambiente (-15% OFF)',
      subtitulo: 'Aplica a living, dormitorio o cocina contigua con colocación bonificada',
      beneficio_clave: 'Aprovecha la visita de instalación en una sola jornada técnica.',
      precio_diferencial_ars: descuentoCombo,
      precio_diferencial_usd: Math.round(descuentoCombo / USD_EXCHANGE_RATE),
      precio_total_con_upgrade_ars: totalCombo,
      precio_total_con_upgrade_usd: Math.round(totalCombo / USD_EXCHANGE_RATE),
      texto_whatsapp_propuesta: `🎁 *Promo 2 Ambientes:* Agrega la cortina para tu segundo ambiente con *15% de descuento directo* y colocación bonificada. Total combo: *$${totalCombo.toLocaleString('es-AR')}*.`,
    });

    return suggestions;
  }

  /**
   * Formatea la cotización con tipografía rica y emojis para el chat de WhatsApp
   */
  private formatWhatsAppQuoteMessage(data: {
    cliente: string;
    empresa: string;
    quoteId: string;
    medidasStr: string;
    telaNombre: string;
    accionamientoNombre: string;
    breakdown: QuoteBreakdown;
    upsellingOptions: UpsellingSuggestion[];
  }): string {
    const { cliente, empresa, quoteId, medidasStr, telaNombre, accionamientoNombre, breakdown, upsellingOptions } = data;

    let msg = `✨ *PRESUPUESTO ESTIMADO - ${empresa.toUpperCase()}*\n`;
    msg += `📄 *Cotización:* #${quoteId}\n`;
    msg += `👤 *Cliente:* ${cliente}\n\n`;

    msg += `📐 *Medidas:* ${medidasStr} (${breakdown.m2_computados_minimos} m² computados)\n`;
    msg += `🧶 *Tela:* ${telaNombre}\n`;
    msg += `⚙️ *Accionamiento:* ${accionamientoNombre}\n\n`;

    msg += `💵 *PRECIO SUGERIDO:* *$${breakdown.precio_final_ars.toLocaleString('es-AR')} ARS* (~US$ ${breakdown.precio_final_usd})\n`;
    msg += `💳 *Condición:* 50% de seña (*$${breakdown.anticipo_sena_50_pct_ars.toLocaleString('es-AR')}*) y saldo contra instalación conforme.\n`;
    msg += `🗓️ *Financiación:* 3 cuotas de *$${breakdown.cuotas_estimadas_3_ars.toLocaleString('es-AR')}* o transferencia inmediata con factura oficial.\n\n`;

    if (upsellingOptions.length > 0) {
      msg += `🚀 *OPCIONES DE UPGRADE RECOMENDADAS:*\n`;
      upsellingOptions.slice(0, 2).forEach((up) => {
        msg += `\n${up.texto_whatsapp_propuesta}\n`;
      });
    }

    msg += `\n📍 *¿Deseas que agendemos la visita técnica de rectificación con láser en tu domicilio?*\n`;
    msg += `👉 Responde *"CONFIRMAR"* para congelar precio o *"AGENDAR"* para coordinar la toma de medidas.`;

    return msg;
  }

  /**
   * Genera el payload JSON oficial para webhooks externos (Evolution API, WAPI, Meta Cloud API)
   */
  public generateBotQuotePayload(
    quoteResult: InstantQuoteResult,
    clienteNombre: string,
    clienteTelefono: string,
    empresaNombre: string
  ): WhatsAppQuotePayload {
    const bestUpsell = quoteResult.upselling_options[0] || {
      id: 'sistema_doble',
      titulo: 'Upgrade Recomendado',
      beneficio_clave: 'Confort visual',
      precio_diferencial_ars: 45000,
    };

    return {
      version: '1.4',
      timestamp: new Date().toISOString(),
      tenant: {
        nombre: empresaNombre,
        telefono: '+54 9 11 4821-9988',
      },
      prospecto: {
        nombre: clienteNombre,
        telefono: clienteTelefono,
      },
      cotizacion: {
        id: quoteResult.quote_id,
        ancho_m: quoteResult.ancho_m,
        alto_m: quoteResult.alto_m,
        m2_facturados: quoteResult.breakdown.m2_computados_minimos,
        tela: quoteResult.tela_nombre,
        accionamiento: quoteResult.accionamiento_nombre,
        precio_ars: quoteResult.breakdown.precio_final_ars,
        precio_usd: quoteResult.breakdown.precio_final_usd,
        sena_requerida_ars: quoteResult.breakdown.anticipo_sena_50_pct_ars,
        validez_dias: 10,
      },
      upselling_destacado: {
        tipo: bestUpsell.titulo,
        propuesta: bestUpsell.beneficio_clave,
        adicional_ars: bestUpsell.precio_diferencial_ars,
      },
      copia_whatsapp_directa: quoteResult.mensaje_whatsapp_formateado,
      cta_url_confirmar_sena: `https://werkos.app/pagos/${quoteResult.quote_id}`,
    };
  }

  /**
   * Parser inteligente de texto entrante por WhatsApp para extraer medidas y telas
   * Ej: "Hola quiero cotizar una cortina blackout de 2.20 x 1.80 motorizada"
   */
  public parseWhatsAppQuoteRequest(text: string): QuoteInputParams | null {
    const lower = text.toLowerCase().replace(/,/g, '.');

    // 1. Regex para detectar medidas: "2.20 x 1.80", "2200 x 1800", "2.20x1.80", "1.50 * 2.10", "2 metros por 1.80"
    const measureRegex = /(\d+(?:\.\d+)?)\s*(?:x|\*|por|de alto por|de ancho por)\s*(\d+(?:\.\d+)?)/i;
    const match = lower.match(measureRegex);

    let anchoMm = 2000;
    let altoMm = 1800;

    if (match) {
      let num1 = parseFloat(match[1]);
      let num2 = parseFloat(match[2]);

      // Si vienen en metros (ej: 2.20) multiplicar por 1000
      if (num1 < 20) num1 = Math.round(num1 * 1000);
      if (num2 < 20) num2 = Math.round(num2 * 1000);

      anchoMm = num1;
      altoMm = num2;
    } else {
      // Si no encontró medidas explícitas pero pide cotizar, usamos medida estándar de ventana
      anchoMm = 2000;
      altoMm = 1800;
    }

    // 2. Detectar tipo de tela
    let tipoTela: TipoTelaCotizador = 'blackout';
    if (lower.includes('screen 1') || lower.includes('sunscreen 1')) {
      tipoTela = 'screen_1';
    } else if (lower.includes('screen 3') || lower.includes('sunscreen 3')) {
      tipoTela = 'screen_3';
    } else if (lower.includes('screen 5') || lower.includes('sunscreen 5') || lower.includes('screen') || lower.includes('sunscreen')) {
      tipoTela = 'screen_5';
    } else if (lower.includes('lino') || lower.includes('pellizco') || lower.includes('onda perfecta')) {
      tipoTela = 'tradicional_lino';
    } else if (lower.includes('voile') || lower.includes('gasa')) {
      tipoTela = 'tradicional_voile';
    } else if (lower.includes('toldo') || lower.includes('acrilic') || lower.includes('exterior')) {
      tipoTela = 'toldo_acrilico';
    } else if (lower.includes('banda') || lower.includes('vertical')) {
      tipoTela = 'bandas_verticales';
    } else {
      tipoTela = 'blackout';
    }

    // 3. Detectar accionamiento
    let accionamiento: TipoAccionamientoCotizador = 'manual_cadena';
    if (lower.includes('somfy')) {
      accionamiento = 'motorizado_somfy_rts';
    } else if (lower.includes('wifi') || lower.includes('alexa') || lower.includes('smart') || lower.includes('celular') || lower.includes('app')) {
      accionamiento = 'motorizado_wifi_smart';
    } else if (lower.includes('motor') || lower.includes('control') || lower.includes('remoto') || lower.includes('automat')) {
      accionamiento = 'motorizado_rf';
    } else {
      accionamiento = 'manual_cadena';
    }

    return {
      ancho_mm: anchoMm,
      alto_mm: altoMm,
      tipo_tela: tipoTela,
      accionamiento,
    };
  }
}

export const pricingEngine = new PricingEngineService();
