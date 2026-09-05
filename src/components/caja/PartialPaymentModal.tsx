import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  DollarSign,
  CheckCircle2,
  Calendar,
  Clock,
  Receipt,
  FileText,
  AlertCircle,
  TrendingDown,
  Building,
  User,
  ShieldCheck,
  Percent,
  Printer,
} from 'lucide-react';
import { Pedido, DestinoPago, MedioPago, TransaccionCaja } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface PartialPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  onPaymentSuccess?: (pedidoId: string, monto: number) => void;
}

export const PartialPaymentModal: React.FC<PartialPaymentModalProps> = ({
  isOpen,
  onClose,
  pedido,
  onPaymentSuccess,
}) => {
  const store = werkosStore.getState();
  const { transacciones, activeOperario, empresa } = store;

  const [monto, setMonto] = useState<string>('');
  const [destino, setDestino] = useState<DestinoPago>('sena');
  const [medioPago, setMedioPago] = useState<MedioPago>('transferencia');
  const [comprobanteNum, setComprobanteNum] = useState<string>('');
  const [bancoOrigen, setBancoOrigen] = useState<string>('');
  const [fechaPago, setFechaPago] = useState<string>('');
  const [notas, setNotas] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showVoucher, setShowVoucher] = useState<TransaccionCaja | null>(null);

  // Set default values when pedido changes or modal opens
  useEffect(() => {
    if (pedido && isOpen) {
      const now = new Date();
      const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setFechaPago(localIso);

      // Default suggested amount: if saldo is half of total or full total
      if (pedido.saldo_pendiente > 0) {
        // If no payments yet, suggest 50% or full saldo
        const prevTxs = transacciones.filter((t) => t.pedido_id === pedido.id);
        if (prevTxs.length === 0) {
          setDestino('sena');
          setMonto(String(Math.round(pedido.total * 0.5)));
        } else {
          setDestino('materiales');
          setMonto(String(pedido.saldo_pendiente));
        }
      } else {
        setMonto('');
      }

      setComprobanteNum(
        medioPago === 'transferencia'
          ? `TRF-${Math.floor(100000 + Math.random() * 900000)}`
          : `REC-${Math.floor(1000 + Math.random() * 9000)}`
      );
      setBancoOrigen('Banco Santander');
      setNotas('');
      setErrorMsg(null);
      setShowVoucher(null);
    }
  }, [pedido, isOpen]);

  if (!isOpen || !pedido) return null;

  // Transactions belonging to this order
  const orderTransacciones = transacciones.filter((t) => t.pedido_id === pedido.id);
  const totalPagado = orderTransacciones.reduce((acc, t) => acc + t.monto, 0);

  const numericMonto = parseFloat(monto) || 0;
  const nuevoSaldo = Math.max(0, pedido.saldo_pendiente - numericMonto);

  const handleQuickAmount = (type: '50_sena' | '25_avance' | '30_avance' | '100_saldo') => {
    setErrorMsg(null);
    if (type === '50_sena') {
      const half = Math.round(pedido.total * 0.5);
      setMonto(String(Math.min(half, pedido.saldo_pendiente)));
      setDestino('sena');
    } else if (type === '25_avance') {
      const val = Math.round(pedido.total * 0.25);
      setMonto(String(Math.min(val, pedido.saldo_pendiente)));
      setDestino('materiales');
    } else if (type === '30_avance') {
      const val = Math.round(pedido.total * 0.3);
      setMonto(String(Math.min(val, pedido.saldo_pendiente)));
      setDestino('materiales');
    } else if (type === '100_saldo') {
      setMonto(String(pedido.saldo_pendiente));
      setDestino(pedido.saldo_pendiente === pedido.total ? 'sena' : 'instalacion');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericMonto <= 0) {
      setErrorMsg('El monto del pago parcial debe ser mayor a $0');
      return;
    }

    if (numericMonto > pedido.saldo_pendiente) {
      const proceed = confirm(
        `El monto ingresado ($${numericMonto.toLocaleString('es-AR')}) supera el saldo pendiente actual ($${pedido.saldo_pendiente.toLocaleString('es-AR')}). ¿Deseas registrarlo de todas formas?`
      );
      if (!proceed) return;
    }

    const newTx = werkosStore.addTransaccion(
      pedido.id,
      numericMonto,
      destino,
      medioPago,
      {
        numero_transferencia: medioPago === 'transferencia' ? comprobanteNum : undefined,
        numero_factura: medioPago === 'efectivo' ? comprobanteNum : undefined,
        banco_origen: bancoOrigen,
        notas: notas.trim() || undefined,
        fecha_personalizada: fechaPago ? new Date(fechaPago).toISOString() : undefined,
      }
    );

    if (onPaymentSuccess) {
      onPaymentSuccess(pedido.id, numericMonto);
    }

    setShowVoucher(newTx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Ingreso de Pago Parcial</h3>
                <span className="text-xs font-mono font-bold bg-white/10 text-emerald-300 px-2 py-0.5 rounded">
                  {pedido.numero_orden}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Cliente: <span className="font-semibold text-white">{pedido.cliente?.nombre}</span> •{' '}
                {pedido.direccion_obra}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* If showing Voucher confirmation */}
        {showVoucher ? (
          <div className="p-6 overflow-y-auto space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-emerald-950">
                ¡Pago Parcial Registrado con Éxito!
              </h4>
              <p className="text-xs text-emerald-800 mt-0.5">
                Se imputó correctamente en caja y se actualizó el saldo de la orden.
              </p>
            </div>

            {/* Printable Receipt Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3.5 font-sans">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h5 className="font-bold text-sm text-slate-900">{empresa.nombre_comercial}</h5>
                  <p className="text-[11px] text-slate-500">CUIT: {empresa.cuit} • Tel: {empresa.telefono}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-indigo-700 block">
                    RECIBO PROVISORIO
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {showVoucher?.creado_at ? new Date(showVoucher.creado_at).toLocaleString('es-AR') : new Date().toLocaleString('es-AR')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">Cliente:</span>
                  <span className="font-bold text-slate-900">{pedido.cliente?.nombre}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Orden de Trabajo:</span>
                  <span className="font-bold font-mono text-slate-900">{pedido.numero_orden}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Destino / Concepto:</span>
                  <span className="font-bold text-slate-900 capitalize">
                    {showVoucher.destino === 'sena'
                      ? 'Seña Anticipo 50%'
                      : showVoucher.destino === 'materiales'
                      ? 'Pago Parcial a Cuenta'
                      : 'Saldo Instalación'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Medio de Pago:</span>
                  <span className="font-bold text-slate-900 capitalize">
                    {showVoucher.medio_pago}
                  </span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total de la Obra:</span>
                  <span className="font-mono font-semibold">${pedido.total.toLocaleString('es-AR')}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-700 text-sm pt-1 border-t border-slate-100">
                  <span>Monto Percibido:</span>
                  <span className="font-mono">${showVoucher.monto.toLocaleString('es-AR')}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
                  <span>Nuevo Saldo Pendiente:</span>
                  <span className="font-mono text-amber-700">
                    ${(pedido.saldo_pendiente).toLocaleString('es-AR')}
                  </span>
                </div>
              </div>

              {showVoucher.datos_comprobante.numero_transferencia && (
                <div className="text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-200">
                  <span className="font-semibold">N° Transf / Comprobante:</span>{' '}
                  {showVoucher.datos_comprobante.numero_transferencia}
                  {showVoucher.datos_comprobante.banco_origen && ` (${showVoucher.datos_comprobante.banco_origen})`}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200">
                <span>Operario receptor: <strong>{showVoucher.creado_by}</strong></span>
                <span>Firma autorizada ✓</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Recibo</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Listo / Finalizar
              </button>
            </div>
          </div>
        ) : (
          /* Form Body */
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
            {/* Financial Status Summary */}
            <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Obra</span>
                <span className="text-sm font-bold font-mono text-slate-900">
                  ${pedido.total.toLocaleString('es-AR')}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Cobrado a la Fecha</span>
                <span className="text-sm font-bold font-mono text-emerald-600">
                  ${totalPagado.toLocaleString('es-AR')}
                </span>
              </div>
              <div className="bg-amber-50/80 p-1 rounded-lg border border-amber-200">
                <span className="text-[10px] uppercase font-bold text-amber-900 block">Saldo Actual</span>
                <span className="text-sm font-bold font-mono text-amber-800">
                  ${pedido.saldo_pendiente.toLocaleString('es-AR')}
                </span>
              </div>
            </div>

            {/* Quick Amount Preset Chips */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Atajos de Monto Parcial:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickAmount('50_sena')}
                  className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-slate-800 font-semibold transition-all cursor-pointer"
                >
                  <span className="block text-[10px] text-slate-500">50% Seña</span>
                  <span className="font-mono font-bold text-xs text-indigo-700">
                    ${Math.round(pedido.total * 0.5).toLocaleString('es-AR')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickAmount('25_avance')}
                  className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-slate-800 font-semibold transition-all cursor-pointer"
                >
                  <span className="block text-[10px] text-slate-500">25% Avance</span>
                  <span className="font-mono font-bold text-xs text-slate-800">
                    ${Math.round(pedido.total * 0.25).toLocaleString('es-AR')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickAmount('30_avance')}
                  className="py-1.5 px-2 text-center rounded-lg border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-slate-800 font-semibold transition-all cursor-pointer"
                >
                  <span className="block text-[10px] text-slate-500">30% Refuerzo</span>
                  <span className="font-mono font-bold text-xs text-slate-800">
                    ${Math.round(pedido.total * 0.3).toLocaleString('es-AR')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickAmount('100_saldo')}
                  className="py-1.5 px-2 text-center rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold transition-all cursor-pointer"
                >
                  <span className="block text-[10px] text-emerald-700">100% Saldo</span>
                  <span className="font-mono font-bold text-xs text-emerald-800">
                    ${pedido.saldo_pendiente.toLocaleString('es-AR')}
                  </span>
                </button>
              </div>
            </div>

            {/* Custom Amount Input & Calculation Preview */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
              <label className="block font-bold text-slate-800">
                Monto del Pago Parcial a Ingresar ($):
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-base font-bold text-slate-400">$</span>
                <input
                  type="number"
                  step="100"
                  min="1"
                  value={monto}
                  onChange={(e) => {
                    setMonto(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="0"
                  className="w-full pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-lg font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              {/* Dynamic result preview */}
              {numericMonto > 0 && (
                <div className="flex items-center justify-between text-xs pt-1 px-1 text-slate-600">
                  <span>Saldo actual (${pedido.saldo_pendiente.toLocaleString('es-AR')}) - Pago (${numericMonto.toLocaleString('es-AR')}):</span>
                  <span className="font-bold text-slate-900">
                    Nuevo Saldo: <span className={nuevoSaldo === 0 ? 'text-emerald-600' : 'text-amber-600'}>
                      ${nuevoSaldo.toLocaleString('es-AR')}
                    </span>
                  </span>
                </div>
              )}
            </div>

            {/* Destino y Medio de Pago */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Destino / Concepto del Pago:
                </label>
                <select
                  value={destino}
                  onChange={(e) => setDestino(e.target.value as DestinoPago)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium text-slate-900"
                >
                  <option value="sena">Seña 50% Anticipo Inicial</option>
                  <option value="materiales">Pago a Cuenta de Materiales / Confección</option>
                  <option value="instalacion">Saldo Final Instalación & Flete</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Medio de Pago:
                </label>
                <select
                  value={medioPago}
                  onChange={(e) => setMedioPago(e.target.value as MedioPago)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium text-slate-900"
                >
                  <option value="transferencia">Transferencia Bancaria (Alias / CBU)</option>
                  <option value="efectivo">Efectivo Mostrador / Cobro en Obra</option>
                  <option value="cheque">eCheq / Cheque al Día o Diferido</option>
                </select>
              </div>
            </div>

            {/* Fecha de Pago & Comprobante */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Fecha y Hora del Cobro:
                </label>
                <input
                  type="datetime-local"
                  value={fechaPago}
                  onChange={(e) => setFechaPago(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  N° Comprobante / Transferencia / Recibo:
                </label>
                <input
                  type="text"
                  value={comprobanteNum}
                  onChange={(e) => setComprobanteNum(e.target.value)}
                  placeholder="Ej: TRF-884920 Banco Galicia"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
                />
              </div>
            </div>

            {/* Banco / Notas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Banco Origen / Cuenta:
                </label>
                <input
                  type="text"
                  value={bancoOrigen}
                  onChange={(e) => setBancoOrigen(e.target.value)}
                  placeholder="Ej: Banco Santander, MercadoPago, etc."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Notas / Observaciones del Cobro:
                </label>
                <input
                  type="text"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Ej: Cobrado por Carlitos en obra"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900"
                />
              </div>
            </div>

            {/* Historial de Pagos Previos en esta Orden */}
            {orderTransacciones.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                  Historial de Pagos Previos ({orderTransacciones.length}):
                </span>
                <div className="space-y-1.5 max-h-28 overflow-y-auto">
                  {orderTransacciones.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <span className="font-bold text-slate-900">${tx.monto.toLocaleString('es-AR')}</span>
                        <span className="text-slate-500 ml-1.5">
                          • {tx.destino} ({tx.medio_pago})
                        </span>
                        <span className="text-slate-400 block text-[10px]">
                          {tx?.creado_at ? new Date(tx.creado_at).toLocaleDateString('es-AR') : 'Reciente'} por {tx?.creado_by || 'Sistema'}
                          {tx?.datos_comprobante?.numero_transferencia ? ` • Ref: ${tx.datos_comprobante.numero_transferencia}` : ''}
                        </span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">
                        Acreditado
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
                <span>Asentar Pago Parcial (${numericMonto.toLocaleString('es-AR')})</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
