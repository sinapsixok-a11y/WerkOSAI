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

    // Fallback if no GEMINI_API_KEY environment variable set on Netlify
    if (!process.env.GEMINI_API_KEY) {
      return {
        statusCode: 503,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: 'Medición automática por visión IA no disponible (Sin clave API configurada). Utilice la entrada manual de cotas o medidor láser.',
          medicion_automatica_disponible: false,
          tipo_ambiente_detectado: ambienteNombre || 'Ambiente no determinado',
          tipo_abertura_detectada: 'Relevamiento Manual Requerido',
          confianza: 0,
          requiere_validacion_humana: true,
          ancho_estimado_mm: laserAnchor?.dimension === 'ancho' ? laserAnchor.valor_mm : 0,
          alto_estimado_mm: laserAnchor?.dimension === 'alto' ? laserAnchor.valor_mm : 0,
          distancia_izquierda_mocheta_mm: 0,
          distancia_derecha_mocheta_mm: 0,
          distancia_techo_dintel_mm: 0,
          distancia_piso_antepecho_mm: 0,
          observaciones_obstaculos: [
            'Medición IA no disponible. Realice el relevamiento técnico manual o mediante distanciómetro láser.',
          ],
          obstaculos_detectados: [],
          puntos_clave: [],
          segmentos_sugeridos: [],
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
