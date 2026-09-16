import type { PedidoItem } from '../types/werkos';

export interface Trabajo360AmbienteGroup {
  ambiente: string;
  items: PedidoItem[];
  medidasCompletas: boolean;
}

/** Agrupa los ítems del trabajo por ambiente sin alterar las entidades originales. */
export function groupTrabajo360ItemsByAmbiente(items: PedidoItem[]): Trabajo360AmbienteGroup[] {
  const groups = new Map<string, PedidoItem[]>();

  for (const item of items) {
    const ambiente = item.ambiente?.trim() || 'Sin ambiente';
    const current = groups.get(ambiente) || [];
    current.push(item);
    groups.set(ambiente, current);
  }

  return Array.from(groups.entries()).map(([ambiente, groupedItems]) => ({
    ambiente,
    items: groupedItems,
    medidasCompletas: groupedItems.every(hasCompleteMeasurements),
  }));
}

function hasCompleteMeasurements(item: PedidoItem): boolean {
  const detalle = item.detalle_tecnico;
  return Number.isFinite(detalle?.ancho_mm)
    && Number.isFinite(detalle?.alto_mm)
    && detalle.ancho_mm > 0
    && detalle.alto_mm > 0;
}
