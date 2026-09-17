import type { ContinuidadOperativaEvento } from '../types/continuidadOperativa';
import { validateReingresoEvento, validateTransferenciaEvento } from './continuidadOperativaEventosService';

export type ContinuidadPolicyAction = 'transferir' | 'modificar' | 'reingresar' | 'adjuntar_evidencia';

/**
 * Domain policy only. Authentication/authorization remains the API's job.
 * This prevents malformed continuity events but never grants access.
 */
export function validateContinuidadEvent(
  action: ContinuidadPolicyAction,
  evento: ContinuidadOperativaEvento,
): string[] {
  if (action === 'transferir') return validateTransferenciaEvento(evento);
  if (action === 'modificar' || action === 'reingresar') return validateReingresoEvento(evento);

  const faltantes: string[] = [];
  if (evento.tipo !== 'evidencia') faltantes.push('tipo evidencia');
  if (!evento.empresa_id.trim()) faltantes.push('empresa');
  if (!evento.pedido_id.trim()) faltantes.push('trabajo');
  if (!evento.evidencia_ref?.trim()) faltantes.push('evidencia');
  if (!evento.creado_at.trim() || Number.isNaN(Date.parse(evento.creado_at))) faltantes.push('fecha/hora');
  return faltantes;
}
