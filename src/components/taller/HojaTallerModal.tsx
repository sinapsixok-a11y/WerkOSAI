import React, { useState } from 'react';
import {
  X,
  Printer,
  QrCode,
  CheckCircle2,
  Scissors,
  Layers,
  Sparkles,
  AlertCircle,
  PackageCheck,
  RotateCcw,
  Calendar,
  User,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Pedido, PedidoItem } from '../../types/werkos';
import { calculateDespieceCortina, werkosStore } from '../../services/store';

interface HojaTallerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  items: PedidoItem[];
}

export const HojaTallerModal: React.FC<HojaTallerModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
}) => {
  if (!isOpen || !pedido) return null;

  const [qrScannedSuccess, setQrScannedSuccess] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const orderItems = items.filter((i) => i.pedido_id === pedido.id);

  // Trigger simulated or physical QR scan for workshop
  const handleScanBarcodeWorkshop = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      werkosStore.updatePedidoEstado(
        pedido.id,
        'listo_deposito',
        `Verificación de taller completada vía escaneo de Código QR de Orden #${pedido.numero_orden}`
      );
      setQrScannedSuccess(true);
      setTimeout(() => {
        setQrScannedSuccess(false);
      }, 4000);
    }, 800);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Header - No print buttons on paper */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>Hoja de Taller & Despiece de Corte Técnico</span>
                <span className="text-xs px-2 py-0.5 bg-indigo-500/30 text-indigo-300 rounded-full font-mono border border-indigo-400/40">
                  {pedido.numero_orden}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Cliente: <strong>{pedido.cliente?.nombre}</strong> • {orderItems.length} paño(s) a confeccionar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ficha</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status notification if scanned */}
        {qrScannedSuccess && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-bold flex items-center justify-between shrink-0 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>¡Orden verificada con éxito! El pedido ha avanzado a "Listo en Depósito".</span>
            </div>
            <span className="text-[10px] uppercase tracking-wider bg-emerald-700 px-2 py-0.5 rounded">Taller OK</span>
          </div>
        )}

        {/* Printable Technical Workshop Sheet */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-800 print:p-0 print:space-y-4">
          {/* Printable Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  LA CASA DE LAS CORTINAS
                </span>
                <span className="text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                  ORDEN DE PRODUCCIÓN
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Ficha Técnica de Armado, Despiece de Aluminio y Corte de Telas
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-700 mt-2">
                <div><strong>Orden #:</strong> <span className="font-mono">{pedido.numero_orden}</span></div>
                <div><strong>Fecha Emisión:</strong> {pedido?.creado_at ? new Date(pedido.creado_at).toLocaleDateString('es-AR') : new Date().toLocaleDateString('es-AR')}</div>
                <div><strong>Cliente:</strong> {pedido.cliente?.nombre}</div>
                <div><strong>Entrega Prometida:</strong> {pedido.fecha_prometida_taller ? new Date(pedido.fecha_prometida_taller).toLocaleDateString('es-AR') : 'A coordinar'}</div>
                <div><strong>Operario Venta:</strong> {pedido.creado_by_operario}</div>
                <div><strong>Instalador:</strong> {pedido.instalador_nombre || 'Sin asignar'}</div>
              </div>
            </div>

            {/* QR Code Block */}
            <div className="text-center p-2 bg-slate-50 border border-slate-300 rounded-xl">
              <div className="w-24 h-24 bg-white border border-slate-400 p-1 flex items-center justify-center rounded-lg shadow-inner mx-auto mb-1">
                {/* Visual SVG QR representation */}
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
                  <rect width="100" height="100" fill="white" />
                  <path d="M10 10h25v25h-25zM70 10h20v20h-20zM10 70h20v20h-20zM40 10h10v10h-10zM60 10h5v15h-5zM10 40h15v10h-15zM30 30h10v20h-10zM50 30h10v10h-10zM70 40h20v10h-20zM40 60h10v10h-10zM60 60h10v20h-10zM80 60h10v10h-10zM20 60h10v10h-10zM40 80h30v10h-30zM80 80h10v10h-10z" fill="currentColor" />
                  <rect x="15" y="15" width="15" height="15" fill="black" />
                  <rect x="75" y="15" width="10" height="10" fill="black" />
                  <rect x="15" y="75" width="10" height="10" fill="black" />
                </svg>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-600 block">
                {pedido.numero_orden}
              </span>
            </div>
          </div>

          {/* Quick Scan Action in Workshop App (hidden in print) */}
          <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-3 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600 text-white rounded-lg">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-indigo-950">Escanear Orden para Finalizar Confección</h4>
                <p className="text-[11px] text-indigo-800">
                  Al completar el armado de todos los paños, escanea el código para pasar el pedido a <strong>"Listo en Depósito"</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isScanning || pedido.estado_logistico === 'listo_deposito' || pedido.estado_logistico === 'finalizado'}
              onClick={handleScanBarcodeWorkshop}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {isScanning ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  <span>Escaneando...</span>
                </>
              ) : pedido.estado_logistico === 'listo_deposito' || pedido.estado_logistico === 'finalizado' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Ya Verificado en Depósito</span>
                </>
              ) : (
                <>
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Simular Escáner de Taller</span>
                </>
              )}
            </button>
          </div>

          {/* Items Cutting Table */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 border-b border-slate-300 pb-1">
              <Scissors className="w-4 h-4 text-indigo-600" />
              <span>Despiece de Medidas y Especificaciones de Armado ({orderItems.length} Paños)</span>
            </h3>

            <div className="space-y-3">
              {orderItems.map((item, idx) => {
                const despiece = calculateDespieceCortina(item);
                const dt = item.detalle_tecnico;

                return (
                  <div
                    key={item.id}
                    className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-2xs page-break-inside-avoid"
                  >
                    {/* Item Top Bar */}
                    <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-300 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-5 w-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-xs text-slate-900">
                          {item.ambiente}
                        </span>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 bg-slate-200 text-slate-700 rounded">
                          {item.tipo_producto.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs font-mono font-bold text-slate-800">
                        Medida de Luz: {dt.ancho_mm} mm (Ancho) × {dt.alto_mm} mm (Alto)
                      </div>
                    </div>

                    {/* Cutting Grid */}
                    <div className="p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                      {/* 1. Corte de Tubo */}
                      <div className="bg-indigo-50/70 p-2.5 rounded-lg border border-indigo-200">
                        <span className="text-[10px] uppercase font-bold text-indigo-700 block mb-0.5">
                          1. Corte de Tubo (-{despiece.descuento_tubo_mm}mm)
                        </span>
                        <span className="text-base font-black font-mono text-indigo-950 block">
                          {despiece.ancho_tubo_mm} mm
                        </span>
                        <span className="text-[10px] text-indigo-800 font-medium mt-1 block">
                          {despiece.tipo_tubo_sugerido}
                        </span>
                      </div>

                      {/* 2. Corte de Tela */}
                      <div className="bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-200">
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block mb-0.5">
                          2. Corte de Tela (-{despiece.descuento_tela_mm}mm / +{despiece.adicional_alto_tela_mm}mm)
                        </span>
                        <span className="text-base font-black font-mono text-emerald-950 block">
                          {despiece.ancho_tela_mm} × {despiece.alto_tela_mm} mm
                        </span>
                        <span className="text-[10px] text-emerald-800 font-medium mt-1 block truncate" title={dt.tela_sku}>
                          Tela: {dt.tela_sku} {dt.color_tela ? `(${dt.color_tela})` : ''}
                        </span>
                      </div>

                      {/* 3. Zócalo Contrapeso */}
                      <div className="bg-amber-50/70 p-2.5 rounded-lg border border-amber-200">
                        <span className="text-[10px] uppercase font-bold text-amber-700 block mb-0.5">
                          3. Zócalo Contrapeso (-35mm)
                        </span>
                        <span className="text-base font-black font-mono text-amber-950 block">
                          {despiece.largo_zocalo_mm} mm
                        </span>
                        <span className="text-[10px] text-amber-800 font-medium mt-1 block">
                          Zócalo oval de aluminio termolacado
                        </span>
                      </div>

                      {/* 4. Especificaciones de Mando */}
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">
                          4. Mando & Caída
                        </span>
                        <div className="space-y-0.5 text-[11px] text-slate-800 font-medium">
                          <div>• Mando: <strong>{despiece.lado_mando.toUpperCase()}</strong> ({dt.sistema_mando ? dt.sistema_mando.replace(/_/g, ' ') : 'Cadena estándar'})</div>
                          <div>• Caída: <strong>{despiece.caida_tela === 'por_delante' ? 'POR DELANTE' : 'POR DETRÁS (estándar)'}</strong></div>
                          <div>• Cadena: <strong>{despiece.cadena_longitud_mm} mm</strong></div>
                          {dt.tipo_soporte && <div>• Soporte: {dt.tipo_soporte}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Observaciones de Taller */}
                    {dt.observaciones_tecnicas && (
                      <div className="bg-amber-50/40 px-3.5 py-1.5 border-t border-amber-200 text-[11px] text-amber-900 italic">
                        <strong>Nota de armado:</strong> {dt.observaciones_tecnicas}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Checklist & Signatures Area for Printing */}
          <div className="border-t-2 border-slate-900 pt-4 grid grid-cols-3 gap-6 text-xs text-slate-700">
            <div className="border border-slate-300 rounded-lg p-3">
              <span className="font-bold block mb-1">Control de Armado Taller:</span>
              <div className="space-y-1 text-[11px]">
                <label className="flex items-center gap-1.5"><input type="checkbox" className="rounded" /> Tubos y punteras encastradas</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" className="rounded" /> Telas termo-soldadas / cortadas</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" className="rounded" /> Prueba de enrollado y escuadra</label>
              </div>
            </div>

            <div className="border border-slate-300 rounded-lg p-3 text-center flex flex-col justify-between">
              <span className="font-bold block">Firma y Sello del Tallerista:</span>
              <div className="border-b border-slate-400 mt-8 mb-1"></div>
              <span className="text-[10px] text-slate-500">Confección aprobada</span>
            </div>

            <div className="border border-slate-300 rounded-lg p-3 text-center flex flex-col justify-between">
              <span className="font-bold block">Recepción Control de Calidad:</span>
              <div className="border-b border-slate-400 mt-8 mb-1"></div>
              <span className="text-[10px] text-slate-500">Listo para despacho</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <div className="text-xs text-slate-500">
            Imprime esta orden para entregarla en mano al oficial de corte y armado en taller.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ficha</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
