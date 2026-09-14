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
  const cliente = trabajo.cliente
    || clientes.find((contacto) => contacto.id === trabajo.cliente_id)
    || null;

  const profesional = trabajo.profesional || null;
  const trabajoItems = items.filter((item) => item.pedido_id === trabajo.id);

  return {
    trabajo,
    cliente,
    profesional,
    items: trabajoItems,
    resumen: {
      cantidadItems: trabajoItems.length,
      total: safeMoney(trabajo.total),
      saldoPendiente: safeMoney(trabajo.saldo_pendiente),
      estado: trabajo.estado_logistico,
    },
  };
}

function safeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
