import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTrabajo360Historial, type Trabajo360HistorialEntry } from '../services/trabajo360HistorialService';

const entry = (id: string, empresa_id: string, pedido_id: string, creado_at: string): Trabajo360HistorialEntry => ({
  id, empresa_id, pedido_id, accion: 'modificacion', creado_at,
});

test('Trabajo 360 history filters by tenant and work and sorts newest first', () => {
  const result = buildTrabajo360Historial('empresa-1', 'trabajo-1', [
    entry('old', 'empresa-1', 'trabajo-1', '2026-09-01T10:00:00Z'),
    entry('new', 'empresa-1', 'trabajo-1', '2026-09-02T10:00:00Z'),
    entry('other-work', 'empresa-1', 'trabajo-2', '2026-09-03T10:00:00Z'),
    entry('other-tenant', 'empresa-2', 'trabajo-1', '2026-09-04T10:00:00Z'),
  ]);

  assert.deepEqual(result.map((item) => item.id), ['new', 'old']);
});
