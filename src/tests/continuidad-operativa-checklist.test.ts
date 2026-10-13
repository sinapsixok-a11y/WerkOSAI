import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildContinuidadOperativaChecklist } from '../services/continuidadOperativaChecklistService';
import type { TrabajoOperativoContext } from '../services/operationalMemoryService';

function baseContext(): TrabajoOperativoContext {
  return {
    trabajo: {
      id: 'trabajo-1', empresa_id: 'empresa-1', numero_orden: 'ORD-2026-0001', cliente_id: 'cliente-1', direccion_obra: 'San Martín 123', total: 100000, saldo_pendiente: 50000, estado_logistico: 'en_produccion',
      comision_especifica_porcentaje: 0, subtotal_materiales: 80000, subtotal_instalacion: 20000, creado_by_operario: 'op-1', creado_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
    } as TrabajoOperativoContext['trabajo'],
    cliente: { id: 'cliente-1', empresa_id: 'empresa-1', nombre: 'Ana', tipo_contacto: 'cliente_final', comision_base_porcentaje: 0 } as TrabajoOperativoContext['cliente'],
    profesional: null,
    items: [{ id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', detalle_tecnico: { ancho_mm: 2000, alto_mm: 2200 }, tipo_producto: 'roller', estado_item: 'pendiente', subtotal_item: 0 } as any] as TrabajoOperativoContext['items'],
    etapas: [{ id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' }],
    pagos: [], totalPagado: 0, saldoCalculado: 100000,
  };
}

test('continuity checklist marks minimum documented data complete', () => {
  const checklist = buildContinuidadOperativaChecklist(baseContext());
  assert.equal(checklist.every((item) => item.completo), true);
});

test('continuity checklist identifies a missing measurement', () => {
  const context = baseContext();
  context.items = [...context.items, { id: 'item-2', pedido_id: 'trabajo-1', ambiente: 'Dormitorio' }] as TrabajoOperativoContext['items'];
  const checklist = buildContinuidadOperativaChecklist(context);
  assert.equal(checklist.find((item) => item.clave === 'medidas')?.completo, false);
});
