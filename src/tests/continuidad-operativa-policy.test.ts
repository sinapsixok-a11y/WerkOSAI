import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContinuidadEvent } from '../services/continuidadOperativaPolicyService';
import type { ContinuidadOperativaEvento } from '../types/continuidadOperativa';

const event = (tipo: ContinuidadOperativaEvento['tipo'], extra: Partial<ContinuidadOperativaEvento> = {}): ContinuidadOperativaEvento => ({ id: 'e1', empresa_id: 'empresa-1', pedido_id: 'trabajo-1', tipo, creado_at: '2026-09-10T10:00:00Z', ...extra });

test('continuity policy requires evidence reference for evidence events', () => {
  assert.deepEqual(validateContinuidadEvent('adjuntar_evidencia', event('evidencia')), ['evidencia']);
});

test('continuity policy delegates transfer validation', () => {
  assert.deepEqual(validateContinuidadEvent('transferir', event('transferencia')), ['nuevo responsable']);
});
