import { describe, expect, it } from 'vitest';
import { buildContinuidadOperativaChecklist } from '../services/continuidadOperativaChecklistService';
import type { TrabajoOperativoContext } from '../services/operationalMemoryService';

function baseContext(): TrabajoOperativoContext {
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
        ancho_mm: 2000,
        alto_mm: 2200,
      },
    ] as TrabajoOperativoContext['items'],
    etapas: [
      {
        id: 'etapa-1',
        empresa_id: 'empresa-1',
        pedido_id: 'trabajo-1',
        nombre: 'Producción',
        orden: 1,
        estado: 'en_curso',
      },
    ],
    pagos: [],
    totalPagado: 0,
    saldoCalculado: 100000,
  };
}

describe('continuidad operativa checklist', () => {
  it('marca como completos los datos mínimos documentados', () => {
    const checklist = buildContinuidadOperativaChecklist(baseContext());
    expect(checklist.every((item) => item.completo)).toBe(true);
  });

  it('identifica específicamente una medida faltante', () => {
    const context = baseContext();
    context.items = [
      ...context.items,
      {
        id: 'item-2',
        pedido_id: 'trabajo-1',
        ambiente: 'Dormitorio',
      },
    ] as TrabajoOperativoContext['items'];

    const checklist = buildContinuidadOperativaChecklist(context);
    expect(checklist.find((item) => item.clave === 'medidas')?.completo).toBe(false);
  });
});
