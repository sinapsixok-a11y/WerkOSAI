/**
 * Trabajo 360° API adapter.
 *
 * Loads the existing order and contact entities through the tenant-scoped API
 * client, then delegates all relationship/summary rules to the pure snapshot
 * builder. No component needs to know how the remote data is assembled.
 */
import type { Contacto, Pedido } from '../types/werkos';
import { apiClient } from './apiClient';
import { buildTrabajo360Snapshot } from './trabajo360Service';

export interface Trabajo360DataSource {
  getContactos(empresaId: string): Promise<Contacto[]>;
  getPedidos(empresaId: string): Promise<Pedido[]>;
}

export async function fetchTrabajo360Snapshot(
  empresaId: string,
  trabajoId: string,
  dataSource: Trabajo360DataSource = apiClient,
) {
  if (!empresaId.trim()) throw new Error('empresaId es obligatorio');
  if (!trabajoId.trim()) throw new Error('trabajoId es obligatorio');

  const [contactos, pedidos] = await Promise.all([
    dataSource.getContactos(empresaId),
    dataSource.getPedidos(empresaId),
  ]);

  const trabajo = pedidos.find(
    (pedido) => pedido.id === trabajoId && pedido.empresa_id === empresaId,
  );

  if (!trabajo) {
    throw new Error('Trabajo no encontrado en la empresa actual');
  }

  return buildTrabajo360Snapshot(trabajo, contactos);
}
