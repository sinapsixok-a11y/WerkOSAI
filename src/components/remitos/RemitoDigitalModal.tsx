import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  FileCheck,
  CheckCircle2,
  Printer,
  PenTool,
  RotateCcw,
  User,
  DollarSign,
  Calendar,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { Pedido, PedidoItem, RemitoFirmado } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface RemitoDigitalModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  items: PedidoItem[];
}

export const RemitoDigitalModal: React.FC<RemitoDigitalModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
}) => {
  if (!isOpen || !pedido) return null;

  const store = werkosStore.getState();
  const orderItems = items.filter((i) => i.pedido_id === pedido.id);

  // Form states
  const [firmanteNombre, setFirmanteNombre] = useState(
    pedido.remito_firmado?.firmado_por || pedido.cliente?.nombre || ''
  );
  const [firmanteDni, setFirmanteDni] = useState(
    pedido.remito_firmado?.dni || pedido.cliente?.cuit_cuil || ''
  );
  const [saldoCobrado, setSaldoCobrado] = useState<string>(
    pedido.remito_firmado ? String(pedido.remito_firmado.saldo_abonado) : String(pedido.saldo_pendiente)
  );
  const [observaciones, setObservaciones] = useState(
    pedido.remito_firmado?.observaciones || 'Colocación finalizada en conformidad total de funcionamiento y estética.'
  );

  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(!!pedido.remito_firmado?.firma_base64);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const operarioActual = store.activeOperario?.nombre || pedido.instalador_nombre || 'Maximiliano Rossi';
  const numeroRemito = pedido.remito_firmado?.numero_remito || `REM-${pedido.numero_orden.replace('ORD-', '')}`;

  // Canvas setup
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high resolution
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;

    // Draw existing signature if any
    if (pedido.remito_firmado?.firma_base64) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = pedido.remito_firmado.firma_base64;
    }
  }, [isOpen, pedido]);

  // Drawing event handlers (touch & mouse)
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(false);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSaveRemito = () => {
    const canvas = canvasRef.current;
    const firmaDataUrl = hasSignature && canvas ? canvas.toDataURL('image/png') : (pedido.remito_firmado?.firma_base64 || '');

    const nuevoRemito: RemitoFirmado = {
      numero_remito: numeroRemito,
      firma_base64: firmaDataUrl,
      firmado_por: firmanteNombre.trim() || (pedido.cliente?.nombre ?? 'Cliente'),
      dni: firmanteDni.trim() || undefined,
      fecha_hora: new Date().toISOString(),
      saldo_abonado: Number(saldoCobrado) || 0,
      observaciones: observaciones.trim(),
      operario_entrega: operarioActual,
    };

    werkosStore.saveRemitoDigital(pedido.id, nuevoRemito);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Header (hidden in print) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-xl">
              <FileCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>Remito Digital de Instalación & Conformidad de Obra</span>
                <span className="text-xs px-2 py-0.5 bg-emerald-500/30 text-emerald-300 rounded-full font-mono border border-emerald-400/40">
                  {numeroRemito}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Firma en pantalla del cliente receptor • {pedido.cliente?.nombre}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-700"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir</span>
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

        {/* Success toast banner */}
        {savedSuccess && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-bold flex items-center justify-between shrink-0 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>¡Remito guardado y firmado con éxito! Conformidad técnica asentada en el sistema.</span>
            </div>
            <span className="text-[10px] uppercase bg-emerald-700 px-2 py-0.5 rounded">Firma OK</span>
          </div>
        )}

        {/* Remito Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-slate-800 print:p-0 print:space-y-4">
          {/* Header of Remito */}
          <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900">
                  LA CASA DE LAS CORTINAS
                </span>
                <span className="text-[11px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                  REMITO DE ENTREGA & CONFORMIDAD
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Av. Libertador 4890, CABA • CUIT: 30-71829340-8 • Tel: +54 9 11 4829-1029
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm font-black font-mono text-slate-900">{numeroRemito}</div>
              <div className="text-[11px] text-slate-500">
                Fecha: {new Date().toLocaleDateString('es-AR')} {new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} hs
              </div>
            </div>
          </div>

          {/* Client & Installation Data */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Cliente / Titular</span>
              <div className="font-bold text-slate-900 text-sm">{pedido.cliente?.nombre}</div>
              <div className="text-slate-600 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-slate-400" />
                <span>{pedido.direccion_obra}</span>
              </div>
              <div className="text-slate-500 mt-0.5">Tel: {pedido.cliente?.telefono}</div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Datos de Instalación</span>
              <div className="text-slate-800">Orden de Venta: <strong>{pedido.numero_orden}</strong></div>
              <div className="text-slate-800">Instalador Técnico: <strong>{operarioActual}</strong></div>
              <div className="text-slate-800 font-mono mt-1">
                Saldo de Orden: <strong className="text-indigo-900">${pedido.saldo_pendiente.toLocaleString('es-AR')}</strong>
              </div>
            </div>
          </div>

          {/* Installed Items List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Detalle de Cortinas / Toldos Instalados ({orderItems.length} Ambientes):
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">Ambiente</th>
                    <th className="py-2 px-3">Producto & Tela</th>
                    <th className="py-2 px-3">Medidas</th>
                    <th className="py-2 px-3 text-center">Mando</th>
                    <th className="py-2 px-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orderItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-semibold text-slate-900">{item.ambiente}</td>
                      <td className="py-2 px-3 text-slate-600">
                        {item.tipo_producto.toUpperCase()} • {item.detalle_tecnico.tela_sku}
                      </td>
                      <td className="py-2 px-3 font-mono">
                        {item.detalle_tecnico.ancho_mm} × {item.detalle_tecnico.alto_mm} mm
                      </td>
                      <td className="py-2 px-3 text-center uppercase font-mono text-[11px]">
                        {item.detalle_tecnico.lado_mando || 'DER'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> Colocado
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Observaciones & Cobro en Obra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Observaciones de Conformidad / Entrega:
              </label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                placeholder="Detalles sobre la colocación o instrucciones al cliente..."
              />
            </div>

            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 flex flex-col justify-between">
              <div>
                <label className="block text-xs font-bold text-emerald-950 mb-1">
                  💵 Saldo Cobrado al Cliente en Obra ($):
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-slate-400 font-bold text-sm">$</span>
                  <input
                    type="number"
                    value={saldoCobrado}
                    onChange={(e) => setSaldoCobrado(e.target.value)}
                    className="w-full bg-white border border-emerald-300 rounded-lg py-1.5 pl-7 pr-2 font-mono font-bold text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-emerald-800 mt-1">
                Al guardar, se imputará automáticamente este cobro al libro diario de caja y se descontará del saldo del pedido.
              </p>
            </div>
          </div>

          {/* Digital Signature Canvas Section */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 bg-slate-50/80">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-900">
                  Firma Digital del Cliente en Pantalla (Dedo o Stylus):
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearSignature}
                className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpiar Firma</span>
              </button>
            </div>

            {/* Signature Pad */}
            <div className="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-inner h-36 relative touch-none">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-full cursor-crosshair"
              />
              {!hasSignature && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300 font-medium text-xs">
                  Firme aquí con el dedo o mouse para dar conformidad
                </div>
              )}
            </div>

            {/* Signer Data */}
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Aclaración de Nombre y Apellido:
                </label>
                <input
                  type="text"
                  value={firmanteNombre}
                  onChange={(e) => setFirmanteNombre(e.target.value)}
                  placeholder="Nombre de quien recibe"
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  DNI / CUIT del Firmante:
                </label>
                <input
                  type="text"
                  value={firmanteDni}
                  onChange={(e) => setFirmanteDni(e.target.value)}
                  placeholder="DNI del receptor"
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer (hidden in print) */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cerrar
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Remito</span>
            </button>
            <button
              type="button"
              onClick={handleSaveRemito}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-md hover:shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar Remito Firmado</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
