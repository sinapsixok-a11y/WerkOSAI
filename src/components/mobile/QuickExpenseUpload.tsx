import React, { useState, useEffect } from 'react';
import {
  Camera,
  CheckCircle2,
  DollarSign,
  Fuel,
  Gauge,
  MapPin,
  AlertTriangle,
  ShieldCheck,
  Zap,
  ArrowLeft,
  X,
  UploadCloud,
  FileCheck,
  RefreshCw,
} from 'lucide-react';
import { Vehiculo, TipoCombustible, CargaCombustible } from '../../types/fleet';
import { fleetService } from '../../services/fleetService';
import { werkosStore } from '../../services/store';

interface QuickExpenseUploadProps {
  isOpen: boolean;
  onClose: () => void;
  defaultVehiculoId?: string;
  onSuccess?: () => void;
}

export const QuickExpenseUpload: React.FC<QuickExpenseUploadProps> = ({
  isOpen,
  onClose,
  defaultVehiculoId,
  onSuccess,
}) => {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [selectedVehiculoId, setSelectedVehiculoId] = useState<string>('');
  
  // Step flow: 1. Foto Ticket -> 2. Datos Clave (10-second fast flow) -> 3. Confirmación
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Form Fields
  const [fotoUrl, setFotoUrl] = useState<string>('');
  const [montoTotal, setMontoTotal] = useState<string>('38500');
  const [litros, setLitros] = useState<string>('35.0');
  const [odometro, setOdometro] = useState<string>('48650');
  const [tipoCombustible, setTipoCombustible] = useState<TipoCombustible>('nafta_super');
  const [estacionServicio, setEstacionServicio] = useState<string>('YPF Directo Panamericana km 19');
  const [notas, setNotas] = useState<string>('');

  // Anti-Fraud GPS Validation State
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsValidation, setGpsValidation] = useState<{
    validada: boolean;
    lat: number;
    lng: number;
    distanciaEstacionMetros: number;
    alertaFraude: boolean;
    mensaje: string;
  } | null>(null);

  // OCR Auto-fill simulation
  const [ocrDetecting, setOcrDetecting] = useState<boolean>(false);
  const [ocrSuccess, setOcrSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const vehs = fleetService.getVehiculos();
      setVehiculos(vehs);
      
      const defaultVeh = defaultVehiculoId
        ? vehs.find((v) => v.id === defaultVehiculoId) || vehs[0]
        : vehs[0];

      if (defaultVeh) {
        setSelectedVehiculoId(defaultVeh.id);
        setOdometro(String(defaultVeh.odometroKm));
      }

      setCurrentStep(1);
      setFotoUrl('');
      setOcrSuccess(false);

      // Auto check GPS on open
      detectarUbicacionAntiFraude();
    }
  }, [isOpen, defaultVehiculoId]);

  if (!isOpen) return null;

  const detectarUbicacionAntiFraude = () => {
    setGpsLoading(true);

    // Simulación de captura de GPS del dispositivo móvil del técnico
    setTimeout(() => {
      // Coordenadas reales de estación de servicio YPF en cercanías de Munro / Vicente López
      const latActual = -34.5292;
      const lngActual = -58.4895;

      setGpsValidation({
        validada: true,
        lat: latActual,
        lng: lngActual,
        distanciaEstacionMetros: 35, // Estación confirmada a 35 metros
        alertaFraude: false,
        mensaje: 'Ubicación GPS confirmada: En radio de Estación de Servicio YPF (35m de distancia). Carga 100% verificada.',
      });
      setGpsLoading(false);
    }, 600);
  };

  const handleSimulateCameraCapture = () => {
    // Simula captura instantánea de foto de ticket fiscal de combustible
    const mockTicketPhotos = [
      'https://images.unsplash.com/photo-1554415707-9e49017aed81?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=800&auto=format&fit=crop&q=80',
    ];
    const chosen = mockTicketPhotos[Math.floor(Math.random() * mockTicketPhotos.length)];
    setFotoUrl(chosen);

    // Activa OCR IA instantáneo para autocompletar litros, monto y odómetro
    setOcrDetecting(true);
    setTimeout(() => {
      setOcrDetecting(false);
      setOcrSuccess(true);
      setMontoTotal('41800');
      setLitros('38.0');
      setEstacionServicio('YPF Opessa Panamericana km 19');
      
      const v = vehiculos.find((veh) => veh.id === selectedVehiculoId);
      if (v) {
        setOdometro(String(v.odometroKm + Math.floor(Math.random() * 120 + 80)));
      }

      // Avanzar al paso 2
      setCurrentStep(2);
    }, 800);
  };

  const handleGuardarCargaExpress = (e: React.FormEvent) => {
    e.preventDefault();
    const activeOp = werkosStore.getState().activeOperario;
    const v = vehiculos.find((veh) => veh.id === selectedVehiculoId) || vehiculos[0];

    const litrosNum = parseFloat(litros) || 30;
    const montoNum = parseFloat(montoTotal) || 35000;
    const odoNum = parseInt(odometro, 10) || (v?.odometroKm || 40000);

    fleetService.registerFuelCharge({
      empresa_id: werkosStore.getCurrentEmpresaId(),
      vehiculoId: v.id,
      fecha: new Date().toISOString(),
      litros: litrosNum,
      montoTotal: montoNum,
      odometroMomento: odoNum,
      tipoCombustible,
      estacionServicio,
      operarioId: activeOp?.id,
      comprobanteFotoUrl: fotoUrl || undefined,
      notas: `${notas ? notas + ' • ' : ''}Carga Rápida Móvil (10s Flow) con verificación Anti-Fraude GPS.`,
      ubicacionGpsCarga: gpsValidation ? {
        lat: gpsValidation.lat,
        lng: gpsValidation.lng,
        distanciaEstacionMetros: gpsValidation.distanciaEstacionMetros,
        esUbicacionValida: !gpsValidation.alertaFraude,
        alertaFraudePosible: gpsValidation.alertaFraude,
      } : undefined,
    });

    setCurrentStep(3);
    if (onSuccess) onSuccess();

    setTimeout(() => {
      onClose();
    }, 1800);
  };

  const currentVeh = vehiculos.find((v) => v.id === selectedVehiculoId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Móvil */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Fuel className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-white">Rendición Rápida de Combustible</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/30 text-emerald-300">
                  10s Fast
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Foto de ticket con OCR IA y validación de GPS anti-fraude.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* GPS Status Indicator */}
        <div className={`px-4 py-2 text-[11px] flex items-center justify-between border-b ${
          gpsValidation?.validada && !gpsValidation.alertaFraude
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`}>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
            <span className="truncate font-semibold">
              {gpsLoading ? 'Verificando GPS de la unidad...' : (gpsValidation?.mensaje || 'GPS Sincronizado')}
            </span>
          </div>
          <span className="font-mono font-bold text-[10px] shrink-0 bg-white/60 px-1.5 py-0.5 rounded">
            Anti-Fraude OK
          </span>
        </div>

        {/* Body Steps */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* STEP 1: FOTO DEL TICKET */}
          {currentStep === 1 && (
            <div className="space-y-4 text-center">
              <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Unidad en Carga:
                </label>
                <select
                  value={selectedVehiculoId}
                  onChange={(e) => setSelectedVehiculoId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800"
                >
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.patente} • {v.modelo} (Odómetro actual: {v.odometroKm} km)
                    </option>
                  ))}
                </select>
              </div>

              {/* Botón de Captura Cámara */}
              <div
                onClick={handleSimulateCameraCapture}
                className="border-2 border-dashed border-indigo-300 hover:border-indigo-600 bg-indigo-50/50 hover:bg-indigo-50/80 rounded-2xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group"
              >
                <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                  <Camera className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Tomar Foto del Ticket Fiscal
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    El sistema detectará automáticamente monto, litros y estación con IA
                  </p>
                </div>
              </div>

              {ocrDetecting && (
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-indigo-600 py-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Leyendo ticket fiscal con OCR inteligente...</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="w-full py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Ingresar datos manualmente sin foto →
              </button>
            </div>
          )}

          {/* STEP 2: FORMULARIO ULTRA RÁPIDO (10s) */}
          {currentStep === 2 && (
            <form onSubmit={handleGuardarCargaExpress} className="space-y-3.5">
              {ocrSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-semibold">
                  <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Datos extraídos con éxito del ticket. Revisa y confirma:</span>
                </div>
              )}

              {/* Grid 1: Monto Total y Litros */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Monto Total ($):
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      required
                      value={montoTotal}
                      onChange={(e) => setMontoTotal(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg pl-7 pr-2 py-1.5 text-sm font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Litros Cargados:
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={litros}
                      onChange={(e) => setLitros(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">L</span>
                  </div>
                </div>
              </div>

              {/* Grid 2: Odómetro al momento y Combustible */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Odómetro Tablero (km):
                  </label>
                  <input
                    type="number"
                    required
                    value={odometro}
                    onChange={(e) => setOdometro(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-sm font-mono font-bold text-indigo-700 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Anterior: {currentVeh?.odometroKm || 48500} km
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Tipo de Combustible:
                  </label>
                  <select
                    value={tipoCombustible}
                    onChange={(e) => setTipoCombustible(e.target.value as TipoCombustible)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-800"
                  >
                    <option value="nafta_super">Nafta Súper</option>
                    <option value="nafta_premium">Nafta Premium (Infinia / V-Power)</option>
                    <option value="diesel_comun">Diésel Común</option>
                    <option value="diesel_premium">Diésel Grado 3</option>
                    <option value="gnc">GNC</option>
                  </select>
                </div>
              </div>

              {/* Estación de servicio */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Estación de Servicio:
                </label>
                <input
                  type="text"
                  value={estacionServicio}
                  onChange={(e) => setEstacionServicio(e.target.value)}
                  placeholder="Ej: YPF Panamericana km 19"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
                />
              </div>

              {/* Acciones */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar y Rendir Gasto</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: ÉXITO CONFIRMADO */}
          {currentStep === 3 && (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-base font-bold text-slate-900">
                ¡Carga Registrada con Éxito!
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                El gasto fue imputado a la unidad {currentVeh?.patente} y validado contra el GPS del vehículo.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
