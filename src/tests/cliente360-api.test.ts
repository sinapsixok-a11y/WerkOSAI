import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Contacto, Pedido } from '../types/werkos';
import { fetchCliente360Snapshot, type Cliente360DataSource } from '../services/cliente360ApiService';

const contacto = (id: string, empresaId: string, nombre: string) =>
  ({ id, empresa_id: empresaId, nombre, comision_base_porcentaje: 0 } as Contacto);

const pedido = (id: string, empresaId: string, clienteId: string) =>
  ({ id, empresa_id: empresaId, cliente_id: clienteId, total: 100, estado: 'pendiente', creado_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-02T00:00:00.000Z' } as unknown as Pedido);

test('Cliente 360 API loads tenant-scoped contacts and orders', async () => {
  const calls: string[] = [];
  const source: Cliente360DataSource = {
    async getContactos(empresaId) {
      calls.push(`contactos:${empresaId}`);
      return [contacto('c1', 'e1', 'Ana'), contacto('c2', 'e2', 'Otro tenant')];
    },
    async getPedidos(empresaId) {
      calls.push(`pedidos:${empresaId}`);
      return [pedido('p1', 'e1', 'c1'), pedido('p2', 'e2', 'c1')];
    },
  };

  const snapshot = await fetchCliente360Snapshot('e1', 'c1', source);
  assert.deepEqual(calls, ['contactos:e1', 'pedidos:e1']);
  assert.equal(snapshot.cliente.id, 'c1');
  assert.deepEqual(snapshot.trabajos.map((trabajo) => trabajo.id), ['p1']);
});

test('Cliente 360 API rejects a client from another tenant', async () => {
  const source: Cliente360DataSource = {
    async getContactos() { return [contacto('c2', 'e2', 'Otro tenant')]; },
    async getPedidos() { return []; },
  };

  await assert.rejects(
    () => fetchCliente360Snapshot('e1', 'c2', source),
    /Cliente no encontrado en la empresa actual/,
  );
});

test('Cliente 360 API validates identifiers before the data source', async () => {
  const source: Cliente360DataSource = {
    async getContactos() { throw new Error('should not be called'); },
    async getPedidos() { throw new Error('should not be called'); },
  };

  await assert.rejects(() => fetchCliente360Snapshot('', 'c1', source), /empresaId es obligatorio/);
  await assert.rejects(() => fetchCliente360Snapshot('e1', '', source), /clienteId es obligatorio/);
});
