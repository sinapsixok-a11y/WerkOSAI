import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCliente360Snapshot } from '../services/cliente360Service';
import type { Contacto, Pedido } from '../types/werkos';

const cliente: Contacto = {
  id: 'cliente-1',
  empresa_id: 'empresa-1',
  nombre: 'Ana',
  apellido: 'Pérez',
  telefono: '+54 9 341 555-0101',
  email: 'ana@example.com',
  direccion: 'Domicilio principal',
  tipo_contacto: 'cliente_final',
  comision_base_porcentaje: 0,
};

function pedido(overrides: Partial<Pedido>): Pedido {
  return {
    id: 'pedido-1',
    numero_orden: 'ORD-2026-0001',
    empresa_id: 'empresa-1',
    cliente_id: 'cliente-1',
    direccion_obra: 'Obra Ana',
    total: 100000,
    saldo_pendiente: 25000,
    creado_by_operario: 'usuario-1',
    creado_at: '2026-09-01T10:00:00.000Z',
    updated_at: '2026-09-02T10:00:00.000Z',
    ...overrides,
  } as Pedido;
}

test('Cliente 360: mantiene solo trabajos del mismo cliente y tenant', () => {
  const snapshot = buildCliente360Snapshot(cliente, [
    pedido({ id: 'ok', cliente_id: 'cliente-1', empresa_id: 'empresa-1' }),
    pedido({ id: 'otro-cliente', cliente_id: 'cliente-2', empresa_id: 'empresa-1' }),
    pedido({ id: 'otro-tenant', cliente_id: 'cliente-1', empresa_id: 'empresa-2' }),
  ]);

  assert.deepEqual(snapshot.trabajos.map((trabajo) => trabajo.id), ['ok']);
  assert.equal(snapshot.resumen.totalTrabajos, 1);
});

test('Cliente 360: calcula vendido, cobrado y saldo sin inventar pagos', () => {
  const snapshot = buildCliente360Snapshot(cliente, [
    pedido({ id: 'a', total: 100000, saldo_pendiente: 25000 }),
    pedido({ id: 'b', total: 80000, saldo_pendiente: 0 }),
  ]);

  assert.equal(snapshot.resumen.totalVendido, 180000);
  assert.equal(snapshot.resumen.saldoPendiente, 25000);
  assert.equal(snapshot.resumen.totalCobrado, 155000);
});

test('Cliente 360: vincula profesionales de los trabajos sin duplicarlos', () => {
  const profesional: Contacto = {
    id: 'pro-1',
    empresa_id: 'empresa-1',
    nombre: 'María',
    apellido: 'Diseño',
    telefono: '+54 9 341 555-0202',
    email: 'maria@example.com',
    direccion: 'Estudio',
    tipo_contacto: 'arquitecto',
    categoria_rol: 'profesional',
    comision_base_porcentaje: 10,
  };

  const snapshot = buildCliente360Snapshot(
    cliente,
    [
      pedido({ id: 'a', profesional_id: 'pro-1' }),
      pedido({ id: 'b', profesional_id: 'pro-1' }),
    ],
    [profesional]
  );

  assert.deepEqual(snapshot.profesionales.map((item) => item.id), ['pro-1']);
});
