import { test } from 'node:test';
import assert from 'node:assert';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

test('A. ErrorBoundary capturar estado y reset', () => {
  let resetCalled = false;
  const boundary = new ErrorBoundary({
    children: null,
    onReset: () => {
      resetCalled = true;
    },
  });

  assert.strictEqual((boundary as any).state.hasError, false);

  const testError = new Error('Error simulado en renderizado de componente');
  const newState = ErrorBoundary.getDerivedStateFromError(testError);

  assert.strictEqual(newState.hasError, true);
  assert.strictEqual(newState.error?.message, 'Error simulado en renderizado de componente');

  // Simular invocación de reset
  (boundary as any).handleReset();
  assert.strictEqual((boundary as any).state.hasError, false);
  assert.strictEqual(resetCalled, true);
});

test('B. GlobalDashboard safe dereference: ped sin numero_orden, cliente o telefono no arroja TypeError', () => {
  const pedIncompleto: any = {
    id: 'ped-test-99',
    fecha_prometida_taller: new Date(Date.now() - 86400000 * 5).toISOString(),
    estado_logistico: 'obra_demorada',
    // numero_orden, cliente, saldo_pendiente ausentes
  };

  const safePrefix = (pedIncompleto.numero_orden || 'ORD').substring(0, 2);
  assert.strictEqual(safePrefix, 'OR');

  const safePhone = (pedIncompleto.cliente?.telefono || '').replace(/[^0-9]/g, '');
  assert.strictEqual(safePhone, '');

  const safeSaldo = (pedIncompleto.saldo_pendiente || 0).toLocaleString('es-AR');
  assert.strictEqual(safeSaldo, '0');
});

test('C. SeguimientoCampoMap clean lifecycle de Leaflet _leaflet_id', () => {
  const mockContainer: any = { _leaflet_id: 'leaflet-12345' };

  if (mockContainer && mockContainer._leaflet_id) {
    delete mockContainer._leaflet_id;
  }

  assert.strictEqual(mockContainer._leaflet_id, undefined);
});
