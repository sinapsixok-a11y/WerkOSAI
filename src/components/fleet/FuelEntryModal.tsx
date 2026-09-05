import React, { useState } from 'react';
import {
  X,
  Fuel,
  Gauge,
  DollarSign,
  Calendar,
  MapPin,
  Camera,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { Vehiculo, TipoCombustible } from '../../types/fleet';
import { fleetService } from '../../services/fleetService';
import { werkosStore } from '../../services/store';

interface FuelEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehiculos: Vehiculo[];
  preselectedVehiculoId?: string;
}

export const FuelEntryModal: React.FC<FuelEntryModalProps> = ({
  isOpen,
  onClose,
  vehiculos,
  preselectedVehiculoId,
}) => {
  const [vehiculoId, setVehiculoId] = useState<string>(
    preselectedVehiculoId || vehiculos[0]?.id || ''
  );
  const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
  const [litros, setLitros] = useState<number>(35);
  const [montoTotal, setMontoTotal] = useState<number>(38500);
  const [odometroMomento, setOdometroMomento] = useState<number>(() => {
    const v = vehiculos.find((x) => x.id === (preselectedVehiculoId || vehiculos[0]?.id));
    return v ? v.odometroKm : 48650;
  });
  const [tipoCombustible, setTipoCombustible] = useState<TipoCombustible>('nafta_super');
  const [estacionServicio, setEstacionServicio] = useState<string>('YPF Panamericana km 19');
  const [notas, setNotas] = useState<string>('');
  const [fotoUrl, setFotoUrl] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentVeh = vehiculos.find((v) => v.id === vehiculoId);
  const activeOp = werkosStore.getState().activeOperario;

  // Cálculo en vivo de precio por litro
  const precioPorLitro = litros > 0 ? Math.round(montoTotal / litros) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehiculoId || litros <= 0 || montoTotal <= 0) return;

    fleetService.registerFuelCharge({
      empresa_id: currentVeh?.empresa_id || 'emp-001',
      vehiculoId,
      fecha: new Date(fecha).toISOString(),
      litros: Number(litros),
      montoTotal: Number(montoTotal),
      odometroMomento: Number(odometroMomento),
      tipoCombustible,
      estacionServicio,
      operarioId: activeOp?.id,
      comprobanteFotoUrl: fotoUrl || undefined,
      notas: notas || undefined,
    });

    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  const handleSelectVehiculo = (id: string) => {
    setVehiculoId(id);
    const v = vehiculos.find((x) => x.id === id);
    if (v) {
      setOdometroMomento(v.odometroKm);
      if (v.modelo.toLowerCase().includes('hdi') || v.modelo.toLowerCase().includes('diesel')) {
        setTipoCombustible('diesel_premium');
      } else {
        setTipoCombustible('nafta_super');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Fuel className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Rendición de Carga de Combustible</h3>
              <p className="text-xs text-slate-300">Registro de ticket, odómetro y cálculo de rendimiento</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSaved ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-slate-800">¡Carga Registrada con Éxito!</h4>
            <p className="text-sm text-slate-500">
              El odómetro y los consumos de la unidad {currentVeh?.patente} se han actualizado en tiempo real.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Selector de Vehículo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehículo de la Flota <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {vehiculos.map((v) => {
                  const isSelected = v.id === vehiculoId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectVehiculo(v.id)}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                          <span>{v.patente}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-mono">
                            {v.odometroKm} km
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[170px]">{v.modelo}</div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fecha y Estación */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha de Carga
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estación de Servicio / Ubicación
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={estacionServicio}
                    onChange={(e) => setEstacionServicio(e.target.value)}
                    placeholder="Ej: YPF Panamericana, Shell Tigre"
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Litros, Monto y Odómetro */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Litros Cargados <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Fuel className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={litros}
                    onChange={(e) => setLitros(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Importe Total ($ ARS) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="number"
                    min="100"
                    value={montoTotal}
                    onChange={(e) => setMontoTotal(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Odómetro (KM) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Gauge className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="number"
                    value={odometroMomento}
                    onChange={(e) => setOdometroMomento(parseInt(e.target.value) || 0)}
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Tipo de Combustible */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de Combustible
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-xs">
                {(
                  [
                    { id: 'nafta_super', label: 'Nafta Súper' },
                    { id: 'nafta_premium', label: 'Nafta Premium' },
                    { id: 'diesel_comun', label: 'Diésel Común' },
                    { id: 'diesel_premium', label: 'Diésel Premium' },
                    { id: 'gnc', label: 'GNC Metros' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTipoCombustible(t.id)}
                    className={`py-1.5 px-2 rounded-lg font-medium text-center transition-all ${
                      tipoCombustible === t.id
                        ? 'bg-slate-900 text-white font-bold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cálculo de Eficiencia y Precio Unitario */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Precio promedio por litro:</span>
                <span className="ml-1.5 font-bold text-slate-800">
                  ${precioPorLitro.toLocaleString()} / L
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500">Consumo teórico:</span>
                <span className="ml-1.5 font-bold text-indigo-600">
                  {currentVeh?.consumoPromedioTeorico || 8.0} L/100km
                </span>
              </div>
            </div>

            {/* Notas opcionales */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Observaciones / Comprobante
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Ticket B-004-91823 / Conductor Esteban Martínez"
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setFotoUrl('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&q=80')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                    fotoUrl
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                  title="Adjuntar foto de ticket de combustible"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {fotoUrl ? 'Adjunto OK' : 'Ticket'}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
              >
                <Fuel className="w-4 h-4" />
                Registrar Rendición
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
