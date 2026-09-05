import React, { useState } from 'react';
import {
  Truck,
  Fuel,
  Navigation,
  Radio,
  CheckCircle2,
  Wrench,
  Gauge,
  Clock,
  ShieldCheck,
  Zap,
  MapPin,
  Flame,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Layers,
  Smartphone,
  Check,
} from 'lucide-react';

interface FleetLogisticsShowcaseProps {
  onOpenFleetDemo?: () => void;
  onOpenRegister: () => void;
}

export const FleetLogisticsShowcase: React.FC<FleetLogisticsShowcaseProps> = ({
  onOpenFleetDemo,
  onOpenRegister,
}) => {
  const [activeTab, setActiveTab] = useState<'asignacion' | 'combustible' | 'geocerca'>('geocerca');
  const [geofenceSimProgress, setGeofenceSimProgress] = useState<number>(85); // % distance to site

  return (
    <section id="cerebro-logistico" className="py-20 bg-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Subtle Grid / Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Novedad WerkOS v1.2 • Fleet & Telemetry Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Cerebro Logístico & Control de Flotas con Hardware GPS
          </h2>
          <p className="text-slate-400 text-sm sm:text-base font-normal leading-relaxed">
            Elimina la incertidumbre en la calle. Monitorea vehículos reales con hardware telemático (Teltonika, Traccar, Queclink), audita consumos de combustible y valida llegadas a obras de forma 100% automática.
          </p>

          {/* Badges Hub */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Hardware GPS Ready</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Geofencing Activo (50m Auto Check-in)</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Fuel className="w-3.5 h-3.5 text-amber-400" />
              <span>Auditoría de Rendimiento (L/100km)</span>
            </span>
          </div>
        </div>

        {/* Feature Interactive Showcase Matrix */}
        <div className="max-w-5xl mx-auto bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 sm:p-7 shadow-2xl backdrop-blur-md space-y-6">
          {/* Tab Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-700/70 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('geocerca')}
              className={`py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'geocerca'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <div className="text-left leading-tight">
                <div>1. Geocerca de Obra</div>
                <div className="text-[10px] font-normal opacity-80">Auto Check-in 50m</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('asignacion')}
              className={`py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'asignacion'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Zap className="w-4 h-4" />
              <div className="text-left leading-tight">
                <div>2. Asignación Inteligente</div>
                <div className="text-[10px] font-normal opacity-80">3 niveles de resolución</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('combustible')}
              className={`py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'combustible'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Fuel className="w-4 h-4" />
              <div className="text-left leading-tight">
                <div>3. Combustible & Service</div>
                <div className="text-[10px] font-normal opacity-80">Rendimiento y tickets</div>
              </div>
            </button>
          </div>

          {/* Interactive Screen Display */}
          <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-5 sm:p-6 min-h-[360px] flex flex-col justify-between relative overflow-hidden">
            {/* 1. GEOFENCE OF OBRA */}
            {activeTab === 'geocerca' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                    <div>
                      <span className="text-sm font-bold text-white">
                        Detección Automática de Arribo a Domicilio del Cliente
                      </span>
                      <p className="text-xs text-slate-400">
                        Cálculo geodésico Haversine + Validación de motor apagado (ignición = false)
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
                    STATUS: AUTO-CHECKIN ACTIVADO
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Left Interactive Simulation */}
                  <div className="lg:col-span-7 bg-slate-950/80 p-4 sm:p-5 rounded-xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Orden: <strong>ORD-2026-0042</strong> (Residencia Los Álamos)</span>
                      <span className="text-emerald-400 font-mono font-bold">Radio de Geocerca: 50 metros</span>
                    </div>

                    {/* Progress Simulator */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-400">Distancia a la obra:</span>
                        <span className="text-white font-bold">
                          {geofenceSimProgress >= 100 ? '24 metros (DENTRO DEL RADIO)' : '180 metros (Aproximándose)'}
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            geofenceSimProgress >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${geofenceSimProgress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>En tránsito por Av. Libertador</span>
                        <span>Motor apagado por &gt;3 min</span>
                        <span>Check-in Obra</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setGeofenceSimProgress(100)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          geofenceSimProgress === 100
                            ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                        }`}
                      >
                        Simular Llegada a Obra (24m)
                      </button>
                      <button
                        type="button"
                        onClick={() => setGeofenceSimProgress(40)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          geofenceSimProgress === 40
                            ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                        }`}
                      >
                        Simular En Camino (180m)
                      </button>
                    </div>

                    {/* Auto-Executed Actions Log */}
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2 text-xs">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Acciones disparadas sin intervención manual:
                      </div>
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Estado de pedido actualizado a <strong>"Instalación Iniciada"</strong> en el ERP</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Notificación Push despachada al supervisor y al cliente final</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Marca horaria inmutable registrada en auditoría contable</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Highlights */}
                  <div className="lg:col-span-5 space-y-3 text-xs text-slate-300">
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Cero Olvidos de Cuadrilla</span>
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">
                        Los técnicos ya no tienen que acordarse de abrir el teléfono y apretar "llegué". El hardware telemático valida la presencia física con precisión militar.
                      </p>
                    </div>

                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-indigo-400" />
                        <span>Control de Tiempos Reales de Colocación</span>
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">
                        Mide con exactitud cuántos minutos demoró la cuadrilla en colocar 6 cortinas roller motorizadas, optimizando la programación de futuros turnos.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. AUTOMATIC ASSIGNMENT ENGINE */}
            {activeTab === 'asignacion' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-indigo-400" />
                    <div>
                      <span className="text-sm font-bold text-white">
                        Motor de Vinculación de Conductor en 3 Niveles de Prioridad
                      </span>
                      <p className="text-xs text-slate-400">
                        Garantiza que cada kilómetro y cada ticket de combustible se asigne al operario correcto
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-mono font-bold border border-indigo-500/30">
                    RESOLUCIÓN DINÁMICA
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        PRIORIDAD 1
                      </span>
                      <Smartphone className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="font-bold text-sm text-white">1-Tap Manual Override</div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      El instalador toma las llaves y se vincula en un toque desde la App Móvil con su PIN de seguridad.
                    </p>
                    <div className="text-[10px] text-emerald-400 font-mono pt-1">
                      ✓ Prevalece sobre cualquier regla automática.
                    </div>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                        PRIORIDAD 2
                      </span>
                      <Clock className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="font-bold text-sm text-white">Reglas Recurrentes por Turno</div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Configura choferes habituales (ej: Carlos conduce la Kangoo de Lunes a Viernes de 08:00 a 17:30).
                    </p>
                    <div className="text-[10px] text-purple-400 font-mono pt-1">
                      ✓ Asignación pasiva sin intervención.
                    </div>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        PRIORIDAD 3
                      </span>
                      <Navigation className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="font-bold text-sm text-white">Detección por Proximidad GPS</div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Algoritmo de respaldo que empareja el smartphone del técnico con el rastreador del vehículo a más de 10 km/h.
                    </p>
                    <div className="text-[10px] text-emerald-400 font-mono pt-1">
                      ✓ Respaldo inteligente anti-olvidos.
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Compatibilidad universal: <strong>Teltonika FMB920</strong>, <strong>Traccar GPS</strong>, <strong>Queclink GV300</strong> y OBD-II plug & play.</span>
                  </div>
                  {onOpenFleetDemo && (
                    <button
                      type="button"
                      onClick={onOpenFleetDemo}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all cursor-pointer text-xs"
                    >
                      Probar en la Demo
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 3. FUEL & MAINTENANCE */}
            {activeTab === 'combustible' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Fuel className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-sm font-bold text-white">
                        Auditoría de Combustible, Rendimiento (L/100km) y Mantenimiento
                      </span>
                      <p className="text-xs text-slate-400">
                        Cruce automático de odómetros telemáticos con tickets de carga y alertas preventivas
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30">
                    CONTROL DE COSTOS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                      <span>Rendimiento Promedio</span>
                      <Gauge className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="text-2xl font-mono font-bold text-white">
                      9.4 <span className="text-xs text-slate-400 font-sans">L/100km</span>
                    </div>
                    <div className="text-[11px] text-emerald-400 font-medium">
                      ✓ Desvío controlado: +2.1% vs teórico de fábrica
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Detecta anomalías mecánicas o aceleraciones bruscas en ruta.
                    </p>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                      <span>Rendición de Tickets</span>
                      <Fuel className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="text-2xl font-mono font-bold text-amber-400">
                      1-Tap Móvil
                    </div>
                    <div className="text-[11px] text-slate-300 font-medium">
                      Foto de ticket + Odómetro digital
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Valida que los litros cargados coincidan con la capacidad del tanque del móvil.
                    </p>
                  </div>

                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                      <span>Service Preventivo</span>
                      <Wrench className="w-3.5 h-3.5 text-rose-400" />
                    </div>
                    <div className="text-2xl font-mono font-bold text-rose-400">
                      Cada 10.000 km
                    </div>
                    <div className="text-[11px] text-slate-300 font-medium">
                      Aceite, filtros, pastillas y VTV
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Alertas automáticas antes de que un vehículo quede varado en la calle.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>Ahorro promedio comprobado:</strong> Reduce hasta un <strong>15% de gasto en combustible</strong> eliminando trayectos innecesarios y uso no autorizado de vehículos fuera de horario.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Callout */}
        <div className="text-center pt-10">
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-7 py-3.5 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>Probar Control de Flotas (14 Días Gratis)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
