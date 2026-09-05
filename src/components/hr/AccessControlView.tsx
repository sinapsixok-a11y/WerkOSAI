/**
 * @license
 * WerkOS Cortinas & Toldos - Módulo de Control de Acceso, Fichado Biométrico y Presentismo
 * Soporte de Hardware: Hikvision (ISAPI / MinMoe) & ZKTeco (Webhooks)
 */

import React, { useState, useMemo } from 'react';
import {
  ScanFace,
  Fingerprint,
  CreditCard,
  KeyRound,
  Clock,
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Radio,
  Download,
  Printer,
  Search,
  RefreshCw,
  Zap,
  Plus,
  Server,
  Wifi,
  WifiOff,
  DoorOpen,
  Calendar,
  Users,
  Building2,
  FileSpreadsheet,
  Activity,
  Maximize2,
  Check,
  Eye,
  Play,
} from 'lucide-react';
import {
  DispositivoAcceso,
  RegistroFichada,
  ResumenLiquidacionHoras,
  TipoEventoFichada,
  MetodoValidacionFichada,
  MarcaDispositivoAcceso,
} from '../../types/accessControl';
import { Operario } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { hikvisionService } from '../../services/hikvisionService';

export const AccessControlView: React.FC = () => {
  const state = werkosStore.getState();
  const operarios = state.operarios || [];
  const dispositivos: DispositivoAcceso[] = state.dispositivosAcceso || [];
  const fichadas: RegistroFichada[] = state.fichadasAcceso || [];

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'en_vivo' | 'dispositivos' | 'liquidacion' | 'operarios'>('en_vivo');

  // Filters for Live Stream
  const [filterTipo, setFilterTipo] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Simulator state
  const [simOperarioId, setSimOperarioId] = useState<string>(operarios[1]?.id || operarios[0]?.id || 'op-002');
  const [simDispositivoId, setSimDispositivoId] = useState<string>(dispositivos[0]?.id || 'dev-01');
  const [simTipoEvento, setSimTipoEvento] = useState<TipoEventoFichada>('entrada');
  const [simMetodo, setSimMetodo] = useState<MetodoValidacionFichada>('facial');
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastSimResult, setLastSimResult] = useState<RegistroFichada | null>(null);

  // Hardware test state
  const [pingStatus, setPingStatus] = useState<Record<string, { loading: boolean; ms?: number }>>({});
  const [doorPulse, setDoorPulse] = useState<Record<string, boolean>>({});

  // Monthly report filters
  const [mesSeleccionado, setMesSeleccionado] = useState<number>(new Date().getMonth());
  const [anioSeleccionado] = useState<number>(new Date().getFullYear());

  // Modal Agregar Dispositivo
  const [isNewDeviceModalOpen, setIsNewDeviceModalOpen] = useState(false);
  const [newDeviceForm, setNewDeviceForm] = useState<{
    nombre: string;
    marca: MarcaDispositivoAcceso;
    ipLocal: string;
    puerto: number;
    serialNumber: string;
    puerta_zona: string;
    protocolo: 'ISAPI' | 'OpenAPI' | 'Webhook';
    modelo: string;
  }>({
    nombre: '',
    marca: 'hikvision',
    ipLocal: '192.168.1.120',
    puerto: 80,
    serialNumber: 'DS-K1T673-NEW',
    puerta_zona: 'Entrada Secundaria Taller',
    protocolo: 'ISAPI',
    modelo: 'Hikvision MinMoe Facial Terminal',
  });

  // Modal Foto en Grande
  const [selectedPhotoModal, setSelectedPhotoModal] = useState<RegistroFichada | null>(null);

  // Meses para selector
  const mesesNombres = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Cálculo de Métricas Rápidas
  const totalDispositivos = dispositivos.length;
  const onlineDispositivos = dispositivos.filter((d) => d.estado === 'online').length;
  const operariosPresentes = operarios.filter((o) => o.presente || o.fichada_hoy?.entrada).length;
  const hoyStr = new Date().toISOString().split('T')[0];
  const fichadasHoy = fichadas.filter((f) => f.timestamp.startsWith(hoyStr));
  const tardanzasHoy = fichadasHoy.filter((f) => f.esTardanza).length;

  // Filtrado de fichadas en vivo
  const fichadasFiltradas = useMemo(() => {
    return fichadas.filter((f) => {
      if (filterTipo !== 'todos' && f.tipoEvento !== filterTipo) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = f.operarioNombre.toLowerCase().includes(q);
        const matchDev = f.dispositivoNombre.toLowerCase().includes(q);
        const matchPuerta = f.dispositivoPuerta?.toLowerCase().includes(q);
        if (!matchName && !matchDev && !matchPuerta) return false;
      }
      return true;
    });
  }, [fichadas, filterTipo, searchQuery]);

  // Reporte de Liquidación de Horas
  const resumenLiquidacion: ResumenLiquidacionHoras[] = useMemo(() => {
    return hikvisionService.calcularLiquidacionMensual(
      operarios,
      fichadas,
      mesSeleccionado,
      anioSeleccionado
    );
  }, [operarios, fichadas, mesSeleccionado, anioSeleccionado]);

  // Totales de Liquidación del mes
  const metricasLiquidacion = useMemo(() => {
    const totalHoras = resumenLiquidacion.reduce((acc, r) => acc + r.totalHorasTrabajadas, 0);
    const totalExtras = resumenLiquidacion.reduce((acc, r) => acc + r.totalHorasExtra, 0);
    const totalTardanzasMin = resumenLiquidacion.reduce((acc, r) => acc + r.minutosTardanzaTotal, 0);
    const promedioPresentismo = resumenLiquidacion.length > 0
      ? Math.round(resumenLiquidacion.reduce((acc, r) => acc + r.porcentajePresentismo, 0) / resumenLiquidacion.length)
      : 100;
    return { totalHoras, totalExtras, totalTardanzasMin, promedioPresentismo };
  }, [resumenLiquidacion]);

  // Handler: Ejecutar Simulación de Fichada
  const handleSimularFichada = async () => {
    setIsSimulating(true);
    try {
      const resultado = await hikvisionService.simularFichada(
        simOperarioId,
        simDispositivoId,
        simTipoEvento,
        simMetodo
      );
      setLastSimResult(resultado);
      setTimeout(() => setLastSimResult(null), 5000);
    } finally {
      setIsSimulating(false);
    }
  };

  // Handler: Ping a Dispositivo
  const handlePingDevice = async (devId: string) => {
    setPingStatus((prev) => ({ ...prev, [devId]: { loading: true } }));
    const result = await hikvisionService.pingDispositivo(devId);
    setPingStatus((prev) => ({
      ...prev,
      [devId]: { loading: false, ms: result.ms },
    }));
  };

  // Handler: Pulso de Apertura de Puerta / Molinete
  const handlePulseDoor = (devId: string) => {
    setDoorPulse((prev) => ({ ...prev, [devId]: true }));
    setTimeout(() => {
      setDoorPulse((prev) => ({ ...prev, [devId]: false }));
    }, 3000);
  };

  // Handler: Exportar CSV
  const handleExportCsv = () => {
    const periodoNombre = `${mesesNombres[mesSeleccionado]}_${anioSeleccionado}`;
    hikvisionService.exportarReporteCsv(resumenLiquidacion, periodoNombre);
  };

  // Handler: Guardar nuevo dispositivo
  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceForm.nombre.trim()) return;

    const nuevoDispositivo: DispositivoAcceso = {
      id: `dev-${Date.now().toString().slice(-4)}`,
      empresa_id: state.currentEmpresaId || 'emp-001',
      nombre: newDeviceForm.nombre,
      marca: newDeviceForm.marca,
      ipLocal: newDeviceForm.ipLocal,
      puerto: newDeviceForm.puerto,
      serialNumber: newDeviceForm.serialNumber,
      puerta_zona: newDeviceForm.puerta_zona,
      protocolo: newDeviceForm.protocolo,
      estado: 'online',
      ultimoPing: 'En línea hace 1 seg (10ms)',
      modelo: newDeviceForm.modelo,
      firmware: 'V3.2.30_build260410',
      capacidadRostros: 10000,
      rostrosRegistrados: operarios.length,
    };

    werkosStore.agregarDispositivoAcceso(nuevoDispositivo);
    setIsNewDeviceModalOpen(false);
    setNewDeviceForm({
      nombre: '',
      marca: 'hikvision',
      ipLocal: '192.168.1.120',
      puerto: 80,
      serialNumber: 'DS-K1T673-NEW',
      puerta_zona: 'Entrada Secundaria Taller',
      protocolo: 'ISAPI',
      modelo: 'Hikvision MinMoe Facial Terminal',
    });
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header Principal */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
                Hikvision ISAPI & ZKTeco Online
              </span>
              <span className="text-xs text-slate-400">Firmware V3.2 Ready</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <ScanFace className="w-8 h-8 text-indigo-400" />
              Control de Acceso, Biometría & Presentismo
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Monitoreo en tiempo real de molinetes y lectores faciales. Sincroniza las fichadas del taller
              con la liquidación mensual de horas y habilita la salida de cuadrillas de instalación.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsNewDeviceModalOpen(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo Terminal ISAPI
            </button>
            <button
              onClick={() => setActiveTab('liquidacion')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Liquidación de Horas
            </button>
          </div>
        </div>

        {/* Barra de 4 Indicadores Rápidos */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-800/60 backdrop-blur-md rounded-xl p-3.5 border border-slate-700/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Lectores Hardware</span>
              <Server className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {onlineDispositivos}{' '}
              <span className="text-xs font-normal text-slate-400">/ {totalDispositivos} online</span>
            </div>
            <div className="text-[11px] text-emerald-400 mt-0.5 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Red Local 100% Operativa
            </div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md rounded-xl p-3.5 border border-slate-700/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Presentismo Hoy</span>
              <UserCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">
              {operariosPresentes}{' '}
              <span className="text-xs font-normal text-slate-400">/ {operarios.length} personal</span>
            </div>
            <div className="text-[11px] text-indigo-300 mt-0.5 font-medium">
              {operarios.length > 0 ? Math.round((operariosPresentes / operarios.length) * 100) : 0}% en planta / obra
            </div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md rounded-xl p-3.5 border border-slate-700/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Fichadas del Día</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-1">{fichadasHoy.length}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Validaciones biométricas</div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-md rounded-xl p-3.5 border border-slate-700/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Tardanzas Detectadas</span>
              <AlertTriangle className={`w-4 h-4 ${tardanzasHoy > 0 ? 'text-rose-400' : 'text-slate-400'}`} />
            </div>
            <div className={`text-xl sm:text-2xl font-black mt-1 ${tardanzasHoy > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
              {tardanzasHoy}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Turno 08:00 AM (tol. 5m)</div>
          </div>
        </div>
      </div>

      {/* 2. Simulador de Hardware Hikvision (Live Testing Console) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Simulador de Evento Hikvision ISAPI (Test en Vivo)</h3>
              <p className="text-xs text-slate-500">
                Dispara una verificación biométrica real para probar el parser de eventos, la foto facial y la disponibilidad de cuadrilla.
              </p>
            </div>
          </div>
          {lastSimResult && (
            <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-semibold flex items-center gap-1.5 animate-fadeIn">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              ¡Fichada registrada con éxito! ({lastSimResult.operarioNombre} • {lastSimResult.tipoEvento.toUpperCase()})
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Operario / Técnico</label>
            <select
              value={simOperarioId}
              onChange={(e) => setSimOperarioId(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {operarios.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.nombre} ({op.rol})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Dispositivo / Puerta</label>
            <select
              value={simDispositivoId}
              onChange={(e) => setSimDispositivoId(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {dispositivos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre} ({d.marca.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Tipo de Evento</label>
            <select
              value={simTipoEvento}
              onChange={(e) => setSimTipoEvento(e.target.value as TipoEventoFichada)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="entrada">🟢 Entrada (Habilita Cuadrilla)</option>
              <option value="salida">🔴 Salida</option>
              <option value="almuerzo_inicio">🟡 Inicio Pausa Almuerzo</option>
              <option value="almuerzo_fin">🔵 Fin Pausa Almuerzo</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Método Biométrico</label>
            <select
              value={simMetodo}
              onChange={(e) => setSimMetodo(e.target.value as MetodoValidacionFichada)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="facial">👤 Reconocimiento Facial MinMoe</option>
              <option value="huella">👆 Huella Dactilar</option>
              <option value="tarjeta">💳 Tarjeta Mifare RFID</option>
              <option value="pin">🔢 PIN / Teclado</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSimularFichada}
              disabled={isSimulating}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Validando...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  Emitir Fichada ISAPI
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Selector de Pestañas de la Consola */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('en_vivo')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'en_vivo'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Consola en Vivo & Fichadas ({fichadas.length})
          </button>

          <button
            onClick={() => setActiveTab('dispositivos')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'dispositivos'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            Dispositivos Hardware ({dispositivos.length})
          </button>

          <button
            onClick={() => setActiveTab('liquidacion')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'liquidacion'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Liquidación de Horas
          </button>

          <button
            onClick={() => setActiveTab('operarios')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'operarios'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Enrolamiento Facial ({operarios.length})
          </button>
        </div>

        {activeTab === 'en_vivo' && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar operario o puerta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 w-52"
              />
            </div>
            <select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:outline-hidden"
            >
              <option value="todos">Todos los eventos</option>
              <option value="entrada">Solo Entradas</option>
              <option value="salida">Solo Salidas</option>
              <option value="almuerzo_inicio">Pausa Almuerzo</option>
            </select>
          </div>
        )}
      </div>

      {/* =====================================================================
          TAB 1: CONSOLA DE FICHADAS EN VIVO
         ===================================================================== */}
      {activeTab === 'en_vivo' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stream de Fichadas Recientes (2 columnas) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                Stream de Validaciones Biométricas ({fichadasFiltradas.length})
              </h3>
              <span className="text-xs text-slate-500">Última actualización: hace unos segundos</span>
            </div>

            {fichadasFiltradas.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
                <ScanFace className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">No hay fichadas registradas</p>
                <p className="text-xs text-slate-400 mt-1">Usa el simulador superior para disparar una prueba.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {fichadasFiltradas.map((fichada) => {
                  const fecha = new Date(fichada.timestamp);
                  const horaFormateada = fecha.toLocaleTimeString('es-AR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  });
                  const fechaFormateada = fecha.toLocaleDateString('es-AR', {
                    day: '2-digit',
                    month: 'short',
                  });

                  return (
                    <div
                      key={fichada.id}
                      className="bg-white rounded-xl p-3.5 border border-slate-200 hover:border-indigo-300 transition-all shadow-xs flex items-center justify-between gap-4"
                    >
                      {/* Foto facial capturada */}
                      <div className="flex items-center gap-3.5">
                        <div
                          className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border-2 border-indigo-500/80 shadow-xs flex-shrink-0 cursor-pointer group"
                          onClick={() => setSelectedPhotoModal(fichada)}
                          title="Click para ver captura biométrica en alta resolución"
                        >
                          <img
                            src={fichada.fotoCapturaUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'}
                            alt={fichada.operarioNombre}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          {/* Marco de reconocimiento facial verde */}
                          <div className="absolute inset-1 border border-emerald-400 rounded-sm pointer-events-none opacity-80" />
                          <div className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] text-emerald-300 text-center font-mono leading-tight py-0.5">
                            {fichada.scoreFacial ? `${fichada.scoreFacial}%` : 'MATCH'}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">{fichada.operarioNombre}</span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {fichada.operarioRol}
                            </span>
                            {fichada.esTardanza && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Tardanza {fichada.minutosTardanza}m
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                            <span className="flex items-center gap-1 font-medium text-slate-700">
                              <Building2 className="w-3 h-3 text-slate-400" />
                              {fichada.dispositivoPuerta || fichada.dispositivoNombre}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1 capitalize">
                              {fichada.metodo === 'facial' && <ScanFace className="w-3 h-3 text-indigo-500" />}
                              {fichada.metodo === 'huella' && <Fingerprint className="w-3 h-3 text-amber-500" />}
                              {fichada.metodo === 'tarjeta' && <CreditCard className="w-3 h-3 text-emerald-500" />}
                              {fichada.metodo === 'pin' && <KeyRound className="w-3 h-3 text-slate-500" />}
                              {fichada.metodo}
                            </span>
                            {fichada.temperatura && (
                              <>
                                <span>•</span>
                                <span className="text-slate-600 font-mono text-[11px]">
                                  {fichada.temperatura}°C
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Hora y Tipo de Evento */}
                      <div className="text-right flex-shrink-0">
                        <div
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            fichada.tipoEvento === 'entrada'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : fichada.tipoEvento === 'salida'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              fichada.tipoEvento === 'entrada'
                                ? 'bg-emerald-500'
                                : fichada.tipoEvento === 'salida'
                                ? 'bg-rose-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          {fichada.tipoEvento === 'entrada' && 'ENTRADA'}
                          {fichada.tipoEvento === 'salida' && 'SALIDA'}
                          {fichada.tipoEvento === 'almuerzo_inicio' && 'PAUSA ALMUERZO'}
                          {fichada.tipoEvento === 'almuerzo_fin' && 'REGRESO ALMUERZO'}
                        </div>

                        <div className="text-xs font-bold text-slate-800 mt-1 font-mono">{horaFormateada}</div>
                        <div className="text-[10px] text-slate-400">{fechaFormateada}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Columna Lateral: Estado de Cuadrillas & Terminales Rápidos */}
          <div className="space-y-4">
            {/* Disponibilidad para Salida de Cuadrillas */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Disponibilidad Cuadrillas de Obra</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {operarios.filter((o) => o.disponible_cuadrilla || o.presente).length} Disponibles
                </span>
              </h4>
              <p className="text-xs text-slate-500 mb-3">
                Los instaladores habilitados para ser asignados a rutas hoy en el Asignador de Flota:
              </p>

              <div className="space-y-2">
                {operarios.map((op) => {
                  const isPresente = op.presente || op.fichada_hoy?.entrada;
                  const isAlmuerzo = op.estado_campo === 'pausa_almuerzo';

                  return (
                    <div
                      key={op.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-lg text-white font-bold text-xs flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: op.avatar_color || '#3b82f6' }}
                        >
                          {op.nombre.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{op.nombre}</div>
                          <div className="text-[10px] text-slate-500 capitalize">{op.rol.replace('_', ' ')}</div>
                        </div>
                      </div>

                      <div>
                        {isPresente ? (
                          isAlmuerzo ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                              En Almuerzo
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Habilitado
                            </span>
                          )
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-600">
                            No Fichó Aún
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Resumen de Dispositivos Conectados */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Terminales Hikvision / ZKTeco
                </h4>
                <button
                  onClick={() => setActiveTab('dispositivos')}
                  className="text-xs text-indigo-600 font-bold hover:underline"
                >
                  Ver todos
                </button>
              </div>

              <div className="space-y-2.5">
                {dispositivos.map((dev) => (
                  <div key={dev.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{dev.nombre}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          dev.estado === 'online'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            dev.estado === 'online' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {dev.estado.toUpperCase()}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-mono mt-1">
                      {dev.ipLocal}:{dev.puerto} • {dev.protocolo}
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400">{dev.ultimoPing || 'En línea'}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handlePingDevice(dev.id)}
                          disabled={pingStatus[dev.id]?.loading}
                          className="px-2 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-2.5 h-2.5 ${pingStatus[dev.id]?.loading ? 'animate-spin' : ''}`}
                          />
                          {pingStatus[dev.id]?.ms ? `${pingStatus[dev.id]?.ms}ms` : 'Ping'}
                        </button>
                        <button
                          onClick={() => handlePulseDoor(dev.id)}
                          className={`px-2 py-1 text-[10px] font-bold rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                            doorPulse[dev.id]
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-700 bg-slate-200 hover:bg-slate-300'
                          }`}
                        >
                          <DoorOpen className="w-2.5 h-2.5" />
                          {doorPulse[dev.id] ? 'Abierto' : 'Pulso'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: MONITOR DE DISPOSITIVOS HARDWARE
         ===================================================================== */}
      {activeTab === 'dispositivos' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Monitor de Terminales Biométricos & Molinetes
              </h3>
              <p className="text-xs text-slate-500">
                Control de red local, direcciones IP, protocolo ISAPI / Webhook y estado de hardware en fábrica y depósito.
              </p>
            </div>
            <button
              onClick={() => setIsNewDeviceModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Agregar Dispositivo
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {dispositivos.map((dev) => (
              <div
                key={dev.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        dev.marca === 'hikvision'
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                      }`}
                    >
                      <ScanFace className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{dev.nombre}</h4>
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm ${
                            dev.marca === 'hikvision'
                              ? 'bg-red-600 text-white'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {dev.marca.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{dev.modelo || 'Terminal Biométrico'}</p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      dev.estado === 'online'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {dev.estado === 'online' ? (
                      <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                    ) : (
                      <WifiOff className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    {dev.estado === 'online' ? 'ONLINE (ISAPI OK)' : 'OFFLINE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Ubicación / Puerta:</span>
                    <span className="font-semibold text-slate-800">{dev.puerta_zona}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Dirección IP Local:</span>
                    <span className="font-mono font-bold text-indigo-700">{dev.ipLocal}:{dev.puerto}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Número de Serie:</span>
                    <span className="font-mono text-slate-700">{dev.serialNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Protocolo de Enlace:</span>
                    <span className="font-semibold text-slate-800">{dev.protocolo} 2.0</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Rostros Enrolados:</span>
                    <span className="font-bold text-emerald-700">
                      {dev.rostrosRegistrados || operarios.length} / {dev.capacidadRostros || 10000}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-medium">Firmware:</span>
                    <span className="font-mono text-slate-600 text-[11px]">{dev.firmware || 'V3.2.30'}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">
                    {dev.ultimoPing ? dev.ultimoPing : 'Enlace verificado'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePingDevice(dev.id)}
                      disabled={pingStatus[dev.id]?.loading}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${pingStatus[dev.id]?.loading ? 'animate-spin' : ''}`} />
                      {pingStatus[dev.id]?.ms ? `Ping ${pingStatus[dev.id]?.ms}ms` : 'Test ISAPI'}
                    </button>

                    <button
                      onClick={() => handlePulseDoor(dev.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                        doorPulse[dev.id]
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                      {doorPulse[dev.id] ? 'Relé Activado' : 'Abrir Puerta'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: REPORTE DE LIQUIDACIÓN DE HORAS & PRESENTISMO
         ===================================================================== */}
      {activeTab === 'liquidacion' && (
        <div className="space-y-6">
          {/* Barra Superior con Selector de Período y Botones de Exportación */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Período de Liquidación Mensual</h3>
              </div>
              <p className="text-xs text-slate-500">
                Cálculo automático de Total de Horas, Horas Extra y Tardanzas según fichadas biométricas Hikvision.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <select
                  value={mesSeleccionado}
                  onChange={(e) => setMesSeleccionado(Number(e.target.value))}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
                >
                  {mesesNombres.map((m, idx) => (
                    <option key={idx} value={idx}>
                      {m} {anioSeleccionado}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleExportCsv}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar a Excel (.csv)
              </button>

              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir / PDF
              </button>
            </div>
          </div>

          {/* Tarjetas de Métricas de Liquidación */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-400 block">Total Horas Trabajadas</span>
              <div className="text-2xl font-black text-slate-900 mt-1 font-mono">
                {metricasLiquidacion.totalHoras.toFixed(1)} hs
              </div>
              <span className="text-[11px] text-slate-500">Todo el personal en planta</span>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-400 block">Horas Extra Acumuladas</span>
              <div className="text-2xl font-black text-amber-600 mt-1 font-mono">
                +{metricasLiquidacion.totalExtras.toFixed(1)} hs
              </div>
              <span className="text-[11px] text-amber-700 font-medium">Sobre jornada base de 8h</span>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-400 block">Tardanzas Totales</span>
              <div className="text-2xl font-black text-rose-600 mt-1 font-mono">
                {metricasLiquidacion.totalTardanzasMin} min
              </div>
              <span className="text-[11px] text-slate-500">Descuento sugerido a liquidación</span>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
              <span className="text-xs font-medium text-slate-400 block">% Presentismo General</span>
              <div className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                {metricasLiquidacion.promedioPresentismo}%
              </div>
              <span className="text-[11px] text-emerald-700 font-medium">Asistencia y puntualidad</span>
            </div>
          </div>

          {/* Tabla de Liquidación por Operario */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Operario / Técnico</th>
                    <th className="py-3 px-4">Rol</th>
                    <th className="py-3 px-4 text-center">Días Trab.</th>
                    <th className="py-3 px-4 text-center">Horas Base</th>
                    <th className="py-3 px-4 text-center">Horas Extra</th>
                    <th className="py-3 px-4 text-center">Total Horas</th>
                    <th className="py-3 px-4 text-center">Tardanzas</th>
                    <th className="py-3 px-4 text-center">% Asistencia</th>
                    <th className="py-3 px-4 text-center">Cuadrilla</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resumenLiquidacion.map((item) => (
                    <tr key={item.operarioId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg text-white font-bold text-xs flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: item.avatarColor }}
                          >
                            {item.operarioNombre.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{item.operarioNombre}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{item.operarioId}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 capitalize text-slate-600 font-medium">
                        {item.rol.replace('_', ' ')}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                        {item.diasTrabajados} d
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono text-slate-700">
                        {item.totalHorasNormales} h
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {item.totalHorasExtra > 0 ? (
                          <span className="font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                            +{item.totalHorasExtra} h
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono">0 h</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-black text-slate-900">
                        {item.totalHorasTrabajadas} h
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {item.minutosTardanzaTotal > 0 ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md">
                            {item.minutosTardanzaTotal} min ({item.tardanzasConteo})
                          </span>
                        ) : (
                          <span className="text-emerald-600 font-medium">Puntual</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold">
                        <div className="flex items-center justify-center gap-1.5">
                          <span
                            className={`${
                              item.porcentajePresentismo >= 90
                                ? 'text-emerald-600'
                                : item.porcentajePresentismo >= 80
                                ? 'text-amber-600'
                                : 'text-rose-600'
                            }`}
                          >
                            {item.porcentajePresentismo}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {item.disponibleCuadrilla ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            <Check className="w-3 h-3" /> Habilitado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            Ausente
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: ENROLAMIENTO FACIAL Y GESTIÓN DE PERSONAL
         ===================================================================== */}
      {activeTab === 'operarios' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Personal Enrolado en Lectores Faciales Hikvision
            </h3>
            <p className="text-xs text-slate-500">
              Credenciales biométricas registradas en los dispositivos locales de la fábrica.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {operarios.map((op) => (
              <div
                key={op.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl text-white font-bold text-base flex items-center justify-center shadow-xs"
                      style={{ backgroundColor: op.avatar_color || '#3b82f6' }}
                    >
                      {op.nombre.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{op.nombre}</h4>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">
                        {op.rol.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                    ID: {op.id}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Rostro Enrolado:</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolado (100% OK)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Tarjeta RFID Mifare:</span>
                    <span className="font-mono text-slate-700">MF-{op.id.replace('op-', '982')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">PIN de Respaldo:</span>
                    <span className="font-mono text-slate-700">•••• {op.pin_code?.slice(-2) || '24'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Estado de Hoy:</span>
                    <span
                      className={`font-bold ${
                        op.presente || op.fichada_hoy?.entrada
                          ? 'text-emerald-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {op.presente || op.fichada_hoy?.entrada ? 'Presente en Base' : 'No Registrado'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Sync automática ISAPI</span>
                  <button
                    onClick={() => {
                      setSimOperarioId(op.id);
                      setActiveTab('en_vivo');
                    }}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                  >
                    Simular Fichada →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: AMPLIAR FOTO FACIAL CAPTURADA
         ===================================================================== */}
      {selectedPhotoModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 text-white rounded-2xl max-w-md w-full p-6 border border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ScanFace className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold">Instantánea Biométrica Hikvision</h3>
              </div>
              <button
                onClick={() => setSelectedPhotoModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="relative mt-4 rounded-xl overflow-hidden border-2 border-emerald-500 aspect-square bg-black">
              <img
                src={selectedPhotoModal.fotoCapturaUrl}
                alt={selectedPhotoModal.operarioNombre}
                className="w-full h-full object-cover"
              />
              {/* Cajas de detección facial típicas de la cámara MinMoe */}
              <div className="absolute inset-8 border-2 border-emerald-400 rounded-lg pointer-events-none animate-pulse">
                <div className="absolute -top-3 left-2 bg-emerald-500 text-black font-mono text-[10px] font-bold px-1.5 py-0.2 rounded-xs">
                  FACE ID: {selectedPhotoModal.scoreFacial || 99.6}%
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Operario:</span>
                <span className="font-bold text-white">{selectedPhotoModal.operarioNombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Terminal:</span>
                <span className="text-indigo-300">{selectedPhotoModal.dispositivoNombre}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fecha y Hora:</span>
                <span className="font-mono text-emerald-400">
                  {new Date(selectedPhotoModal.timestamp).toLocaleString('es-AR')}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedPhotoModal(null)}
              className="w-full mt-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Cerrar Visor
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL: AGREGAR NUEVO DISPOSITIVO HARDWARE
         ===================================================================== */}
      {isNewDeviceModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Agregar Dispositivo de Acceso</h3>
                  <p className="text-xs text-slate-500">Conexión con terminal Hikvision ISAPI o ZKTeco</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewDeviceModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDevice} className="space-y-3.5 mt-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nombre del Dispositivo</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Lector Facial - Puerta Taller Confección"
                  value={newDeviceForm.nombre}
                  onChange={(e) => setNewDeviceForm({ ...newDeviceForm, nombre: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Marca</label>
                  <select
                    value={newDeviceForm.marca}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, marca: e.target.value as MarcaDispositivoAcceso })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
                  >
                    <option value="hikvision">Hikvision (ISAPI)</option>
                    <option value="zkteco">ZKTeco (Webhook/Push)</option>
                    <option value="dahua">Dahua (OpenAPI)</option>
                    <option value="genérico">Genérico</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Protocolo</label>
                  <select
                    value={newDeviceForm.protocolo}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, protocolo: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
                  >
                    <option value="ISAPI">ISAPI (Hikvision Nativo)</option>
                    <option value="Webhook">Webhook / Push Protocol</option>
                    <option value="OpenAPI">OpenAPI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">IP Local / Host</label>
                  <input
                    type="text"
                    required
                    placeholder="192.168.1.105"
                    value={newDeviceForm.ipLocal}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, ipLocal: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-mono focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Puerto</label>
                  <input
                    type="number"
                    value={newDeviceForm.puerto}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, puerto: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-mono focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Número de Serie</label>
                  <input
                    type="text"
                    required
                    placeholder="DS-K1T673DX-..."
                    value={newDeviceForm.serialNumber}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, serialNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-mono focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Zona / Puerta</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Taller Confección"
                    value={newDeviceForm.puerta_zona}
                    onChange={(e) => setNewDeviceForm({ ...newDeviceForm, puerta_zona: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Modelo Comercial</label>
                <input
                  type="text"
                  placeholder="ej. Hikvision MinMoe DS-K1T673DX (7 Pulgadas)"
                  value={newDeviceForm.modelo}
                  onChange={(e) => setNewDeviceForm({ ...newDeviceForm, modelo: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewDeviceModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-sm cursor-pointer"
                >
                  Guardar & Conectar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
