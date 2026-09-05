import { db } from '../../src/db';
import { authService } from '../../src/services/authService';
import { syncService } from '../../src/services/syncService';

export const handler = async (event: any) => {
  const method = event.httpMethod;
  const headers = { 'Content-Type': 'application/json' };

  try {
    await db.init();
    const authHeader = event.headers.authorization || event.headers.Authorization || '';

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ success: false, error: 'Token Bearer requerido' }),
      };
    }

    const token = authHeader.substring(7);
    const payload = authService.verifyToken(token);

    if (!payload) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ success: false, error: 'Token JWT inválido o expirado' }),
      };
    }

    const empresaId = payload.empresaId;
    const userId = payload.userId;

    if (method === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const { items = [] } = body;

      if (!Array.isArray(items)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ success: false, error: 'Formato de items inválido' }),
        };
      }

      const result = await syncService.processPushItems(items, empresaId, userId);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result),
      };
    }

    if (method === 'GET') {
      const sinceTime = event.queryStringParameters?.since;
      const result = await syncService.pullUpdates(empresaId, sinceTime);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result),
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Método no permitido' }),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
