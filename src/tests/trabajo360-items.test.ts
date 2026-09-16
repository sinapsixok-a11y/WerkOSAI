import { describe, expect, it } from 'vitest';
import { groupTrabajo360ItemsByAmbiente } from '../services/trabajo360ItemsService';
import type { PedidoItem } from '../types/werkos';

describe('Trabajo 360 items por ambiente', () => {
  it('agrupa múltiples cortinas del mismo ambiente', () => {
    const items = [
      { id: '1', pedido_id: 'p1', ambiente: 'Living', ancho_mm: 2000, alto_mm: 2200 },
      { id: '2', pedido_id: 'p1', ambiente: 'Living', ancho_mm: 1200, alto_mm: 2200 },
      { id: '3', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 1400, alto_mm: 2100 },
    ] as PedidoItem[];

    const groups = groupTrabajo360ItemsByAmbiente(items);

    expect(groups).toHaveLength(2);
    expect(groups.find((g) => g.ambiente === 'Living')?.items).toHaveLength(2);
    expect(groups.find((g) => g.ambiente === 'Living')?.medidasCompletas).toBe(true);
  });

  it('marca incompleto un ambiente con una medida faltante', () => {
    const items = [
      { id: '1', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 1400, alto_mm: 2100 },
      { id: '2', pedido_id: 'p1', ambiente: 'Dormitorio', ancho_mm: 900 },
    ] as PedidoItem[];

    const groups = groupTrabajo360ItemsByAmbiente(items);

    expect(groups[0].medidasCompletas).toBe(false);
  });
});
