/**
 * Trabajo 360° API adapter.
 *
 * Loads the existing order/customer data from the tenant-scoped API and keeps
 * relationship rules in pure domain services. It does not create local
 * business state or fabricate missing operational information.
 */
import type { Contacto, Pedido } from '../types/werkos';
import { apiClient } from './apiClient';
import { buildTrabajo360OperativoSnapshot } from './trabajo360OperativoService';
import type { PagoOperativo, TrabajoEtapaOperativa } from './operationalMemoryService';

export interface Trabajo360DataSource {
  getContactos(empresaId: string): Promise<Contacto[]>;
  getPedidos(empresaId: string): Promise<Pedido[]>;
}

export interface Trabajo360OperationalDataSource extends Trabajo360DataSource {
  getEtapas?(empresaId: string, trabajoId: string): Promise<TrabajoEtapaOperativa[]>;
  getPagos?(empresaId: string, trabajoId: string): Promise<PagoOperativo[]>;
}

export async function fetchTrabajo360Snapshot(
  empresaId: string,
  trabajoId: string,
  dataSource: Trabajo360OperationalDataSource = apiClient,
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

  if (!trabajo) throw new Error('Trabajo no encontrado en la empresa actual');

  const [etapas, pagos] = await Promise.all([
    dataSource.getEtapas ? dataSource.getEtapas(empresaId, trabajoId) : Promise.resolve([]),
    dataSource.getPagos ? dataSource.getPagos(empresaId, trabajoId) : Promise.resolve([]),
  ]);

  return buildTrabajo360OperativoSnapshot(trabajo, contactos, [], etapas, pagos);
}
