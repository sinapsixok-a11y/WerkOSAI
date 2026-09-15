/**
 * Proyección de continuidad para Trabajo 360°.
 *
 * Mantiene separada la evaluación de continuidad de la presentación y de los
 * permisos. No expone información financiera ni concede acceso adicional.
 */
import type { TrabajoOperativoContext } from './operationalMemoryService';
import { evaluarContinuidadOperativa, type ContinuidadOperativaResult } from './continuidadOperativaService';
import { buildContinuidadOperativaChecklist, type ContinuidadOperativaChecklistItem } from './continuidadOperativaChecklistService';

export interface Trabajo360ContinuidadSnapshot {
  evaluacion: ContinuidadOperativaResult;
  checklist: ContinuidadOperativaChecklistItem[];
}

export function buildTrabajo360ContinuidadSnapshot(
  context: TrabajoOperativoContext,
): Trabajo360ContinuidadSnapshot {
  return {
    evaluacion: evaluarContinuidadOperativa(context),
    checklist: buildContinuidadOperativaChecklist(context),
  };
}
