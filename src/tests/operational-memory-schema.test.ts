import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const migration = readFileSync(
  join(process.cwd(), 'migrations', '002_werkos_operational_memory.sql'),
  'utf8'
);

for (const requiredFragment of [
  'CREATE TABLE IF NOT EXISTS trabajo_etapas',
  'CREATE TABLE IF NOT EXISTS relevamientos',
  'CREATE TABLE IF NOT EXISTS relevamiento_items',
  'CREATE TABLE IF NOT EXISTS pagos',
  'CREATE TABLE IF NOT EXISTS pedido_item_historial',
  'ADD COLUMN IF NOT EXISTS profesional_id',
  'ADD COLUMN IF NOT EXISTS profesional_referido_id',
]) {
  assert.ok(
    migration.includes(requiredFragment),
    `La migración operacional debe conservar: ${requiredFragment}`
  );
}

assert.match(migration, /CHECK \(monto > 0\)/);
assert.match(migration, /ON DELETE CASCADE/);

console.log('Operational memory schema contract passed.');
