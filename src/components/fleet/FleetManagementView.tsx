import React, { useState, useEffect } from 'react';
import {
  Car,
  Truck,
  Fuel,
  Gauge,
  MapPin,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Layers,
  Wrench,
  DollarSign,
  Radio,
  Navigation,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserCheck,
  ExternalLink,
  Zap,
} from 'lucide-react';
import { Vehiculo, CargaCombustible, EventoGeocercaObra } from '../../types/fleet';
import { Operario, Pedido } from '../../types/werkos';
import { fleetService } from '../../services/fleetService';
import { geofenceService } from '../../services/geofenceService';
import { werkosStore } from '../../services/store';
import { FleetMap } from './FleetMap';
import { FuelEntryModal } from './FuelEntryModal';
import { VehicleAssignmentModal } from './VehicleAssignmentModal';
import { FleetHistoryModal } from './FleetHistoryModal';

export const FleetManagementView: React.FC = () => {
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [cargasCombustible, setCargasCombustible] = useState<CargaCombustible[]>([]);
  const [eventosGeocerca, setEventosGeocerca] = useState<EventoGeocercaObra[]>([]);
  const [operarios, setOperarios] = useState<Operario[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  
  const [selectedVehiculoId, setSelectedVehiculoId] = useState<string | null>(null);
  const [isFuelModalOpen, setIsFuelModalOpen] = useState<boolean>(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [historyModalInitialTab, setHistoryModalInitialTab] = useState<'historial_gps' | 'infracciones' | 'legajo'>('historial_gps');
  const [historyModalPatente, setHistoryModalPatente] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'mapa' | 'unidades' | 'combustible' | 'geocercas'>('mapa');
  const [isSimulating, setIsSimulating] = useState<boolean>(fleetService.isSimulating());
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [simulatedCheckinMsg, setSimulatedCheckinMsg] = useState<string | null>(null);

  const refreshData = () => {
    setVehiculos(fleetService.getVehiculos());
    setCargasCombustible(fleetService.getCargasCombustible());
    setEventosGeocerca(geofenceService.getEventos());
    setOperarios(werkosStore.getTenantOperarios());
    setPedidos(werkosStore.getTenantPedidos());
    setIsSimulating(fleetService.isSimulating());
  };

  useEffect(() => {
    refreshData();
    const unsubFleet = fleetService.subscribe(refreshData);
    const unsubGeofence = geofenceService.subscribe(refreshData);
    const unsubStore = werkosStore.subscribe(refreshData);

    return () => {
      unsubFleet();
      unsubGeofence();
      unsubStore();
    };
  }, []);

  // Seleccionar primer vehículo si no hay seleccionado
  useEffect(() => {
    if (!selectedVehiculoId && vehiculos.length > 0) {
      setSelectedVehiculoId(vehiculos[0].id);
    }
  }, [vehiculos, selectedVehiculoId]);

  const kpis = fleetService.getKpiSummary();

  const handleToggleSimulation = () => {
    const newState = fleetService.toggleSimulation();
    setIsSimulating(newState);
  };

  const handleSimulateGeofenceArrival = (vehiculo: Vehiculo, pedidoId: string) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    const evento = geofenceService.evaluarPosicionVehiculo(
      vehiculo,
      -34.5085,
      -58.4791,
      false, // Ignición OFF
      true // Forzar inmediato
    );

    if (evento) {
      setSimulatedCheckinMsg(
        `✅ Auto Check-in Ejecutado: ${vehiculo.patente} arribó a la obra de ${evento.clienteNombre} (${evento.direccionObra}). Pedido #${pedido.numero_orden} actualizado a Instalación Iniciada.`
      );
      setTimeout(() => setSimulatedCheckinMsg(null), 6000);
    }
  };

  const filteredVehiculos = vehiculos.filter(
    (v) =>
      v.patente.toLowerCase().includes(searchFilter.toLowerCase()) ||
      v.modelo.toLowerCase().includes(searchFilter.toLowerCase()) ||
      v.dispositivoGpsId.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const selectedVeh = vehiculos.find((v) => v.id === selectedVehiculoId) || vehiculos[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-800 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Gestión de Flotas & Telemetría GPS
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Radio className="w-3 h-3 text-indigo-600 animate-pulse" /> Hardware V1.2
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Rastreo en vivo por hardware (Teltonika/Traccar), control de combustible y auto check-in geocerca.
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setHistoryModalInitialTab('historial_gps');
              setHistoryModalPatente(selectedVehiculoId ? vehiculos.find(v => v.id === selectedVehiculoId)?.patente : undefined);
              setIsHistoryModalOpen(true);
            }}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-indigo-600" />
            Historial GPS Retroactivo
          </button>

          <button
            type="button"
            onClick={() => {
              setHistoryModalInitialTab('infracciones');
              setIsHistoryModalOpen(true);
            }}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-rose-600" />
            Infracciones & Legajo
          </button>

          <button
            type="button"
            onClick={() => setIsFuelModalOpen(true)}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Fuel className="w-4 h-4 text-amber-500" />
            Rendir Combustible
          </button>

          <button
            type="button"
            onClick={handleToggleSimulation}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer ${
              isSimulating
                ? 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/20'
            }`}
          >
            <Zap className="w-4 h-4" />
            {isSimulating ? 'Detener GPS Live' : 'Simular Telemetría 5s'}
          </button>
        </div>
      </div>

      {/* Banner de Notificación de Auto Check-In */}
      {simulatedCheckinMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-center justify-between shadow-md animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <p className="text-xs font-bold">{simulatedCheckinMsg}</p>
          </div>
          <button
            onClick={() => setSimulatedCheckinMsg(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Entendido
          </button>
        </div>
      )}

      {/* 1. RESUMEN KPI SUPERIOR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Unidades Activas */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Flota Vehicular</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{kpis.totalVehiculos}</span>
            <span className="text-xs text-slate-500 font-medium">unidades monitoreadas</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
              {kpis.vehiculosEnRuta} en ruta
            </span>
            <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
              {kpis.vehiculosEstacionados} estacionados
            </span>
            {kpis.vehiculosEnMantenimiento > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                {kpis.vehiculosEnMantenimiento} taller
              </span>
            )}
          </div>
        </div>

        {/* KPI 2: KM Recorridos en el Mes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">KM Recorridos (Mes)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {kpis.kmTotalesMes.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-slate-500">KM</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5 font-medium">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Promedio: <strong>128 km/día</strong> por cuadrilla activa</span>
          </div>
        </div>

        {/* KPI 3: Gasto en Combustible */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gasto Combustible</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Fuel className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              ${kpis.gastoCombustibleMes.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 font-medium">ARS</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between font-medium">
            <span>Total cargado: <strong>{kpis.litrosTotalesMes.toFixed(1)} L</strong></span>
            <span className="text-indigo-600 font-bold">
              ${Math.round(kpis.gastoCombustibleMes / Math.max(1, kpis.kmTotalesMes))}/km
            </span>
          </div>
        </div>

        {/* KPI 4: Eficiencia L/100km (Real vs Teórico) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Eficiencia Flota</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {kpis.eficienciaPromedioRealL100Km}
            </span>
            <span className="text-xs font-bold text-slate-500">L/100km</span>
          </div>
          <div className="mt-3 text-[11px] flex items-center justify-between font-medium">
            <span className="text-slate-500">Teórico: <strong>{kpis.eficienciaTeoricaL100Km} L</strong></span>
            <span
              className={`px-1.5 py-0.5 rounded font-bold ${
                kpis.desvioEficienciaPorcentaje <= 5
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {kpis.desvioEficienciaPorcentaje > 0 ? `+${kpis.desvioEficienciaPorcentaje}%` : `${kpis.desvioEficienciaPorcentaje}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs de Navegación de Vistas */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('mapa')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'mapa'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Mapa en Vivo & Telemetría
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unidades')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'unidades'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Car className="w-4 h-4" />
            Unidades & Mantenimiento ({vehiculos.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('combustible')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'combustible'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Fuel className="w-4 h-4" />
            Tickets de Combustible ({cargasCombustible.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('geocercas')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'geocercas'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Navigation className="w-4 h-4" />
            Auto Check-in Geocercas ({eventosGeocerca.length})
          </button>
        </div>

        {/* Buscador Rápido */}
        <div className="relative w-60 hidden md:block">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filtrar por patente, modelo..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* CONTENIDO DE TABS */}

      {/* TAB 1: MAPA EN VIVO */}
      {activeTab === 'mapa' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mapa Principal (2 Columnas) */}
          <div className="lg:col-span-2 space-y-4">
            <FleetMap
              vehiculos={vehiculos}
              operarios={operarios}
              pedidos={pedidos}
              selectedVehiculoId={selectedVehiculoId}
              onSelectVehiculo={(id) => setSelectedVehiculoId(id)}
              isSimulating={isSimulating}
              onToggleSimulation={handleToggleSimulation}
            />

            {/* Simulación Rápida de Geocerca */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    Probar Geocerca Vehicular (Auto Check-In &lt; 50m)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Simula que la Fiorino {vehiculos[0]?.patente} apaga el motor en la obra de Martín Lanusse.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => vehiculos[0] && handleSimulateGeofenceArrival(vehiculos[0], 'ped-101')}
                className="px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-xl border border-emerald-300 transition-colors flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                Simular Arribo a Castelli 342
              </button>
            </div>
          </div>

          {/* Panel Lateral de Flota y Telemetría en Vivo */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Car className="w-4 h-4 text-indigo-600" />
                  Vehículos en Monitoreo
                </h3>
                <span className="text-xs font-bold text-slate-500">{vehiculos.length} Unidades</span>
              </div>

              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {filteredVehiculos.map((veh) => {
                  const isSelected = veh.id === selectedVehiculoId;
                  const opInfo = fleetService.resolveActiveOperator(veh, operarios);
                  const isMoving = veh.estado === 'en_ruta';

                  return (
                    <div
                      key={veh.id}
                      onClick={() => setSelectedVehiculoId(veh.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xs text-slate-900">
                            {veh.patente}
                          </span>
                          <span
                            className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded-full ${
                              isMoving
                                ? 'bg-emerald-100 text-emerald-800'
                                : veh.estado === 'en_mantenimiento'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {isMoving ? 'En Ruta' : veh.estado === 'en_mantenimiento' ? 'Mantenimiento' : 'Estacionado'}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-indigo-600">
                          {veh.ultimaUbicacion?.velocidadKmH || 0} km/h
                        </span>
                      </div>

                      <div className="text-xs text-slate-700 font-semibold truncate">{veh.modelo}</div>

                      <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="font-medium truncate max-w-[120px]">
                            {opInfo.operario?.nombre || 'Sin Asignar'}
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-slate-700">
                          {veh.odometroKm.toLocaleString()} km
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Botón Asignar Conductor */}
              {selectedVeh && (
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(true)}
                  className="w-full py-2.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4" />
                  Vincular Conductor a {selectedVeh.patente}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TABLA DE UNIDADES & ALERTAS DE MANTENIMIENTO */}
      {activeTab === 'unidades' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Parque Automotor & Plan de Mantenimiento Preventivo
              </h3>
              <p className="text-xs text-slate-500">
                Control de intervalos de services (10.000 km), odómetros en tiempo real y asignación de choferes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFuelModalOpen(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Nueva Carga de Combustible
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                  <th className="py-3 px-4">Unidad / Patente</th>
                  <th className="py-3 px-4">Hardware Tracker</th>
                  <th className="py-3 px-4">Conductor Activo</th>
                  <th className="py-3 px-4">Odómetro</th>
                  <th className="py-3 px-4">Próximo Service (Aceite/Filtros)</th>
                  <th className="py-3 px-4">Consumo Teórico</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredVehiculos.map((v) => {
                  const opInfo = fleetService.resolveActiveOperator(v, operarios);
                  const kmFaltantes = Math.max(0, v.proximoServiceKm - v.odometroKm);
                  const intervalo = v.intervaloServiceKm || 10000;
                  const kmTranscurridos = intervalo - kmFaltantes;
                  const porcentajeService = Math.min(100, Math.round((kmTranscurridos / intervalo) * 100));

                  const isServiceUrgente = kmFaltantes <= 500;
                  const isServiceAlerta = kmFaltantes <= 1500;

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-800 border border-slate-200">
                            {v.patente}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              v.estado === 'en_ruta'
                                ? 'bg-emerald-500 animate-ping'
                                : v.estado === 'en_mantenimiento'
                                ? 'bg-amber-500'
                                : 'bg-slate-400'
                            }`}
                          />
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{v.modelo} ({v.anio})</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] font-bold text-slate-700">
                          {v.dispositivoGpsId}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase">
                          {v.tipoTracker || 'Teltonika FMB920'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {opInfo.operario?.nombre || 'Sin Conductor'}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                              opInfo.metodo === 'manual'
                                ? 'bg-purple-100 text-purple-700'
                                : opInfo.metodo === 'recurrente'
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {opInfo.metodo}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {v.odometroKm.toLocaleString()} km
                      </td>

                      <td className="py-3.5 px-4 min-w-[200px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-slate-700">
                            Faltan {kmFaltantes.toLocaleString()} km
                          </span>
                          <span className="font-bold text-slate-500">
                            Service {v.proximoServiceKm.toLocaleString()} km
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isServiceUrgente
                                ? 'bg-rose-500'
                                : isServiceAlerta
                                ? 'bg-amber-500'
                                : 'bg-indigo-600'
                            }`}
                            style={{ width: `${porcentajeService}%` }}
                          />
                        </div>
                        {isServiceUrgente && (
                          <div className="text-[10px] text-rose-600 font-bold mt-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Service Inmediato Requerido
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-700">
                          {v.consumoPromedioTeorico || 7.8}
                        </span>{' '}
                        <span className="text-[10px] text-slate-400">L/100km</span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVehiculoId(v.id);
                            setIsAssignModalOpen(true);
                          }}
                          className="px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg transition-colors"
                        >
                          Asignar Conductor
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TICKETS DE COMBUSTIBLE */}
      {activeTab === 'combustible' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Historial de Rendición de Combustible & Control de Consumo
              </h3>
              <p className="text-xs text-slate-500">
                Cálculo de rendimiento real (km/l), desvíos sobre consumo teórico y auditoría de comprobantes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFuelModalOpen(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
            >
              <Fuel className="w-4 h-4" />
              Nueva Carga
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Vehículo</th>
                  <th className="py-3 px-4">Estación de Servicio</th>
                  <th className="py-3 px-4">Litros</th>
                  <th className="py-3 px-4">Importe Total</th>
                  <th className="py-3 px-4">Odómetro</th>
                  <th className="py-3 px-4">Rendimiento Real</th>
                  <th className="py-3 px-4">Desvío</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {cargasCombustible.map((c) => {
                  const veh = vehiculos.find((v) => v.id === c.vehiculoId);
                  const hasDesvioAlto = c.desvioConsumoPorcentaje && c.desvioConsumoPorcentaje > 10;

                  return (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-700">
                        {new Date(c.fecha).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900">
                          {veh?.patente || 'Unidad'}
                        </span>
                        <div className="text-[10px] text-slate-400">{veh?.modelo}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {c.estacionServicio || 'Estación de Servicio'}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {c.litros.toFixed(1)} L
                      </td>
                      <td className="py-3 px-4 font-bold text-indigo-600">
                        ${c.montoTotal.toLocaleString()} ARS
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-700">
                        {c.odometroMomento.toLocaleString()} km
                      </td>
                      <td className="py-3 px-4">
                        {c.rendimientoCalculadoKmPorLitro ? (
                          <span className="font-bold text-emerald-600">
                            {c.rendimientoCalculadoKmPorLitro} km/L
                          </span>
                        ) : (
                          <span className="text-slate-400">Primer Registro</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {c.desvioConsumoPorcentaje !== undefined ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              hasDesvioAlto
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {c.desvioConsumoPorcentaje > 0 ? `+${c.desvioConsumoPorcentaje}%` : `${c.desvioConsumoPorcentaje}%`}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EVENTOS DE GEOCERCA & AUTO CHECK-IN */}
      {activeTab === 'geocercas' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Registro de Auto Check-In por Geocercas Vehiculares
              </h3>
              <p className="text-xs text-slate-500">
                Eventos auditados automáticamente cuando un móvil arriba a menos de 50 metros del domicilio con ignición apagada.
              </p>
            </div>
            <button
              type="button"
              onClick={() => vehiculos[0] && handleSimulateGeofenceArrival(vehiculos[0], 'ped-101')}
              className="px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 text-emerald-600" />
              Simular Check-in Inmediato
            </button>
          </div>

          {eventosGeocerca.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Navigation className="w-12 h-12 mx-auto mb-2 text-slate-300" />
              <p className="text-xs">No hay eventos de geocerca registrados aún.</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Los eventos se generarán automáticamente cuando las camionetas lleguen a la dirección de una orden.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {eventosGeocerca.map((ev) => {
                const veh = vehiculos.find((v) => v.id === ev.vehiculoId);

                return (
                  <div
                    key={ev.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">
                            {ev.clienteNombre}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                            Arribo Confirmado ({ev.distanciaMetros}m)
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          📍 {ev.direccionObra}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Unidad: <strong>{veh?.patente || 'Vehículo'}</strong> • Permanencia: <strong>{ev.minutosEnPunto} min</strong> con ignición apagada.
                        </p>
                      </div>
                    </div>

                    <div className="text-right text-[11px] text-slate-500">
                      <div className="font-semibold text-slate-700">
                        {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hs
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold">
                        Estado ERP: Instalación Iniciada
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODALES */}
      <FuelEntryModal
        isOpen={isFuelModalOpen}
        onClose={() => {
          setIsFuelModalOpen(false);
          refreshData();
        }}
        vehiculos={vehiculos}
        preselectedVehiculoId={selectedVehiculoId || undefined}
      />

      <VehicleAssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          refreshData();
        }}
        vehiculo={selectedVeh}
        operarios={operarios}
      />

      <FleetHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => {
          setIsHistoryModalOpen(false);
          refreshData();
        }}
        initialPatente={historyModalPatente}
        initialTab={historyModalInitialTab}
      />
    </div>
  );
};
