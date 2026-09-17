import type { ContinuidadOperativaEvento, ContinuidadOperativaResumen } from '../types/continuidadOperativa';

export function buildContinuidadOperativaEventos(empresaId: string, trabajoId: string, eventos: ContinuidadOperativaEvento[] = []): ContinuidadOperativaEvento[] {
  return eventos.filter((e) => e.empresa_id === empresaId && e.pedido_id === trabajoId).slice().sort((a, b) => Date.parse(b.creado_at) - Date.parse(a.creado_at));
}

export function buildContinuidadOperativaResumen(empresaId: string, trabajoId: string, eventos: ContinuidadOperativaEvento[] = []): ContinuidadOperativaResumen {
  const scoped = buildContinuidadOperativaEventos(empresaId, trabajoId, eventos);
  const transferencia = scoped.find((e) => e.tipo === 'transferencia');
  return { ultimoResponsableId: transferencia?.responsable_nuevo_id ?? null, ultimaTransferenciaAt: transferencia?.creado_at ?? null, modificaciones: scoped.filter((e) => e.tipo === 'modificacion').length, reingresos: scoped.filter((e) => e.tipo === 'reingreso').length, evidencias: scoped.filter((e) => Boolean(e.evidencia_ref)).length, ultimoEventoAt: scoped[0]?.creado_at ?? null };
}

export function validateTransferenciaEvento(evento: ContinuidadOperativaEvento): string[] {
  const faltantes: string[] = [];
  if (evento.tipo !== 'transferencia') faltantes.push('tipo transferencia');
  if (!evento.empresa_id.trim()) faltantes.push('empresa');
  if (!evento.pedido_id.trim()) faltantes.push('trabajo');
  if (!evento.responsable_nuevo_id?.trim()) faltantes.push('nuevo responsable');
  if (!evento.creado_at.trim() || Number.isNaN(Date.parse(evento.creado_at))) faltantes.push('fecha/hora');
  return faltantes;
}

export function validateReingresoEvento(evento: ContinuidadOperativaEvento): string[] {
  const faltantes: string[] = [];
  if (evento.tipo !== 'reingreso' && evento.tipo !== 'modificacion') faltantes.push('tipo modificación/reingreso');
  if (!evento.empresa_id.trim()) faltantes.push('empresa');
  if (!evento.pedido_id.trim()) faltantes.push('trabajo');
  if (!evento.motivo?.trim()) faltantes.push('motivo');
  if (!evento.creado_at.trim() || Number.isNaN(Date.parse(evento.creado_at))) faltantes.push('fecha/hora');
  return faltantes;
}
