import test from 'node:test';
import assert from 'node:assert/strict';
import { werkosStore } from '../services/store.js';
import { authService } from '../services/authService.js';
import { UsuarioAuth } from '../types/werkos.js';

test('Cuenta nueva inicia limpia: 0 clientes, 0 pedidos y solo el dueño como integrante', () => {
  // 1. Simular un usuario nuevo recién registrado (tenant nuevo)
  const nuevoTenantId = `emp-test-${Date.now()}`;
  const nuevoUser: UsuarioAuth = {
    id: `usr-test-${Date.now()}`,
    empresa_id: nuevoTenantId,
    empresa_nombre: 'Cortinas & Toldos Modernos SRL',
    nombre: 'Ana Belén Martínez',
    email: 'anabelen@cortinasmodernas.com',
    rol: 'owner',
    avatar_color: '#10b981',
    cargo: 'Dueña / Directora',
  };

  // 2. Establecer el usuario en el store
  werkosStore.setCurrentUser(nuevoUser);

  // 3. Obtener el estado expuesto por el store para este tenant
  const state = werkosStore.getState();

  // Verificación 1: El tenant activo debe ser el recién creado
  assert.equal(werkosStore.getCurrentEmpresaId(), nuevoTenantId);
  assert.equal(state.empresa?.id, nuevoTenantId);
  assert.equal(state.empresa?.nombre_comercial, 'Cortinas & Toldos Modernos SRL');

  // Verificación 2: La lista de contactos debe estar limpia (0 clientes preexistentes)
  assert.equal(
    state.contactos.length,
    0,
    `Una cuenta nueva debe iniciar con 0 contactos, se obtuvieron: ${state.contactos.length}`
  );

  // Verificación 3: La lista de pedidos debe estar limpia (0 pedidos preexistentes)
  assert.equal(
    state.pedidos.length,
    0,
    `Una cuenta nueva debe iniciar con 0 pedidos, se obtuvieron: ${state.pedidos.length}`
  );

  // Verificación 4: Integrantes / Operarios debe contener ÚNICAMENTE al dueño registrado
  assert.equal(
    state.operarios.length,
    1,
    `Una cuenta nueva debe tener solo 1 integrante inicial (el creador), se obtuvieron: ${state.operarios.length}`
  );
  assert.equal(state.operarios[0].nombre, 'Ana Belén Martínez');
  assert.equal(state.operarios[0].empresa_id, nuevoTenantId);
  assert.equal(state.activeOperario?.nombre, 'Ana Belén Martínez');

  // Verificación 5: Presupuestos debe estar vacío
  assert.equal(state.presupuestos.length, 0);

  // Verificación 6: Transacciones de caja debe estar vacío
  assert.equal(state.transacciones.length, 0);

  // 4. Restaurar a demo emp-001 para no alterar tests subsecuentes
  werkosStore.switchTenant('emp-001');
});

test('loginWithGoogle rechaza de forma amigable si GOOGLE_CLIENT_ID no está configurado', async () => {
  const origGoogle = process.env.GOOGLE_CLIENT_ID;
  const origVite = process.env.VITE_GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.VITE_GOOGLE_CLIENT_ID;

  try {
    const res = await authService.loginWithGoogle('fake-credential-token');
    assert.equal(res.success, false);
    assert.match(res.error || '', /Google Client ID no está configurado/i);
  } finally {
    if (origGoogle) process.env.GOOGLE_CLIENT_ID = origGoogle;
    if (origVite) process.env.VITE_GOOGLE_CLIENT_ID = origVite;
  }
});

test('apiClient dispone del método loginWithGoogle para autenticación unificada', async () => {
  const { apiClient } = await import('../services/apiClient');
  assert.equal(typeof apiClient.loginWithGoogle, 'function');
});
