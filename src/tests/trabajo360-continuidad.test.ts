import { describe, expect, it } from 'vitest';
import { buildTrabajo360ContinuidadSnapshot } from '../services/trabajo360ContinuidadService';
import type { TrabajoOperativoContext } from '../services/operationalMemoryService';

function context(): TrabajoOperativoContext {
  return {
    trabajo: {
      id: 'trabajo-1', empresa_id: 'empresa-1', cliente_id: 'cliente-1',
      direccion_obra: 'San Martín 123', total: 100000,
      saldo_pendiente: 50000, estado_logistico: 'en_produccion',
    } as TrabajoOperativoContext['trabajo'],
    cliente: {
      id: 'cliente-1', empresa_id: 'empresa-1', nombre: 'Ana',
      tipo_contacto: 'cliente_final', comision_base_porcentaje: 0,
    } as TrabajoOperativoContext['cliente'],
    profesional: null,
    items: [{ id: 'item-1', pedido_id: 'trabajo-1', ambiente: 'Living', ancho_mm: 2000, alto_mm: 2200 }] as TrabajoOperativoContext['items'],
    etapas: [{ id: 'etapa-1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', nombre: 'Producción', orden: 1, estado: 'en_curso' }],
    pagos: [], totalPagado: 0, saldoCalculado: 100000,
  };
}

describe('Trabajo 360 continuidad', () => {
  it('combina score y checklist sin duplicar reglas', () => {
    const snapshot = buildTrabajo360ContinuidadSnapshot(context());
    expect(snapshot.evaluacion.listo).toBe(true);
    expect(snapshot.evaluacion.score).toBe(100);
    expect(snapshot.checklist).toHaveLength(5);
    expect(snapshot.checklist.every((item) => item.completo)).toBe(true);
  });
});
