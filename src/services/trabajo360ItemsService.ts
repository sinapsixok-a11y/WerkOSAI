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
  const extended = item as PedidoItem & { ancho_mm?: number; alto_mm?: number };
  const ancho = extended.ancho_mm ?? item.detalle_tecnico?.ancho_mm;
  const alto = extended.alto_mm ?? item.detalle_tecnico?.alto_mm;

  return Number.isFinite(ancho) && Number.isFinite(alto) && ancho! > 0 && alto! > 0;
}
