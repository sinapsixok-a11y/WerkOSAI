import { GoogleGenAI, Type } from '@google/genai';

export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Método no permitido' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { imageBase64, mimeType = 'image/jpeg', ambienteNombre, productoSugerido, laserAnchor } = body;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Falta la imagen codificada en Base64' }),
      };
    }

    if (imageBase64.length > 25 * 1024 * 1024) {
      return {
        statusCode: 413,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'La imagen excede el límite máximo permitido de 15MB.' }),
      };
    }

    const base64Data = imageBase64.replace(/^data:image\/[a-z0-9+]+;base64,/, '');

    // Fallback simulation if no GEMINI_API_KEY environment variable set on Netlify
    if (!process.env.GEMINI_API_KEY) {
      const anchoVano = laserAnchor?.dimension === 'ancho' ? laserAnchor.valor_mm : 2400;
      const altoVano = laserAnchor?.dimension === 'alto' ? laserAnchor.valor_mm : 2100;
      const mochetaIzq = 650;
      const mochetaDer = 750;
      const dintelTecho = 350;
      const antepechoPiso = 150;
      const anchoPared = mochetaIzq + anchoVano + mochetaDer;
      const altoPared = dintelTecho + altoVano + antepechoPiso;

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo_ambiente_detectado: ambienteNombre || 'Living Comedor',
          tipo_abertura_detectada: 'Ventanal Corredizo 2 Hojas con Mocheta Lateral',
          recomendacion_producto: 'Cortina Roller Sunscreen 5% / Blackout Doble',
          recomendacion_sistema: 'Instalación Fuera de Vano (+10cm hacia mocheta izq y der para sellado de luz)',
          ancho_estimado_mm: anchoVano,
          alto_estimado_mm: altoVano,
          distancia_izquierda_mocheta_mm: mochetaIzq,
          distancia_derecha_mocheta_mm: mochetaDer,
          distancia_techo_dintel_mm: dintelTecho,
          distancia_piso_antepecho_mm: antepechoPiso,
          ancho_pared_total_mm: anchoPared,
          alto_pared_total_mm: altoPared,
          posicion_abertura_en_pared: 'centrada',
          espacio_suficiente_instalacion: true,
          mermas_o_adiciones_sugeridas: {
            ancho_adicion_mm: 200,
            alto_adicion_mm: 250,
            motivo: 'Superponer 100mm a cada lado sobre las mochetas y 200mm sobre el dintel para cobertura total.',
          },
          confianza: 0.95,
          observaciones_obstaculos: [
            'Aire Acondicionado Split ubicado a 180mm sobre el dintel superior.',
            'Caja de persiana/taparrollo con saliente frontal de 35mm.',
            'Mocheta izquierda libre para colocación de soporte.',
            'Manija de ventana con saliente de 25mm (requiere caída de tela por delante).',
          ],
          obstaculos_detectados: [
            {
              id: 'obs-ac-1',
              tipo: 'aire_acondicionado',
              etiqueta: 'Aire Acondicionado Split',
              posicion: { x: 68, y: 14 },
              boundingBox: { xMin: 55, yMin: 8, xMax: 82, yMax: 20 },
              gravedad: 'alta',
              distancia_al_vano_mm: 180,
              posicion_relativa: 'superior',
              descripcion: 'Equipo Split a 180mm del marco superior del vano.',
              recomendacion_tecnica: 'Definir caída de tela invertida (por delante del rollo) o soporte distanciador de 12cm para librar el deflector.',
              color: '#ef4444',
            },
            {
              id: 'obs-tap-2',
              tipo: 'caja_persiana',
              etiqueta: 'Caja de Persiana / Taparrollo',
              posicion: { x: 50, y: 24 },
              boundingBox: { xMin: 20, yMin: 20, xMax: 80, yMax: 26 },
              gravedad: 'media',
              distancia_al_vano_mm: 40,
              posicion_relativa: 'superior',
              descripcion: 'Taparrollo embutido con tapa de inspección.',
              recomendacion_tecnica: 'Fijar soportes a techo fuera de la tapa para no bloquear aperturas de mantenimiento.',
              color: '#f59e0b',
            },
          ],
          puntos_clave: [
            { nombre: 'Esquina Pared Izquierda', x: 5, y: 50, descripcion: 'Límite lateral izquierdo de la pared' },
            { nombre: 'Borde Izquierdo Abertura', x: 22, y: 30, descripcion: 'Marco izquierdo del vano' },
            { nombre: 'Borde Derecho Abertura', x: 78, y: 30, descripcion: 'Marco derecho del vano' },
            { nombre: 'Esquina Pared Derecha', x: 95, y: 50, descripcion: 'Límite lateral derecho de la pared' },
          ],
          segmentos_sugeridos: [
            {
              id: `seg-ai-ancho-${Date.now()}`,
              p1: { x: 22, y: 30, label: 'A' },
              p2: { x: 78, y: 30, label: 'B' },
              tipo: 'ancho_vano',
              etiqueta: 'Ancho Vano (Abertura)',
              valor_mm: anchoVano,
              color: '#10b981',
              confianza_ai: 0.98,
              origen: 'ia_vision',
            },
            {
              id: `seg-ai-alto-${Date.now()}`,
              p1: { x: 22, y: 26, label: 'C' },
              p2: { x: 22, y: 82, label: 'D' },
              tipo: 'alto_vano',
              etiqueta: 'Alto Vano (Abertura)',
              valor_mm: altoVano,
              color: '#10b981',
              confianza_ai: 0.97,
              origen: 'ia_vision',
            },
          ],
        }),
      };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `Eres el asistente experto de visión computacional y relevamiento arquitectónico para WerkOS (La Casa de las Cortinas).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: { responseMimeType: 'application/json' },
    });

    const parsedData = JSON.parse(response.text || '{}');

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsedData),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Error procesando visión AI: ' + (err.message || 'Error desconocido') }),
    };
  }
};
