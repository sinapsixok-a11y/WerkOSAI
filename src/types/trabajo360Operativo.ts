/**
 * Proyección operativa ampliada de Trabajo 360°.
 * Agrupa el dossier comercial con la memoria necesaria para continuar una obra.
 */
import type { Trabajo360Snapshot } from './trabajo360';
import type { PagoOperativo, TrabajoEtapaOperativa } from '../services/operationalMemoryService';

export interface Trabajo360OperativoSnapshot extends Trabajo360Snapshot {
  etapas: TrabajoEtapaOperativa[];
  pagos: PagoOperativo[];
  totalPagado: number;
  saldoCalculado: number;
}
