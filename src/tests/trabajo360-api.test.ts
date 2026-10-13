import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchTrabajo360Snapshot } from '../services/trabajo360ApiService';
import type { Contacto, Pedido } from '../types/werkos';

const makeContacto = (id: string, empresa_id: string): Contacto => ({
  id,
  empresa_id,
  nombre: `Cliente ${id}`,
  apellido: '',
  telefono: '+54 9 341 000-0000',
  email: `${id}@example.com`,
  direccion: 'Domicilio',
  ciudad: 'Rosario',
  tipo_contacto: 'cliente_final',
  categoria_rol: 'cliente',
  comision_base_porcentaje: 0,
  condicion_iva: 'consumidor_final',
  activo: true,
});

const makePedido = (id: string, empresa_id: string, cliente_id: string): Pedido => ({
  id,
  empresa_id,
  numero_orden: id,
  cliente_id,
  estado_logistico: 'pendiente' as any,
  comision_especifica_porcentaje: 0,
  subtotal_materiales: 100,
  subtotal_instalacion: 50,
  total: 150,
  saldo_pendiente: 50,
  direccion_obra: 'Domicilio',
  creado_by_operario: 'user-1',
  creado_at: '2026-09-15T10:00:00.000Z',
  updated_at: '2026-09-15T10:00:00.000Z',
});

test('Trabajo 360 API rejects work from another tenant', async () => {
  const pedidos = [makePedido('trabajo-otro', 'empresa-b', 'cliente-b')];
  const contactos = [makeContacto('cliente-b', 'empresa-b')];

  await assert.rejects(
    () => fetchTrabajo360Snapshot('empresa-a', 'trabajo-otro', {
      getPedidos: async () => pedidos,
      getContactos: async () => contactos,
    }),
    /Trabajo no encontrado en la empresa actual/,
  );
});

test('Trabajo 360 API builds dossier only from requested tenant', async () => {
  const trabajo = makePedido('trabajo-a', 'empresa-a', 'cliente-a');
  const pedidos = [trabajo, makePedido('trabajo-b', 'empresa-b', 'cliente-b')];
  const contactos = [makeContacto('cliente-a', 'empresa-a'), makeContacto('cliente-b', 'empresa-b')];

  const snapshot = await fetchTrabajo360Snapshot('empresa-a', 'trabajo-a', {
    getPedidos: async () => pedidos,
    getContactos: async () => contactos,
  });

  assert.equal(snapshot.trabajo.id, 'trabajo-a');
  assert.equal(snapshot.trabajo.empresa_id, 'empresa-a');
  assert.equal(snapshot.cliente?.id, 'cliente-a');
  assert.equal(snapshot.cliente?.empresa_id, 'empresa-a');
  assert.equal(snapshot.resumen.total, 150);
  assert.equal(snapshot.resumen.saldoPendiente, 150);
});

test('Trabajo 360 API requires tenant and work identifiers', async () => {
  await assert.rejects(
    () => fetchTrabajo360Snapshot('', 'trabajo-a', { getPedidos: async () => [], getContactos: async () => [] }),
    /empresaId es obligatorio/,
  );
  await assert.rejects(
    () => fetchTrabajo360Snapshot('empresa-a', '  ', { getPedidos: async () => [], getContactos: async () => [] }),
    /trabajoId es obligatorio/,
  );
});

test('Trabajo 360 API can load optional stages and payments', async () => {
  const trabajo = makePedido('trabajo-a', 'empresa-a', 'cliente-a');
  const source = {
    getPedidos: async () => [trabajo],
    getContactos: async () => [makeContacto('cliente-a', 'empresa-a')],
    getEtapas: async () => [{ id: 'e1', empresa_id: 'empresa-a', pedido_id: 'trabajo-a', nombre: 'Producción', orden: 1, estado: 'en_curso' }],
    getPagos: async () => [{ id: 'p1', empresa_id: 'empresa-a', pedido_id: 'trabajo-a', monto: 100, fecha_pago: '2026-09-15' }],
  };

  const snapshot = await fetchTrabajo360Snapshot('empresa-a', 'trabajo-a', source);
  assert.equal(snapshot.etapas.length, 1);
  assert.equal(snapshot.pagos.length, 1);
  assert.equal(snapshot.totalPagado, 100);
  assert.equal(snapshot.saldoCalculado, 50);
});
