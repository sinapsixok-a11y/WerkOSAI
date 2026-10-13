import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupTrabajo360ItemsByAmbiente } from '../services/trabajo360ItemsService';
import type { PedidoItem } from '../types/werkos';

const item = (id: string, ambiente: string, ancho_mm: number, alto_mm?: number) => ({
  id,
  pedido_id: 'p1',
  ambiente,
  tipo_producto: 'roller',
  detalle_tecnico: {
    ancho_mm,
    alto_mm: alto_mm as number,
    tipo_abertura: 'standard',
    tela_sku: 'TEST',
    mermas_porcentaje: 0,
  },
  estado_item: 'medicion',
  subtotal_item: 0,
}) as unknown as PedidoItem;

test('Trabajo 360 groups multiple curtains in the same room', () => {
  const groups = groupTrabajo360ItemsByAmbiente([
    item('1', 'Living', 2000, 2200),
    item('2', 'Living', 1200, 2200),
    item('3', 'Dormitorio', 1400, 2100),
  ]);
  assert.equal(groups.length, 2);
  assert.equal(groups.find((g) => g.ambiente === 'Living')?.items.length, 2);
  assert.equal(groups.find((g) => g.ambiente === 'Living')?.medidasCompletas, true);
});

test('Trabajo 360 marks a room incomplete when one measurement is missing', () => {
  const groups = groupTrabajo360ItemsByAmbiente([
    item('1', 'Dormitorio', 1400, 2100),
    item('2', 'Dormitorio', 900),
  ]);
  assert.equal(groups[0].medidasCompletas, false);
});
