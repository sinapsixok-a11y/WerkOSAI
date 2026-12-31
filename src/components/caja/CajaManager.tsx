/**
 * @license
 * WerkOS - Vista de Caja & Transacciones (Professional Polish Design Theme)
 */

import React, { useState } from 'react';
import {
  Coins,
  CreditCard,
  CheckCircle2,
  Receipt,
  Building,
  ArrowDownLeft,
  Plus,
  DollarSign,
  TrendingUp,
  FileCheck,
} from 'lucide-react';
import { Pedido, DestinoPago, MedioPago } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface CajaManagerProps {
  initialPedidoId?: string;
  onOpenPinModal: () => void;
}

export const CajaManager: React.FC<CajaManagerProps> = ({
  initialPedidoId,
  onOpenPinModal,
}) => {
  const store = werkosStore.getState();
  const { pedidos, transacciones, activeOperario } = store;

  const [selectedPedidoId, setSelectedPedidoId] = useState<string>(
    initialPedidoId || pedidos[0]?.id || ''
  );
  const [monto, setMonto] = useState<string>('350000');
  const [destino, setDestino] = useState<DestinoPago>('sena');
  const [medioPago, setMedioPago] = useState<MedioPago>('transferencia');
  const [comprobanteNum, setComprobanteNum] = useState<string>('TRF-2026-');
  const [bancoOrigen, setBancoOrigen] = useState<string>('Banco Galicia');
  const [notas, setNotas] = useState<string>('');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const selectedPedido = pedidos.find((p) => p.id === selectedPedidoId);

  const totalRecaudado = transacciones.reduce((acc, t) => acc + t.monto, 0);
  const totalSaldosPendientes = pedidos.reduce((acc, p) => acc + p.saldo_pendiente, 0);

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPedidoId) {
      alert('Por favor selecciona una orden');
      return;
    }

    const numericMonto = parseFloat(monto);
    if (!numericMonto || numericMonto <= 0) {
      alert('Por favor ingresa un monto válido mayor a cero');
      return;
    }

    werkosStore.addTransaccion(
      selectedPedidoId,
      numericMonto,
      destino,
      medioPago,
      {
        numero_transferencia: medioPago === 'transferencia' ? comprobanteNum : undefined,
        numero_factura: medioPago === 'efectivo' ? comprobanteNum : undefined,
        banco_origen: bancoOrigen,
        notas,
      }
    );

    setSuccessToast(`Pago de $${numericMonto.toLocaleString('es-AR')} asentado con éxito`);
    setTimeout(() => setSuccessToast(null), 4000);
    setMonto('');
    setNotas('');
  };

  return (
    <div className="space-y-4">
      {/* Toast */}
      {successToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2 rounded-lg border border-slate-700 shadow-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            Control de Cobranzas & Tesorería
          </span>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 mt-1">
            Caja & Pagos de Obras
          </h1>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Total Recaudado en Cobros</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900">
            ${totalRecaudado.toLocaleString('es-AR')}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
            {transacciones.length} transacciones registradas
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Saldos Pendientes en Calle</span>
            <CreditCard className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-mono font-bold text-rose-600">
            ${totalSaldosPendientes.toLocaleString('es-AR')}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            A cobrar contra entrega/instalación
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Operario en Caja Activo</span>
            <Receipt className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-base font-bold text-slate-900 truncate">
            {activeOperario?.nombre || 'Maximiliano Rossi'}
          </div>
          <span className="text-[11px] text-indigo-600 font-medium mt-1 block capitalize">
            {activeOperario?.rol.replace('_', ' ')} • Firma digital PIN activa
          </span>
        </div>
      </div>

      {/* Main Grid: Form Left, Ledger Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Register Payment Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3.5">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-600" />
            <span>Registrar Nuevo Cobro / Seña</span>
          </h2>

          <form onSubmit={handleSubmitPayment} className="space-y-3 text-xs">
            {/* Pedido Selector */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Orden / Obra a Imputar:
              </label>
              <select
                value={selectedPedidoId}
                onChange={(e) => setSelectedPedidoId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-900"
              >
                {pedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.numero_orden} • {p.cliente?.nombre} (Saldo: ${p.saldo_pendiente.toLocaleString('es-AR')})
                  </option>
                ))}
              </select>
            </div>

            {selectedPedido && (
              <div className="p-2.5 bg-indigo-50/60 border border-indigo-100 rounded-lg text-indigo-900 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Total Obra: ${selectedPedido.total.toLocaleString('es-AR')}</span>
                  <span className="text-rose-700">
                    Saldo: ${selectedPedido.saldo_pendiente.toLocaleString('es-AR')}
                  </span>
                </div>
                <div className="text-[11px] text-indigo-700 truncate">
                  {selectedPedido.direccion_obra}
                </div>
              </div>
            )}

            {/* Monto */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-slate-700">
                  Monto del Pago ($):
                </label>
                {selectedPedido && selectedPedido.saldo_pendiente > 0 && (
                  <span className="text-[11px] text-slate-500">
                    Saldo restante: <strong>${selectedPedido.saldo_pendiente.toLocaleString('es-AR')}</strong>
                  </span>
                )}
              </div>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej: 350000"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-base font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                required
              />

              {/* Atajos de Pagos Parciales */}
              {selectedPedido && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Pagos Parciales:</span>
                  <button
                    type="button"
                    onClick={() => {
                      const half = Math.round(selectedPedido.total * 0.5);
                      setMonto(String(half));
                      setDestino('sena');
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer"
                  >
                    50% Seña (${Math.round(selectedPedido.total * 0.5).toLocaleString('es-AR')})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const p25 = Math.round(selectedPedido.total * 0.25);
                      setMonto(String(p25));
                      setDestino('materiales');
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    25% Anticipo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const p30 = Math.round(selectedPedido.total * 0.3);
                      setMonto(String(p30));
                      setDestino('materiales');
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    30% Avance
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMonto(String(selectedPedido.saldo_pendiente));
                      setDestino('instalacion');
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
                  >
                    100% Saldo Total (${selectedPedido.saldo_pendiente.toLocaleString('es-AR')})
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Destino */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Destino del Pago:
                </label>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value as DestinoPago)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
                >
                  <option value="sena">Seña 50% Anticipo</option>
                  <option value="materiales">Materiales / Telas</option>
                  <option value="instalacion">Instalación y Flete</option>
                </select>
              </div>

              {/* Medio */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Medio de Pago:
                </label>
                <select
                  value={medioPago}
                  onChange={(e) => setMedioPago(e.target.value as MedioPago)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium"
                >
                  <option value="transferencia">Transferencia Bancaria</option>
                  <option value="efectivo">Efectivo Mostrador</option>
                  <option value="echeck">eCheq / Cheque</option>
                  <option value="tarjeta">Tarjeta / Posnet</option>
                </select>
              </div>
            </div>

            {/* Comprobante / Ref */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Comprobante / N° Transacción / Banco:
              </label>
              <input
                type="text"
                value={comprobanteNum}
                onChange={(e) => setComprobanteNum(e.target.value)}
                placeholder="Ej: TRF-77491823 Banco Santander"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
              />
            </div>

            {/* Notas */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Notas / Observaciones de Cobro:
              </label>
              <input
                type="text"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Ej: Seña recibida para dar orden de corte en taller..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-xs transition-colors cursor-pointer"
            >
              Asentar Pago en Caja & Imputar a Obra
            </button>
          </form>
        </div>

        {/* Right Column: Ledger Table */}
        <div className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Libro Mayor de Cobros ({transacciones.length})</span>
            </h2>
            <span className="text-[11px] text-slate-400 font-mono shrink-0">
              Registro de Cobros
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="px-2 py-2">Fecha</th>
                  <th className="px-2 py-2">Orden</th>
                  <th className="px-2 py-2">Medio</th>
                  <th className="px-2 py-2">Destino</th>
                  <th className="px-2 py-2 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transacciones.map((t) => {
                  const p = pedidos.find((item) => item.id === t.pedido_id);
                  return (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5 text-[11px] text-slate-500 whitespace-nowrap">
                        {t?.creado_at ? new Date(t.creado_at).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        }) : 'Reciente'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="font-mono text-indigo-600 font-bold">
                          {p?.numero_orden}
                        </span>
                        <div className="text-[10px] text-slate-500 truncate max-w-[120px]">
                          {p?.cliente?.nombre}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                          {t.medio_pago}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 capitalize text-slate-700 font-medium">
                        {t.destino}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">
                        +${t.monto.toLocaleString('es-AR')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
