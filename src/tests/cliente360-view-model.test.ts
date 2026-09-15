import { describe, expect, it } from 'vitest';
import type { Cliente360Snapshot } from '../types/cliente360';
import { buildCliente360ViewModel } from '../services/cliente360ViewModel';

const snapshot: Cliente360Snapshot = {
  cliente: {
    id: 'c1',
    empresa_id: 'empresa-1',
    nombre: 'Ana',
    apellido: 'Pérez',
    telefono: '3415550000',
    email: 'ana@example.com',
    direccion: 'Mitre 100',
    ciudad: 'Rosario',
    tipo_contacto: 'cliente_final',
    categoria_rol: 'cliente',
    comision_base_porcentaje: 0,
  },
  trabajos: [],
  profesionales: [],
  resumen: {
    totalTrabajos: 2,
    trabajosActivos: 1,
    trabajosFinalizados: 1,
    totalVendido: 100000,
    totalCobrado: 70000,
    saldoPendiente: 30000,
  },
};

describe('buildCliente360ViewModel', () => {
  it('keeps financial summary for authorized users', () => {
    const model = buildCliente360ViewModel(snapshot, true);

    expect(model.resumen).toEqual(snapshot.resumen);
  });

  it('removes financial fields for unauthorized users', () => {
    const model = buildCliente360ViewModel(snapshot, false);

    expect(model.resumen).toEqual({
      totalTrabajos: 2,
      trabajosActivos: 1,
      trabajosFinalizados: 1,
    });
    expect(model.resumen).not.toHaveProperty('totalVendido');
    expect(model.resumen).not.toHaveProperty('totalCobrado');
    expect(model.resumen).not.toHaveProperty('saldoPendiente');
  });
});
