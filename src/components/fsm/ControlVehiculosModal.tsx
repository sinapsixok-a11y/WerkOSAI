/**
 * @license
 * WerkOS - Módulo Control de Km y Gastos de Vehículos (FSM)
 * Gestión de utilitarios/furgones (Fiorino, Kangoo, Sprinter), odómetros, combustible, peajes y costos de ruta
 */

import React, { useState } from 'react';
import {
  Truck,
  Gauge,
  Fuel,
  Receipt,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DollarSign,
  TrendingUp,
  MapPin,
  Calendar,
  User,
  Camera,
  X,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  VehiculoFlota,
  JornadaVehicular,
  GastoRutaVehiculo,
  TipoGastoVehicular,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface ControlVehiculosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ControlVehiculosModal: React.FC<ControlVehiculosModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'flota' | 'jornadas' | 'gastos' | 'iniciar_jornada' | 'nuevo_gasto'>('flota');
  const [selectedVehiculo, setSelectedVehiculo] = useState<VehiculoFlota | null>(null);

  // Forms
  const [odometroInicio, setOdometroInicio] = useState<number>(48210);
  const [odometroFin, setOdometroFin] = useState<number>(48295);
  const [selectedJornadaToClose, setSelectedJornadaToClose] = useState<JornadaVehicular | null>(null);

  // Gasto form
  const [tipoGasto, setTipoGasto] = useState<TipoGastoVehicular>('combustible');
  const [montoArs, setMontoArs] = useState<number>(18500);
  const [litrosCombustible, setLitrosCombustible] = useState<number>(15.5);
  const [odometroCarga, setOdometroCarga] = useState<number>(48250);
  const [comprobanteNumero, setComprobanteNumero] = useState('FAC-B-0004-9214');
  const [gastoNotas, setGastoNotas] = useState('Carga YPF Infinia Nafta');
  const [ticketPhotoUrl, setTicketPhotoUrl] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const vehiculos = werkosStore.getTenantVehiculos();
  const jornadas = werkosStore.getTenantJornadasVehiculares();
  const gastos = werkosStore.getTenantGastosVehiculares();
  const activeOp = werkosStore.getState().activeOperario;

  const openJornada = jornadas.find((j) => j.estado === 'abierta');

  // Stats calculation
  const totalGastosMes = gastos.reduce((sum, g) => sum + g.monto_ars, 0);
  const totalKmRecorridos = jornadas.reduce((sum, j) => sum + (j.km_recorridos || 0), 0);
  const costoPromedioKm = totalKmRecorridos > 0 ? Math.round(totalGastosMes / totalKmRecorridos) : 0;

  const handleIniciarJornada = (e: React.FormEvent) => {
    e.preventDefault();
    const v = selectedVehiculo || vehiculos[0];
    if (!v) return;

    werkosStore.iniciarJornadaVehicular(v.id, odometroInicio);
    setActionSuccess(`¡Jornada iniciada para ${v.modelo} (${v.patente})!`);
    setTimeout(() => {
      setActionSuccess(null);
      setActiveTab('jornadas');
    }, 1200);
  };

  const handleCerrarJornada = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJornadaToClose) return;

    werkosStore.cerrarJornadaVehicular(selectedJornadaToClose.id, odometroFin);
    setActionSuccess('¡Jornada cerrada con balance de km y gastos guardado!');
    setTimeout(() => {
      setActionSuccess(null);
      setSelectedJornadaToClose(null);
      setActiveTab('jornadas');
    }, 1200);
  };

  const handleRegistrarGasto = (e: React.FormEvent) => {
    e.preventDefault();
    const v = selectedVehiculo || vehiculos[0];
    if (!v) return;

    werkosStore.registrarGastoVehicular({
      vehiculo_id: v.id,
      vehiculo_patente: v.patente,
      tipo_gasto: tipoGasto,
      monto_ars: montoArs,
      litros_combustible: tipoGasto === 'combustible' ? litrosCombustible : undefined,
      odometro_al_cargar_km: odometroCarga || undefined,
      numero_comprobante: comprobanteNumero || undefined,
      comprobante_foto_url: ticketPhotoUrl || undefined,
      notas: gastoNotas || undefined,
    });

    setActionSuccess('¡Gasto vehicular registrado correctamente!');
    setTimeout(() => {
      setActionSuccess(null);
      setActiveTab('gastos');
    }, 1200);
  };

  const getTipoGastoBadge = (tipo: TipoGastoVehicular) => {
    switch (tipo) {
      case 'combustible':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Fuel className="w-3 h-3" /> Combustible</span>;
      case 'peaje':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800"><Receipt className="w-3 h-3" /> Peaje / TelePASE</span>;
      case 'estacionamiento':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800"><MapPin className="w-3 h-3" /> Estacionamiento</span>;
      case 'mantenimiento':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">🔧 Service / Taller</span>;
      case 'seguro':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><ShieldCheck className="w-3 h-3" /> Seguro / VTV</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">Otro</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-indigo-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
              <Truck className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Control de Km, Flota & Gastos de Vehículos
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  FSM Fleet
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Auditoría de odómetro diario, tickets de nafta/peajes con foto y costo real por kilómetro en obra.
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

        {/* Stats strip */}
        <div className="bg-slate-900 text-white px-6 py-3 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Flota Activa</span>
            <strong className="text-sm text-white font-bold">{vehiculos.length} vehículos</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Km Recorridos (Mes)</span>
            <strong className="text-sm text-indigo-300 font-bold">{totalKmRecorridos} km</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Gastos Ruta</span>
            <strong className="text-sm text-emerald-400 font-bold">${totalGastosMes.toLocaleString('es-AR')}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Costo Promedio / Km</span>
            <strong className="text-sm text-amber-300 font-bold">${costoPromedioKm} / km</strong>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('flota')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'flota' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Flota Utilitarios ({vehiculos.length})
            </button>
            <button
              onClick={() => setActiveTab('jornadas')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'jornadas' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              Jornadas Diarias {openJornada && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
            </button>
            <button
              onClick={() => setActiveTab('gastos')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'gastos' ? 'bg-white text-indigo-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Fuel className="w-3.5 h-3.5" />
              Gastos de Ruta ({gastos.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (!selectedVehiculo && vehiculos.length > 0) {
                  setSelectedVehiculo(vehiculos[0]);
                  setOdometroInicio(vehiculos[0].odometro_actual_km);
                }
                setActiveTab('iniciar_jornada');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Gauge className="w-3.5 h-3.5" />
              Iniciar Jornada
            </button>
            <button
              onClick={() => {
                if (!selectedVehiculo && vehiculos.length > 0) setSelectedVehiculo(vehiculos[0]);
                setActiveTab('nuevo_gasto');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Cargar Gasto / Ticket
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {actionSuccess && (
            <div className="mb-4 p-3 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              {actionSuccess}
            </div>
          )}

          {/* TAB 1: FLOTA */}
          {activeTab === 'flota' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehiculos.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-slate-900 text-white rounded-md tracking-wider">
                            {v.patente}
                          </span>
                          <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                            v.estado === 'en_ruta'
                              ? 'bg-emerald-100 text-emerald-800 animate-pulse'
                              : v.estado === 'taller'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {v.estado === 'en_ruta' ? '🚗 En Ruta' : v.estado === 'taller' ? '🔧 En Taller' : '✓ Disponible'}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mt-1">
                          {v.marca} {v.modelo} ({v.anio})
                        </h4>
                        <p className="text-xs text-slate-500">
                          Chofer habitual: <strong className="text-slate-700">{v.chofer_habitual_nombre || 'Equipo de Instalación'}</strong>
                        </p>
                      </div>

                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                        <Truck className="w-6 h-6 text-indigo-600" />
                      </div>
                    </div>

                    {/* Odometro and service info */}
                    <div className="my-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Odómetro Actual</span>
                        <strong className="text-sm font-mono text-slate-900">{v.odometro_actual_km.toLocaleString('es-AR')} km</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Próximo Service</span>
                        <strong className="text-xs text-indigo-700">{v.proximo_service_km.toLocaleString('es-AR')} km</strong>
                        <span className="text-[10px] text-slate-400 block">
                          (restan {Math.max(0, v.proximo_service_km - v.odometro_actual_km)} km)
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Combustible</span>
                        <span className="capitalize font-semibold text-slate-700">{v.tipo_combustible}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Capacidad Carga</span>
                        <span className="font-semibold text-slate-700">{v.capacidad_carga_kg} kg (Rieles y Toldos)</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      onClick={() => {
                        setSelectedVehiculo(v);
                        setOdometroInicio(v.odometro_actual_km);
                        setActiveTab('iniciar_jornada');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-colors"
                    >
                      Iniciar Ruta
                    </button>
                    <button
                      onClick={() => {
                        setSelectedVehiculo(v);
                        setOdometroCarga(v.odometro_actual_km);
                        setActiveTab('nuevo_gasto');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors"
                    >
                      + Cargar Nafta/Peaje
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: JORNADAS */}
          {activeTab === 'jornadas' && (
            <div className="space-y-4">
              {/* Active / Open Journeys */}
              {openJornada && (
                <div className="p-4.5 bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl border border-indigo-700 shadow-md">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                          Jornada en Curso
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white">
                        {openJornada.vehiculo_modelo} ({openJornada.vehiculo_patente})
                      </h4>
                      <p className="text-xs text-indigo-200 mt-0.5">
                        Chofer: <strong>{openJornada.operario_nombre}</strong> • Odómetro inicio: <strong>{openJornada.odometro_inicio_km} km</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedJornadaToClose(openJornada);
                          setOdometroFin(openJornada.odometro_inicio_km + 45);
                        }}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-colors"
                      >
                        Cerrar Jornada (Odómetro Final)
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Close journey modal/drawer if selected */}
              {selectedJornadaToClose && (
                <form onSubmit={handleCerrarJornada} className="p-5 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
                  <h4 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-700" />
                    Cierre de Jornada para {selectedJornadaToClose.vehiculo_modelo}
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Odómetro Inicio</label>
                      <input
                        type="number"
                        disabled
                        value={selectedJornadaToClose.odometro_inicio_km}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-100 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Odómetro Final al Regresar *</label>
                      <input
                        type="number"
                        min={selectedJornadaToClose.odometro_inicio_km}
                        value={odometroFin}
                        onChange={(e) => setOdometroFin(parseInt(e.target.value) || selectedJornadaToClose.odometro_inicio_km)}
                        className="w-full px-3 py-2 rounded-xl border border-amber-400 bg-white font-mono font-bold focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs text-amber-900 flex justify-between items-center">
                    <span>Km recorridos en el día:</span>
                    <strong className="text-sm font-mono">{Math.max(0, odometroFin - selectedJornadaToClose.odometro_inicio_km)} km</strong>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedJornadaToClose(null)}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg"
                    >
                      Confirmar Cierre de Jornada
                    </button>
                  </div>
                </form>
              )}

              {/* Past journeys list */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Historial de Recorridos</h5>
                {jornadas.map((j) => (
                  <div key={j.id} className="bg-white p-4 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{j.vehiculo_patente}</span>
                        <span className="text-slate-500">• {j.vehiculo_modelo}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          j.estado === 'abierta' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {j.estado.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-500">
                        Chofer: <strong>{j.operario_nombre}</strong> • Fecha: {j.fecha}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-900 text-sm">
                        {j.km_recorridos || (j.odometro_fin_km ? j.odometro_fin_km - j.odometro_inicio_km : 0)} km
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Gastos: <strong className="text-emerald-700">${j.total_gastos_ars.toLocaleString('es-AR')}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: GASTOS */}
          {activeTab === 'gastos' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Comprobantes y rendiciones de ruta</span>
                <span>Total: <strong className="text-slate-900">${totalGastosMes.toLocaleString('es-AR')}</strong></span>
              </div>

              {gastos.map((g) => (
                <div key={g.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs hover:border-slate-300">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {getTipoGastoBadge(g.tipo_gasto)}
                      <span className="font-bold text-slate-900 font-mono">{g.vehiculo_patente}</span>
                      {g.numero_comprobante && (
                        <span className="text-slate-400 text-[11px]">({g.numero_comprobante})</span>
                      )}
                    </div>
                    <p className="text-slate-600">
                      {g.notas || 'Gasto operativo en ruta'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Rendido por <strong>{g.operario_nombre}</strong> • {new Date(g.fecha).toLocaleDateString('es-AR')}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-slate-900">
                      ${g.monto_ars.toLocaleString('es-AR')}
                    </span>
                    {g.litros_combustible && (
                      <span className="block text-[11px] text-slate-500">{g.litros_combustible} Lts</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: INICIAR JORNADA FORM */}
          {activeTab === 'iniciar_jornada' && (
            <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-1">Iniciar Jornada Vehicular</h3>
              <p className="text-xs text-slate-500 mb-4">
                Registra el odómetro inicial al salir del depósito central para auditar los km en ruta.
              </p>

              <form onSubmit={handleIniciarJornada} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehículo / Utilitario *</label>
                  <select
                    value={selectedVehiculo?.id || ''}
                    onChange={(e) => {
                      const found = vehiculos.find((v) => v.id === e.target.value);
                      if (found) {
                        setSelectedVehiculo(found);
                        setOdometroInicio(found.odometro_actual_km);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {vehiculos.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.marca} {v.modelo} ({v.patente}) - Odómetro: {v.odometro_actual_km} km
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Odómetro Actual al Encender *</label>
                  <input
                    type="number"
                    required
                    value={odometroInicio}
                    onChange={(e) => setOdometroInicio(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono font-bold text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('flota')}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs"
                  >
                    Confirmar Salida a Ruta
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: NUEVO GASTO FORM */}
          {activeTab === 'nuevo_gasto' && (
            <div className="max-w-xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-1">Rendir Gasto / Cargar Ticket de Ruta</h3>
              <p className="text-xs text-slate-500 mb-4">
                Combustible, peajes o estacionamiento incurridos durante las visitas e instalaciones.
              </p>

              <form onSubmit={handleRegistrarGasto} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Vehículo *</label>
                    <select
                      value={selectedVehiculo?.id || ''}
                      onChange={(e) => {
                        const found = vehiculos.find((v) => v.id === e.target.value);
                        if (found) setSelectedVehiculo(found);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      {vehiculos.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.modelo} ({v.patente})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tipo de Gasto *</label>
                    <select
                      value={tipoGasto}
                      onChange={(e) => setTipoGasto(e.target.value as TipoGastoVehicular)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="combustible">Combustible (Nafta / GNC / Diesel)</option>
                      <option value="peaje">Peaje (TelePASE / Efectivo)</option>
                      <option value="estacionamiento">Estacionamiento Medido</option>
                      <option value="mantenimiento">Mantenimiento / Aceite / Taller</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Monto en Pesos ($ ARS) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={montoArs}
                      onChange={(e) => setMontoArs(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold text-sm"
                    />
                  </div>

                  {tipoGasto === 'combustible' ? (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Litros Cargados</label>
                      <input
                        type="number"
                        step="0.1"
                        value={litrosCombustible}
                        onChange={(e) => setLitrosCombustible(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nº Comprobante / Ticket</label>
                      <input
                        type="text"
                        value={comprobanteNumero}
                        onChange={(e) => setComprobanteNumero(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Detalle / Proveedor</label>
                  <input
                    type="text"
                    value={gastoNotas}
                    onChange={(e) => setGastoNotas(e.target.value)}
                    placeholder="Ej: Estación de Servicio YPF - Carga tanque lleno"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  />
                </div>

                {/* Photo receipt attachment */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Foto del Ticket / Factura</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTicketPhotoUrl('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop')}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-300 font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {ticketPhotoUrl ? 'Cambiar Foto Ticket' : 'Capturar Foto Ticket'}
                    </button>
                    {ticketPhotoUrl && (
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ticket adjunto con éxito
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('gastos')}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                  >
                    Guardar y Rendir Gasto
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
