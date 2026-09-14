import assert from 'node:assert/strict';
import { buildTrabajo360Snapshot } from '../services/trabajo360Service';
import type { Contacto, Pedido, PedidoItem } from '../types/werkos';

const cliente: Contacto = {
  id: 'cli-1',
  empresa_id: 'emp-1',
  nombre: 'Cliente',
  apellido: 'Uno',
  telefono: '',
  email: '',
  direccion: '',
  ciudad: '',
  tipo_contacto: 'cliente_final',
  categoria_rol: 'cliente',
  comision_base_porcentaje: 0,
  activo: true,
};

const trabajo = {
  id: 'ped-1',
  empresa_id: 'emp-1',
  cliente_id: 'cli-1',
  numero_orden: 'ORD-1',
  total: 125000,
  saldo_pendiente: 30000,
  estado_logistico: 'en_produccion',
  cliente,
  profesional: null,
} as unknown as Pedido;

const items = [
  { id: 'item-1', pedido_id: 'ped-1', ambiente: 'Living' },
  { id: 'item-2', pedido_id: 'ped-1', ambiente: 'Dormitorio' },
  { id: 'item-foreign', pedido_id: 'ped-foreign', ambiente: 'Otro' },
] as unknown as PedidoItem[];

const snapshot = buildTrabajo360Snapshot(trabajo, [cliente], items);

assert.equal(snapshot.cliente?.id, 'cli-1');
assert.equal(snapshot.items.length, 2);
assert.equal(snapshot.resumen.cantidadItems, 2);
assert.equal(snapshot.resumen.total, 125000);
assert.equal(snapshot.resumen.saldoPendiente, 30000);
assert.equal(snapshot.resumen.estado, 'en_produccion');

const unrelatedCliente = { ...cliente, id: 'cli-2' };
const snapshotWithLookup = buildTrabajo360Snapshot(
  { ...trabajo, cliente: undefined } as unknown as Pedido,
  [unrelatedCliente, cliente],
  []
);
assert.equal(snapshotWithLookup.cliente?.id, 'cli-1');

console.log('Trabajo 360 tests passed.');
