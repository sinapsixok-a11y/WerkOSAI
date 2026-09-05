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
        return res.status(503).json({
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
        });
      }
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

  // =========================================================================
  // WERKOS SAAS API V1 - AUTHENTICATION, MULTITENANT & OFFLINE SYNC
  // =========================================================================

  // Tenant & Session Middleware
  const tenantMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    const empresaHeader = req.headers['x-empresa-id'] as string;

    let empresaId = empresaHeader || 'emp-001';
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
      // In production JWT decoding extracts claims: { sub: userId, empresaId: tenantId }
      if (token.includes('emp-')) {
        empresaId = token.split('_')[0] || empresaId;
      }
    }

    (req as any).empresaId = empresaId;
    (req as any).authToken = token;
    next();
  };

  // Auth: Email & Password / Demo Login
  app.post('/api/v1/auth/login', (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, error: 'Email requerido' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const mockToken = `emp-001_session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    res.json({
      success: true,
      token: mockToken,
      user: {
        id: 'usr-002',
        empresa_id: 'emp-001',
        empresa_nombre: 'La Casa de las Cortinas',
        nombre: 'Maximiliano Rossi',
        email: cleanEmail,
        rol: 'owner',
        avatar_color: '#3b82f6',
        cargo: 'Dueño / Administrador',
        ultimo_login: new Date().toISOString(),
      },
    });
  });

  // Auth: Operator PIN
  app.post('/api/v1/auth/login-pin', (req, res) => {
    const { pinCode, empresaId = 'emp-001' } = req.body;
    if (!pinCode) {
      return res.status(400).json({ success: false, error: 'PIN de operario requerido' });
    }

    const mockToken = `${empresaId}_op_pin_${Date.now()}`;
    res.json({
      success: true,
      token: mockToken,
      empresaId,
      operario: {
        id: 'op-001',
        empresa_id: empresaId,
        nombre: 'Maximiliano Rossi',
        rol: 'admin',
        activo: true,
      },
    });
  });

  // Multitenant Orders API
  app.get('/api/v1/pedidos', tenantMiddleware, (req, res) => {
    const empresaId = (req as any).empresaId || 'emp-001';
    res.json({
      success: true,
      empresaId,
      timestamp: new Date().toISOString(),
      pedidos: [],
    });
  });

  app.post('/api/v1/pedidos', tenantMiddleware, (req, res) => {
    const empresaId = (req as any).empresaId || 'emp-001';
    const pedidoData = req.body;

    res.status(201).json({
      success: true,
      empresaId,
      pedido: {
        ...pedidoData,
        id: pedidoData.id || `ped-${Date.now()}`,
        empresa_id: empresaId,
        created_at: new Date().toISOString(),
      },
    });
  });

  // Multitenant Contacts API
  app.get('/api/v1/contactos', tenantMiddleware, (req, res) => {
    const empresaId = (req as any).empresaId || 'emp-001';
    res.json({
      success: true,
      empresaId,
      contactos: [],
    });
  });

  // Offline Sync Engine Push (Mobile Field App -> Server)
  app.post('/api/v1/sync/push', tenantMiddleware, (req, res) => {
    try {
      const empresaId = (req as any).empresaId || 'emp-001';
      const { items = [] } = req.body;

      if (!Array.isArray(items)) {
        return res.status(400).json({ success: false, error: 'Lista de items inválida' });
      }

      const syncedIds: string[] = items.map((item: any) => item.id || `item-${Date.now()}`);

      console.log(`[Offline Sync Push] Tenant: ${empresaId} | Procesados ${syncedIds.length} elementos de la cola offline.`);

      res.json({
        success: true,
        processedCount: syncedIds.length,
        syncedIds,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error al procesar cola de sincronización offline:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Offline Sync Engine Pull (Server -> Mobile Field App)
  app.get('/api/v1/sync/pull', tenantMiddleware, (req, res) => {
    const empresaId = (req as any).empresaId || 'emp-001';
    res.json({
      success: true,
      empresaId,
      timestamp: new Date().toISOString(),
      pedidos: [],
      contactos: [],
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
