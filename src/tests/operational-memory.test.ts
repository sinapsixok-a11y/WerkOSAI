import assert from 'node:assert/strict';
import { buildOperationalMemoryContext } from '../services/operationalMemoryService';
import type { Contacto, Pedido, PedidoItem } from '../types/werkos';

const cliente: Contacto = {
  id: 'cli-om-1',
  empresa_id: 'emp-om-1',
  nombre: 'Cliente Operativo',
  apellido: '',
  telefono: '',
  email: '',
  direccion: '',
  ciudad: '',
  tipo_contacto: 'cliente_final',
  categoria_rol: 'cliente',
  comision_base_porcentaje: 0,
  activo: true,
};

const otroCliente: Contacto = { ...cliente, id: 'cli-om-foreign', empresa_id: 'emp-foreign' };

const trabajo = {
  id: 'ped-om-1',
  empresa_id: 'emp-om-1',
  cliente_id: cliente.id,
  numero_orden: 'ORD-OM-1',
  total: 100000,
  saldo_pendiente: 70000,
  estado_logistico: 'en_produccion',
  direccion_obra: 'Domicilio operativo',
  cliente: undefined,
  profesional: undefined,
} as unknown as Pedido;

const items = [
  { id: 'item-om-1', pedido_id: trabajo.id, empresa_id: trabajo.empresa_id, ambiente: 'Living' },
  { id: 'item-om-foreign', pedido_id: trabajo.id, empresa_id: 'emp-foreign', ambiente: 'No debe aparecer' },
] as unknown as PedidoItem[];

const context = buildOperationalMemoryContext(
  trabajo,
  [otroCliente, cliente],
  items,
  [
    { id: 'stage-2', empresa_id: 'emp-om-1', pedido_id: trabajo.id, nombre: 'Instalación', orden: 2, estado: 'pendiente' },
    { id: 'stage-1', empresa_id: 'emp-om-1', pedido_id: trabajo.id, nombre: 'Producción', orden: 1, estado: 'en_curso' },
    { id: 'stage-foreign', empresa_id: 'emp-foreign', pedido_id: trabajo.id, nombre: 'No debe aparecer', orden: 0, estado: 'x' },
  ],
  [
    { id: 'pay-2', empresa_id: 'emp-om-1', pedido_id: trabajo.id, monto: 20000, fecha_pago: '2026-01-02' },
    { id: 'pay-1', empresa_id: 'emp-om-1', pedido_id: trabajo.id, monto: 10000, fecha_pago: '2026-01-01' },
    { id: 'pay-foreign', empresa_id: 'emp-foreign', pedido_id: trabajo.id, monto: 90000 },
  ]
);

assert.equal(context.cliente?.id, cliente.id);
assert.equal(context.items.length, 1);
assert.deepEqual(context.etapas.map((e) => e.nombre), ['Producción', 'Instalación']);
assert.equal(context.pagos.length, 2);
assert.equal(context.totalPagado, 30000);
assert.equal(context.saldoCalculado, 70000);

console.log('Operational memory tests passed.');
