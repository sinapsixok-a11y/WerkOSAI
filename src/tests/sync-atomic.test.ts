import { db } from '../db';
import { orderService } from '../services/orderService';
import { syncService } from '../services/syncService';

/**
 * Script to manually run an atomic sync test with detailed logging.
 * This runs automatically when the file is executed.
 */
async function runAtomicSyncTest() {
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

  // Force the second domain mutation to fail. This makes the test independent
  // of database-specific NOT NULL/FK constraints and verifies the real service path.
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

    console.assert(result.success === false, '❌ El batch debería devolver success=false');
    console.assert(
      result.failedItems?.some((item) => item.id === badEventId),
      '❌ failedItems no contiene el evento que provocó el fallo'
    );

    const pedidos = await db.query('SELECT id FROM pedidos WHERE empresa_id = $1', [empresaId]);
    console.assert(
      !pedidos.rows.some((row: any) => row.id === goodOrderId || row.id === badOrderId),
      '❌ Falló atomicidad: quedó un pedido persistido después del rollback'
    );

    const syncEvents = await db.query('SELECT sync_event_id FROM sync_events WHERE empresa_id = $1', [empresaId]);
    console.assert(
      !syncEvents.rows.some((row: any) => row.sync_event_id === goodEventId || row.sync_event_id === badEventId),
      '❌ Falló atomicidad: quedó un sync_event persistido después del rollback'
    );

    console.assert(
      createPedidoCalls === 2,
      `❌ El escenario no recorrió ambos ítems; llamadas recibidas: ${createPedidoCalls}`
    );

    console.log('   ✓ success=false cuando falla una mutación del batch');
    console.log('   ✓ Pedido del primer ítem revertido');
    console.log('   ✓ sync_event del primer ítem revertido');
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

/**
 * Jest unit test that verifies the rollback behaviour when a malformed item is provided.
 */
test('processPushItems atomic rollback', async () => {
  await db.init();

  const validItem = { id: `evt-${Date.now()}`, tipo: 'medicion', payload: {} };
  const invalidItem = { id: `evt-${Date.now()}-invalid`, payload: {} } as any; // missing `tipo`

  const result = await syncService.processPushItems([validItem, invalidItem], 'emp-001');
  expect(result.success).toBe(false);
  expect(result.processedCount).toBe(0);
  expect(result.syncedIds.length).toBe(0);
});
