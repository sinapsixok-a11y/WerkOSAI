import { describe, expect, it } from 'vitest';
import { Contacto, Pedido } from '../types/werkos';
import { fetchCliente360Snapshot, Cliente360DataSource } from '../services/cliente360ApiService';

const contacto = (id: string, empresaId: string, nombre: string) =>
  ({
    id,
    empresa_id: empresaId,
    nombre,
    comision_base_porcentaje: 0,
  } as Contacto);

const pedido = (id: string, empresaId: string, clienteId: string) =>
  ({
    id,
    empresa_id: empresaId,
    cliente_id: clienteId,
    total: 100,
    estado: 'pendiente',
    creado_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-02T00:00:00.000Z',
  } as unknown as Pedido);

describe('fetchCliente360Snapshot', () => {
  it('loads tenant-scoped contacts and orders into the existing snapshot builder', async () => {
    const calls: string[] = [];
    const source: Cliente360DataSource = {
      async getContactos(empresaId) {
        calls.push(`contactos:${empresaId}`);
        return [
          contacto('c1', 'e1', 'Ana'),
          contacto('c2', 'e2', 'Otro tenant'),
        ];
      },
      async getPedidos(empresaId) {
        calls.push(`pedidos:${empresaId}`);
        return [
          pedido('p1', 'e1', 'c1'),
          pedido('p2', 'e2', 'c1'),
        ];
      },
    };

    const snapshot = await fetchCliente360Snapshot('e1', 'c1', source);

    expect(calls).toEqual(['contactos:e1', 'pedidos:e1']);
    expect(snapshot.cliente.id).toBe('c1');
    expect(snapshot.trabajos.map((trabajo) => trabajo.id)).toEqual(['p1']);
  });

  it('rejects a client that is not part of the current tenant', async () => {
    const source: Cliente360DataSource = {
      async getContactos() {
        return [contacto('c2', 'e2', 'Otro tenant')];
      },
      async getPedidos() {
        return [];
      },
    };

    await expect(fetchCliente360Snapshot('e1', 'c2', source)).rejects.toThrow(
      'Cliente no encontrado en la empresa actual',
    );
  });

  it('rejects missing identifiers before touching the data source', async () => {
    const source: Cliente360DataSource = {
      async getContactos() {
        throw new Error('should not be called');
      },
      async getPedidos() {
        throw new Error('should not be called');
      },
    };

    await expect(fetchCliente360Snapshot('', 'c1', source)).rejects.toThrow('empresaId es obligatorio');
    await expect(fetchCliente360Snapshot('e1', '', source)).rejects.toThrow('clienteId es obligatorio');
  });
});
