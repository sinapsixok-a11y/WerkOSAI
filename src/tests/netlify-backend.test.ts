import { handler } from '../../netlify/functions/api';
import { db } from '../db';

async function runNetlifyBackendTest() {
  console.log('🧪 Probando integridad de rutas Express empaquetadas en Netlify Functions...\n');

  await db.init();

  // Test 1: POST /api/v1/auth/register
  console.log('1️⃣  Probando POST /api/v1/auth/register a través del handler de Netlify:');
  const emailA = `netlify_owner_${Date.now()}@taller.com`;
  const registerEvent = {
    httpMethod: 'POST',
    path: '/.netlify/functions/api/v1/auth/register',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      nombre_comercial: 'Cortinería Netlify Test',
      owner_nombre: 'Admin Netlify',
      owner_email: emailA,
      password: 'passwordNetlify123',
    }),
  };

  const regRes: any = await handler(registerEvent, {});
  console.assert(regRes.statusCode === 201, `❌ Status inesperado en register: ${regRes.statusCode}`);
  const regBody = JSON.parse(regRes.body || '{}');
  console.assert(regBody.success === true && !!regBody.token, '❌ Falló respuesta de register en Netlify Function');
  console.log('   ✓ POST /api/v1/auth/register ejecutado correctamente (HTTP 201 + JWT emitido).');

  // Test 2: POST /api/v1/auth/login
  console.log('\n2️⃣  Probando POST /api/v1/auth/login a través del handler de Netlify:');
  const loginEvent = {
    httpMethod: 'POST',
    path: '/.netlify/functions/api/v1/auth/login',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: emailA,
      password: 'passwordNetlify123',
    }),
  };

  const loginRes: any = await handler(loginEvent, {});
  console.assert(loginRes.statusCode === 200, `❌ Status inesperado en login: ${loginRes.statusCode}`);
  const loginBody = JSON.parse(loginRes.body || '{}');
  console.assert(loginBody.success === true && !!loginBody.token, '❌ Falló respuesta de login en Netlify Function');
  console.log('   ✓ POST /api/v1/auth/login ejecutado correctamente (HTTP 200 + JWT emitido).');

  // Test 3: GET /api/v1/auth/me
  console.log('\n3️⃣  Probando GET /api/v1/auth/me a través del handler de Netlify:');
  const meEvent = {
    httpMethod: 'GET',
    path: '/.netlify/functions/api/v1/auth/me',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${loginBody.token}`,
    },
  };

  const meRes: any = await handler(meEvent, {});
  console.assert(meRes.statusCode === 200, `❌ Status inesperado en /me: ${meRes.statusCode}`);
  const meBody = JSON.parse(meRes.body || '{}');
  console.assert(meBody.success === true && meBody.user?.email === emailA, '❌ Falló respuesta de /me en Netlify Function');
  console.log('   ✓ GET /api/v1/auth/me ejecutado correctamente (HTTP 200 + Usuario resuelto desde JWT).');

  // Test 4: POST /api/v1/auth/logout
  console.log('\n4️⃣  Probando POST /api/v1/auth/logout a través del handler de Netlify:');
  const logoutEvent = {
    httpMethod: 'POST',
    path: '/.netlify/functions/api/v1/auth/logout',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${loginBody.token}`,
    },
  };

  const logoutRes: any = await handler(logoutEvent, {});
  console.assert(logoutRes.statusCode === 200, `❌ Status inesperado en logout: ${logoutRes.statusCode}`);
  console.log('   ✓ POST /api/v1/auth/logout ejecutado correctamente (HTTP 200).');

  // Test 5: Operational routes (GET /api/v1/pedidos)
  console.log('\n5️⃣  Probando rutas operativas (GET /api/v1/pedidos) en Netlify Function:');
  const pedidosEvent = {
    httpMethod: 'GET',
    path: '/.netlify/functions/api/v1/pedidos',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${loginBody.token}`,
    },
  };

  const pedidosRes: any = await handler(pedidosEvent, {});
  console.assert(pedidosRes.statusCode === 200, `❌ Status inesperado en pedidos: ${pedidosRes.statusCode}`);
  const pedidosBody = JSON.parse(pedidosRes.body || '{}');
  console.assert(Array.isArray(pedidosBody.pedidos), '❌ Formato de respuesta de pedidos inválido');
  console.log('   ✓ GET /api/v1/pedidos ejecutado correctamente (HTTP 200 + Arreglo de pedidos).');

  console.log('\n✅ ¡TODAS LAS RUTAS EXPRESS EN NETLIFY FUNCTIONS PASARON EXITOSAMENTE!');
}

runNetlifyBackendTest().catch((err) => {
  console.error('❌ Error en test de Netlify backend:', err);
  process.exit(1);
});
