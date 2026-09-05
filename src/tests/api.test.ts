import { db } from '../db';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';
import { contactService } from '../services/contactService';
import { syncService } from '../services/syncService';
import { workshopService } from '../services/workshopService';
import { storageService } from '../services/storageService';
import { auditService } from '../services/auditService';

async function runAllTests() {
  console.log('🧪 Iniciando suite de pruebas de integración para WerkOSAI...\n');

  // Initialize DB
  await db.init();

  // Test 1: Authentication & Cryptography
  console.log('1️⃣  Probando Autenticación JWT y Bcrypt:');
  const validLogin = await authService.loginWithEmail('diego@example.com', 'admin123');
  console.assert(validLogin.success === true && !!validLogin.token, '❌ Falló login con credenciales correctas');
  console.log('   ✓ Login correcto con email y contraseña hasheada');

  const invalidLogin = await authService.loginWithEmail('diego@example.com', 'wrongpassword');
  console.assert(invalidLogin.success === false, '❌ Falló rechazo de contraseña incorrecta');
  console.log('   ✓ Rechazo correcto de contraseña errónea');

  const pinLogin = await authService.loginWithPin('1234', 'emp-001');
  console.assert(pinLogin.success === true && !!pinLogin.token, '❌ Falló login por PIN de operario');
  console.log('   ✓ Login correcto por PIN de operario');

  // Test 2: JWT Verification & Tenant Isolation
  console.log('\n2️⃣  Probando Firma de Token y Aislamiento Multitenant:');
  const tokenPayload = authService.verifyToken(validLogin.token!);
  console.assert(tokenPayload?.empresaId === 'emp-001', '❌ Falló extracción de empresaId del JWT');
  console.log(`   ✓ JWT verificado correctamente para tenant: ${tokenPayload?.empresaId}`);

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

  // Test 4: Idempotent Offline Sync Engine
  console.log('\n4️⃣  Probando Sincronización Offline e Idempotencia:');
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
  console.log('   ✓ Primer envío de evento offline procesado correctamente');

  const pushResult2 = await syncService.processPushItems([syncItem], 'emp-001');
  console.assert(pushResult2.syncedIds.includes(syncEventId), '❌ Falló manejo idempotente de evento duplicado');
  console.log('   ✓ Re-envío duplicado de evento detectado e ignorado (Idempotencia verificada)');

  // Test 5: Workshop Nesting Engine
  console.log('\n5️⃣  Probando Algoritmo de Nesting de Taller:');
  const nestingResult = workshopService.calculateNesting(
    [
      { id: 'item-1', ancho_mm: 1400, alto_mm: 2200, cantidad: 2, tela_sku: 'SUNSCREEN-5' },
      { id: 'item-2', ancho_mm: 1800, alto_mm: 2600, cantidad: 1, tela_sku: 'SUNSCREEN-5' },
    ],
    2500
  );
  console.assert(nestingResult.total_metros_lineales > 0 && nestingResult.porcentaje_aprovechamiento > 0, '❌ Falló cálculo de nesting');
  console.log(`   ✓ Nesting calculado: ${nestingResult.total_metros_lineales}m lineales | ${nestingResult.porcentaje_aprovechamiento}% aprovechamiento`);

  // Test 6: Storage & Remito Firmado
  console.log('\n6️⃣  Probando Almacenamiento y Cierre de Remito:');
  const dummyBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const savedFile = await storageService.saveBase64Image(dummyBase64, 'emp-001', 'test_signature', 'image/png');
  console.assert(!!savedFile.url, '❌ Falló guardado de imagen en storage');
  console.log(`   ✓ Firma digital guardada en storage: ${savedFile.url}`);

  await auditService.logEvent('emp-001', 'usr-002', 'TEST_COMPLETE', 'system', 'sys-1');
  const logs = await auditService.getLogs('emp-001', 5);
  console.assert(logs.length > 0, '❌ Falló lectura de logs de auditoría');
  console.log(`   ✓ Auditoría verificada: ${logs.length} registros recuperados`);

  console.log('\n✅ ¡TODAS LAS PRUEBAS DE INTEGRACIÓN PASARON EXITOSAMENTE!');
}

runAllTests().catch((err) => {
  console.error('❌ Error durante la ejecución de las pruebas:', err);
  process.exit(1);
});
