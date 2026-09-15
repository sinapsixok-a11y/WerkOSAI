/**
 * Mide si un Trabajo tiene la información mínima para que otra persona
 * autorizada pueda continuarlo sin depender de conocimiento informal.
 *
 * No decide permisos ni expone información sensible. Solo evalúa completitud
 * operativa a partir del contexto ya cargado.
 */
import type { TrabajoOperativoContext } from './operationalMemoryService';

export interface ContinuidadOperativaResult {
  score: number;
  listo: boolean;
  faltantes: string[];
}

export function evaluarContinuidadOperativa(
  context: TrabajoOperativoContext,
): ContinuidadOperativaResult {
  const faltantes: string[] = [];

  if (!context.cliente) faltantes.push('cliente');
  if (!context.trabajo.direccion_obra?.trim()) faltantes.push('domicilio de obra');
  if (context.items.length === 0) faltantes.push('ítems del trabajo');
  if (context.etapas.length === 0) faltantes.push('etapas operativas');

  const itemsConMedidas = context.items.filter((item) => {
    const detalle = item.detalle_tecnico;
    return Number.isFinite(detalle?.ancho_mm)
      && Number.isFinite(detalle?.alto_mm)
      && detalle.ancho_mm > 0
      && detalle.alto_mm > 0;
  });

  if (context.items.length > 0 && itemsConMedidas.length < context.items.length) {
    faltantes.push('medidas completas de todos los ítems');
  }

  const score = Math.round(((5 - faltantes.length) / 5) * 100);

  return {
    score: Math.max(0, Math.min(100, score)),
    listo: faltantes.length === 0,
    faltantes,
  };
}
