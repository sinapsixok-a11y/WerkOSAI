/**
 * Cliente 360° API adapter.
 *
 * Keeps remote loading separate from the pure snapshot builder so the UI can
 * consume a single, tenant-scoped read model without moving business rules
 * back into components.
 */
import { Contacto, Pedido } from '../types/werkos';
import { apiClient } from './apiClient';
import { buildCliente360Snapshot } from './cliente360Service';

export interface Cliente360DataSource {
  getContactos(empresaId: string): Promise<Contacto[]>;
  getPedidos(empresaId: string): Promise<Pedido[]>;
}

export async function fetchCliente360Snapshot(
  empresaId: string,
  clienteId: string,
  dataSource: Cliente360DataSource = apiClient,
) {
  if (!empresaId.trim()) throw new Error('empresaId es obligatorio');
  if (!clienteId.trim()) throw new Error('clienteId es obligatorio');

  const [contactos, pedidos] = await Promise.all([
    dataSource.getContactos(empresaId),
    dataSource.getPedidos(empresaId),
  ]);

  const cliente = contactos.find(
    (contacto) => contacto.id === clienteId && contacto.empresa_id === empresaId,
  );

  if (!cliente) {
    throw new Error('Cliente no encontrado en la empresa actual');
  }

  return buildCliente360Snapshot(cliente, pedidos, contactos);
}
