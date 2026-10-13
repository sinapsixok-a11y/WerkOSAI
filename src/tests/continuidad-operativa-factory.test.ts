import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createContinuidadOperativaEvento, createTransferenciaEvento } from '../services/continuidadOperativaFactoryService';

test('continuity event factory supplies a valid system timestamp', () => {
  const before = Date.now();
  const event = createContinuidadOperativaEvento({ empresa_id: 'e1', pedido_id: 'p1', tipo: 'nota_operativa' });
  const after = Date.now();
  assert.ok(Date.parse(event.creado_at) >= before);
  assert.ok(Date.parse(event.creado_at) <= after);
  assert.ok(event.id.length > 0);
});

test('transfer factory records new responsible without client-entered time', () => {
  const event = createTransferenciaEvento({ empresa_id: 'e1', pedido_id: 'p1', responsable_nuevo_id: 'u2' });
  assert.equal(event.tipo, 'transferencia');
  assert.equal(event.responsable_nuevo_id, 'u2');
  assert.ok(Date.parse(event.creado_at));
});
