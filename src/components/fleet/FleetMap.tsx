import React, { useState } from 'react';
import {
  Car,
  Navigation,
  MapPin,
  Compass,
  Gauge,
  Battery,
  Fuel,
  Radio,
  Clock,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  AlertCircle,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { Vehiculo } from '../../types/fleet';
import { COORDENADAS_OBRAS_DEMO } from '../../services/geofenceService';
import { COORDENADAS_TALLER_CENTRAL, fleetService } from '../../services/fleetService';
import { Operario, Pedido } from '../../types/werkos';

interface FleetMapProps {
  vehiculos: Vehiculo[];
  operarios: Operario[];
  pedidos: Pedido[];
  selectedVehiculoId: string | null;
  onSelectVehiculo: (id: string) => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
}

export const FleetMap: React.FC<FleetMapProps> = ({
  vehiculos,
  operarios,
  pedidos,
  selectedVehiculoId,
  onSelectVehiculo,
  isSimulating,
  onToggleSimulation,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showGeofences, setShowGeofences] = useState<boolean>(true);
  const [showTraffic, setShowTraffic] = useState<boolean>(true);

  // Coordenadas bounding box para proyección SVG en pantalla
  // Lat: -34.380 (Norte: Tigre/Nordelta) a -34.620 (Sur: San Martín / CABA)
  // Lng: -58.680 (Oeste: Tigre) a -58.420 (Este: Vicente López / CABA)
  const minLat = -34.62;
  const maxLat = -34.38;
  const minLng = -58.68;
  const maxLng = -58.42;

  const projectToMap = (lat: number, lng: number): { x: number; y: number } => {
    // Normalizar a rango 0 - 1000 x 0 - 600
    const x = ((lng - minLng) / (maxLng - minLng)) * 1000;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 600;
    return {
      x: Math.max(30, Math.min(970, x)),
      y: Math.max(30, Math.min(570, y)),
    };
  };

  const selectedVeh = vehiculos.find((v) => v.id === selectedVehiculoId) || vehiculos[0];
  const selectedOpInfo = selectedVeh ? fleetService.resolveActiveOperator(selectedVeh, operarios) : null;

  return (
    <div className="relative w-full h-[520px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-xl select-none">
      {/* Top Map HUD Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-lg">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isSimulating ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  isSimulating ? 'bg-emerald-500' : 'bg-slate-500'
                }`}
              />
            </span>
            <span className="text-xs font-bold text-white tracking-wide">
              {isSimulating ? 'GPS STREAM EN VIVO (5s)' : 'GPS EN ESPERA'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSimulation}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all pointer-events-auto flex items-center gap-1.5 shadow-lg ${
              isSimulating
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {isSimulating ? 'Pausar Telemetría' : 'Iniciar Simulación GPS'}
          </button>
        </div>

        {/* Layer Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setShowGeofences(!showGeofences)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border backdrop-blur-md transition-all flex items-center gap-1.5 ${
              showGeofences
                ? 'bg-indigo-600/30 text-indigo-200 border-indigo-500/50'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Geocercas 50m
          </button>

          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.1))}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              title="Acercar"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.1))}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              title="Alejar"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas Map */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing transition-transform duration-300 ease-out"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <svg viewBox="0 0 1000 600" className="w-full h-full bg-[#0b0f19]">
          <defs>
            {/* Grid Pattern */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(30, 41, 59, 0.4)" strokeWidth="0.8" />
            </pattern>

            {/* Radar Sweep Effect */}
            <linearGradient id="radarSweep" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
            </linearGradient>

            {/* Geofence Glow */}
            <radialGradient id="geofenceGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="80%" stopColor="#10b981" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background Grid */}
          <rect width="1000" height="600" fill="url(#grid)" />

          {/* Waterway: Río de la Plata / Delta de Tigre */}
          <path
            d="M 680 0 Q 750 120, 850 280 T 1000 500 L 1000 0 Z"
            fill="#082f49"
            opacity="0.35"
          />
          <path
            d="M 680 0 Q 750 120, 850 280 T 1000 500"
            fill="none"
            stroke="#0284c7"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.5"
          />
          <text x="850" y="80" fill="#0284c7" fontSize="11" opacity="0.6" fontWeight="bold">
            RÍO DE LA PLATA / COSTANERA
          </text>

          {/* Arterias Viales Principales (Carreteras) */}
          {/* Panamericana / Acceso Norte */}
          <path
            d="M 120 40 Q 300 200, 620 420 T 780 600"
            fill="none"
            stroke="#334155"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 120 40 Q 300 200, 620 420 T 780 600"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="8 6"
            opacity={showTraffic ? 0.7 : 0.2}
          />
          <text x="320" y="240" fill="#94a3b8" fontSize="9" fontWeight="bold">
            ACCESO NORTE / PANAMERICANA
          </text>

          {/* Av. Gral Paz */}
          <path
            d="M 400 580 Q 650 480, 820 420"
            fill="none"
            stroke="#334155"
            strokeWidth="5"
          />
          <text x="640" y="470" fill="#94a3b8" fontSize="9" fontWeight="bold">
            AV. GENERAL PAZ
          </text>

          {/* Av. del Libertador */}
          <path
            d="M 450 120 Q 640 260, 830 450"
            fill="none"
            stroke="#1e293b"
            strokeWidth="4"
          />
          <text x="590" y="240" fill="#64748b" fontSize="8">
            Av. del Libertador
          </text>

          {/* Ruta 27 (Nordelta) */}
          <path
            d="M 80 160 Q 200 130, 320 180"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.5"
          />
          <text x="140" y="140" fill="#64748b" fontSize="8">
            Ruta 27 (Nordelta / Tigre)
          </text>

          {/* TALLER CENTRAL WERKOS */}
          {(() => {
            const pt = projectToMap(COORDENADAS_TALLER_CENTRAL.lat, COORDENADAS_TALLER_CENTRAL.lng);
            return (
              <g transform={`translate(${pt.x}, ${pt.y})`}>
                <circle r="18" fill="#4f46e5" opacity="0.2" className="animate-pulse" />
                <circle r="8" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
                <rect x="-60" y="-30" width="120" height="18" rx="4" fill="#1e1b4b" stroke="#4338ca" strokeWidth="1" />
                <text x="0" y="-18" textAnchor="middle" fill="#c7d2fe" fontSize="8.5" fontWeight="bold">
                  🏭 TALLER CENTRAL SAN MARTÍN
                </text>
              </g>
            );
          })()}

          {/* OBRAS & CLIENTES (GEOCERCAS 50M) */}
          {showGeofences &&
            Object.entries(COORDENADAS_OBRAS_DEMO).map(([pedidoId, coords]) => {
              const pt = projectToMap(coords.lat, coords.lng);
              const pedido = pedidos.find((p) => p.id === pedidoId);
              const clienteNombre = pedido ? pedido.direccion_obra : 'Obra Cliente';

              return (
                <g key={pedidoId} transform={`translate(${pt.x}, ${pt.y})`}>
                  {/* Radio Geocerca 50m */}
                  <circle r="36" fill="url(#geofenceGlow)" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                  
                  {/* Tooltip Obra */}
                  <rect x="-65" y="10" width="130" height="26" rx="6" fill="#064e3b" stroke="#059669" strokeWidth="1" opacity="0.95" />
                  <text x="0" y="21" textAnchor="middle" fill="#a7f3d0" fontSize="8" fontWeight="bold">
                    📍 Geocerca 50m
                  </text>
                  <text x="0" y="31" textAnchor="middle" fill="#ecfdf5" fontSize="7.5" opacity="0.9">
                    {clienteNombre.slice(0, 22)}
                  </text>
                </g>
              );
            })}

          {/* VEHÍCULOS DE LA FLOTA */}
          {vehiculos.map((v) => {
            if (!v.ultimaUbicacion) return null;
            const pt = projectToMap(v.ultimaUbicacion.lat, v.ultimaUbicacion.lng);
            const isSelected = v.id === selectedVehiculoId;
            const isEnRuta = v.estado === 'en_ruta';
            const isRalenti = v.ultimaUbicacion.ignicionOn && v.ultimaUbicacion.velocidadKmH === 0;

            let markerColor = '#10b981'; // Verde: en ruta
            if (v.estado === 'en_mantenimiento') markerColor = '#f59e0b';
            else if (isRalenti) markerColor = '#ef4444'; // Rojo: ralentí
            else if (!v.ultimaUbicacion.ignicionOn) markerColor = '#0ea5e9'; // Azul: estacionado

            return (
              <g
                key={v.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => onSelectVehiculo(v.id)}
                className="cursor-pointer transition-all duration-300"
              >
                {/* Radar Ripple if moving */}
                {isEnRuta && (
                  <circle
                    r={isSelected ? '28' : '20'}
                    fill={markerColor}
                    opacity="0.25"
                    className="animate-ping"
                  />
                )}

                {/* Selection Ring */}
                {isSelected && (
                  <circle
                    r="24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                    className="animate-spin"
                    style={{ animationDuration: '8s' }}
                  />
                )}

                {/* Main Vehicle Dot */}
                <circle
                  r={isSelected ? '12' : '9'}
                  fill={markerColor}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="shadow-lg"
                />

                {/* Heading Arrow if has rumbo */}
                {v.ultimaUbicacion.rumbo !== undefined && isEnRuta && (
                  <path
                    d="M 0 -16 L 4 -9 L -4 -9 Z"
                    fill="#ffffff"
                    transform={`rotate(${v.ultimaUbicacion.rumbo})`}
                  />
                )}

                {/* Vehicle Tag Label */}
                <g transform="translate(0, -22)">
                  <rect
                    x="-45"
                    y="-14"
                    width="90"
                    height="18"
                    rx="5"
                    fill={isSelected ? '#1e1b4b' : '#0f172a'}
                    stroke={isSelected ? '#818cf8' : '#334155'}
                    strokeWidth={isSelected ? '1.5' : '1'}
                  />
                  <text
                    x="0"
                    y="-2"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="8.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    🚗 {v.patente} • {v.ultimaUbicacion.velocidadKmH} km/h
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Telemetry HUD Overlay for Selected Vehicle */}
      {selectedVeh && (
        <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-auto">
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-4 text-white shadow-2xl">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              {/* Unit Info */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-lg ${
                    selectedVeh.estado === 'en_ruta'
                      ? 'bg-emerald-600 shadow-emerald-600/30'
                      : selectedVeh.estado === 'en_mantenimiento'
                      ? 'bg-amber-600 shadow-amber-600/30'
                      : 'bg-indigo-600 shadow-indigo-600/30'
                  }`}
                >
                  <Car className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold tracking-tight">{selectedVeh.patente}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                      {selectedVeh.modelo}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        selectedVeh.estado === 'en_ruta'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : selectedVeh.estado === 'en_mantenimiento'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                      }`}
                    >
                      {selectedVeh.estado === 'en_ruta'
                        ? 'En Ruta'
                        : selectedVeh.estado === 'en_mantenimiento'
                        ? 'En Mantenimiento'
                        : 'Estacionado'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 truncate max-w-md">
                    📍 {selectedVeh.ultimaUbicacion?.direccionAproximada || 'Ubicación reportada por Teltonika FMB920'}
                  </p>
                </div>
              </div>

              {/* Hardware Telemetry Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
                <div className="bg-slate-800/60 rounded-xl p-2 px-3 border border-slate-700/50">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Gauge className="w-3 h-3 text-indigo-400" /> Velocidad
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {selectedVeh.ultimaUbicacion?.velocidadKmH || 0}{' '}
                    <span className="text-[10px] font-normal text-slate-400">km/h</span>
                  </div>
                </div>

                <div className="bg-slate-800/60 rounded-xl p-2 px-3 border border-slate-700/50">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Compass className="w-3 h-3 text-indigo-400" /> Odómetro
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {selectedVeh.odometroKm.toLocaleString()}{' '}
                    <span className="text-[10px] font-normal text-slate-400">km</span>
                  </div>
                </div>

                <div className="bg-slate-800/60 rounded-xl p-2 px-3 border border-slate-700/50">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Battery className="w-3 h-3 text-emerald-400" /> Batería
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {selectedVeh.bateriaVoltaje || 12.6}{' '}
                    <span className="text-[10px] font-normal text-slate-400">V</span>
                  </div>
                </div>

                <div className="bg-slate-800/60 rounded-xl p-2 px-3 border border-slate-700/50">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Fuel className="w-3 h-3 text-amber-400" /> Tanque
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {selectedVeh.nivelCombustiblePorcentaje || 75}%
                  </div>
                </div>
              </div>

              {/* Conductor Asignado Info */}
              <div className="border-t lg:border-t-0 lg:border-l border-slate-800 pt-2 lg:pt-0 lg:pl-4 flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                  Conductor Vinculado:
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-bold text-xs text-white">
                    {selectedOpInfo?.operario?.nombre || 'Sin Asignar'}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase font-semibold">
                    {selectedOpInfo?.metodo}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                  {selectedOpInfo?.motivo}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
