export interface Trabajo360HistorialEntry {
  id: string;
  pedido_id: string;
  pedido_item_id?: string | null;
  accion: string;
  motivo?: string;
  entregado_a?: string;
  evidencia_ref?: string;
  usuario_id?: string;
  creado_at: string;
  empresa_id: string;
}

/**
 * Filters item/work history to the current tenant and work. The history is
 * intentionally append-only at this layer: this service only projects data.
 */
export function buildTrabajo360Historial(
  empresaId: string,
  trabajoId: string,
  entries: Trabajo360HistorialEntry[] = [],
): Trabajo360HistorialEntry[] {
  return entries
    .filter((entry) => entry.empresa_id === empresaId && entry.pedido_id === trabajoId)
    .slice()
    .sort((a, b) => Date.parse(b.creado_at) - Date.parse(a.creado_at));
}
