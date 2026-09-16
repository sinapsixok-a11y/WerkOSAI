import { describe, expect, it } from 'vitest';
import { buildTrabajo360OperativoSnapshot } from '../services/trabajo360OperativoService';
import type { Contacto, Pedido } from '../types/werkos';
import type { PagoOperativo, TrabajoEtapaOperativa } from '../services/operationalMemoryService';

function cliente(): Contacto {
  return {
    id: 'cliente-1',
    empresa_id: 'empresa-1',
    nombre: 'Ana',
    tipo_contacto: 'cliente_final',
    comision_base_porcentaje: 0,
  } as Contacto;
}

function trabajo(): Pedido {
  return {
    id: 'trabajo-1',
    empresa_id: 'empresa-1',
    cliente_id: 'cliente-1',
    direccion_obra: 'San Martín 123',
    total: 100000,
    saldo_pendiente: 60000,
    estado_logistico: 'en_produccion',
    items: [],
  } as Pedido;
}

const items = [
  { id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', ancho_mm: 2000, alto_mm: 2200 },
  { id: 'item-2', pedido_id: 'trabajo-1', ambiente: 'Dormitorio', ancho_mm: 1400, alto_mm: 2100 },
] as Pedido['items'];

const etapas: TrabajoEtapaOperativa[] = [
  { id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' },
  { id: 'etapa-2', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Instalación', orden: 2, estado: 'pendiente' },
];

const pagos: PagoOperativo[] = [
  { id: 'pago-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', cliente_id: 'cliente-1', monto: 40000, fecha_pago: '2026-09-01' },
];

describe('Trabajo 360 operativo', () => {
  it('compone cliente, items, etapas y pagos del mismo trabajo', () => {
    const snapshot = buildTrabajo360OperativoSnapshot(trabajo(), [cliente()], items, etapas, pagos);

    expect(snapshot.cliente?.id).toBe('cliente-1');
    expect(snapshot.items).toHaveLength(2);
    expect(snapshot.etapas.map((e) => e.nombre)).toEqual(['Producción', 'Instalación']);
    expect(snapshot.pagos).toHaveLength(1);
    expect(snapshot.totalPagado).toBe(40000);
    expect(snapshot.saldoCalculado).toBe(60000);
  });

  it('no incorpora etapas ni pagos de otro tenant', () => {
    const snapshot = buildTrabajo360OperativoSnapshot(
      trabajo(),
      [cliente()],
      items,
      [
        ...etapas,
        { id: 'etapa-x', empresa_id: 'empresa-2', pedido_id: 'trabajo-1', nombre: 'Ajena', orden: 3, estado: 'en_curso' },
      ],
      [
        ...pagos,
        { id: 'pago-x', empresa_id: 'empresa-2', pedido_id: 'trabajo-1', monto: 90000 },
      ],
    );

    expect(snapshot.etapas).toHaveLength(2);
    expect(snapshot.pagos).toHaveLength(1);
    expect(snapshot.totalPagado).toBe(40000);
  });
});
