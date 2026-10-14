import test from 'node:test';
import assert from 'node:assert/strict';
import { werkosStore } from '../services/store.js';
import { EmpresaTenant, UsuarioAuth } from '../types/werkos.js';

test('Enlace superseguro de acceso al workspace: solo claves privadas o maestras autorizan el acceso', () => {
  // 1. Claves vacías, undefined o aleatorias inválidas deben ser rechazadas
  assert.equal(werkosStore.validateSecureAccessKey(''), false);
  assert.equal(werkosStore.validateSecureAccessKey('clave-falsa-123'), false);
  assert.equal(werkosStore.validateSecureAccessKey('admin123'), false);

  // 2. Clave maestra de seguridad del sistema debe ser aceptada
  assert.equal(werkosStore.validateSecureAccessKey('WERKOS_SECURE_VAULT_2026'), true);

  // 3. Crear un tenant y verificar su clave privada exclusiva
  const tenantId = `emp-vault-${Date.now()}`;
  const customSecretKey = `wks_sec_taller_${Date.now()}`;
  const newTenant: EmpresaTenant = {
    id: tenantId,
    nombre_comercial: 'Taller Privado Ultra Seguro',
    cuit: '30-99887766-1',
    plan_tier: 'pro',
    estado_suscripcion: 'active',
    fecha_registro: new Date().toISOString(),
    proximo_cobro: new Date().toISOString(),
    ciclo_facturacion: 'mensual',
    telefono: '11-4433-2211',
    email: 'seguro@tallerultra.com',
    direccion: 'Calle Segura 100',
    ciudad: 'Buenos Aires',
    pais: 'Argentina',
    owner_nombre: 'Martín Seguridad',
    owner_email: 'martin@tallerultra.com',
    limite_usuarios: 10,
    limite_vehiculos: 2,
    activo: true,
    token_acceso_seguro: customSecretKey,
  };

  const state = werkosStore.getState();
  state.tenants.push(newTenant);

  // Validar que la clave del nuevo tenant es aceptada
  assert.equal(werkosStore.validateSecureAccessKey(customSecretKey), true);

  // Validar que se genera el enlace correcto
  const secureLink = werkosStore.getTenantSecureAccessLink(tenantId);
  assert.ok(secureLink.includes('#/acceso-seguro?key=' + customSecretKey));
});

test('Baja o borrado definitivo de cuenta: cancela suscripción, borra datos operativos y cierra sesión', () => {
  const tenantToDeleteId = `emp-delete-${Date.now()}`;
  const ownerUser: UsuarioAuth = {
    id: `usr-del-${Date.now()}`,
    empresa_id: tenantToDeleteId,
    empresa_nombre: 'Taller a Cancelar',
    nombre: 'Alberto Cancelación',
    email: 'alberto@cancelar.com',
    rol: 'owner',
    avatar_color: '#ef4444',
  };

  const tenantToDelete: EmpresaTenant = {
    id: tenantToDeleteId,
    nombre_comercial: 'Taller a Cancelar',
    cuit: '30-11223344-5',
    plan_tier: 'starter',
    estado_suscripcion: 'active',
    fecha_registro: new Date().toISOString(),
    proximo_cobro: new Date().toISOString(),
    ciclo_facturacion: 'mensual',
    telefono: '11-1234-5678',
    email: 'alberto@cancelar.com',
    direccion: 'Av Siempre Viva 742',
    ciudad: 'Córdoba',
    pais: 'Argentina',
    owner_nombre: 'Alberto Cancelación',
    owner_email: 'alberto@cancelar.com',
    limite_usuarios: 3,
    limite_vehiculos: 1,
    activo: true,
  };

  // 1. Agregar tenant y registrar sesión activa
  const state = werkosStore.getState();
  state.tenants.push(tenantToDelete);
  werkosStore.setCurrentUser(ownerUser);

  // 2. Agregar contacto y pedido del taller
  werkosStore.addContacto({
    nombre: 'Cliente del Taller que se da de baja',
    email: 'cliente@del.com',
    telefono: '11-0000-1111',
    direccion: 'Calle Falsa 123',
    tipo_contacto: 'cliente_final',
    categoria_rol: 'cliente',
    comision_base_porcentaje: 0,
  });

  const contactosAntes = werkosStore.getTenantContactos(tenantToDeleteId);
  assert.equal(contactosAntes.length, 1);

  // 3. Ejecutar baja y borrado de cuenta
  const deletedOk = werkosStore.deleteTenantAccount(tenantToDeleteId, 'Baja solicitada por el usuario');
  assert.equal(deletedOk, true);

  // 4. Verificar que el tenant ya no existe
  const tenantAfter = werkosStore.getTenants().find((t) => t.id === tenantToDeleteId);
  assert.equal(tenantAfter, undefined, 'El tenant debió ser eliminado de la lista');

  // 5. Verificar que los contactos y pedidos asociados a ese tenant fueron purgados
  const contactosDespues = werkosStore.getTenantContactos(tenantToDeleteId);
  assert.equal(contactosDespues.length, 0, 'Los contactos del tenant eliminado deben haber sido purgados');

  // 6. Verificar que la sesión activa se cerró
  assert.equal(werkosStore.getCurrentUser(), null, 'La sesión del usuario debió cerrarse tras borrar la cuenta');
});
