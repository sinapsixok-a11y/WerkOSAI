import serverless from 'serverless-http';
import { db } from '../../src/db';
import { app } from '../../server';

let isDbInitialized = false;
const handlerFunc = serverless(app);

export const handler = async (event: any, context: any) => {
  if (event?.path && event.path.startsWith('/.netlify/functions/api')) {
    const stripped = event.path.replace(/^\/\.netlify\/functions\/api/, '');
    event.path = stripped.startsWith('/api') ? stripped : ('/api' + (stripped.startsWith('/') ? stripped : '/' + stripped));
  }

  if (!isDbInitialized) {
    try {
      await db.init();
      isDbInitialized = true;
    } catch (err: any) {
      console.error('Database initialization failed:', err);
      return {
        statusCode: 500,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ error: 'Fallo crítico: No se pudo conectar a la base de datos de producción: ' + (err.message || err) })
      };
    }
  }
  return handlerFunc(event, context);
};
