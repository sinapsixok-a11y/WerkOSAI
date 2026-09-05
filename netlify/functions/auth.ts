export const handler = async (event: any) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Método no permitido' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { email, pinCode, empresaId = 'emp-001' } = body;

    const mockToken = `${empresaId}_session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    if (pinCode) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
        }),
      };
    }

    if (!email) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, error: 'Email o PIN requerido' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        token: mockToken,
        user: {
          id: 'usr-002',
          empresa_id: empresaId,
          empresa_nombre: 'La Casa de las Cortinas',
          nombre: 'Maximiliano Rossi',
          email: String(email).toLowerCase(),
          rol: 'owner',
          avatar_color: '#3b82f6',
          cargo: 'Dueño / Administrador',
          ultimo_login: new Date().toISOString(),
        },
      }),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
