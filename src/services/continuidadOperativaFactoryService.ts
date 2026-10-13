import type { ContinuidadEventoTipo, ContinuidadOperativaEvento } from '../types/continuidadOperativa';

export interface NewContinuidadEventoInput extends Omit<ContinuidadOperativaEvento, 'id' | 'creado_at'> {
  id?: string;
}

/**
 * Creates a continuity event with the system timestamp. Callers do not supply
 * the event time, preserving an auditable chronology.
 */
export function createContinuidadOperativaEvento(input: NewContinuidadEventoInput): ContinuidadOperativaEvento {
  if (!input.empresa_id.trim()) throw new Error('empresa es obligatoria');
  if (!input.pedido_id.trim()) throw new Error('trabajo es obligatorio');
  if (!input.tipo) throw new Error('tipo de evento es obligatorio');

  return {
    ...input,
    id: input.id?.trim() || crypto.randomUUID(),
    creado_at: new Date().toISOString(),
  };
}

export function createTransferenciaEvento(
  input: Omit<NewContinuidadEventoInput, 'tipo' | 'responsable_nuevo_id'> & { responsable_nuevo_id: string; responsable_anterior_id?: string | null },
): ContinuidadOperativaEvento {
  return createContinuidadOperativaEvento({ ...input, tipo: 'transferencia' });
}

export function createReingresoEvento(
  input: Omit<NewContinuidadEventoInput, 'tipo'>,
  tipo: Extract<ContinuidadEventoTipo, 'reingreso' | 'modificacion'>,
): ContinuidadOperativaEvento {
  return createContinuidadOperativaEvento({ ...input, tipo });
}
