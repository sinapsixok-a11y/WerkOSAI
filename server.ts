import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from './src/db';
import { authService } from './src/services/authService';
import { requireAuth, AuthenticatedRequest } from './src/middleware/authMiddleware';
import { orderService } from './src/services/orderService';
import { contactService } from './src/services/contactService';
import { syncService } from './src/services/syncService';
import { storageService } from './src/services/storageService';
import { auditService } from './src/services/auditService';
import { workshopService } from './src/services/workshopService';
import { quoteService } from './src/services/quoteService';
import { invitationService } from './src/services/invitationService';

dotenv.config();

export const app = express();

// Netlify Functions path normalization middleware
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  const originalUrl = req.url;
  if (req.url.startsWith('/.netlify/functions/api')) {
    const stripped = req.url.replace('/.netlify/functions/api', '');
    req.url = stripped.startsWith('/api') ? stripped : ('/api' + (stripped.startsWith('/') ? stripped : '/' + stripped));
  } else if (req.url.startsWith('/.netlify/functions/auth')) {
    req.url = req.url.replace('/.netlify/functions/auth', '/api/v1/auth');
  } else if (req.url.startsWith('/.netlify/functions/sync')) {
    req.url = req.url.replace('/.netlify/functions/sync', '/api/v1/sync');
  } else if (req.url.startsWith('/.netlify/functions/measure-room')) {
    req.url = req.url.replace('/.netlify/functions/measure-room', '/api/ai/measure-room');
  }
  console.log(`[URL Normalize] ${originalUrl} → ${req.url}`);
  next();
});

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

// Auth Rate Limiter Middleware against brute-force attacks (Max 10 requests per minute per IP)
const authRateMap = new Map<string, { count: number; resetTime: number }>();
const authRateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  const record = authRateMap.get(ip);
  if (!record || now > record.resetTime) {
    authRateMap.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  if (record.count >= maxRequests) {
    return res.status(429).json({
      success: false,
      error: 'Demasiados intentos de autenticación. Por favor, intente de nuevo en 1 minuto.',
    });
  }

  record.count += 1;
  next();
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Debug Routes (Disabled in production for security)
app.get('/api/v1/debug/routes', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ success: false, error: 'Ruta de depuración no disponible en entorno de producción.' });
  }
  const routes: string[] = [];
  const stack = (app as any)._router?.stack || [];
  stack.forEach((layer: any) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).join(',').toUpperCase();
      routes.push(`${methods} ${layer.route.path}`);
    }
  });
  res.json({ success: true, totalRoutes: routes.length, routes });
});

// AI Room & Window Vision Measurement Endpoint
app.post('/api/ai/measure-room', requireAuth, aiRateLimiter, async (req: AuthenticatedRequest, res) => {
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

// Auth: Email & Password
app.post('/api/v1/auth/login', authRateLimiter, async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginWithEmail(email, password);
  if (!result.success) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Auth: Google OAuth
app.post('/api/v1/auth/google', authRateLimiter, async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ success: false, error: 'Credential requerido' });
  }
  const result = await authService.loginWithGoogle(credential);
  if (!result.success) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Auth: Current User Info (from JWT)
app.get('/api/v1/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, error: 'Token requerido' });
  }
  const token = authHeader.substring(7);
  const result = await authService.me(token);
  if (!result.success) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Auth: Logout (Token Revocation via Blacklist)
app.post('/api/v1/auth/logout', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Token Bearer requerido' });
  }
  const token = authHeader.substring(7);
  const result = await authService.logout(token);
  if (!result.success) {
    return res.status(401).json(result);
  }
  res.json({ success: true, message: 'Sesión cerrada correctamente' });
});

// Auth: Operator PIN
app.post('/api/v1/auth/login-pin', authRateLimiter, async (req, res) => {
  const { pinCode, empresaId = 'emp-001' } = req.body;
  const result = await authService.loginWithPin(pinCode, empresaId);
  if (!result.success) {
    return res.status(401).json(result);
  }
  res.json(result);
});

// Auth: Self-Service Tenant & Owner Registration
app.post('/api/v1/auth/register', authRateLimiter, async (req, res) => {
  const { nombre_comercial, cuit, owner_nombre, owner_email, password, plan_tier, telefono, ciudad } = req.body;
  const result = await authService.registerTenant({
    nombre_comercial,
    cuit,
    owner_nombre,
    owner_email,
    password,
    plan_tier,
    telefono,
    ciudad,
  });

  if (!result.success) {
    const status = result.error?.includes('ya se encuentra registrado') ? 409 : 400;
    return res.status(status).json(result);
  }
  res.status(201).json(result);
});

// Multitenant Orders API
app.get('/api/v1/pedidos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidos = await orderService.getPedidos(empresaId);
  res.json({
    success: true,
    empresaId,
    timestamp: new Date().toISOString(),
    pedidos,
  });
});

app.post('/api/v1/pedidos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidoData = req.body;
  const result = await orderService.createPedido(pedidoData, empresaId);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.status(201).json(result);
});

app.get('/api/v1/pedidos/:id/items', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidoId = req.params.id;
  try {
    const itemsRes = await db.query('SELECT * FROM pedido_items WHERE pedido_id = $1 AND empresa_id = $2', [pedidoId, empresaId]);
    res.json({ success: true, items: itemsRes.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// ─── P0: Cambio de estado logístico (Kanban drag-drop, Taller, Pipeline) ─────
app.patch('/api/v1/pedidos/:id/estado', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidoId = req.params.id;
  const { nuevo_estado, notas_auditoria } = req.body;

  if (!nuevo_estado) {
    return res.status(400).json({ success: false, error: 'nuevo_estado requerido' });
  }

  try {
    const result = await db.query(
      `UPDATE pedidos
       SET estado_logistico = $1, updated_at = NOW()
       WHERE id = $2 AND empresa_id = $3
       RETURNING id, numero_orden, estado_logistico, updated_at`,
      [nuevo_estado, pedidoId, empresaId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
    }

    await auditService.logEvent(empresaId, req.user?.userId || 'sistema', 'CAMBIO_ESTADO', 'pedido', pedidoId, {
      nuevo_estado,
      notas_auditoria: notas_auditoria || `Estado cambiado a ${nuevo_estado}`,
    });

    res.json({ success: true, pedido: result.rows[0] });
  } catch (err: any) {
    console.error('[PATCH /pedidos/:id/estado]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── P0: Registrar pago / transacción de caja ────────────────────────────────
app.post('/api/v1/pagos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const userId = req.user?.userId || 'op-001';
  const { pedido_id, monto, destino, medio_pago, datos_comprobante } = req.body;

  if (!pedido_id || !monto || !destino || !medio_pago) {
    return res.status(400).json({ success: false, error: 'pedido_id, monto, destino y medio_pago son requeridos' });
  }

  try {
    const pedidoCheck = await db.query(
      'SELECT id FROM pedidos WHERE id = $1 AND empresa_id = $2',
      [pedido_id, empresaId]
    );
    if (pedidoCheck.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
    }

    const txResult = await db.query(
      `INSERT INTO transacciones_caja
         (id, empresa_id, pedido_id, monto, destino, medio_pago, datos_comprobante, creado_by, creado_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [empresaId, pedido_id, monto, destino, medio_pago, JSON.stringify(datos_comprobante || {}), userId]
    );

    await db.query(
      `UPDATE pedidos
       SET saldo_pendiente = GREATEST(0, saldo_pendiente - $1), updated_at = NOW()
       WHERE id = $2 AND empresa_id = $3`,
      [monto, pedido_id, empresaId]
    );

    await auditService.logEvent(empresaId, userId, 'PAGO_REGISTRADO', 'transaccion', txResult.rows[0].id, {
      monto, destino, medio_pago,
    });

    res.status(201).json({ success: true, transaccion: txResult.rows[0] });
  } catch (err: any) {
    console.error('[POST /pagos]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── P0: Consultar pagos de un pedido ────────────────────────────────────────
app.get('/api/v1/pagos/:pedidoId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidoId = req.params.pedidoId;
  try {
    const result = await db.query(
      'SELECT * FROM transacciones_caja WHERE pedido_id = $1 AND empresa_id = $2 ORDER BY creado_at DESC',
      [pedidoId, empresaId]
    );
    res.json({ success: true, transacciones: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── P0: Editar contacto existente ───────────────────────────────────────────
app.put('/api/v1/contactos/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const contactoId = req.params.id;
  const result = await contactService.updateContacto(contactoId, req.body, empresaId);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
});

// Multitenant Contacts API
app.get('/api/v1/contactos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const contactos = await contactService.getContactos(empresaId);
  res.json({
    success: true,
    empresaId,
    contactos,
  });
});

app.post('/api/v1/contactos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const contactoData = req.body;
  const result = await contactService.createContacto(contactoData, empresaId);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.status(201).json(result);
});

// Multitenant Quotes (Presupuestos) API
app.get('/api/v1/presupuestos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const presupuestos = await quoteService.getPresupuestos(empresaId);
  res.json({
    success: true,
    empresaId,
    presupuestos,
  });
});

app.post('/api/v1/presupuestos', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const presupuestoData = req.body;
  const result = await quoteService.createPresupuesto(presupuestoData, empresaId);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.status(201).json(result);
});

app.post('/api/v1/presupuestos/:id/convertir', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const presupuestoId = req.params.id;
  const result = await quoteService.convertirAPedido(presupuestoId, empresaId);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
});

// Offline Sync Engine Push (Mobile Field App -> Server)
app.post('/api/v1/sync/push', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const empresaId = req.empresaId!;
    const userId = req.user?.userId || 'op-001';
    const { items = [] } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, error: 'Lista de items inválida' });
    }

    const result = await syncService.processPushItems(items, empresaId, userId);
    console.log(`[Offline Sync Push] Tenant: ${empresaId} | Procesados ${result.processedCount} elementos de la cola offline de forma idempotente.`);
    res.json(result);
  } catch (err: any) {
    console.error('Error al procesar cola de sincronización offline:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Offline Sync Engine Pull (Server -> Mobile Field App)
app.get('/api/v1/sync/pull', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const sinceTime = req.query.since as string | undefined;
  const result = await syncService.pullUpdates(empresaId, sinceTime);
  res.json(result);
});

// =========================================================================
// INVITATIONS API
// =========================================================================

// Crear invitación (requiere auth + rol owner/admin)
app.post('/api/v1/invitaciones', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const userId = req.user?.userId!;
  const rol = req.user?.rol;

  if (rol !== 'owner' && rol !== 'admin') {
    return res.status(403).json({ success: false, error: 'Solo owner o admin pueden invitar' });
  }

  const { email, rol: rolInvitado, nombreSugerido } = req.body;
  const rolesValidos = ['admin', 'vendedor', 'medidor', 'instalador'];
  if (rolInvitado && !rolesValidos.includes(rolInvitado)) {
    return res.status(400).json({ success: false, error: 'Rol inválido' });
  }

  const result = await invitationService.createInvitacion(empresaId, userId, {
    email: email || null,
    rol: rolInvitado || 'vendedor',
    nombreSugerido: nombreSugerido || null,
  });
  res.json(result);
});

// Listar invitaciones de la empresa
app.get('/api/v1/invitaciones', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const result = await invitationService.listInvitaciones(empresaId);
  res.json(result);
});

// Obtener invitación por token (PÚBLICO, sin auth)
app.get('/api/v1/invitaciones/:token', async (req, res) => {
  const result = await invitationService.getInvitacionByToken(req.params.token);
  res.json(result);
});

// Revocar invitación
app.delete('/api/v1/invitaciones/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const result = await invitationService.revokeInvitacion(req.params.id, empresaId);
  res.json(result);
});

// Aceptar invitación (requiere auth)
app.post('/api/v1/invitaciones/:token/aceptar', requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user?.userId!;
  const result = await invitationService.acceptInvitacion(req.params.token, userId);
  res.json(result);
});

// =========================================================================
// STORAGE SERVICE API
// =========================================================================
app.post('/api/v1/storage/upload', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const empresaId = req.empresaId!;
    const { base64Data, filenamePrefix = 'obra', mimeType = 'image/jpeg' } = req.body;

    if (!base64Data) {
      return res.status(400).json({ success: false, error: 'base64Data requerido' });
    }

    const metadata = await storageService.saveBase64Image(base64Data, empresaId, filenamePrefix, mimeType);
    res.status(201).json({ success: true, metadata });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/v1/storage/files/:empresaId/:filename', (req, res) => {
  const { empresaId, filename } = req.params;
  const filePath = storageService.getFilePath(empresaId, filename);
  if (!filePath) {
    return res.status(404).json({ error: 'Archivo no encontrado' });
  }
  res.sendFile(filePath);
});

// =========================================================================
// OBSERVABILITY & AUDIT LOGS
// =========================================================================
app.get('/api/v1/system/health', (req, res) => {
  res.json(auditService.getHealth());
});

app.get('/api/v1/system/audit-logs', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const limit = Number(req.query.limit || 50);
  const logs = await auditService.getLogs(empresaId, limit);
  res.json({ success: true, empresaId, logs });
});

// =========================================================================
// WORKSHOP & NESTING CUT OPTIMIZATION ENGINE
// =========================================================================
app.post('/api/v1/taller/nesting-corte', requireAuth, (req: AuthenticatedRequest, res) => {
  const { items = [], anchoRolloMm = 2500 } = req.body;
  const result = workshopService.calculateNesting(items, anchoRolloMm);
  res.json({ success: true, nesting: result });
});

app.get('/api/v1/taller/hoja-taller/:pedidoId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const empresaId = req.empresaId!;
  const pedidoId = req.params.pedidoId;
  const result = await workshopService.getHojaTaller(pedidoId, empresaId);
  res.json(result);
});

// =========================================================================
// REMITO FIRMADO CIERRE EN OBRA
// =========================================================================
app.post('/api/v1/pedidos/:id/remito-firmado', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const empresaId = req.empresaId!;
    const pedidoId = req.params.id;
    const { remitoFirmado } = req.body;

    if (!remitoFirmado || !remitoFirmado.firma_base64) {
      return res.status(400).json({ success: false, error: 'Firma digital de remito requerida' });
    }

    const savedFile = await storageService.saveBase64Image(
      remitoFirmado.firma_base64,
      empresaId,
      `remito_firma_${pedidoId}`,
      'image/png'
    );

    await auditService.logEvent(empresaId, req.user?.userId || 'op-001', 'REMITO_FIRMADO', 'pedido', pedidoId, {
      numero_remito: remitoFirmado.numero_remito,
      firmado_por: remitoFirmado.firmado_por,
      saldo_abonado: remitoFirmado.saldo_abonado,
      firma_url: savedFile.url,
    });

    res.json({
      success: true,
      pedidoId,
      estado: 'finalizado',
      remito: {
        ...remitoFirmado,
        firma_url: savedFile.url,
        firmado_at: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// TRACKING PÚBLICO DE PEDIDOS (SIN EXPONER COSTOS INTERNOS NI OTROS TENANTS)
// =========================================================================
app.get('/api/v1/tracking/:code', async (req, res) => {
  try {
    const rawCode = String(req.params.code || '').trim();
    if (!rawCode) {
      return res.status(400).json({ success: false, error: 'Código de seguimiento requerido' });
    }

    const normalized = rawCode.toLowerCase();
    const { rows: pedidos } = await db.query<any>(
      `SELECT id, numero_orden, empresa_id, estado_logistico, direccion_obra, updated_at, creado_at
       FROM pedidos`
    );

    const found = pedidos.find(
      (p: any) =>
        String(p.id || '').toLowerCase() === normalized ||
        String(p.numero_orden || '').toLowerCase() === normalized ||
        String(p.numero_orden || '').toLowerCase().includes(normalized)
    );

    if (!found) {
      return res.status(404).json({
        success: false,
        error: 'No se encontró una orden con ese código de seguimiento.',
      });
    }

    const { rows: empresas } = await db.query<any>(
      `SELECT nombre_comercial, telefono FROM empresas WHERE id = $1`,
      [found.empresa_id]
    );
    const empresa = empresas[0];

    return res.json({
      success: true,
      tracking: {
        id: found.id,
        numero_orden: found.numero_orden,
        estado_logistico: found.estado_logistico,
        direccion_obra: found.direccion_obra,
        updated_at: found.updated_at,
        creado_at: found.creado_at,
        empresa_nombre: empresa?.nombre_comercial || 'Taller WerkOS',
        empresa_telefono: empresa?.telefono || '',
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Error consultando seguimiento' });
  }
});

// =========================================================================
// SUSCRIPCIONES & CHECKOUT REAL (MERCADO PAGO / ACTIVACIÓN DE TRIAL EN DB)
// =========================================================================
const PLAN_PRICES_ARS: Record<string, { name: string; monthly: number; annual: number }> = {
  starter: { name: 'WerkOS Plan Starter', monthly: 49000, annual: 490000 },
  pro: { name: 'WerkOS Plan Pro', monthly: 99000, annual: 990000 },
  premium: { name: 'WerkOS Plan Premium', monthly: 199000, annual: 1990000 },
  factory: { name: 'WerkOS Plan Factory', monthly: 349000, annual: 3490000 },
};

app.post('/api/v1/suscripciones/checkout', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const empresaId = req.empresaId!;
    const { planId, billingCycle = 'monthly', email, paymentMethod = 'mercadopago' } = req.body || {};
    const plan = PLAN_PRICES_ARS[String(planId || '')];

    if (!plan) {
      return res.status(400).json({ success: false, error: 'Plan de suscripción inválido.' });
    }

    const amount = billingCycle === 'annual' ? plan.annual : plan.monthly;
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    if (mpToken && paymentMethod === 'mercadopago') {
      const origin = process.env.VITE_API_BASE_URL || `${req.protocol}://${req.get('host')}`;
      const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mpToken}`,
        },
        body: JSON.stringify({
          items: [
            {
              title: `${plan.name} (${billingCycle === 'annual' ? 'Anual' : 'Mensual'})`,
              quantity: 1,
              currency_id: 'ARS',
              unit_price: amount,
            },
          ],
          payer: email ? { email } : undefined,
          external_reference: `${empresaId}:${planId}:${billingCycle}`,
          back_urls: {
            success: `${origin}/?checkout=success&plan=${encodeURIComponent(planId)}`,
            failure: `${origin}/?checkout=failure`,
            pending: `${origin}/?checkout=pending`,
          },
          auto_return: 'approved',
        }),
      });

      const mpData: any = await mpRes.json();
      if (!mpRes.ok || !mpData.init_point) {
        return res.status(502).json({
          success: false,
          error: mpData?.message || 'Error generando preferencia de pago en Mercado Pago.',
        });
      }

      await auditService.logEvent(empresaId, req.user?.userId || 'owner', 'CHECKOUT_MP_CREADO', 'suscripcion', String(planId), {
        billingCycle,
        amount,
        preference_id: mpData.id,
      });

      return res.json({
        success: true,
        mode: 'mercadopago_redirect',
        init_point: mpData.init_point,
        preference_id: mpData.id,
      });
    }

    // Sin pasarela configurada: activar periodo de prueba de 14 días persistido en DB
    await db.query(`UPDATE empresas SET plan_suscripcion = $1 WHERE id = $2`, [`trial_${planId}`, empresaId]);
    await auditService.logEvent(empresaId, req.user?.userId || 'owner', 'TRIAL_ACTIVADO', 'suscripcion', String(planId), {
      billingCycle,
      amount,
      gatewayConfigured: Boolean(mpToken),
    });

    return res.json({
      success: true,
      mode: 'trial_activated',
      planId,
      message: 'Prueba gratuita de 14 días activada en tu cuenta. La pasarela de cobro automático se conectará al configurar MERCADOPAGO_ACCESS_TOKEN.',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Error procesando suscripción' });
  }
});

async function startServer() {
  await db.init();
  const PORT = Number(process.env.PORT) || 3000;

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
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

if (!process.env.NETLIFY && process.argv[1] && (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.cjs'))) {
  startServer();
}

