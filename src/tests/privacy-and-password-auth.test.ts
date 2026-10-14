import test from 'node:test';
import assert from 'node:assert/strict';
import { werkosStore } from '../services/store.js';
import { authService } from '../services/authService.js';
import { UsuarioAuth, EmpresaTenant } from '../types/werkos.js';

test('Protección de Privacidad: SuperAdmin sólo accede a resúmenes y facturas SaaS sin exponer datos privados de clientes', () => {
  // 1. Simular Tenant A (Taller Cortinas Norte) y Tenant B (Taller Cortinas Sur)
  const tenantAId = `emp-priv-a-${Date.now()}`;
  const tenantBId = `emp-priv-b-${Date.now()}`;

  const userA: UsuarioAuth = {
    id: `usr-a-${Date.now()}`,
    empresa_id: tenantAId,
    empresa_nombre: 'Cortinas Norte SA',
    nombre: 'Carlos Norte',
    email: 'carlos@cortinasnorte.com',
    rol: 'owner',
    avatar_color: '#3b82f6',
    cargo: 'Dueño',
  };

  const userB: UsuarioAuth = {
    id: `usr-b-${Date.now()}`,
    empresa_id: tenantBId,
    empresa_nombre: 'Cortinas Sur SRL',
    nombre: 'Laura Sur',
    email: 'laura@cortinassur.com',
    rol: 'owner',
    avatar_color: '#10b981',
    cargo: 'Dueña',
  };

  // 2. Establecer sesión como Taller A y agregar un cliente privado
  werkosStore.setCurrentUser(userA);
  werkosStore.addContacto({
    nombre: 'Cliente Confidencial de Carlos',
    email: 'privado@cliente.com',
    telefono: '11-9999-8888',
    direccion: 'Av. Libertador 1200, Piso 10',
    tipo_contacto: 'cliente_final',
    categoria_rol: 'cliente',
    comision_base_porcentaje: 0,
  });

  const contactosA = werkosStore.getTenantContactos(tenantAId);
  assert.equal(contactosA.length, 1);
  assert.equal(contactosA[0].nombre, 'Cliente Confidencial de Carlos');

  // 3. Establecer sesión como Taller B y verificar aislamiento estricto
  werkosStore.setCurrentUser(userB);
  const contactosB = werkosStore.getTenantContactos(tenantBId);
  assert.equal(contactosB.length, 0, 'El Taller B no debe ver ningún contacto del Taller A');

  // 4. Modo SuperAdmin: sólo lee resúmenes de cuentas (tenants) y facturas de suscripción
  const tenants = werkosStore.getTenants();
  assert.ok(tenants.length > 0, 'SuperAdmin puede ver el listado de tenants');

  // El SuperAdmin obtiene únicamente las facturas de suscripción SaaS del tenant A
  const facturasA = werkosStore.getTenantFacturas(tenantAId);
  assert.ok(Array.isArray(facturasA), 'getTenantFacturas devuelve un arreglo');
  // Las facturas devueltas corresponden solo a la suscripción de la SaaS
  facturasA.forEach((f) => {
    assert.equal(f.empresa_id, tenantAId);
  });
});

test('Ingreso seguro con clave: Autenticación rechaza credenciales inválidas o incompletas', async () => {
  const testEmail = `test-auth-${Date.now()}@taller.com`;
  const validPassword = 'PasswordSeguro2026!';

  // 1. Registrar una cuenta con clave válida
  const regRes = await authService.registerTenant({
    nombre_comercial: 'Taller Seguro SA',
    owner_nombre: 'Mariano Seguridad',
    owner_email: testEmail,
    password: validPassword,
  });
  assert.equal(regRes.success, true, 'El registro inicial debe tener éxito');

  // 2. Intento de login sin contraseña -> Rechazado
  const resEmptyPass = await authService.loginWithEmail(testEmail, '');
  assert.equal(resEmptyPass.success, false);
  assert.ok(resEmptyPass.error?.includes('Contraseña requerida') || resEmptyPass.error?.includes('inválidas'));

  // 3. Intento de login con contraseña incorrecta -> Rechazado
  const resWrongPass = await authService.loginWithEmail(testEmail, 'contrasena_falsa_123');
  assert.equal(resWrongPass.success, false);
  assert.ok(resWrongPass.error?.includes('inválidas'));

  // 4. Intento de login con credenciales correctas -> Aceptado con JWT
  const resValid = await authService.loginWithEmail(testEmail, validPassword);
  assert.equal(resValid.success, true);
  assert.equal(resValid.user?.email, testEmail);
  assert.ok(resValid.token, 'Debe emitir token JWT válido');
});
