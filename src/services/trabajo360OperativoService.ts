/**
 * Construye la proyección completa de Trabajo 360° a partir de las entidades
 * existentes. La memoria operativa sigue siendo la fuente de cálculo; esta
 * capa compone una vista de lectura para la UI.
 */
import type { Contacto, Pedido, PedidoItem } from '../types/werkos';
import type { Trabajo360OperativoSnapshot } from '../types/trabajo360Operativo';
import {
  buildOperationalMemoryContext,
  type PagoOperativo,
  type TrabajoEtapaOperativa,
} from './operationalMemoryService';
import { buildTrabajo360Snapshot } from './trabajo360Service';

export function buildTrabajo360OperativoSnapshot(
  trabajo: Pedido,
  clientes: Contacto[] = [],
  items: PedidoItem[] = [],
  etapas: TrabajoEtapaOperativa[] = [],
  pagos: PagoOperativo[] = [],
): Trabajo360OperativoSnapshot {
  const base = buildTrabajo360Snapshot(trabajo, clientes, items);
  const context = buildOperationalMemoryContext(trabajo, clientes, items, etapas, pagos);

  const resolvedItems = context.items.length > 0 ? context.items : base.items;

  return {
    ...base,
    cliente: context.cliente,
    profesional: context.profesional,
    items: resolvedItems,
    etapas: context.etapas,
    pagos: context.pagos,
    totalPagado: context.totalPagado,
    saldoCalculado: context.saldoCalculado,
    resumen: {
      ...base.resumen,
      cantidadItems: resolvedItems.length,
      saldoPendiente: context.saldoCalculado,
    },
  };
}
