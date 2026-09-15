import { describe, expect, it } from 'vitest';
import { fetchTrabajo360Snapshot } from '../services/trabajo360ApiService';
import type { Contacto, Pedido } from '../types/werkos';

const makeContacto = (id: string, empresa_id: string): Contacto => ({
  id,
  empresa_id,
  nombre: `Cliente ${id}`,
  apellido: '',
  telefono: '+54 9 341 000-0000',
  email: `${id}@example.com`,
  direccion: 'Domicilio',
  ciudad: 'Rosario',
  tipo_contacto: 'cliente_final',
  categoria_rol: 'cliente',
  comision_base_porcentaje: 0,
  condicion_iva: 'consumidor_final',
  activo: true,
});

const makePedido = (id: string, empresa_id: string, cliente_id: string): Pedido => ({
  id,
  empresa_id,
  numero_orden: id,
  cliente_id,
  estado_logistico: 'pendiente',
  subtotal_materiales: 100,
  subtotal_instalacion: 50,
  total: 150,
  saldo_pendiente: 50,
  direccion_obra: 'Domicilio',
  creado_by: 'user-1',
  creado_at: '2026-09-15T10:00:00.000Z',
  updated_at: '2026-09-15T10:00:00.000Z',
  items: [],
});

describe('fetchTrabajo360Snapshot', () => {
  it('rejects a work that belongs to another tenant', async () => {
    const pedidos = [makePedido('trabajo-otro', 'empresa-b', 'cliente-b')];
    const contactos = [makeContacto('cliente-b', 'empresa-b')];

    await expect(
      fetchTrabajo360Snapshot('empresa-a', 'trabajo-otro', {
        getPedidos: async () => pedidos,
        getContactos: async () => contactos,
      }),
    ).rejects.toThrow('Trabajo no encontrado en la empresa actual');
  });

  it('builds the dossier only from the requested tenant data', async () => {
    const trabajo = makePedido('trabajo-a', 'empresa-a', 'cliente-a');
    const pedidos = [
      trabajo,
      makePedido('trabajo-b', 'empresa-b', 'cliente-b'),
    ];
    const contactos = [
      makeContacto('cliente-a', 'empresa-a'),
      makeContacto('cliente-b', 'empresa-b'),
    ];

    const snapshot = await fetchTrabajo360Snapshot('empresa-a', 'trabajo-a', {
      getPedidos: async () => pedidos,
      getContactos: async () => contactos,
    });

    expect(snapshot.trabajo.id).toBe('trabajo-a');
    expect(snapshot.trabajo.empresa_id).toBe('empresa-a');
    expect(snapshot.cliente?.id).toBe('cliente-a');
    expect(snapshot.cliente?.empresa_id).toBe('empresa-a');
    expect(snapshot.resumen.total).toBe(150);
    expect(snapshot.resumen.saldoPendiente).toBe(50);
  });

  it('requires both tenant and work identifiers', async () => {
    await expect(
      fetchTrabajo360Snapshot('', 'trabajo-a', {
        getPedidos: async () => [],
        getContactos: async () => [],
      }),
    ).rejects.toThrow('empresaId es obligatorio');

    await expect(
      fetchTrabajo360Snapshot('empresa-a', '  ', {
        getPedidos: async () => [],
        getContactos: async () => [],
      }),
    ).rejects.toThrow('trabajoId es obligatorio');
  });
});
