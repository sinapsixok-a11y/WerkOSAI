import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTrabajo360ContinuidadSnapshot } from '../services/trabajo360ContinuidadService';
import type { TrabajoOperativoContext } from '../services/operationalMemoryService';

function context(): TrabajoOperativoContext {
  return {
    trabajo: { id: 'trabajo-1', empresa_id: 'empresa-1', cliente_id: 'cliente-1', direccion_obra: 'San Martín 123', total: 100000, saldo_pendiente: 50000, estado_logistico: 'en_produccion' } as TrabajoOperativoContext['trabajo'],
    cliente: { id: 'cliente-1', empresa_id: 'empresa-1', nombre: 'Ana', tipo_contacto: 'cliente_final', comision_base_porcentaje: 0 } as TrabajoOperativoContext['cliente'],
    profesional: null,
    items: [{ id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', ancho_mm: 2000, alto_mm: 2200 }] as TrabajoOperativoContext['items'],
    etapas: [{ id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' }],
    pagos: [], totalPagado: 0, saldoCalculado: 100000,
  };
}

test('Trabajo 360 continuity combines score and checklist', () => {
  const snapshot = buildTrabajo360ContinuidadSnapshot(context());
  assert.equal(snapshot.evaluacion.listo, true);
  assert.equal(snapshot.evaluacion.score, 100);
  assert.equal(snapshot.checklist.length, 5);
  assert.equal(snapshot.checklist.every((item) => item.completo), true);
});
