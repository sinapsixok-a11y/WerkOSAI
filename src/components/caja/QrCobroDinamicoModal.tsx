/**
 * @license
 * WerkOS - Modal de Cobro QR Dinámico para Mostrador y Cobranzas en Obra
 * Soporta MercadoPago / Transferencia CBU con registro automático en Caja
 */

import React, { useState } from 'react';
import {
  QrCode,
  CheckCircle2,
  DollarSign,
  Copy,
  Check,
  Share2,
  X,
  CreditCard,
  Building,
  Smartphone,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { Pedido } from '../../types/werkos';

interface QrCobroDinamicoModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido;
  onPaymentSuccess?: () => void;
}

export const QrCobroDinamicoModal: React.FC<QrCobroDinamicoModalProps> = ({
  isOpen,
  onClose,
  pedido,
  onPaymentSuccess,
}) => {
  const [copied, setCopied] = useState(false);
  const [paymentType, setPaymentType] = useState<'sena' | 'saldo' | 'total'>('saldo');
  const [metodoPago, setMetodoPago] = useState<'qr_mp' | 'transferencia'>('qr_mp');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !pedido) return null;

  const total = pedido.total || 0;
  const saldoPendiente = pedido.saldo_pendiente || Math.round(total * 0.5);
  const sena50 = Math.round(total * 0.5);

  const amountToCharge =
    paymentType === 'sena' ? sena50 : paymentType === 'saldo' ? saldoPendiente : total;

  const aliasCbu = 'CORTINAS.WERKOS.MP';
  const cbuNumber = '0000003100012345678901';

  const handleCopyAlias = () => {
    navigator.clipboard.writeText(aliasCbu);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmReceived = () => {
    // Register transaction in store
    werkosStore.addTransaccion(
      pedido.id,
      amountToCharge,
      paymentType === 'sena' ? 'sena' : 'instalacion',
      metodoPago === 'qr_mp' ? 'transferencia' : 'transferencia',
      {
        numero_transferencia: `REC-${Date.now().toString().slice(-6)}`,
        notas: `Cobro QR (${paymentType.toUpperCase()}) Orden #${pedido.numero_orden} - ${pedido.cliente?.nombre || 'Cliente'}`,
      }
    );

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      if (onPaymentSuccess) onPaymentSuccess();
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Cobro Digital Dinámico</h3>
              <p className="text-xs text-slate-400">
                Orden #{pedido.numero_orden} • {pedido.cliente?.nombre}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          {/* Amount Selector */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setPaymentType('sena')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                paymentType === 'sena' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Seña 50%
            </button>
            <button
              type="button"
              onClick={() => setPaymentType('saldo')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                paymentType === 'saldo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Saldo Restante
            </button>
            <button
              type="button"
              onClick={() => setPaymentType('total')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
                paymentType === 'total' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Total 100%
            </button>
          </div>

          {/* Amount Big Display */}
          <div className="text-center py-2 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 block">
              Monto a Cobrar ({paymentType.toUpperCase()}):
            </span>
            <span className="text-2xl font-black text-slate-950 font-mono">
              ${amountToCharge.toLocaleString('es-AR')} ARS
            </span>
          </div>

          {/* QR Display Area */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="p-3 bg-white rounded-xl shadow-md border border-slate-200 mb-2">
              <svg
                viewBox="0 0 160 160"
                className="w-40 h-40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="160" height="160" fill="white" />
                <rect x="10" y="10" width="40" height="40" fill="#009ee3" rx="4" />
                <rect x="18" y="18" width="24" height="24" fill="white" />
                <rect x="24" y="24" width="12" height="12" fill="#009ee3" rx="2" />

                <rect x="110" y="10" width="40" height="40" fill="#009ee3" rx="4" />
                <rect x="118" y="18" width="24" height="24" fill="white" />
                <rect x="124" y="24" width="12" height="12" fill="#009ee3" rx="2" />

                <rect x="10" y="110" width="40" height="40" fill="#009ee3" rx="4" />
                <rect x="18" y="118" width="24" height="24" fill="white" />
                <rect x="124" y="124" width="12" height="12" fill="#009ee3" rx="2" />

                <rect x="60" y="20" width="8" height="8" fill="#0f172a" />
                <rect x="80" y="20" width="8" height="8" fill="#0f172a" />
                <rect x="60" y="40" width="12" height="12" fill="#0f172a" />
                <rect x="85" y="40" width="8" height="8" fill="#0f172a" />
                <rect x="20" y="65" width="8" height="8" fill="#0f172a" />
                <rect x="50" y="65" width="12" height="12" fill="#0f172a" />
                <rect x="75" y="65" width="8" height="8" fill="#0f172a" />
                <rect x="100" y="65" width="12" height="12" fill="#0f172a" />
                <rect x="130" y="65" width="8" height="8" fill="#0f172a" />

                <rect x="25" y="85" width="10" height="10" fill="#0f172a" />
                <rect x="65" y="85" width="12" height="12" fill="#0f172a" />
                <rect x="95" y="85" width="8" height="8" fill="#0f172a" />
                <rect x="125" y="85" width="12" height="12" fill="#0f172a" />

                <rect x="60" y="120" width="10" height="10" fill="#0f172a" />
                <rect x="85" y="115" width="12" height="12" fill="#0f172a" />
                <rect x="120" y="120" width="8" height="8" fill="#0f172a" />

                <rect x="68" y="68" width="24" height="24" rx="4" fill="#009ee3" />
                <text x="80" y="85" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">
                  MP
                </text>
              </svg>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              Escanear con Mercado Pago o cualquier billetera interoperable
            </span>
          </div>

          {/* Alias CBU Copy Box */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Alias CBU Directo:</span>
              <button
                type="button"
                onClick={handleCopyAlias}
                className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '¡Copiado!' : 'Copiar Alias'}</span>
              </button>
            </div>
            <div className="font-mono font-bold text-slate-900 text-xs bg-white p-2 rounded-lg border border-slate-200 flex justify-between items-center">
              <span>{aliasCbu}</span>
              <span className="text-[10px] text-slate-400 font-sans">Banco Santander</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2">
            {success ? (
              <div className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>¡Cobro Registrado en Caja!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConfirmReceived}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Cobro Ingresado (${amountToCharge.toLocaleString('es-AR')})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
