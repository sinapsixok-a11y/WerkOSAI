import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('Stage 3 migration defines tenant-safe continuity events and evidence', () => {
  const sql = readFileSync(resolve(process.cwd(), 'migrations/003_werkos_continuidad_operativa.sql'), 'utf8');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS continuidad_eventos/i);
  assert.match(sql, /empresa_id VARCHAR\(64\) NOT NULL REFERENCES empresas\(id\)/i);
  assert.match(sql, /pedido_id VARCHAR\(64\) NOT NULL REFERENCES pedidos\(id\)/i);
  assert.match(sql, /responsable_nuevo_id VARCHAR\(64\)/i);
  assert.match(sql, /evidencia_ref TEXT/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS continuidad_evidencias/i);
  assert.match(sql, /CHECK \(tipo IN \('transferencia','modificacion','reingreso','evidencia','nota_operativa'\)\)/i);
  assert.doesNotMatch(sql, /INSERT\s+INTO/i);
});
