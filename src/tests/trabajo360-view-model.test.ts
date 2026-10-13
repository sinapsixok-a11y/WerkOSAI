import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTrabajo360ViewModel } from '../services/trabajo360ViewModel';
import type { Trabajo360OperativoSnapshot } from '../types/trabajo360Operativo';

function snapshot(): Trabajo360OperativoSnapshot {
  return {
    trabajo: {
      id: 'trabajo-1',
      empresa_id: 'empresa-1',
      cliente_id: 'cliente-1',
      numero_orden: 'WO-001',
      direccion_obra: 'San Martín 123',
      total: 100000,
      saldo_pendiente: 60000,
      estado_logistico: 'en_produccion',
      comision_especifica_porcentaje: 0,
      subtotal_materiales: 80000,
      subtotal_instalacion: 20000,
      creado_by_operario: 'op-1',
      creado_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    } as Trabajo360OperativoSnapshot['trabajo'],
    cliente: {
      id: 'cliente-1',
      empresa_id: 'empresa-1',
      nombre: 'Ana',
      tipo_contacto: 'cliente_final',
      comision_base_porcentaje: 0,
    } as Trabajo360OperativoSnapshot['cliente'],
    profesional: null,
    items: [
      { id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', detalle_tecnico: { ancho_mm: 2000, alto_mm: 2200 } as any, tipo_producto: 'roller' as any, estado_item: 'pendiente' as any, subtotal_item: 0 },
    ] as Trabajo360OperativoSnapshot['items'],
    etapas: [
      { id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' },
    ],
    pagos: [
      { id: 'pago-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', monto: 40000, fecha_pago: '2026-09-01' },
    ],
    totalPagado: 40000,
    saldoCalculado: 60000,
    resumen: { cantidadItems: 1, total: 100000, saldoPendiente: 60000, estado: 'en_produccion' },
  };
}

test('Trabajo 360 view model agrupa ambientes y conserva continuidad', () => {
  const model = buildTrabajo360ViewModel(snapshot(), false);
  assert.equal(model.ambientes.length, 1);
  assert.equal(model.ambientes[0].ambiente, 'Living');
  assert.equal(model.continuidad.evaluacion.listo, true);
});

test('Trabajo 360 view model no expone finanzas sin permiso', () => {
  const model = buildTrabajo360ViewModel(snapshot(), false);
  assert.equal(model.totalPagado, undefined);
  assert.equal(model.saldoPendiente, undefined);
  assert.deepEqual(model.pagos, []);
});

test('Trabajo 360 view model expone finanzas con permiso', () => {
  const model = buildTrabajo360ViewModel(snapshot(), true);
  assert.equal(model.totalPagado, 40000);
  assert.equal(model.saldoPendiente, 60000);
  assert.equal(model.pagos.length, 1);
});
