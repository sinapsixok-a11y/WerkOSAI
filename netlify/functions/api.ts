import serverless from 'serverless-http';
import { db } from '../../src/db';
import { app } from '../../server';

let isDbInitialized = false;
const handlerFunc = serverless(app);

export const handler = async (event: any, context: any) => {
  if (!isDbInitialized) {
    await db.init();
    isDbInitialized = true;
  }
  return handlerFunc(event, context);
};
