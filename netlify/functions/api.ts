import serverless from 'serverless-http';
import { db } from '../../src/db';
import { app } from '../../server';

let isDbInitialized = false;
const handlerFunc = serverless(app);

export const handler = async (event: any, context: any) => {
  if (!isDbInitialized) {
    try {
      await db.init();
      isDbInitialized = true;
    } catch (err: any) {
      console.error('Database initialization failed:', err);
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Fallo crítico: No se pudo conectar a la base de datos de producción.' })
      };
    }
  }
  return handlerFunc(event, context);
};
