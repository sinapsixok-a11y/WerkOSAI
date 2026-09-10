import assert from 'node:assert/strict';
import { db } from '../db';
import { orderService } from '../services/orderService';
import { syncService } from '../services/syncService';

/**
 * Atomic sync rollback test — deterministic failure injection.
 *
 * Strategy: monkey-patch orderService.createPedido to return { success: false }
 * on its 2nd invocation. Both items use tipo='cambio_estado' with detalles.pedido,
 * so both enter the domain mutation path inside processPushItems.
 *
 * Expected flow:
 *   item A → sync_event A ✓ → createPedido #1 ✓ → syncedIds = [A]
 *   item B → sync_event B ✓ → createPedido #2 → { success: false }
 *           → throw inside processPushItems
 *           → withTransaction catches → ROLLBACK
 *           → outer catch clears syncedIds
 *   result: success=false, processedCount=0, syncedIds=[], failedItems=[A,B]
 *
 * Uses node:assert/strict — any failed assertion throws AssertionError,
 * which is caught by the top-level .catch() and exits with code 1.
 */
async function runAtomicSyncTest(): Promise<void> {
  console.log('🧪 Probando atomicidad real de syncService.processPushItems...\n');
  await db.init();

  const empresaId = 'emp-001';
  const suffix = Date.now();
  const goodOrderId = `sync-atomic-good-${suffix}`;
  const badOrderId = `sync-atomic-bad-${suffix}`;
  const goodEventId = `evt-sync-atomic-good-${suffix}`;
  const badEventId = `evt-sync-atomic-bad-${suffix}`;

  const originalCreatePedido = orderService.createPedido.bind(orderService);
  let createPedidoCalls = 0;

  // Deterministic failure injection: the 2nd createPedido call returns { success: false }.
  // Back in processPushItems, the `if (!res.success)` check throws, triggering full ROLLBACK.
  orderService.createPedido = (async (...args: Parameters<typeof originalCreatePedido>) => {
    createPedidoCalls += 1;
    if (createPedidoCalls === 2) {
      return { success: false, error: 'Fallo de negocio simulado en segundo pedido' };
    }
    return originalCreatePedido(...args);
  }) as typeof orderService.createPedido;

  try {
    const goodItem: any = {
      id: goodEventId,
      tipo: 'cambio_estado',
      pedido_id: goodOrderId,
      pedido_numero: `ORD-ATOMIC-${suffix}-1`,
      detalles: {
        pedido: {
          id: goodOrderId,
          cliente_id: null,
          total: 1000,
          direccion_obra: 'Obra Atomicidad OK',
        },
      },
    };

    const badItem: any = {
      id: badEventId,
      tipo: 'cambio_estado',
      pedido_id: badOrderId,
      pedido_numero: `ORD-ATOMIC-${suffix}-2`,
      detalles: {
        pedido: {
          id: badOrderId,
          cliente_id: null,
          total: 500,
          direccion_obra: 'Obra Atomicidad FAIL',
        },
      },
    };

    const result = await syncService.processPushItems([goodItem, badItem], empresaId, 'tester-atomic');

    // ── Result-level assertions ───────────────────────────────────────
    assert.strictEqual(result.success, false,
      'El batch debería devolver success=false');

    assert.strictEqual(result.processedCount, 0,
      'processedCount debería ser 0 tras rollback');

    assert.strictEqual(result.syncedIds.length, 0,
      'syncedIds debería estar vacío tras rollback');

    assert.ok(
      result.failedItems?.some((item) => item.id === badEventId),
      'failedItems no contiene el evento que provocó el fallo',
    );

    // ── Database-level assertions: nothing persisted ──────────────────
    const pedidos = await db.query(
      'SELECT id FROM pedidos WHERE empresa_id = $1', [empresaId],
    );
    assert.ok(
      !pedidos.rows.some((row: any) => row.id === goodOrderId || row.id === badOrderId),
      'Falló atomicidad: quedó un pedido persistido después del rollback',
    );

    const syncEvents = await db.query(
      'SELECT sync_event_id FROM sync_events WHERE empresa_id = $1', [empresaId],
    );
    assert.ok(
      !syncEvents.rows.some((row: any) =>
        row.sync_event_id === goodEventId || row.sync_event_id === badEventId,
      ),
      'Falló atomicidad: quedó un sync_event persistido después del rollback',
    );

    // ── Verify both items were actually processed (not short-circuited) ─
    assert.strictEqual(createPedidoCalls, 2,
      `El escenario no recorrió ambos ítems; llamadas a createPedido: ${createPedidoCalls}`);

    console.log('   ✓ success=false cuando falla una mutación del batch');
    console.log('   ✓ processedCount=0 tras rollback');
    console.log('   ✓ syncedIds=[] tras rollback');
    console.log('   ✓ Pedido del primer ítem revertido en DB');
    console.log('   ✓ sync_event del primer ítem revertido en DB');
    console.log('   ✓ Evento fallado reportado en failedItems');
    console.log('\n✅ Atomicidad real de processPushItems verificada correctamente.');
  } finally {
    orderService.createPedido = originalCreatePedido;
  }
}

runAtomicSyncTest().catch((err) => {
  console.error('❌ Falló la prueba de atomicidad de syncService:', err);
  process.exit(1);
});
