import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Calendar,
  Clock,
  Car,
  User,
  ShieldAlert,
  AlertTriangle,
  MapPin,
  CheckCircle2,
  FileText,
  DollarSign,
  Plus,
  ArrowRight,
  Filter,
  Navigation,
  Award,
  BookOpen,
  Info,
  Building,
  Check,
  Zap,
} from 'lucide-react';
import { Vehiculo, InfraccionTransito, TipoInfraccion, EstadoInfraccion, LegajoConductor } from '../../types/fleet';
import { Operario } from '../../types/werkos';
import { fleetService } from '../../services/fleetService';
import { werkosStore } from '../../services/store';

interface FleetHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPatente?: string;
  initialTab?: 'historial_gps' | 'infracciones' | 'legajo';
}

export const FleetHistoryModal: React.FC<FleetHistoryModalProps> = ({
  isOpen,
  onClose,
  initialPatente,
  initialTab = 'historial_gps',
}) => {
  const [activeTab, setActiveTab] = useState<'historial_gps' | 'infracciones' | 'legajo'>(initialTab);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [operarios, setOperarios] = useState<Operario[]>([]);
  const [infracciones, setInfracciones] = useState<InfraccionTransito[]>([]);

  // Search retroactivo state
  const [searchPatente, setSearchPatente] = useState<string>(initialPatente || '');
  const [searchFecha, setSearchFecha] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchHora, setSearchHora] = useState<string>('11:30');
  const [retroQueryResult, setRetroQueryResult] = useState<ReturnType<typeof fleetService.queryRetroactivePosition> | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Modal Registrar Infracción
  const [isRegisteringFine, setIsRegisteringFine] = useState<boolean>(false);
  const [selectedInfraccionDetalle, setSelectedInfraccionDetalle] = useState<InfraccionTransito | null>(null);

  // Form nueva multa
  const [formVehiculoId, setFormVehiculoId] = useState<string>('');
  const [formOperarioId, setFormOperarioId] = useState<string>('');
  const [formFechaHora, setFormFechaHora] = useState<string>(new Date().toISOString().slice(0, 16));
  const [formOrganismo, setFormOrganismo] = useState<string>('Gobierno de la Ciudad de Buenos Aires (GCBA)');
  const [formNumeroActa, setFormNumeroActa] = useState<string>('ACTA-GCBA-2026-');
  const [formTipo, setFormTipo] = useState<TipoInfraccion>('exceso_velocidad');
  const [formConcepto, setFormConcepto] = useState<string>('Exceso de velocidad detectado por fotomulta radar');
  const [formImporte, setFormImporte] = useState<number>(38500);
  const [formVencimiento, setFormVencimiento] = useState<string>(
    new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );
  const [formImputacion, setFormImputacion] = useState<'chofer' | 'empresa' | 'compartida' | 'en_revision'>('chofer');
  const [formNotasDescargo, setFormNotasDescargo] = useState<string>('');
  const [formDescontado, setFormDescontado] = useState<boolean>(false);

  // Legajo selection
  const [selectedOperarioIdForLegajo, setSelectedOperarioIdForLegajo] = useState<string>('op-002');
  const [legajoData, setLegajoData] = useState<LegajoConductor | null>(null);
  const [filterInfTipo, setFilterInfTipo] = useState<string>('todos');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refresh = () => {
    const vehs = fleetService.getVehiculos();
    const ops = werkosStore.getTenantOperarios();
    const infs = fleetService.getInfracciones();
    setVehiculos(vehs);
    setOperarios(ops);
    setInfracciones(infs);

    if (!searchPatente && vehs.length > 0) {
      setSearchPatente(vehs[0].patente);
    }
    if (!formVehiculoId && vehs.length > 0) {
      setFormVehiculoId(vehs[0].id);
    }
    if (!formOperarioId && ops.length > 0) {
      setFormOperarioId(ops[0].id);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refresh();
      if (initialPatente) {
        setSearchPatente(initialPatente);
      }
    }
  }, [isOpen, initialPatente]);

  useEffect(() => {
    if (selectedOperarioIdForLegajo) {
      const leg = fleetService.getLegajoConductor(selectedOperarioIdForLegajo);
      setLegajoData(leg);
    }
  }, [selectedOperarioIdForLegajo, infracciones]);

  if (!isOpen) return null;

  const handleEjecutarBusquedaRetroactiva = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchPatente) return;

    setIsSearching(true);
    const targetIso = `${searchFecha}T${searchHora}:00.000Z`;

    setTimeout(() => {
      const res = fleetService.queryRetroactivePosition(searchPatente, targetIso);
      setRetroQueryResult(res);
      setIsSearching(false);

      if (res.operarioAsignado) {
        setFormOperarioId(res.operarioAsignado.id);
      }
      if (res.vehiculo) {
        setFormVehiculoId(res.vehiculo.id);
      }
    }, 400);
  };

  const handleGuardarInfraccion = (e: React.FormEvent) => {
    e.preventDefault();
    const v = vehiculos.find((veh) => veh.id === formVehiculoId) || vehiculos[0];
    const op = operarios.find((oper) => oper.id === formOperarioId);

    const dnisPorOp: Record<string, string> = {
      'op-001': '33.918.240',
      'op-002': '38.492.110',
      'op-003': '35.120.844',
      'op-004': '36.882.109',
    };
    const legajosPorOp: Record<string, string> = {
      'op-001': 'LEG-015',
      'op-002': 'LEG-042',
      'op-003': 'LEG-028',
      'op-004': 'LEG-051',
    };

    fleetService.registerInfraccion({
      empresa_id: werkosStore.getCurrentEmpresaId(),
      vehiculoId: v.id,
      vehiculoPatente: v.patente,
      operarioId: op?.id,
      operarioNombre: op?.nombre || 'Chofer Asignado',
      operarioDni: op ? dnisPorOp[op.id] || '38.492.110' : 'N/D',
      operarioLegajo: op ? legajosPorOp[op.id] || 'LEG-042' : 'N/D',
      fechaHoraInfraccion: formFechaHora,
      organismoEmisor: formOrganismo,
      numeroActa: formNumeroActa || `ACTA-${Date.now().toString().slice(-6)}`,
      concepto: formConcepto,
      tipoInfraccion: formTipo,
      importeArs: Number(formImporte) || 0,
      fechaVencimientoPago: formVencimiento,
      estado: 'pendiente_pago',
      responsabilidadImputada: formImputacion,
      descontadoEnLiquidacion: formDescontado,
      notasDescargo: formNotasDescargo,
      registradoPor: werkosStore.getState().activeOperario?.nombre || 'Administración WerkOS',
      ubicacionGps: retroQueryResult?.posicionGps ? {
        lat: retroQueryResult.posicionGps.lat,
        lng: retroQueryResult.posicionGps.lng,
        direccionAproximada: retroQueryResult.posicionGps.direccionAproximada,
        velocidadRegistradaKmH: retroQueryResult.posicionGps.velocidadKmH,
      } : undefined,
    });

    setToastMessage('¡Multa registrada e imputada al Legajo del Conductor exitosamente!');
    setIsRegisteringFine(false);
    refresh();
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCambiarEstadoMulta = (id: string, nuevoEstado: EstadoInfraccion) => {
    fleetService.updateInfraccionEstado(id, nuevoEstado);
    setToastMessage(`Estado de la infracción actualizado a ${nuevoEstado.replace('_', ' ')}.`);
    refresh();
    setTimeout(() => setToastMessage(null), 2500);
  };

  const filteredInfracciones = infracciones.filter((inf) => {
    if (filterInfTipo === 'todos') return true;
    return inf.tipoInfraccion === filterInfTipo;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Historial GPS, Infracciones & Legajo de Choferes
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  v1.3 Fleet Audit
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Auditoría retroactiva de telemetría, imputación laboral de multas y scoring de seguridad vial.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-header Tabs */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('historial_gps')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'historial_gps'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Buscador Retroactivo GPS
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('infracciones')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'infracciones'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Registro de Infracciones ({infracciones.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('legajo')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'legajo'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Legajo Conductor & Scoring
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsRegisteringFine(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Registrar Multa
          </button>
        </div>

        {/* Toast Notifier */}
        {toastMessage && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-inner">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-white hover:opacity-80">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: BUSCADOR RETROACTIVO */}
          {activeTab === 'historial_gps' && (
            <div className="space-y-6">
              {/* Formulario de búsqueda temporal */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-3 text-slate-800 font-bold text-sm">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span>Consulta de Posición y Chofer en Bloque Horario Específico</span>
                </div>
                <form
                  onSubmit={handleEjecutarBusquedaRetroactiva}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Patente / Unidad:
                    </label>
                    <select
                      value={searchPatente}
                      onChange={(e) => setSearchPatente(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                    >
                      {vehiculos.map((v) => (
                        <option key={v.id} value={v.patente}>
                          {v.patente} • {v.modelo}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Fecha de la Infracción / Consulta:
                    </label>
                    <input
                      type="date"
                      value={searchFecha}
                      onChange={(e) => setSearchFecha(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Hora Exacta (hh:mm):
                    </label>
                    <input
                      type="time"
                      value={searchHora}
                      onChange={(e) => setSearchHora(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSearching}
                    className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    {isSearching ? (
                      <span>Consultando Telemetría...</span>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Verificar Conductor</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Resultado de la Búsqueda Retroactiva */}
              {retroQueryResult && (
                <div className="border border-indigo-100 bg-indigo-50/50 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <Check className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Registro Histórico Confirmado por Hardware GPS
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {retroQueryResult.mensaje}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFormFechaHora(`${searchFecha}T${searchHora}`);
                        setIsRegisteringFine(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Imputar Multa en este Instante
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Card 1: Conductor Asignado en ese momento */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <User className="w-3 h-3 text-indigo-600" /> Chofer Responsable en Bloque
                      </span>
                      <div className="text-sm font-bold text-slate-900">
                        {retroQueryResult.operarioAsignado?.nombre || 'Sin Chofer'}
                      </div>
                      <div className="text-xs text-slate-600 space-y-0.5">
                        <div>DNI: <strong className="font-mono">{retroQueryResult.operarioDni}</strong></div>
                        <div>Legajo: <strong className="font-mono text-indigo-700">{retroQueryResult.operarioLegajo}</strong></div>
                        <div>Infracciones previas: <strong>{retroQueryResult.infraccionesPreviasConductor}</strong></div>
                      </div>
                    </div>

                    {/* Card 2: Unidad y Velocidad */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Car className="w-3 h-3 text-emerald-600" /> Unidad & Telemetría
                      </span>
                      <div className="text-sm font-bold text-slate-900 font-mono">
                        {retroQueryResult.vehiculo?.patente}
                      </div>
                      <div className="text-xs text-slate-600 space-y-0.5">
                        <div>Modelo: <strong>{retroQueryResult.vehiculo?.modelo}</strong></div>
                        <div>
                          Velocidad calculada:{' '}
                          <strong className={retroQueryResult.posicionGps && retroQueryResult.posicionGps.velocidadKmH > 70 ? 'text-rose-600 font-bold' : 'text-slate-800'}>
                            {retroQueryResult.posicionGps?.velocidadKmH || 0} km/h
                          </strong>
                        </div>
                        <div>
                          Ignición:{' '}
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${retroQueryResult.posicionGps?.ignicionOn ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                            {retroQueryResult.posicionGps?.ignicionOn ? 'ON (En Marcha)' : 'OFF (Detenido)'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Ubicación y Dirección Aproximada */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-rose-600" /> Coordenadas & Dirección
                      </span>
                      <div className="text-xs font-semibold text-slate-800 line-clamp-2">
                        {retroQueryResult.posicionGps?.direccionAproximada || 'Panamericana Acceso Norte km 19'}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        Lat: {retroQueryResult.posicionGps?.lat.toFixed(4)}, Lng: {retroQueryResult.posicionGps?.lng.toFixed(4)}
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${retroQueryResult.posicionGps?.lat},${retroQueryResult.posicionGps?.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline pt-1"
                      >
                        Ver en Google Maps →
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Guía rápida de uso */}
              {!retroQueryResult && (
                <div className="p-8 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl space-y-2">
                  <Clock className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-sm font-bold text-slate-600">
                    Ingresa una patente, fecha y hora para realizar el cruce retroactivo
                  </p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    El algoritmo consultará los registros del hardware Teltonika FMB920 y los turnos de asignación para determinar quién conducía la camioneta en el instante exacto.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: REGISTRO DE INFRACCIONES */}
          {activeTab === 'infracciones' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Historial de Multas & Infracciones de Tránsito
                  </h3>
                  <p className="text-xs text-slate-500">
                    Control de importes, vencimientos y seguimiento de imputación en liquidaciones.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={filterInfTipo}
                    onChange={(e) => setFilterInfTipo(e.target.value)}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700"
                  >
                    <option value="todos">Todos los conceptos</option>
                    <option value="exceso_velocidad">Exceso de Velocidad</option>
                    <option value="estacionamiento_indebido">Estacionamiento Indebido</option>
                    <option value="semaforo_rojo">Semáforo en Rojo</option>
                    <option value="peaje_sin_tag">Telepase / Peaje</option>
                  </select>
                </div>
              </div>

              {filteredInfracciones.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <ShieldAlert className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">No hay infracciones registradas con el filtro seleccionado.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                        <th className="py-3 px-4">Fecha / Acta</th>
                        <th className="py-3 px-4">Vehículo</th>
                        <th className="py-3 px-4">Conductor Imputado</th>
                        <th className="py-3 px-4">Organismo / Concepto</th>
                        <th className="py-3 px-4">Importe</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredInfracciones.map((inf) => (
                        <tr key={inf.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">
                              {new Date(inf.fechaHoraInfraccion).toLocaleDateString()}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {inf.numeroActa || 'S/N'}
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                              {inf.vehiculoPatente}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800">
                              {inf.operarioNombre || 'Sin asignar'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              DNI: {inf.operarioDni} • {inf.operarioLegajo}
                            </div>
                          </td>

                          <td className="py-3 px-4 max-w-xs">
                            <div className="font-semibold text-slate-700 truncate">
                              {inf.organismoEmisor}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate" title={inf.concepto}>
                              {inf.concepto}
                            </div>
                          </td>

                          <td className="py-3 px-4 font-mono font-black text-rose-600">
                            ${inf.importeArs.toLocaleString('es-AR')}
                          </td>

                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                inf.estado === 'pendiente_pago'
                                  ? 'bg-amber-100 text-amber-800'
                                  : inf.estado === 'pagada_empresa'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : inf.estado === 'descontada_chofer'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {inf.estado.replace(/_/g, ' ')}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-right">
                            <select
                              value={inf.estado}
                              onChange={(e) => handleCambiarEstadoMulta(inf.id, e.target.value as EstadoInfraccion)}
                              className="bg-white border border-slate-300 rounded text-[11px] font-semibold text-slate-700 py-1 px-1.5 cursor-pointer"
                            >
                              <option value="pendiente_pago">Pendiente</option>
                              <option value="pagada_empresa">Pagada Empresa</option>
                              <option value="descontada_chofer">Descontada Chofer</option>
                              <option value="apelada">Apelada</option>
                              <option value="anulada">Anulada</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LEGAJO CONDUCTOR & SCORING */}
          {activeTab === 'legajo' && (
            <div className="space-y-6">
              {/* Selector de Conductor */}
              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Seleccionar Chofer / Conductor:
                </label>
                <select
                  value={selectedOperarioIdForLegajo}
                  onChange={(e) => setSelectedOperarioIdForLegajo(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  {operarios.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.nombre} ({op.rol.replace(/_/g, ' ')})
                    </option>
                  ))}
                </select>
              </div>

              {legajoData && (
                <div className="space-y-6">
                  {/* Resumen de Scoring y Licencia */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Score 1: Puntos Scoring */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Puntos Scoring (Base 20)
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-2xl font-black ${legajoData.puntosScoring <= 10 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {legajoData.puntosScoring} / 20
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {legajoData.puntosScoring >= 15 ? 'Conductor con registro óptimo' : 'Riesgo de suspensión por scoring'}
                      </p>
                    </div>

                    {/* Score 2: Multas Totales */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Multas en Histórico
                      </span>
                      <div className="text-2xl font-black text-slate-900">
                        {legajoData.totalInfraccionesHistorico}
                      </div>
                      <p className="text-[11px] text-rose-600 font-bold">
                        ${legajoData.montoTotalMultasArs.toLocaleString('es-AR')} acumulados
                      </p>
                    </div>

                    {/* Score 3: Score de Conducción */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Score Telemetría Segura
                      </span>
                      <div className="text-2xl font-black text-indigo-600">
                        {legajoData.scoreConduccion}%
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full"
                          style={{ width: `${legajoData.scoreConduccion}%` }}
                        />
                      </div>
                    </div>

                    {/* Score 4: Licencia de Conducir */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Licencia Nacional
                      </span>
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {legajoData.licenciaNumero}
                      </div>
                      <p className="text-[11px] text-emerald-600 font-bold">
                        Vence: {new Date(legajoData.licenciaVencimiento).toLocaleDateString()} (Vigente)
                      </p>
                    </div>
                  </div>

                  {/* Ficha Laboral del Conductor */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      Ficha Laboral de Antecedentes y Capacitaciones de {legajoData.nombreCompleto}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                        <span className="font-bold text-slate-700 text-[11px] uppercase">
                          Capacitaciones Viales Completadas:
                        </span>
                        {legajoData.capacitacionesSeguridadVial.map((cap) => (
                          <div key={cap.id} className="flex items-center justify-between text-slate-600">
                            <span className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              {cap.titulo}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">{cap.fecha}</span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                        <span className="font-bold text-slate-700 text-[11px] uppercase">
                          Resumen Disciplinario & Descuentos:
                        </span>
                        <p className="text-slate-600 text-[11px]">
                          Cualquier infracción confirmada con responsabilidad del chofer se imputa al legajo y puede ser descontada en la liquidación quincenal/mensual.
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            Apto Conducción Utilitarios
                          </span>
                          <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px]">
                            {legajoData.kmConducidosTotal.toLocaleString()} km auditados
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SUBMODAL: REGISTRAR INFRACCIÓN */}
        {isRegisteringFine && (
          <div className="fixed inset-0 z-60 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Registrar Infracción de Tránsito
                  </h3>
                </div>
                <button
                  onClick={() => setIsRegisteringFine(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleGuardarInfraccion} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Vehículo:
                    </label>
                    <select
                      value={formVehiculoId}
                      onChange={(e) => setFormVehiculoId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    >
                      {vehiculos.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.patente} ({v.modelo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Conductor Imputado:
                    </label>
                    <select
                      value={formOperarioId}
                      onChange={(e) => setFormOperarioId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-bold"
                    >
                      {operarios.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Fecha y Hora de la Falta:
                    </label>
                    <input
                      type="datetime-local"
                      value={formFechaHora}
                      onChange={(e) => setFormFechaHora(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      N° Acta / Causa:
                    </label>
                    <input
                      type="text"
                      value={formNumeroActa}
                      onChange={(e) => setFormNumeroActa(e.target.value)}
                      placeholder="Ej: ACTA-PBA-984210"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Organismo Emisor:
                    </label>
                    <input
                      type="text"
                      value={formOrganismo}
                      onChange={(e) => setFormOrganismo(e.target.value)}
                      placeholder="Ej: GCBA / PBA / San Isidro"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Tipo de Infracción:
                    </label>
                    <select
                      value={formTipo}
                      onChange={(e) => setFormTipo(e.target.value as TipoInfraccion)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    >
                      <option value="exceso_velocidad">Exceso de Velocidad</option>
                      <option value="estacionamiento_indebido">Estacionamiento Indebido</option>
                      <option value="semaforo_rojo">Semáforo en Rojo</option>
                      <option value="peaje_sin_tag">Telepase / Peaje</option>
                      <option value="uso_celular">Uso de Celular al Volante</option>
                      <option value="falta_cinturon">Falta de Cinturón</option>
                      <option value="otro">Otro Concepto</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Concepto Detallado:
                  </label>
                  <input
                    type="text"
                    value={formConcepto}
                    onChange={(e) => setFormConcepto(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Importe ($ ARS):
                    </label>
                    <input
                      type="number"
                      value={formImporte}
                      onChange={(e) => setFormImporte(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono font-bold text-rose-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Fecha Límite Pago:
                    </label>
                    <input
                      type="date"
                      value={formVencimiento}
                      onChange={(e) => setFormVencimiento(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Responsabilidad Imputada:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['chofer', 'empresa', 'compartida'] as const).map((imp) => (
                      <button
                        key={imp}
                        type="button"
                        onClick={() => setFormImputacion(imp)}
                        className={`py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                          formImputacion === imp
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {imp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsRegisteringFine(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-md shadow-rose-600/20 cursor-pointer"
                  >
                    Guardar e Imputar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
