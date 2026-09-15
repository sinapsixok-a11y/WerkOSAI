import type { Contacto, Pedido, PedidoItem } from '../types/werkos';
import type { Trabajo360Snapshot } from '../types/trabajo360';

/**
 * Construye el dossier Trabajo 360° usando únicamente entidades existentes.
 * La pertenencia al tenant se valida antes de resolver relaciones.
 */
export function buildTrabajo360Snapshot(
  trabajo: Pedido,
  clientes: Contacto[] = [],
  items: PedidoItem[] = []
): Trabajo360Snapshot {
  const tenantId = trabajo.empresa_id;
  const cliente = trabajo.cliente
    && (!tenantId || trabajo.cliente.empresa_id === tenantId)
    ? trabajo.cliente
    : clientes.find(
        (contacto) =>
          contacto.id === trabajo.cliente_id &&
          (!tenantId || contacto.empresa_id === tenantId)
      ) || null;

  const profesional = trabajo.profesional
    && (!tenantId || trabajo.profesional.empresa_id === tenantId)
    ? trabajo.profesional
    : null;

  const trabajoItems = items.filter((item) => item.pedido_id === trabajo.id);
  const resolvedItems = trabajoItems.length > 0 ? trabajoItems : (trabajo.items || []);

  return {
    trabajo,
    cliente,
    profesional,
    items: resolvedItems,
    resumen: {
      cantidadItems: resolvedItems.length,
      total: safeMoney(trabajo.total),
      saldoPendiente: safeMoney(trabajo.saldo_pendiente),
      estado: trabajo.estado_logistico,
    },
  };
}

function safeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
