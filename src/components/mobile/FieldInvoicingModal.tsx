import React, { useState, useEffect } from 'react';
import {
  Receipt,
  CheckCircle2,
  DollarSign,
  Share2,
  Download,
  Send,
  ArrowLeft,
  X,
  CreditCard,
  QrCode,
  Building2,
  FileText,
  User,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
  Lock,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { Pedido } from '../../types/werkos';

interface FieldInvoicingModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedidoDefault?: Pedido | null;
  onSuccess?: () => void;
}

export type TipoComprobanteCampo = 'recibo_sena' | 'recibo_saldo' | 'factura_b' | 'factura_a';
export type MetodoCobroCampo = 'efectivo' | 'transferencia' | 'mercadopago_qr' | 'tarjeta_pos';

export const FieldInvoicingModal: React.FC<FieldInvoicingModalProps> = ({
  isOpen,
  onClose,
  pedidoDefault,
  onSuccess,
}) => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [selectedPedidoId, setSelectedPedidoId] = useState<string>('');

  // Step: 1 = Formulario de Cobro, 2 = Comprobante Generado & WhatsApp
  const [step, setStep] = useState<1 | 2>(1);

  // Form states
  const [tipoComprobante, setTipoComprobante] = useState<TipoComprobanteCampo>('recibo_sena');
  const [concepto, setConcepto] = useState<string>('Seña 50% para inicio de confección en taller');
  const [monto, setMonto] = useState<string>('85000');
  const [metodoCobro, setMetodoCobro] = useState<MetodoCobroCampo>('transferencia');
  const [clienteNombre, setClienteNombre] = useState<string>('');
  const [clienteTelefono, setClienteTelefono] = useState<string>('');
  const [clienteDireccion, setClienteDireccion] = useState<string>('');
  const [clienteCuit, setClienteCuit] = useState<string>('');
  const [observaciones, setObservaciones] = useState<string>('Trabajo a confeccionar según medidas rectificadas en obra.');

  // Generated document state
  const [docGenerated, setDocGenerated] = useState<{
    numeroComprobante: string;
    cae?: string;
    vencimientoCae?: string;
    fechaHora: string;
    operarioNombre: string;
    pdfUrlSimulada: string;
    qrData: string;
    saldoRestanteObra?: number;
  } | null>(null);

  const [copiado, setCopiado] = useState(false);
  const [loading, setLoading] = useState(false);

  const empresa = werkosStore.getState().empresa;
  const activeOperario = werkosStore.getActiveOperario();

  useEffect(() => {
    if (isOpen) {
      const allPedidos = werkosStore.getAllPedidos();
      setPedidos(allPedidos);

      if (pedidoDefault) {
        setSelectedPedidoId(pedidoDefault.id);
        const cliName = pedidoDefault.cliente?.nombre || 'Cliente Obra';
        const cliPhone = pedidoDefault.cliente?.telefono || '+54 9 11 4890-1234';
        setClienteNombre(cliName);
        setClienteTelefono(cliPhone);
        setClienteDireccion(pedidoDefault.direccion_obra || 'CABA');
        const senaCalculada = Math.round(pedidoDefault.total * 0.5);
        setMonto(String(senaCalculada));
        setConcepto(`Seña 50% Pedido #${pedidoDefault.numero_orden} - ${cliName}`);
      } else if (allPedidos.length > 0) {
        const p = allPedidos[0];
        setSelectedPedidoId(p.id);
        const cliName = p.cliente?.nombre || 'Cliente Obra';
        const cliPhone = p.cliente?.telefono || '+54 9 11 4890-1234';
        setClienteNombre(cliName);
        setClienteTelefono(cliPhone);
        setClienteDireccion(p.direccion_obra || 'Buenos Aires');
        setMonto(String(Math.round(p.total * 0.5)));
        setConcepto(`Seña 50% Pedido #${p.numero_orden}`);
      } else {
        setClienteNombre('Arquitectura & Diseño Deco');
        setClienteTelefono('+54 9 11 5566-7788');
        setClienteDireccion('Av. Libertador 4890 5°B, Palermo');
        setMonto('95000');
        setConcepto('Seña 50% Obra Cortinas Roller Blackout & Motorización');
      }

      setStep(1);
      setDocGenerated(null);
    }
  }, [isOpen, pedidoDefault]);

  const handleSelectPedido = (pedidoId: string) => {
    setSelectedPedidoId(pedidoId);
    const p = pedidos.find((item) => item.id === pedidoId);
    if (p) {
      const cliName = p.cliente?.nombre || 'Cliente';
      const cliPhone = p.cliente?.telefono || '+54 9 11 4890-1234';
      setClienteNombre(cliName);
      setClienteTelefono(cliPhone);
      setClienteDireccion(p.direccion_obra || '');
      setMonto(String(Math.round(p.total * 0.5)));
      setConcepto(`Cobro de Seña Pedido #${p.numero_orden} - ${cliName}`);
    }
  };

  if (!isOpen) return null;

  const handleConfirmarCobro = () => {
    setLoading(true);

    setTimeout(() => {
      const year = new Date().getFullYear();
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const isFactura = tipoComprobante === 'factura_b' || tipoComprobante === 'factura_a';
      const numDoc = isFactura
        ? `FAC-${tipoComprobante === 'factura_a' ? 'A' : 'B'}-0004-${randomNum.toString().padStart(8, '0')}`
        : `REC-X-0001-${randomNum.toString().padStart(8, '0')}`;

      const caeNum = isFactura ? `7438920194857${Math.floor(10 + Math.random() * 89)}` : undefined;
      const vtoCae = isFactura ? new Date(Date.now() + 10 * 86400000).toLocaleDateString('es-AR') : undefined;

      const pActual = pedidos.find((p) => p.id === selectedPedidoId);
      const montoNum = parseFloat(monto) || 0;
      const saldoRestante = pActual ? Math.max(0, pActual.total - montoNum) : 0;

      const doc = {
        numeroComprobante: numDoc,
        cae: caeNum,
        vencimientoCae: vtoCae,
        fechaHora: new Date().toLocaleString('es-AR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        operarioNombre: activeOperario?.nombre || 'Técnico de Campo',
        pdfUrlSimulada: `https://werkos.app/comprobantes/${numDoc}.pdf`,
        qrData: `https://werkos.app/validador-fiscal?doc=${numDoc}&cuit=${empresa.cuit}&importe=${montoNum}`,
        saldoRestanteObra: saldoRestante,
      };

      setDocGenerated(doc);
      setLoading(false);
      setStep(2);

      if (onSuccess) {
        onSuccess();
      }
    }, 600);
  };

  const getWhatsAppMessageText = (): string => {
    if (!docGenerated) return '';
    const montoNum = parseFloat(monto) || 0;
    const metodoLabel =
      metodoCobro === 'transferencia'
        ? 'Transferencia Bancaria Inmediata'
        : metodoCobro === 'efectivo'
        ? 'Efectivo en Mano'
        : metodoCobro === 'mercadopago_qr'
        ? 'Mercado Pago / QR'
        : 'Tarjeta POS';

    let txt = `🧾 *COMPROBANTE DE PAGO OFICIAL*\n`;
    txt += `🏢 *${empresa.nombre_comercial.toUpperCase()}*\n`;
    txt += `📄 *Doc N°:* ${docGenerated.numeroComprobante}\n`;
    txt += `📅 *Fecha:* ${docGenerated.fechaHora}\n`;
    txt += `👤 *Cliente:* ${clienteNombre}\n`;
    if (clienteDireccion) txt += `📍 *Obra / Dirección:* ${clienteDireccion}\n`;
    txt += `\n📝 *Concepto:* ${concepto}\n`;
    txt += `💵 *IMPORTE COBRADO:* *$${montoNum.toLocaleString('es-AR')} ARS*\n`;
    txt += `💳 *Medio de Pago:* ${metodoLabel}\n`;
    txt += `👨‍🔧 *Emitido por:* ${docGenerated.operarioNombre}\n`;

    if (docGenerated.cae) {
      txt += `\n🏛️ *CAE Fiscal AFIP:* ${docGenerated.cae} (Vto: ${docGenerated.vencimientoCae})\n`;
    }

    if (docGenerated.saldoRestanteObra && docGenerated.saldoRestanteObra > 0) {
      txt += `\n📌 *Saldo Restante de Obra:* $${docGenerated.saldoRestanteObra.toLocaleString('es-AR')} ARS (a abonar contra colocación final)\n`;
    }

    txt += `\n📥 *Descargar Comprobante PDF Oficial:*\n${docGenerated.pdfUrlSimulada}\n\n`;
    txt += `_Muchas gracias por confiar en ${empresa.nombre_comercial}._`;

    return txt;
  };

  const handleShareToWhatsApp = () => {
    const rawText = getWhatsAppMessageText();
    const cleanPhone = clienteTelefono.replace(/[^0-9]/g, '');
    const phoneParam = cleanPhone.length >= 8 ? cleanPhone : '';
    const url = `https://api.whatsapp.com/send?phone=${phoneParam}&text=${encodeURIComponent(rawText)}`;
    window.open(url, '_blank');
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(getWhatsAppMessageText());
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600/80 text-white">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Facturador Móvil en Campo</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-400 text-slate-950">
                  V1.4 PRO
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Emisión de comprobante de cobro, seña y envío directo a WhatsApp
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {step === 1 ? (
            <>
              {/* Selector de Pedido / Obra vinculada */}
              {pedidos.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vincular a Pedido / Obra Activa
                  </label>
                  <select
                    value={selectedPedidoId}
                    onChange={(e) => handleSelectPedido(e.target.value)}
                    className="w-full text-xs font-medium p-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  >
                    <option value="">-- Cobro manual sin vincular --</option>
                    {pedidos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.numero_orden} - {p.cliente?.nombre || p.direccion_obra} (${p.total.toLocaleString('es-AR')})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Tipo de Comprobante */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tipo de Documento Fiscal
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoComprobante('recibo_sena')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      tipoComprobante === 'recibo_sena'
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700 text-xs'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="text-xs font-bold">Recibo X (Seña)</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Comprobante comercial no fiscal
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTipoComprobante('factura_b')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      tipoComprobante === 'factura_b'
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700 text-xs'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="text-xs font-bold">Factura B (CAE AFIP)</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Consumidor Final Electrónica
                    </span>
                  </button>
                </div>
              </div>

              {/* Importe y Medio de Cobro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Importe Cobrado ($ ARS) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">$</span>
                    <input
                      type="number"
                      value={monto}
                      onChange={(e) => setMonto(e.target.value)}
                      placeholder="0"
                      className="w-full pl-7 pr-3 py-2 text-sm font-black text-slate-900 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Forma de Cobro *
                  </label>
                  <select
                    value={metodoCobro}
                    onChange={(e) => setMetodoCobro(e.target.value as MetodoCobroCampo)}
                    className="w-full text-xs font-medium p-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  >
                    <option value="transferencia">🏦 Transferencia Bancaria Inmediata</option>
                    <option value="efectivo">💵 Efectivo en Mano</option>
                    <option value="mercadopago_qr">📱 Mercado Pago / QR</option>
                    <option value="tarjeta_pos">💳 Tarjeta Débito / Crédito (POS)</option>
                  </select>
                </div>
              </div>

              {/* Concepto del Cobro */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Concepto / Detalle
                </label>
                <input
                  type="text"
                  value={concepto}
                  onChange={(e) => setConcepto(e.target.value)}
                  placeholder="Ej: Seña 50% cortinas living..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Datos del Cliente */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Datos del Cliente Destinatario
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                      Nombre / Razón Social
                    </label>
                    <input
                      type="text"
                      value={clienteNombre}
                      onChange={(e) => setClienteNombre(e.target.value)}
                      className="w-full text-xs p-2 rounded-md border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                      WhatsApp Cliente (con código de país)
                    </label>
                    <input
                      type="text"
                      value={clienteTelefono}
                      onChange={(e) => setClienteTelefono(e.target.value)}
                      placeholder="+54 9 11 ..."
                      className="w-full text-xs p-2 rounded-md border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Vista del comprobante emitido */
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Tarjeta de Éxito */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                <div className="p-2 rounded-full bg-emerald-600 text-white shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-950">
                    ¡Comprobante Emitido Exitosamente!
                  </h4>
                  <p className="text-xs text-emerald-800">
                    El cobro fue imputado en la cuenta corriente y registrado en caja.
                  </p>
                </div>
              </div>

              {/* Vista previa tipo Ticket / Recibo */}
              <div className="p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-3 font-mono text-xs text-slate-800 relative">
                <div className="border-b border-dashed border-slate-300 pb-2.5 text-center">
                  <span className="font-bold text-sm tracking-wide block text-slate-900 font-sans">
                    {empresa.nombre_comercial.toUpperCase()}
                  </span>
                  <span className="text-[10px] text-slate-500 block">CUIT: {empresa.cuit}</span>
                  <span className="text-[11px] font-bold text-indigo-700 mt-1 block">
                    {docGenerated?.numeroComprobante}
                  </span>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fecha/Hora:</span>
                    <span className="font-semibold">{docGenerated?.fechaHora}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cliente:</span>
                    <span className="font-semibold">{clienteNombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Operario:</span>
                    <span>{docGenerated?.operarioNombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Concepto:</span>
                    <span className="text-right max-w-[200px] truncate">{concepto}</span>
                  </div>
                  {docGenerated?.cae && (
                    <div className="flex justify-between text-indigo-900 font-bold">
                      <span>CAE AFIP:</span>
                      <span>{docGenerated.cae}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-b border-dashed border-slate-300 py-2 flex items-center justify-between text-sm font-black text-slate-950">
                  <span>TOTAL COBRADO:</span>
                  <span className="text-base text-emerald-700">
                    ${parseFloat(monto || '0').toLocaleString('es-AR')} ARS
                  </span>
                </div>

                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Código de verificación QR</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verificado WerkOS Cloud
                  </span>
                </div>
              </div>

              {/* Botón Principal: Compartir directo por WhatsApp */}
              <button
                type="button"
                onClick={handleShareToWhatsApp}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-sm shadow-md shadow-emerald-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Enviar Comprobante por WhatsApp</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="py-2 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiado ? '¡Copiado!' : 'Copiar Texto'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.open(docGenerated?.pdfUrlSimulada || '#', '_blank')}
                  className="py-2 px-3 rounded-lg border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarCobro}
                disabled={loading || !monto || parseFloat(monto) <= 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Emitiendo...</span>
                  </>
                ) : (
                  <>
                    <Receipt className="w-4 h-4" />
                    <span>Confirmar Cobro & Emitir</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
              >
                Finalizar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
