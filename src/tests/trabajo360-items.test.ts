import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupTrabajo360ItemsByAmbiente } from '../services/trabajo360ItemsService';
import type { PedidoItem } from '../types/werkos';

test('Trabajo 360 groups multiple curtains in the same room', () => {
  const items = [
    { id: '1', pedido_id: 'p1', ambiente: 'Living', ancho_mm: 2000, alto_mm: 2200 },
    { id: '2', pedido_id: 'p1', ambiente: 'Living', ancho_mm: 1200, alto_mm: 2200 },
    { id: '3', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 1400, alto_mm: 2100 },
  ] as PedidoItem[];
  const groups = groupTrabajo360ItemsByAmbiente(items);
  assert.equal(groups.length, 2);
  assert.equal(groups.find((g) => g.ambiente === 'Living')?.items.length, 2);
  assert.equal(groups.find((g) => g.ambiente === 'Living')?.medidasCompletas, true);
});

test('Trabajo 360 marks a room incomplete when one measurement is missing', () => {
  const items = [
    { id: '1', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 1400, alto_mm: 2100 },
    { id: '2', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 900 },
  ] as PedidoItem[];
  const groups = groupTrabajo360ItemsByAmbiente(items);
  assert.equal(groups[0].medidasCompletas, false);
});
