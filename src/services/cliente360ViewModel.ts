/**
 * Presentation model for Cliente 360°.
 *
 * Keeps sensitive financial visibility outside the component so the UI cannot
 * accidentally render financial totals when the current operator lacks the
 * corresponding permission.
 */
import type { Cliente360Snapshot } from '../types/cliente360';

export interface Cliente360ViewModel {
  cliente: Cliente360Snapshot['cliente'];
  trabajos: Cliente360Snapshot['trabajos'];
  profesionales: Cliente360Snapshot['profesionales'];
  resumen: {
    totalTrabajos: number;
    trabajosActivos: number;
    trabajosFinalizados: number;
    totalVendido?: number;
    totalCobrado?: number;
    saldoPendiente?: number;
  };
}

export function buildCliente360ViewModel(
  snapshot: Cliente360Snapshot,
  canViewFinancials: boolean,
): Cliente360ViewModel {
  return {
    cliente: snapshot.cliente,
    trabajos: snapshot.trabajos,
    profesionales: snapshot.profesionales,
    resumen: canViewFinancials
      ? { ...snapshot.resumen }
      : {
          totalTrabajos: snapshot.resumen.totalTrabajos,
          trabajosActivos: snapshot.resumen.trabajosActivos,
          trabajosFinalizados: snapshot.resumen.trabajosFinalizados,
        },
  };
}
