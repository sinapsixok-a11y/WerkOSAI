import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildContinuidadOperativaEventos, buildContinuidadOperativaResumen, validateReingresoEvento, validateTransferenciaEvento } from '../services/continuidadOperativaEventosService';
import type { ContinuidadOperativaEvento } from '../types/continuidadOperativa';

const base = (tipo: ContinuidadOperativaEvento['tipo'], extra: Partial<ContinuidadOperativaEvento> = {}): ContinuidadOperativaEvento => ({ id: crypto.randomUUID(), empresa_id: 'e1', pedido_id: 'p1', tipo, creado_at: '2026-09-10T10:00:00Z', ...extra });

test('continuity events remain tenant/work scoped and newest first', () => {
  const events = buildContinuidadOperativaEventos('e1', 'p1', [base('nota_operativa', { id: 'old', creado_at: '2026-09-01T10:00:00Z' }), base('transferencia', { id: 'new', creado_at: '2026-09-02T10:00:00Z', responsable_nuevo_id: 'u2' }), base('evidencia', { id: 'other-tenant', empresa_id: 'e2' })]);
  assert.deepEqual(events.map((e) => e.id), ['new', 'old']);
});

test('continuity summary counts rework and evidence and tracks last transfer', () => {
  const summary = buildContinuidadOperativaResumen('e1', 'p1', [base('transferencia', { responsable_nuevo_id: 'u2' }), base('modificacion'), base('reingreso'), base('evidencia', { evidencia_ref: 'foto://1' })]);
  assert.equal(summary.ultimoResponsableId, 'u2');
  assert.equal(summary.modificaciones, 1);
  assert.equal(summary.reingresos, 1);
  assert.equal(summary.evidencias, 1);
});

test('transfer validates required new responsible and timestamp', () => {
  const errors = validateTransferenciaEvento(base('transferencia', { responsable_nuevo_id: null, creado_at: 'invalid' }));
  assert.deepEqual(errors, ['nuevo responsable', 'fecha/hora']);
});

test('rework validates required reason', () => {
  const errors = validateReingresoEvento(base('reingreso'));
  assert.deepEqual(errors, ['motivo']);
});
