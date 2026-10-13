import type { Trabajo360OperativoSnapshot } from '../types/trabajo360Operativo';
import type { Trabajo360AmbienteGroup } from './trabajo360ItemsService';
import { groupTrabajo360ItemsByAmbiente } from './trabajo360ItemsService';
import { buildTrabajo360ContinuidadSnapshot } from './trabajo360ContinuidadService';
import type { TrabajoOperativoContext } from './operationalMemoryService';

export interface Trabajo360ViewModel {
  id: string;
  numeroOrden: string;
  clienteNombre: string;
  domicilioObra: string;
  estado: string;
  ambientes: Trabajo360AmbienteGroup[];
  etapas: Trabajo360OperativoSnapshot['etapas'];
  pagos: Trabajo360OperativoSnapshot['pagos'];
  totalPagado?: number;
  saldoPendiente?: number;
  continuidad: ReturnType<typeof buildTrabajo360ContinuidadSnapshot>;
}

/**
 * Prepara Trabajo 360 para la UI sin convertir ocultamiento visual en
 * seguridad. Los importes se omiten del modelo cuando el permiso no existe.
 */
export function buildTrabajo360ViewModel(
  snapshot: Trabajo360OperativoSnapshot,
  canViewFinancials: boolean,
): Trabajo360ViewModel {
  const context: TrabajoOperativoContext = {
    trabajo: snapshot.trabajo,
    cliente: snapshot.cliente,
    profesional: snapshot.profesional,
    items: snapshot.items,
    etapas: snapshot.etapas,
    pagos: snapshot.pagos,
    totalPagado: snapshot.totalPagado,
    saldoCalculado: snapshot.saldoCalculado,
  };

  return {
    id: snapshot.trabajo.id,
    numeroOrden: snapshot.trabajo.numero_orden,
    clienteNombre: snapshot.cliente?.nombre || 'Cliente no identificado',
    domicilioObra: snapshot.trabajo.direccion_obra || 'Domicilio no registrado',
    estado: snapshot.trabajo.estado_logistico,
    ambientes: groupTrabajo360ItemsByAmbiente(snapshot.items),
    etapas: snapshot.etapas,
    pagos: canViewFinancials ? snapshot.pagos : [],
    totalPagado: canViewFinancials ? snapshot.totalPagado : undefined,
    saldoPendiente: canViewFinancials ? snapshot.saldoCalculado : undefined,
    continuidad: buildTrabajo360ContinuidadSnapshot(context),
  };
}
