/**
 * @license
 * WerkOS - Impresión de Etiquetas Térmicas con QR/Código de Barras para Taller
 * Formatos Zebra / Adhesivas 50x30mm y 80x50mm con avance rápido de estación por escaneo
 */

import React, { useState } from 'react';
import {
  Tag,
  Printer,
  QrCode,
  Barcode,
  CheckCircle2,
  Scan,
  X,
  Layers,
  Sparkles,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { Pedido, PedidoItem } from '../../types/werkos';

interface EtiquetasTermicasModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedidoInicial?: Pedido;
}

export const EtiquetasTermicasModal: React.FC<EtiquetasTermicasModalProps> = ({
  isOpen,
  onClose,
  pedidoInicial,
}) => {
  const store = werkosStore.getState();
  const { pedidos, items } = store;

  const [selectedPedidoId, setSelectedPedidoId] = useState<string>(
    pedidoInicial?.id || pedidos[0]?.id || ''
  );
  const [formatoEtiqueta, setFormatoEtiqueta] = useState<'50x30' | '80x50'>('50x30');
  const [selectedItemId, setSelectedItemId] = useState<string>('todos');
  const [scanResult, setScanResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const pedidoActual = pedidos.find((p) => p.id === selectedPedidoId) || pedidos[0];
  const itemsPedido = items.filter((it) => it.pedido_id === pedidoActual?.id);
  const itemsAImprimir =
    selectedItemId === 'todos'
      ? itemsPedido
      : itemsPedido.filter((it) => it.id === selectedItemId);

  const handlePrint = () => {
    window.print();
  };

  const handleSimulateScanAdvance = (item: PedidoItem) => {
    setScanResult(`🎯 Escaneado paño [${item.ambiente}]. Estación avanzada a: LISTO PARA CONTROL DE CALIDAD`);
    setTimeout(() => setScanResult(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Impresión de Etiquetas Térmicas Adhesivas</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500 text-white font-bold">
                  ZEBRA & DWT
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Rotulado para tubos cortados, telas termofusionadas y embalaje final
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir {itemsAImprimir.length} Etiqueta(s)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Seleccionar Orden:
              </label>
              <select
                value={selectedPedidoId}
                onChange={(e) => setSelectedPedidoId(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium text-slate-800"
              >
                {pedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.numero_orden} • {p.cliente?.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Formato Térmico:
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFormatoEtiqueta('50x30')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                    formatoEtiqueta === '50x30'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  50 x 30 mm (Estándar)
                </button>
                <button
                  type="button"
                  onClick={() => setFormatoEtiqueta('80x50')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                    formatoEtiqueta === '80x50'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  80 x 50 mm (Detallado)
                </button>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-500 block">Artículos a rotular</span>
            <span className="font-bold text-slate-900">{itemsAImprimir.length} paño(s)</span>
          </div>
        </div>

        {/* Scan Feedback */}
        {scanResult && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{scanResult}</span>
          </div>
        )}

        {/* Label Preview Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {itemsAImprimir.map((it, idx) => {
              const barcodeValue = `${pedidoActual?.numero_orden || 'ORD'}-${idx + 1}`;
              const qrText = `WERKOS:${pedidoActual?.id}:${it.id}`;

              return (
                <div
                  key={it.id}
                  className="bg-white border-2 border-slate-900 rounded-xl p-4 shadow-md flex flex-col justify-between relative overflow-hidden"
                  style={{
                    minHeight: formatoEtiqueta === '50x30' ? '180px' : '230px',
                  }}
                >
                  {/* Brand Header */}
                  <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2">
                    <div>
                      <span className="font-black text-xs text-slate-950 tracking-wider">
                        LA CASA DE LAS CORTINAS
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        WerkOS • Control de Taller
                      </span>
                    </div>
                    <span className="font-mono font-black text-xs text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                      {pedidoActual?.numero_orden}
                    </span>
                  </div>

                  {/* Body Specs */}
                  <div className="py-2 space-y-1 text-slate-900">
                    <div className="flex items-baseline justify-between">
                      <h4 className="font-bold text-sm truncate max-w-[200px]">
                        {it.ambiente}
                      </h4>
                      <span className="font-mono font-black text-sm bg-slate-900 text-white px-2 py-0.5 rounded">
                        {it.detalle_tecnico.ancho_mm} x {it.detalle_tecnico.alto_mm} mm
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-700 grid grid-cols-2 gap-x-2">
                      <div>
                        <strong>Tela:</strong> {it.detalle_tecnico.tela_sku || 'Sunscreen'}
                      </div>
                      <div>
                        <strong>Tubo:</strong> Ø{it.detalle_tecnico.diametro_tubo_mm || 45} mm
                      </div>
                      <div>
                        <strong>Mando:</strong> {it.detalle_tecnico.lado_mando?.toUpperCase() || 'DER'}
                      </div>
                      <div>
                        <strong>Cliente:</strong> {pedidoActual?.cliente?.nombre || 'Cliente'}
                      </div>
                    </div>
                  </div>

                  {/* Barcode & QR Footer */}
                  <div className="border-t border-dashed border-slate-300 pt-2 flex items-center justify-between">
                    {/* Simulated SVG Barcode */}
                    <div className="flex flex-col items-start">
                      <div className="flex items-center h-7 gap-[2px]">
                        {[
                          3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 4, 2, 3, 1, 2, 4,
                          1, 3, 2,
                        ].map((w, barIdx) => (
                          <div
                            key={barIdx}
                            style={{ width: `${w}px` }}
                            className="bg-black h-full"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[9px] font-bold text-slate-600 tracking-widest">
                        *{barcodeValue}*
                      </span>
                    </div>

                    {/* Quick Scan Advance Button */}
                    <button
                      type="button"
                      onClick={() => handleSimulateScanAdvance(it)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold border border-slate-300 transition-colors"
                      title="Simular escaneo en puesto de taller"
                    >
                      <Scan className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Escanear Estación</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 p-4 border-t border-slate-200 shrink-0 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Compatible con impresoras Zebra ZD220, Brother QL-800 y rollos autoadhesivos térmicos.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
