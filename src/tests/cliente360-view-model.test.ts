import { test } from 'node:test';
import assert from 'node:assert/strict';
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

test('buildCliente360ViewModel keeps financial summary for authorized users', () => {
  const model = buildCliente360ViewModel(snapshot, true);

  assert.deepEqual(model.resumen, snapshot.resumen);
});

test('buildCliente360ViewModel removes financial fields for unauthorized users', () => {
  const model = buildCliente360ViewModel(snapshot, false);

  assert.deepEqual(model.resumen, {
    totalTrabajos: 2,
    trabajosActivos: 1,
    trabajosFinalizados: 1,
  });
  assert.equal('totalVendido' in model.resumen, false);
  assert.equal('totalCobrado' in model.resumen, false);
  assert.equal('saldoPendiente' in model.resumen, false);
});
