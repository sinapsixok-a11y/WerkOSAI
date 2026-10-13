import type { Contacto, Pedido } from '../types/werkos';
import type { Cliente360Snapshot } from '../types/cliente360';

/**
 * Construye la proyección Cliente 360° a partir de entidades ya existentes.
 *
 * Reglas deliberadas:
 * - Cliente y Trabajo siguen siendo entidades independientes.
 * - Solo se incluyen pedidos del mismo tenant.
 * - Los profesionales se deducen de las relaciones profesionales de los trabajos.
 * - No se inventan estados, fechas, importes ni datos faltantes.
 * - La función es pura para poder probarla sin navegador, DB ni Store.
 */
export function buildCliente360Snapshot(
  cliente: Contacto,
  pedidos: Pedido[],
  contactos: Contacto[] = []
): Cliente360Snapshot {
  const trabajos = pedidos
    .filter((pedido) => pedido.empresa_id === cliente.empresa_id)
    .filter((pedido) => pedido.cliente_id === cliente.id)
    .sort((a, b) => {
      const aDate = Date.parse(a.updated_at || a.creado_at || '');
      const bDate = Date.parse(b.updated_at || b.creado_at || '');
      return bDate - aDate;
    });

  const profesionalesById = new Map<string, Contacto>();

  for (const trabajo of trabajos) {
    if (!trabajo.profesional_id) continue;

    const profesional = trabajo.profesional
      || contactos.find(
        (contacto) =>
          contacto.id === trabajo.profesional_id
          && contacto.empresa_id === cliente.empresa_id,
      );

    if (profesional && profesional.empresa_id === cliente.empresa_id) {
      profesionalesById.set(profesional.id, profesional);
    }
  }

  const totalVendido = trabajos.reduce((sum, trabajo) => sum + safeMoney(trabajo.total), 0);
  const saldoPendiente = trabajos.reduce((sum, trabajo) => sum + safeMoney(trabajo.saldo_pendiente), 0);

  return {
    cliente,
    trabajos,
    profesionales: Array.from(profesionalesById.values()),
    resumen: {
      totalTrabajos: trabajos.length,
      trabajosActivos: trabajos.filter((trabajo) => trabajo.estado_logistico !== 'finalizado').length,
      trabajosFinalizados: trabajos.filter((trabajo) => trabajo.estado_logistico === 'finalizado').length,
      totalVendido,
      totalCobrado: Math.max(0, totalVendido - saldoPendiente),
      saldoPendiente,
    },
  };
}

function safeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
