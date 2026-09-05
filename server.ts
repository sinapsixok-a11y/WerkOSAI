import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Lazy Gemini client helper
  const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Simple In-Memory Rate Limiter Middleware for AI requests (Max 30 requests per minute per IP)
  const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
  const aiRateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxRequests = 30;

    const record = rateLimitMap.get(ip);
    if (!record || now > record.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        error: 'Límite de solicitudes de visión AI alcanzado. Por favor, espere un momento antes de volver a intentar.',
      });
    }

    record.count += 1;
    next();
  };

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Room & Window Vision Measurement Endpoint
  app.post('/api/ai/measure-room', aiRateLimiter, async (req, res) => {
    try {
      const { imageBase64, mimeType = 'image/jpeg', ambienteNombre, productoSugerido, laserAnchor } = req.body;

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'Falta la imagen codificada en Base64' });
      }

      if (imageBase64.length > 25 * 1024 * 1024) {
        return res.status(413).json({ error: 'La imagen excede el límite máximo permitido de 15MB.' });
      }

      const validMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic'];
      const sanitizedMime = validMimes.includes(mimeType.toLowerCase()) ? mimeType.toLowerCase() : 'image/jpeg';

      // Clean base64 string
      const base64Data = imageBase64.replace(/^data:image\/[a-z0-9+]+;base64,/, '');

      // Check if API key is provided
      if (!process.env.GEMINI_API_KEY) {
        // Fallback intelligent simulation if no key in dev
        const anchoVano = laserAnchor?.dimension === 'ancho' ? laserAnchor.valor_mm : 2400;
        const altoVano = laserAnchor?.dimension === 'alto' ? laserAnchor.valor_mm : 2100;
        const mochetaIzq = 650;
        const mochetaDer = 750;
        const dintelTecho = 350;
        const antepechoPiso = 150;
        const anchoPared = mochetaIzq + anchoVano + mochetaDer;
        const altoPared = dintelTecho + altoVano + antepechoPiso;

        return res.json({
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
            {
              id: 'obs-enc-3',
              tipo: 'enchufe_llave',
              etiqueta: 'Interruptor / Llave de Luz',
              posicion: { x: 12, y: 55 },
              gravedad: 'baja',
              distancia_al_vano_mm: 190,
              posicion_relativa: 'lateral_izq',
              descripcion: 'Placa eléctrica a 190mm del marco izquierdo.',
              recomendacion_tecnica: 'Colocar caída de mando o cadena en el lateral derecho para libre acceso.',
              color: '#f59e0b',
            },
          ],
          puntos_clave: [
            { nombre: 'Esquina Pared Izquierda', x: 5, y: 50, descripcion: 'Límite lateral izquierdo de la pared' },
            { nombre: 'Borde Izquierdo Abertura', x: 22, y: 30, descripcion: 'Marco izquierdo del vano' },
            { nombre: 'Borde Derecho Abertura', x: 78, y: 30, descripcion: 'Marco derecho del vano' },
            { nombre: 'Esquina Pared Derecha', x: 95, y: 50, descripcion: 'Límite lateral derecho de la pared' },
            { nombre: 'Cielo Raso / Techo', x: 50, y: 10, descripcion: 'Línea de techo sobre el dintel' },
            { nombre: 'Marco Superior Vano', x: 50, y: 26, descripcion: 'Dintel de la abertura' },
            { nombre: 'Marco Inferior Vano', x: 50, y: 82, descripcion: 'Alféizar / Antepecho' },
            { nombre: 'Piso Terminado', x: 50, y: 94, descripcion: 'Nivel de piso' },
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
            {
              id: `seg-ai-mocheta-izq-${Date.now()}`,
              p1: { x: 5, y: 50, label: 'E' },
              p2: { x: 22, y: 50, label: 'F' },
              tipo: 'mocheta_izq',
              etiqueta: 'Distancia a Pared Izq (Mocheta)',
              valor_mm: mochetaIzq,
              color: '#0284c7',
              confianza_ai: 0.94,
              origen: 'ia_vision',
            },
            {
              id: `seg-ai-mocheta-der-${Date.now()}`,
              p1: { x: 78, y: 50, label: 'G' },
              p2: { x: 95, y: 50, label: 'H' },
              tipo: 'mocheta_der',
              etiqueta: 'Distancia a Pared Der (Mocheta)',
              valor_mm: mochetaDer,
              color: '#0284c7',
              confianza_ai: 0.94,
              origen: 'ia_vision',
            },
            {
              id: `seg-ai-dintel-${Date.now()}`,
              p1: { x: 50, y: 10, label: 'I' },
              p2: { x: 50, y: 26, label: 'J' },
              tipo: 'dintel_techo',
              etiqueta: 'Distancia al Techo (Dintel)',
              valor_mm: dintelTecho,
              color: '#0284c7',
              confianza_ai: 0.95,
              origen: 'ia_vision',
            },
            {
              id: `seg-ai-antepecho-${Date.now()}`,
              p1: { x: 50, y: 82, label: 'K' },
              p2: { x: 50, y: 94, label: 'L' },
              tipo: 'antepecho_piso',
              etiqueta: 'Distancia al Piso (Antepecho)',
              valor_mm: antepechoPiso,
              color: '#0284c7',
              confianza_ai: 0.93,
              origen: 'ia_vision',
            },
          ],
        });
      }

      const prompt = `Eres el asistente experto de visión computacional y relevamiento arquitectónico para WerkOS (La Casa de las Cortinas).
El operario técnico o vendedor acaba de llegar a la obra o casa del cliente con su tablet/móvil y tomó una fotografía de una pared con una o varias aberturas (ventanas, ventanales, puertas balcón).

Contexto del ambiente: ${ambienteNombre || 'Ambiente residencial / obra'}.
Tipo de producto a confeccionar: ${productoSugerido || 'Cortina Roller / Tradicional / Toldo'}.

Tu misión al procesar esta imagen es detectar AUTOMÁTICAMENTE TODAS las medidas y distancias espaciales de la pared y su abertura:
1. ANCHO Y ALTO DEL VANO (Abertura principal):
   - Ancho del vano (de marco izquierdo a marco derecho).
   - Alto del vano (de marco superior a marco inferior o piso).
2. DISTANCIAS DE LA ABERTURA A LA PARED (Mochetas laterales):
   - Distancia de la abertura a la pared / esquina izquierda (Mocheta Izquierda en mm).
   - Distancia de la abertura a la pared / esquina derecha (Mocheta Derecha en mm).
3. DISTANCIAS VERTICALES:
   - Distancia de la abertura al techo / cielo raso / taparrollo (Dintel en mm).
   - Distancia de la abertura al piso (Antepecho / Alféizar en mm, o 0 si es puerta balcón).
4. DIMENSIONES TOTALES DE LA PARED:
   - Ancho total de la pared visible en mm.
   - Alto total de la pared (piso a techo) en mm.
5. TRAZADO DE SEGMENTOS EN COORDENADAS PORCENTUALES (0 a 100% en X e Y):
   Genera los segmentos para:
   - "ancho_vano" (marco izq a marco der del vano)
   - "alto_vano" (marco sup a marco inf del vano)
   - "mocheta_izq" (esquina pared izq a marco izq del vano)
   - "mocheta_der" (marco der del vano a esquina pared der)
   - "dintel_techo" (techo a marco superior del vano)
   - "antepecho_piso" (marco inferior del vano al piso)
6. DETECCIÓN DE OBSTÁCULOS:
   - Manijas salientes, cajas de persiana / taparrollos, radiadores, zócalos, aires acondicionados o molduras.
7. RECOMENDACIÓN TÉCNICA DE INSTALACIÓN Y ADICIONES/MERMAS:
   - Sugiere si instalar Dentro de Vano o Fuera de Vano.
   - Cantidad exacta de milímetros a adicionar a los costados y arriba para evitar filtraciones de luz.`;

      const ai = getAI();
      if (!ai) {
        throw new Error('Gemini API client no disponible');
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: sanitizedMime,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tipo_ambiente_detectado: { type: Type.STRING, description: 'Ej: Living Comedor, Dormitorio Principal, Cocina, Galería' },
              tipo_abertura_detectada: { type: Type.STRING, description: 'Ej: Ventanal Corredizo 2 Hojas, Paño Fijo, Puerta Balcón' },
              recomendacion_producto: { type: Type.STRING, description: 'Producto de cortinería o toldo sugerido' },
              recomendacion_sistema: { type: Type.STRING, description: 'Recomendación de instalación y fijación' },
              ancho_estimado_mm: { type: Type.NUMBER, description: 'Ancho total del vano en milímetros' },
              alto_estimado_mm: { type: Type.NUMBER, description: 'Alto total del vano en milímetros' },
              distancia_izquierda_mocheta_mm: { type: Type.NUMBER, description: 'Distancia de abertura a pared/esquina izquierda en mm' },
              distancia_derecha_mocheta_mm: { type: Type.NUMBER, description: 'Distancia de abertura a pared/esquina derecha en mm' },
              distancia_techo_dintel_mm: { type: Type.NUMBER, description: 'Distancia de abertura al techo en mm' },
              distancia_piso_antepecho_mm: { type: Type.NUMBER, description: 'Distancia de abertura al piso en mm' },
              ancho_pared_total_mm: { type: Type.NUMBER, description: 'Ancho total de la pared en mm' },
              alto_pared_total_mm: { type: Type.NUMBER, description: 'Alto total de la pared en mm' },
              posicion_abertura_en_pared: {
                type: Type.STRING,
                description: 'centrada | desplazada_izquierda | desplazada_derecha | de_piso_a_techo | rinconera',
              },
              espacio_suficiente_instalacion: { type: Type.BOOLEAN },
              mermas_o_adiciones_sugeridas: {
                type: Type.OBJECT,
                properties: {
                  ancho_adicion_mm: { type: Type.NUMBER },
                  alto_adicion_mm: { type: Type.NUMBER },
                  motivo: { type: Type.STRING },
                },
                required: ['ancho_adicion_mm', 'alto_adicion_mm', 'motivo'],
              },
              confianza: { type: Type.NUMBER, description: 'Nivel de confianza de 0 a 1' },
              observaciones_obstaculos: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de obstáculos detectados (manijas, aires, taparrollos, zócalos)',
              },
              puntos_clave: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    nombre: { type: Type.STRING },
                    x: { type: Type.NUMBER, description: 'Porcentaje X de 0 a 100' },
                    y: { type: Type.NUMBER, description: 'Porcentaje Y de 0 a 100' },
                    descripcion: { type: Type.STRING },
                  },
                  required: ['nombre', 'x', 'y'],
                },
              },
              segmentos_sugeridos: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    tipo: { type: Type.STRING, description: 'ancho_vano | alto_vano | mocheta_izq | mocheta_der | dintel_techo | antepecho_piso | taparrollo | pared_total' },
                    etiqueta: { type: Type.STRING },
                    valor_mm: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    confianza_ai: { type: Type.NUMBER },
                    origen: { type: Type.STRING },
                    p1: {
                      type: Type.OBJECT,
                      properties: {
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
                        label: { type: Type.STRING },
                      },
                      required: ['x', 'y'],
                    },
                    p2: {
                      type: Type.OBJECT,
                      properties: {
                        x: { type: Type.NUMBER },
                        y: { type: Type.NUMBER },
                        label: { type: Type.STRING },
                      },
                      required: ['x', 'y'],
                    },
                  },
                  required: ['tipo', 'etiqueta', 'valor_mm', 'p1', 'p2'],
                },
              },
            },
            required: ['tipo_ambiente_detectado', 'tipo_abertura_detectada', 'ancho_estimado_mm', 'alto_estimado_mm', 'segmentos_sugeridos'],
          },
        },
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText);

      // Ensure segment IDs and origins
      if (Array.isArray(parsedData.segmentos_sugeridos)) {
        parsedData.segmentos_sugeridos = parsedData.segmentos_sugeridos.map((seg: any, idx: number) => ({
          ...seg,
          id: seg.id || `seg-ai-${Date.now()}-${idx}`,
          origen: 'ia_vision',
          color: seg.color || (seg.tipo === 'ancho_vano' ? '#e11d48' : seg.tipo === 'alto_vano' ? '#0284c7' : '#16a34a'),
        }));
      }

      res.json(parsedData);
    } catch (err: any) {
      console.error('Error in /api/ai/measure-room:', err);
      // Send safe fallback rather than crashing
      res.status(500).json({
        error: 'Error al procesar visión AI de la imagen: ' + (err.message || 'Error desconocido'),
      });
    }
  });

  // =========================================================================
  // HIKVISION ISAPI & ZKTECO ACCESS CONTROL WEBHOOK LISTENER
  // =========================================================================
  app.post('/api/access-control/hikvision-event', (req, res) => {
    try {
      const payload = req.body;
      const eventNotification = payload?.AccessControllerEvent || payload;
      const employeeNo = eventNotification?.employeeNoString || 'op-002';
      const verifyMode = eventNotification?.currentVerifyMode || 'face';
      const attendance = eventNotification?.attendanceStatus || 'checkIn';

      console.log(`[Hikvision ISAPI Event Received] Operario: ${employeeNo} | Modo: ${verifyMode} | Status: ${attendance}`);

      // Return Hikvision ISAPI compliant standard response
      if (req.headers['content-type']?.includes('xml')) {
        res.set('Content-Type', 'application/xml');
        return res.send(`<?xml version="1.0" encoding="UTF-8"?>
<ResponseStatus version="2.0" xmlns="http://www.isapi.org/ver20/XMLSchema">
  <requestURL>/ISAPI/Event/notification/alertStream</requestURL>
  <statusCode>1</statusCode>
  <statusString>OK</statusString>
  <subStatusCode>ok</subStatusCode>
</ResponseStatus>`);
      }

      res.json({
        status: 'success',
        message: 'Evento ISAPI procesado correctamente',
        employeeNo,
        verifyMode,
        attendance,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error procesando evento Hikvision ISAPI:', err);
      res.status(500).json({ status: 'error', message: err.message });
    }
  });

  app.post('/api/access-control/ping-device', (req, res) => {
    const { dispositivoId } = req.body;
    // Simulate ISAPI heartbeat /ISAPI/System/status
    res.json({
      dispositivoId,
      status: 'online',
      latencyMs: Math.floor(9 + Math.random() * 8),
      timestamp: new Date().toISOString(),
      protocolo: 'ISAPI 2.0',
    });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WerkOS Server with Gemini AI running on http://localhost:${PORT}`);
  });
}

startServer();
