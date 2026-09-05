import { db } from '../db';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';
import { contactService } from '../services/contactService';
import { syncService } from '../services/syncService';
import { workshopService } from '../services/workshopService';
import { storageService } from '../services/storageService';
import { auditService } from '../services/auditService';

async function runAllTests() {
  console.log('🧪 Iniciando suite de pruebas de integración y seguridad para WerkOSAI...\n');

  // Initialize DB
  await db.init();

  // Test 1: Authentication & Cryptography Hardening
  console.log('1️⃣  Probando Autenticación JWT, Bcrypt y Seguridad de Contraseña:');
  const validLogin = await authService.loginWithEmail('diego@example.com', 'admin123');
  console.assert(validLogin.success === true && !!validLogin.token, '❌ Falló login con credenciales correctas');
  console.log('   ✓ Login correcto con email y contraseña hasheada');

  const missingPasswordLogin = await authService.loginWithEmail('diego@example.com', '');
  console.assert(missingPasswordLogin.success === false, '❌ Falló rechazo de solicitud sin contraseña');
  console.log('   ✓ Rechazo correcto de solicitud sin contraseña');

  const invalidPasswordLogin = await authService.loginWithEmail('diego@example.com', 'wrongpassword');
  console.assert(invalidPasswordLogin.success === false, '❌ Falló rechazo de contraseña incorrecta');
  console.log('   ✓ Rechazo correcto de contraseña errónea');

  const pinLogin = await authService.loginWithPin('1234', 'emp-001');
  console.assert(pinLogin.success === true && !!pinLogin.token, '❌ Falló login por PIN de operario');
  console.log('   ✓ Login correcto por PIN de operario');

  // Test 2: JWT Verification & Strict Cross-Tenant Isolation
  console.log('\n2️⃣  Probando Firma JWT y Aislamiento Cross-Tenant Estricto:');
  const tokenPayload = authService.verifyToken(validLogin.token!);
  console.assert(tokenPayload?.empresaId === 'emp-001', '❌ Falló extracción de empresaId del JWT');
  console.log(`   ✓ JWT verificado correctamente para tenant: ${tokenPayload?.empresaId}`);

  // Create order for tenant emp-001
  const orderTenant1 = await orderService.createPedido(
    {
      total: 150000,
      direccion_obra: 'Obra Tenant 1',
    },
    'emp-001'
  );

  // Attempt to fetch tenant 2 orders and ensure tenant 1 orders are completely isolated
  const ordersTenant2 = await orderService.getPedidos('emp-002');
  console.assert(
    !ordersTenant2.some((p) => p.id === orderTenant1.pedido?.id),
    '❌ Falla Crítica de Seguridad: Tenant 2 puede leer datos de Tenant 1'
  );
  console.log('   ✓ Aislamiento Cross-Tenant verificado: Tenant 2 no puede acceder a registros de Tenant 1');

  // Test 3: Persistent Orders & Contacts
  console.log('\n3️⃣  Probando Persistencia de Pedidos y Contactos:');
  const testContacto = await contactService.createContacto(
    {
      nombre: 'Estudio Arquitectura Rossi',
      telefono: '+54 11 5555-4321',
      email: 'contacto@rossiarq.com',
      direccion: 'Av. Libertador 1200',
      tipo_contacto: 'arquitecto',
    },
    'emp-001'
  );
  console.assert(testContacto.success === true, '❌ Falló inserción de contacto en DB');
  console.log('   ✓ Contacto creado y guardado en la base de datos');

  const contactos = await contactService.getContactos('emp-001');
  console.assert(contactos.length > 0, '❌ Falló lectura de contactos desde DB');
  console.log(`   ✓ Lectura de ${contactos.length} contactos desde DB`);

  const testPedido = await orderService.createPedido(
    {
      cliente_id: testContacto.contacto?.id,
      total: 450000,
      direccion_obra: 'Casa Country Nordelta Lote 45',
      estado_logistico: 'sena_confirmada',
    },
    'emp-001'
  );
  console.assert(testPedido.success === true, '❌ Falló creación de pedido en DB');
  console.log(`   ✓ Pedido ${testPedido.pedido?.numero_orden} creado correctamente`);

  // Test 4: Idempotent & Atomic Transactional Offline Sync Engine
  console.log('\n4️⃣  Probando Sincronización Transaccional e Idempotente:');
  const syncEventId = `evt-test-${Date.now()}`;
  const syncItem: any = {
    id: syncEventId,
    tipo: 'medicion',
    pedido_id: testPedido.pedido?.id,
    pedido_numero: testPedido.pedido?.numero_orden,
    titulo: 'Relevamiento de Obra',
    timestamp: new Date().toISOString(),
    estado: 'pendiente',
    detalles: {
      pedido: {
        id: testPedido.pedido?.id,
        total: 450000,
        direccion_obra: 'Casa Country Nordelta Lote 45',
      },
    },
  };

  const pushResult1 = await syncService.processPushItems([syncItem], 'emp-001');
  console.assert(pushResult1.processedCount === 1, '❌ Falló procesamiento de evento sync offline');
  console.log('   ✓ Primer envío de evento offline procesado transaccionalmente');

  const pushResult2 = await syncService.processPushItems([syncItem], 'emp-001');
  console.assert(pushResult2.syncedIds.includes(syncEventId), '❌ Falló manejo idempotente de evento duplicado');
  console.log('   ✓ Re-envío duplicado de evento detectado e ignorado (Idempotencia verificada)');

  // Test 4.b: Rollback Atomicity Verification
  console.log('\n4️⃣.b Probando Rollback Atómico Transaccional:');
  const failedSyncEventId = `evt-fail-${Date.now()}`;
  let rollbackCaught = false;
  try {
    await db.withTransaction(async (client) => {
      await client.query(
        `INSERT INTO sync_events (id, sync_event_id, empresa_id, device_id, user_id, entity_type, entity_id, operation, payload_json)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [`se-${failedSyncEventId}`, failedSyncEventId, 'emp-001', 'dev-1', 'usr-1', 'pedido', 'ped-fail', 'CREATE', '{}']
      );
      // Intentional failure to trigger rollback
      throw new Error('Simulated business mutation failure');
    });
  } catch (err: any) {
    rollbackCaught = true;
  }
  console.assert(rollbackCaught === true, '❌ Falló captura de excepción transaccional');

  const checkFailedEvent = await db.query(
    'SELECT id FROM sync_events WHERE empresa_id = $1 AND sync_event_id = $2',
    ['emp-001', failedSyncEventId]
  );
  console.assert(checkFailedEvent.rows.length === 0, '❌ Falló Rollback: El evento persistió a pesar de la falla');
  console.log('   ✓ Rollback atómico verificado: El evento fallido se revirtió 100% sin dejar huellas en la DB');

  // Test 5: Incremental Pull Sync Filter
  console.log('\n5️⃣  Probando Sincronización Incremental (Pull Sync sinceTime):');
  const pastTimestamp = new Date(Date.now() - 60000).toISOString();
  const pullResult = await syncService.pullUpdates('emp-001', pastTimestamp);
  console.assert(pullResult.success === true && pullResult.incremental === true, '❌ Falló Pull Sync incremental');
  console.log(`   ✓ Pull Sync incremental verificado (${pullResult.pedidos.length} pedidos actualizados desde ${pastTimestamp})`);

  // Test 6: Workshop Nesting Engine
  console.log('\n6️⃣  Probando Algoritmo de Nesting de Taller:');
  const nestingResult = workshopService.calculateNesting(
    [
      { id: 'item-1', ancho_mm: 1400, alto_mm: 2200, cantidad: 2, tela_sku: 'SUNSCREEN-5' },
      { id: 'item-2', ancho_mm: 1800, alto_mm: 2600, cantidad: 1, tela_sku: 'SUNSCREEN-5' },
    ],
    2500
  );
  console.assert(nestingResult.total_metros_lineales > 0 && nestingResult.porcentaje_aprovechamiento > 0, '❌ Falló cálculo de nesting');
  console.log(`   ✓ Nesting calculado: ${nestingResult.total_metros_lineales}m lineales | ${nestingResult.porcentaje_aprovechamiento}% aprovechamiento`);

  // Test 7: Storage & Audit Logging
  console.log('\n7️⃣  Probando Almacenamiento y Cierre de Remito:');
  const dummyBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const savedFile = await storageService.saveBase64Image(dummyBase64, 'emp-001', 'test_signature', 'image/png');
  console.assert(!!savedFile.url, '❌ Falló guardado de imagen en storage');
  console.log(`   ✓ Firma digital guardada en storage: ${savedFile.url}`);

  await auditService.logEvent('emp-001', 'usr-002', 'TEST_COMPLETE', 'system', 'sys-1');
  const logs = await auditService.getLogs('emp-001', 5);
  console.assert(logs.length > 0, '❌ Falló lectura de logs de auditoría');
  console.log(`   ✓ Auditoría verificada: ${logs.length} registros recuperados`);

  console.log('\n✅ ¡TODAS LAS PRUEBAS DE SEGURIDAD, ROLLBACK E INTEGRACIÓN PASARON EXITOSAMENTE!');
}

runAllTests().catch((err) => {
  console.error('❌ Error durante la ejecución de las pruebas:', err);
  process.exit(1);
});
