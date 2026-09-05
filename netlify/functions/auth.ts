import { db } from '../../src/db';
import { authService } from '../../src/services/authService';

export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Método no permitido' }),
    };
  }

  try {
    await db.init();
    const body = JSON.parse(event.body || '{}');
    const { email, password, pinCode, empresaId = 'emp-001' } = body;

    if (pinCode) {
      const result = await authService.loginWithPin(pinCode, empresaId);
      return {
        statusCode: result.success ? 200 : 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result),
      };
    }

    if (!email) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, error: 'Email o PIN requerido' }),
      };
    }

    const result = await authService.loginWithEmail(email, password);
    return {
      statusCode: result.success ? 200 : 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
