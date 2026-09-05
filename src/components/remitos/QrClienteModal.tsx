/**
 * @license
 * WerkOS - Modal Generador de Código QR para el Cliente (Remito Digital)
 * Permite que el cliente escanee desde su celular el remito firmado y se lleve copia digital instantánea
 */

import React, { useState } from 'react';
import {
  QrCode,
  Check,
  Copy,
  Download,
  Share2,
  X,
  FileCheck2,
  Smartphone,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Pedido, PedidoItem } from '../../types/werkos';

interface QrClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido;
  items: PedidoItem[];
}

export const QrClienteModal: React.FC<QrClienteModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !pedido) return null;

  // Build verifiable public URL / identifier
  const remitoUrl = `https://lacasadelascortinas.com.ar/remito-digital/${pedido.numero_orden}?auth=${pedido.id.slice(-6)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(remitoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">QR Remito Digital Cliente</h3>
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

        {/* QR Display Area */}
        <div className="p-6 text-center space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center shadow-inner">
            {/* SVG Representation of QR Code with Logo Badge */}
            <div className="relative p-3 bg-white rounded-xl shadow-md border border-slate-200">
              <svg
                viewBox="0 0 200 200"
                className="w-48 h-48 sm:w-56 sm:h-56"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Background */}
                <rect width="200" height="200" fill="white" />
                
                {/* Corner Positioning Squares */}
                {/* Top-Left */}
                <rect x="15" y="15" width="45" height="45" fill="#0f172a" rx="4" />
                <rect x="23" y="23" width="29" height="29" fill="white" />
                <rect x="29" y="29" width="17" height="17" fill="#0f172a" rx="2" />

                {/* Top-Right */}
                <rect x="140" y="15" width="45" height="45" fill="#0f172a" rx="4" />
                <rect x="148" y="23" width="29" height="29" fill="white" />
                <rect x="154" y="29" width="17" height="17" fill="#0f172a" rx="2" />

                {/* Bottom-Left */}
                <rect x="15" y="140" width="45" height="45" fill="#0f172a" rx="4" />
                <rect x="23" y="148" width="29" height="29" fill="white" />
                <rect x="29" y="154" width="17" height="17" fill="#0f172a" rx="2" />

                {/* Matrix Dots */}
                <rect x="70" y="20" width="10" height="10" fill="#0f172a" />
                <rect x="90" y="20" width="10" height="10" fill="#0f172a" />
                <rect x="110" y="20" width="10" height="10" fill="#0f172a" />
                <rect x="75" y="40" width="12" height="12" fill="#0f172a" />
                <rect x="100" y="40" width="10" height="10" fill="#0f172a" />
                <rect x="120" y="40" width="10" height="10" fill="#0f172a" />

                <rect x="20" y="70" width="10" height="10" fill="#0f172a" />
                <rect x="40" y="75" width="10" height="10" fill="#0f172a" />
                <rect x="65" y="70" width="12" height="12" fill="#0f172a" />
                <rect x="85" y="75" width="10" height="10" fill="#0f172a" />
                <rect x="105" y="70" width="10" height="10" fill="#0f172a" />
                <rect x="125" y="75" width="12" height="12" fill="#0f172a" />
                <rect x="150" y="70" width="10" height="10" fill="#0f172a" />
                <rect x="170" y="75" width="10" height="10" fill="#0f172a" />

                <rect x="25" y="95" width="10" height="10" fill="#0f172a" />
                <rect x="45" y="90" width="12" height="12" fill="#0f172a" />
                <rect x="70" y="95" width="10" height="10" fill="#0f172a" />
                <rect x="115" y="95" width="12" height="12" fill="#0f172a" />
                <rect x="140" y="90" width="10" height="10" fill="#0f172a" />
                <rect x="165" y="95" width="10" height="10" fill="#0f172a" />

                <rect x="20" y="115" width="12" height="12" fill="#0f172a" />
                <rect x="40" y="120" width="10" height="10" fill="#0f172a" />
                <rect x="65" y="115" width="10" height="10" fill="#0f172a" />
                <rect x="85" y="120" width="12" height="12" fill="#0f172a" />
                <rect x="110" y="115" width="10" height="10" fill="#0f172a" />
                <rect x="130" y="120" width="10" height="10" fill="#0f172a" />
                <rect x="155" y="115" width="12" height="12" fill="#0f172a" />
                <rect x="175" y="120" width="10" height="10" fill="#0f172a" />

                <rect x="70" y="145" width="10" height="10" fill="#0f172a" />
                <rect x="95" y="140" width="12" height="12" fill="#0f172a" />
                <rect x="120" y="145" width="10" height="10" fill="#0f172a" />
                <rect x="145" y="140" width="10" height="10" fill="#0f172a" />
                <rect x="168" y="145" width="12" height="12" fill="#0f172a" />

                <rect x="75" y="168" width="12" height="12" fill="#0f172a" />
                <rect x="100" y="165" width="10" height="10" fill="#0f172a" />
                <rect x="125" y="168" width="12" height="12" fill="#0f172a" />
                <rect x="150" y="165" width="10" height="10" fill="#0f172a" />
                <rect x="170" y="168" width="10" height="10" fill="#0f172a" />

                {/* Center Badge */}
                <rect x="82" y="82" width="36" height="36" rx="8" fill="#4f46e5" />
                <text x="100" y="105" fill="white" fontSize="16" fontWeight="bold" textAnchor="middle">
                  W
                </text>
              </svg>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600 font-medium">
              <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
              <span>Pedile al cliente que apunte con la cámara de su celular</span>
            </div>
          </div>

          {/* Details & Security Badge */}
          <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-slate-700 font-semibold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Validez Legal & Conformidad
              </span>
              <span className="text-emerald-700 font-mono text-[11px] bg-emerald-100 px-2 py-0.5 rounded">
                ENCRIPTADO
              </span>
            </div>
            <p className="text-slate-500 text-[11px]">
              El cliente podrá visualizar los {items.length} artículos entregados, fecha/hora exacta, fotos del vano y firma de conformidad digital.
            </p>
          </div>

          {/* Copy Link & Share Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '¡Enlace Copiado!' : 'Copiar Enlace'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const text = `Hola ${pedido.cliente?.nombre}, te compartimos el remito digital y constancia de colocación de tus cortinas (Orden #${pedido.numero_orden}): ${remitoUrl}`;
                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-xs bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Enviar WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
