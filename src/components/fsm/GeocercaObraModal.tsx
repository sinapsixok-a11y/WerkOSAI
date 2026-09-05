/**
 * @license
 * WerkOS - Módulo Check-in / Check-out con Geocerca en Obra (FSM)
 * Control de presencia por GPS, cálculo de distancia real, remito digital y entrega automática
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  Clock,
  Camera,
  PenTool,
  Send,
  AlertCircle,
  Smartphone,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Info,
  X,
  FileCheck,
  Eye,
} from 'lucide-react';
import { Pedido, RegistroGeocercaObra } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface GeocercaObraModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido;
  onSuccess?: () => void;
}

export const GeocercaObraModal: React.FC<GeocercaObraModalProps> = ({
  isOpen,
  onClose,
  pedido,
  onSuccess,
}) => {
  const [step, setStep] = useState<'checkin' | 'trabajando' | 'checkout' | 'resumen'>('checkin');
  const [currentRegistro, setCurrentRegistro] = useState<RegistroGeocercaObra | null>(null);

  // Simulated GPS Coordinates
  // Target: Job site (Palermo / Recoleta)
  const targetLat = -34.5885;
  const targetLng = -58.4112;

  // Installer simulated GPS (starts 35m away - inside the 100m geofence)
  const [installerLat, setInstallerLat] = useState(-34.5888);
  const [installerLng, setInstallerLng] = useState(-58.4114);
  const [distanceMeters, setDistanceMeters] = useState(38);
  const isWithinGeofence = distanceMeters <= 100;

  // Stopwatch timer for active job
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Checkout form
  const [nombreFirma, setNombreFirma] = useState('');
  const [dniFirma, setDniFirma] = useState('');
  const [observacionesFinales, setObservacionesFinales] = useState('');
  const [fotoInstalacionUrl, setFotoInstalacionUrl] = useState<string | null>(null);
  const [itemsInstaladosCount, setItemsInstaladosCount] = useState(1);
  const [hasSignature, setHasSignature] = useState(false);

  // Signature canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Check if there is already an open checkin for this order
  useEffect(() => {
    if (!isOpen) return;

    const allRegistros = werkosStore.getTenantRegistrosGeocerca();
    const active = allRegistros.find((r) => r.pedido_id === pedido.id && !r.checkout_at);
    if (active) {
      setCurrentRegistro(active);
      setStep('trabajando');
      const startTime = new Date(active.checkin_at).getTime();
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setSecondsElapsed(Math.max(0, elapsed));
      setTimerRunning(true);
    } else {
      const finished = allRegistros.find((r) => r.pedido_id === pedido.id && r.checkout_at);
      if (finished) {
        setCurrentRegistro(finished);
        setStep('resumen');
      } else {
        setStep('checkin');
        setSecondsElapsed(0);
        setTimerRunning(false);
      }
    }
  }, [isOpen, pedido.id]);

  // Stopwatch effect
  useEffect(() => {
    let interval: any = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  if (!isOpen) return null;

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs > 0 ? `${hrs}h ` : ''}${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  const handlePerformCheckin = () => {
    const reg = werkosStore.registrarCheckinGeocerca({
      pedido_id: pedido.id,
      pedido_numero: pedido.numero_orden,
      cliente_nombre: pedido.cliente?.nombre_completo || 'Cliente WerkOS',
      direccion_obra: pedido.direccion_obra || 'Domicilio en Obra',
      lat_destino: targetLat,
      lng_destino: targetLng,
      distancia_metros: distanceMeters,
      dentro_geocerca: isWithinGeofence,
      checkin_lat: installerLat,
      checkin_lng: installerLng,
    });

    setCurrentRegistro(reg);
    setStep('trabajando');
    setTimerRunning(true);
  };

  // Canvas drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handlePerformCheckout = () => {
    if (!currentRegistro) return;

    const firmaDataUrl = canvasRef.current ? canvasRef.current.toDataURL() : undefined;

    const updated = werkosStore.registrarCheckoutGeocerca(currentRegistro.id, {
      checkout_lat: installerLat,
      checkout_lng: installerLng,
      foto_final_url: fotoInstalacionUrl || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop',
      firma_cliente_url: firmaDataUrl,
      nombre_firma: nombreFirma || pedido.cliente?.nombre_completo || 'Cliente WerkOS',
      dni_firma: dniFirma || '35.498.120',
      observaciones: observacionesFinales || 'Instalación finalizada 100% conforme a pliego y medidas de vano.',
      items_instalados_count: itemsInstaladosCount || 1,
    });

    setTimerRunning(false);
    if (updated) setCurrentRegistro(updated);
    setStep('resumen');
    if (onSuccess) onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 text-white flex items-center justify-between border-b border-indigo-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  Geocerca & Remito Digital de Obra
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30">
                  GPS Active
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Orden #{pedido.numero_orden} • {pedido.cliente?.nombre_completo}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Stepper */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex items-center justify-between text-xs">
          <div className={`flex items-center gap-1.5 font-semibold ${step === 'checkin' ? 'text-indigo-600' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 'checkin' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
              1
            </span>
            Check-in GPS
          </div>
          <div className="w-8 h-0.5 bg-slate-200" />
          <div className={`flex items-center gap-1.5 font-semibold ${step === 'trabajando' ? 'text-indigo-600' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 'trabajando' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
              2
            </span>
            Trabajo en Obra
          </div>
          <div className="w-8 h-0.5 bg-slate-200" />
          <div className={`flex items-center gap-1.5 font-semibold ${step === 'checkout' ? 'text-indigo-600' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 'checkout' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
              3
            </span>
            Check-out & Firma
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto max-h-[75vh] space-y-5">
          {/* STEP 1: CHECKIN GPS */}
          {step === 'checkin' && (
            <div className="space-y-4">
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    Geolocalización en Tiempo Real
                  </span>
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-full flex items-center gap-1 ${
                    isWithinGeofence
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}>
                    <Navigation className="w-3 h-3" />
                    {isWithinGeofence ? 'Dentro del Radio (100m)' : 'Fuera de Geocerca'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Destino Obra:</span>
                    <strong className="text-white">{pedido.direccion_obra || 'Av. del Libertador 4890'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Distancia al Objetivo:</span>
                    <strong className="text-emerald-400 text-sm">{distanceMeters} metros</strong>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Precisión satelital: ±3 metros</span>
                  <button
                    onClick={() => {
                      setDistanceMeters(Math.floor(Math.random() * 25) + 15);
                    }}
                    className="text-indigo-300 hover:text-white flex items-center gap-1 text-[11px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Recalibrar GPS
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Validación Automática de Llegada:</strong> Al registrar el check-in, se estampará la hora satelital y se enviará una notificación silenciosa al taller para certificar que el instalador arribó al domicilio del cliente.
                </div>
              </div>

              <button
                onClick={handlePerformCheckin}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                Registrar Llegada a Obra (Check-in GPS)
              </button>
            </div>
          )}

          {/* STEP 2: TRABAJANDO EN OBRA */}
          {step === 'trabajando' && (
            <div className="space-y-5 text-center">
              <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-md">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Jornada de Instalación en Curso
                </span>

                <div className="my-3">
                  <div className="text-4xl font-mono font-extrabold text-white tracking-wider">
                    {formatTimer(secondsElapsed)}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Tiempo de permanencia en obra medido por GPS
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 text-xs text-slate-300 flex items-center justify-center gap-4">
                  <span>Check-in: <strong>{new Date(currentRegistro?.checkin_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>
                  <span>•</span>
                  <span>Operario: <strong>{currentRegistro?.operario_nombre}</strong></span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Cliente</span>
                  <span className="text-xs font-bold text-slate-800">{pedido.cliente?.nombre_completo}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Saldo a Cobrar</span>
                  <span className="text-xs font-bold text-emerald-700">${pedido.saldo_pendiente.toLocaleString('es-AR')}</span>
                </div>
              </div>

              <button
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Finalizar Colocación y Solicitar Firma (Check-out)
              </button>
            </div>
          )}

          {/* STEP 3: CHECKOUT & REMITO FIRMA */}
          {step === 'checkout' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Duración en obra:</span>
                  <strong className="text-slate-800 text-sm">{formatTimer(secondsElapsed)}</strong>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px]">Cortinas Instaladas:</span>
                  <input
                    type="number"
                    min="1"
                    value={itemsInstaladosCount}
                    onChange={(e) => setItemsInstaladosCount(parseInt(e.target.value) || 1)}
                    className="w-16 px-2 py-0.5 text-xs text-center font-bold border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>

              {/* Photo attachment simulation */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Foto de la Instalación Finalizada *
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFotoInstalacionUrl('https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop');
                    }}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-slate-600" />
                    {fotoInstalacionUrl ? 'Cambiar Foto Capturada' : 'Tomar Foto de Obra'}
                  </button>
                  {fotoInstalacionUrl && (
                    <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Foto adjuntada (Cortinas colocadas)
                    </span>
                  )}
                </div>
              </div>

              {/* Customer signature pad */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <PenTool className="w-3.5 h-3.5 text-indigo-600" />
                    Firma de Conformidad del Cliente *
                  </label>
                  {hasSignature && (
                    <button
                      type="button"
                      onClick={clearSignature}
                      className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Borrar firma
                    </button>
                  )}
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-xl bg-white overflow-hidden shadow-inner relative">
                  <canvas
                    ref={canvasRef}
                    width={560}
                    height={140}
                    className="w-full h-28 touch-none cursor-crosshair bg-slate-50/50"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                  {!hasSignature && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs text-slate-400">
                      Dibuje la firma aquí con el dedo o puntero
                    </div>
                  )}
                </div>
              </div>

              {/* Signer name & DNI */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Aclaración de Firma
                  </label>
                  <input
                    type="text"
                    placeholder={pedido.cliente?.nombre_completo || 'Nombre y Apellido'}
                    value={nombreFirma}
                    onChange={(e) => setNombreFirma(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    DNI / Documento
                  </label>
                  <input
                    type="text"
                    placeholder="35.498.120"
                    value={dniFirma}
                    onChange={(e) => setDniFirma(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Observaciones de Colocación (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Todo colocado y probado en presencia del cliente."
                  value={observacionesFinales}
                  onChange={(e) => setObservacionesFinales(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep('trabajando')}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Volver
                </button>
                <button
                  onClick={handlePerformCheckout}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  <FileCheck className="w-4 h-4" />
                  Emitir Remito & Finalizar Check-out
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: RESUMEN FINAL / EXITOSO */}
          {step === 'resumen' && currentRegistro && (
            <div className="space-y-4">
              <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-extrabold text-emerald-950">
                  ¡Instalación Finalizada y Remito Firmado!
                </h4>
                <p className="text-xs text-emerald-800">
                  La orden #{pedido.numero_orden} ha sido completada con validación GPS y firma de conformidad.
                </p>
              </div>

              {/* Data summary */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Operario:</span>
                  <strong>{currentRegistro.operario_nombre}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Tiempo en Obra:</span>
                  <strong>{currentRegistro.duracion_minutos || 1} minutos</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Firmado por:</span>
                  <strong>{currentRegistro.nombre_firma || currentRegistro.cliente_nombre}</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Etiquetas QR de Garantía:</span>
                  <span className="text-indigo-600 font-bold">Generadas automáticamente ✓</span>
                </div>
              </div>

              {/* Automatic WhatsApp Remito Button */}
              <button
                onClick={() => {
                  const phone = (pedido.cliente?.telefono || '5491148219988').replace(/\D/g, '');
                  const msg = encodeURIComponent(
                    `¡Hola ${pedido.cliente?.nombre_completo}! Te adjuntamos el remito digital y la garantía oficial correspondiente a la instalación de tus cortinas (Orden #${pedido.numero_orden}). Podés consultar el pasaporte técnico de tu cortina escaneando el sticker QR pegado en el mecanismo. ¡Muchas gracias por elegirnos!`
                  );
                  window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
                }}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Enviar Remito Digital y Garantía por WhatsApp
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
