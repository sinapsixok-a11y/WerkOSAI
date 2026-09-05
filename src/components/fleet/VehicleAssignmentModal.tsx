import React, { useState } from 'react';
import {
  X,
  UserCheck,
  Clock,
  Navigation,
  ShieldCheck,
  CheckCircle2,
  Users,
  Car,
  AlertCircle,
} from 'lucide-react';
import { Vehiculo, MetodoAsignacion } from '../../types/fleet';
import { Operario } from '../../types/werkos';
import { fleetService } from '../../services/fleetService';

interface VehicleAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehiculo: Vehiculo | null;
  operarios: Operario[];
}

export const VehicleAssignmentModal: React.FC<VehicleAssignmentModalProps> = ({
  isOpen,
  onClose,
  vehiculo,
  operarios,
}) => {
  if (!isOpen || !vehiculo) return null;

  const [activeTab, setActiveTab] = useState<'manual' | 'recurrente' | 'proximidad'>(
    vehiculo.asigModo || 'recurrente'
  );
  const [selectedOperarioId, setSelectedOperarioId] = useState<string | undefined>(
    vehiculo.operarioAsignadoId || vehiculo.conductorHabitualId || operarios[0]?.id
  );
  const [conductorHabitualId, setConductorHabitualId] = useState<string | undefined>(
    vehiculo.conductorHabitualId || operarios[0]?.id
  );
  const [horaInicio, setHoraInicio] = useState<string>(
    vehiculo.horarioTurno?.inicio || '08:00'
  );
  const [horaFin, setHoraFin] = useState<string>(
    vehiculo.horarioTurno?.fin || '17:30'
  );
  const [diasTurno, setDiasTurno] = useState<string[]>(
    vehiculo.horarioTurno?.dias || ['Lun', 'Mar', 'Mie', 'Jue', 'Vie']
  );
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const diasSemana = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

  const toggleDia = (d: string) => {
    if (diasTurno.includes(d)) {
      if (diasTurno.length > 1) {
        setDiasTurno(diasTurno.filter((x) => x !== d));
      }
    } else {
      setDiasTurno([...diasTurno, d]);
    }
  };

  const handleApply = () => {
    if (activeTab === 'manual') {
      fleetService.setManualOperatorAssignment(vehiculo.id, selectedOperarioId);
    } else if (activeTab === 'recurrente') {
      fleetService.updateRecurrentShift(vehiculo.id, {
        conductorHabitualId,
        horarioTurno: {
          inicio: horaInicio,
          fin: horaFin,
          dias: diasTurno,
        },
      });
      fleetService.setManualOperatorAssignment(vehiculo.id, undefined); // Limpiar override manual
    } else if (activeTab === 'proximidad') {
      fleetService.setManualOperatorAssignment(vehiculo.id, undefined);
    }

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Vincular Conductor a {vehiculo.patente}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/20 font-mono">
                  {vehiculo.modelo}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Jerarquía: Manual (1-Click) &gt; Recurrente (Turno) &gt; Proximidad GPS
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs de los 3 Métodos */}
        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`py-3 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'manual'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>1. Manual (Override)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('recurrente')}
            className={`py-3 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'recurrente'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>2. Recurrente (Turno)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('proximidad')}
            className={`py-3 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'proximidad'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>3. Proximidad GPS</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          {savedSuccess ? (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="font-bold text-slate-800 text-sm">¡Asignación Actualizada con Éxito!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* TAB 1: ASIGNACIÓN MANUAL */}
              {activeTab === 'manual' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 flex items-start gap-2.5 text-xs text-indigo-900">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Prioridad Máxima:</strong> La asignación manual tiene prevalencia sobre los turnos habituales y el algoritmo de proximidad.
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Seleccionar Operario Responsable
                    </label>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {operarios.map((op) => {
                        const isSelected = selectedOperarioId === op.id;
                        return (
                          <button
                            key={op.id}
                            type="button"
                            onClick={() => setSelectedOperarioId(op.id)}
                            className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-700 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                                {op.nombre.charAt(0)}
                              </div>
                              <div>
                                <div className="font-bold text-xs text-slate-800">{op.nombre}</div>
                                <div className="text-[11px] text-slate-500 capitalize">
                                  Rol: {op.rol} • {op.email || 'Instalador'}
                                </div>
                              </div>
                            </div>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ASIGNACIÓN RECURRENTE */}
              {activeTab === 'recurrente' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    Asigna automáticamente el vehículo al conductor durante su jornada laboral programada.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Conductor Habitual Fijo
                    </label>
                    <select
                      value={conductorHabitualId}
                      onChange={(e) => setConductorHabitualId(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      {operarios.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.nombre} ({op.rol})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hora Inicio Turno
                      </label>
                      <input
                        type="time"
                        value={horaInicio}
                        onChange={(e) => setHoraInicio(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Hora Fin Turno
                      </label>
                      <input
                        type="time"
                        value={horaFin}
                        onChange={(e) => setHoraFin(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Días de Turno Activo
                    </label>
                    <div className="flex gap-1.5">
                      {diasSemana.map((dia) => {
                        const isChecked = diasTurno.includes(dia);
                        return (
                          <button
                            key={dia}
                            type="button"
                            onClick={() => toggleDia(dia)}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              isChecked
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            {dia}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PROXIMIDAD GPS AUTOMÁTICA */}
              {activeTab === 'proximidad' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <Navigation className="w-4 h-4 text-emerald-600" />
                      Algoritmo de Respaldo por Proximidad Activo
                    </div>
                    <p>
                      Cuando no existe asignación manual ni turno recurrente vigente, el sistema vincula automáticamente al operario cuando el GPS de su teléfono inteligente coincide con el trazado del rastreador por hardware a más de <strong>10 km/h</strong>.
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Tracker Hardware:</span>
                      <span className="font-mono font-bold text-slate-900">{vehiculo.dispositivoGpsId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Umbral de velocidad:</span>
                      <span className="font-bold text-emerald-600">&gt; 10 km/h</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Tolerancia geodésica:</span>
                      <span className="font-bold text-slate-700">&lt; 15 metros</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Botones de Acción */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Guardar Configuración
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
