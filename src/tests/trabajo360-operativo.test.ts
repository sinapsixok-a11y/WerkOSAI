import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTrabajo360OperativoSnapshot } from '../services/trabajo360OperativoService';
import type { Contacto, Pedido, PedidoItem } from '../types/werkos';
import type { PagoOperativo, TrabajoEtapaOperativa } from '../services/operationalMemoryService';

function cliente(): Contacto {
  return { id: 'cliente-1', empresa_id: 'empresa-1', nombre: 'Ana', tipo_contacto: 'cliente_final', comision_base_porcentaje: 0 } as Contacto;
}
function trabajo(): Pedido {
  return { id: 'trabajo-1', empresa_id: 'empresa-1', numero_orden: 'ORD-2026-0001', cliente_id: 'cliente-1', comision_especifica_porcentaje: 0, subtotal_materiales: 80000, subtotal_instalacion: 20000, direccion_obra: 'San Martín 123', total: 100000, saldo_pendiente: 60000, estado_logistico: 'en_produccion', creado_by_operario: 'op-1', creado_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' };
}
const items: PedidoItem[] = [
  { id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', detalle_tecnico: { ancho_mm: 2000, alto_mm: 2200 } as any, tipo_producto: 'roller' as any, estado_item: 'pendiente' as any, subtotal_item: 0 },
  { id: 'item-2', pedido_id: 'trabajo-1', ambiente: 'Dormitorio', detalle_tecnico: { ancho_mm: 1400, alto_mm: 2100 } as any, tipo_producto: 'roller' as any, estado_item: 'pendiente' as any, subtotal_item: 0 },
];
const etapas: TrabajoEtapaOperativa[] = [
  { id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' },
  { id: 'etapa-2', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Instalación', orden: 2, estado: 'pendiente' },
];
const pagos: PagoOperativo[] = [{ id: 'pago-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', cliente_id: 'cliente-1', monto: 40000, fecha_pago: '2026-09-01' }];

test('Trabajo 360 operativo compone cliente, items, etapas y pagos', () => {
  const snapshot = buildTrabajo360OperativoSnapshot(trabajo(), [cliente()], items, etapas, pagos);
  assert.equal(snapshot.cliente?.id, 'cliente-1');
  assert.equal(snapshot.items.length, 2);
  assert.deepEqual(snapshot.etapas.map((e) => e.nombre), ['Producción', 'Instalación']);
  assert.equal(snapshot.pagos.length, 1);
  assert.equal(snapshot.totalPagado, 40000);
  assert.equal(snapshot.saldoCalculado, 60000);
});

test('Trabajo 360 operativo excludes stages and payments from another tenant', () => {
  const snapshot = buildTrabajo360OperativoSnapshot(trabajo(), [cliente()], items,
    [...etapas, { id: 'etapa-x', empresa_id: 'empresa-2', pedido_id: 'trabajo-1', nombre: 'Ajena', orden: 3, estado: 'en_curso' }],
    [...pagos, { id: 'pago-x', empresa_id: 'empresa-2', pedido_id: 'trabajo-1', monto: 90000 }]);
  assert.equal(snapshot.etapas.length, 2);
  assert.equal(snapshot.pagos.length, 1);
  assert.equal(snapshot.totalPagado, 40000);
});
