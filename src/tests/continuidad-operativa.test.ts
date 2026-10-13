import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluarContinuidadOperativa } from '../services/continuidadOperativaService';
import type { TrabajoOperativoContext } from '../services/operationalMemoryService';

function context(overrides: Partial<TrabajoOperativoContext> = {}): TrabajoOperativoContext {
  return {
    trabajo: {
      id: 'trabajo-1',
      empresa_id: 'empresa-1',
      cliente_id: 'cliente-1',
      direccion_obra: 'San Martín 123',
      total: 100000,
      saldo_pendiente: 50000,
      estado_logistico: 'en_produccion',
    } as TrabajoOperativoContext['trabajo'],
    cliente: {
      id: 'cliente-1',
      empresa_id: 'empresa-1',
      nombre: 'Ana',
      tipo_contacto: 'cliente_final',
      comision_base_porcentaje: 0,
    } as TrabajoOperativoContext['cliente'],
    profesional: null,
    items: [
      {
        id: 'item-1',
        pedido_id: 'trabajo-1',
        ambiente: 'Living',
        detalle_tecnico: { ancho_mm: 2000, alto_mm: 2200 },
      },
    ] as TrabajoOperativoContext['items'],
    etapas: [
      { id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' },
    ],
    pagos: [],
    totalPagado: 0,
    saldoCalculado: 100000,
    ...overrides,
  };
}

test('continuidad operativa: trabajo completo queda listo', () => {
  const result = evaluarContinuidadOperativa(context());
  assert.equal(result.score, 100);
  assert.equal(result.listo, true);
  assert.deepEqual(result.faltantes, []);
});

test('continuidad operativa: identifica faltantes críticos', () => {
  const result = evaluarContinuidadOperativa(
    context({ cliente: null, items: [], etapas: [] }),
  );

  assert.equal(result.listo, false);
  assert.ok(result.faltantes.includes('cliente'));
  assert.ok(result.faltantes.includes('ítems del trabajo'));
  assert.ok(result.faltantes.includes('etapas operativas'));
});

test('continuidad operativa: exige medidas completas para todos los ítems', () => {
  const result = evaluarContinuidadOperativa(
    context({
      items: [
        {
          id: 'item-1',
          pedido_id: 'trabajo-1',
          ambiente: 'Living',
          detalle_tecnico: { ancho_mm: 2000, alto_mm: 2200 },
        },
        {
          id: 'item-2',
          pedido_id: 'trabajo-1',
          ambiente: 'Dormitorio',
          detalle_tecnico: { ancho_mm: 0, alto_mm: 0 },
        },
      ] as TrabajoOperativoContext['items'],
    }),
  );

  assert.equal(result.listo, false);
  assert.ok(result.faltantes.includes('medidas completas de todos los ítems'));
});
