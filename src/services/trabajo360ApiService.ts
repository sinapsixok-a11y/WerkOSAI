/**
 * Trabajo 360° API adapter.
 *
 * Keeps remote loading separate from the pure snapshot builder so the UI can
 * consume a tenant-scoped work dossier without moving business rules into components.
 */
import type { Contacto, Pedido, PedidoItem } from '../types/werkos';
import { apiClient } from './apiClient';
import { buildTrabajo360Snapshot } from './trabajo360Service';

export interface Trabajo360DataSource {
  getPedidos(empresaId: string): Promise<Pedido[]>;
  getContactos(empresaId: string): Promise<Contacto[]>;
}

export async function fetchTrabajo360Snapshot(
  empresaId: string,
  trabajoId: string,
  dataSource: Trabajo360DataSource = apiClient,
  items: PedidoItem[] = [],
) {
  if (!empresaId.trim()) throw new Error('empresaId es obligatorio');
  if (!trabajoId.trim()) throw new Error('trabajoId es obligatorio');

  const [pedidos, contactos] = await Promise.all([
    dataSource.getPedidos(empresaId),
    dataSource.getContactos(empresaId),
  ]);

  const trabajo = pedidos.find(
    (pedido) => pedido.id === trabajoId && pedido.empresa_id === empresaId,
  );

  if (!trabajo) {
    throw new Error('Trabajo no encontrado en la empresa actual');
  }

  return buildTrabajo360Snapshot(trabajo, contactos, items);
}
