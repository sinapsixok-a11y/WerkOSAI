export const handler = async (event: any) => {
  const method = event.httpMethod;
  const headers = { 'Content-Type': 'application/json' };

  try {
    const authHeader = event.headers.authorization || event.headers.Authorization || '';
    const empresaHeader = event.headers['x-empresa-id'] || event.headers['X-Empresa-ID'] || 'emp-001';

    let empresaId = empresaHeader;
    if (authHeader.startsWith('Bearer ') && authHeader.includes('emp-')) {
      empresaId = authHeader.substring(7).split('_')[0] || empresaId;
    }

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

      const syncedIds = items.map((item: any) => item.id || `item-${Date.now()}`);

      console.log(`[Netlify Serverless Sync] Tenant: ${empresaId} | Elementos procesados: ${syncedIds.length}`);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          processedCount: syncedIds.length,
          syncedIds,
          timestamp: new Date().toISOString(),
        }),
      };
    }

    if (method === 'GET') {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          empresaId,
          timestamp: new Date().toISOString(),
          pedidos: [],
          contactos: [],
        }),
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
