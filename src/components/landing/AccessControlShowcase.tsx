/**
 * @license
 * WerkOS v1.5 - Showcase Comercial: Control de Acceso Biométrico & Time Attendance
 * Hikvision ISAPI Ready & ZKTeco Webhook Integration
 */

import React, { useState } from 'react';
import {
  ScanFace,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Server,
  Users,
  FileSpreadsheet,
  AlertTriangle,
  Play,
  Radio,
  Check,
  Building2,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface AccessControlShowcaseProps {
  onOpenRegister: (planId?: PlanTierId) => void;
  onOpenAccessControlDemo?: () => void;
}

export const AccessControlShowcase: React.FC<AccessControlShowcaseProps> = ({
  onOpenRegister,
  onOpenAccessControlDemo,
}) => {
  const [simulatedPunches, setSimulatedPunches] = useState([
    {
      id: 'f-1',
      name: 'Carlos Méndez',
      rol: 'Instalador Senior',
      time: '07:54:12',
      status: 'entrada',
      score: 99.6,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
      terminal: 'MinMoe Taller Confección',
      tardanza: false,
    },
    {
      id: 'f-2',
      name: 'Roberto Fernández',
      rol: 'Técnico Medidor Láser',
      time: '07:58:30',
      status: 'entrada',
      score: 99.4,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
      terminal: 'Molinete Acceso Principal',
      tardanza: false,
    },
    {
      id: 'f-3',
      name: 'Mariano Gómez',
      rol: 'Colocador Obra',
      time: '08:14:05',
      status: 'entrada',
      score: 98.9,
      avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200',
      terminal: 'MinMoe Taller Confección',
      tardanza: true,
      minTardanza: 14,
    },
  ]);

  const [activePunchIndex, setActivePunchIndex] = useState(0);

  const handleSimulatePass = () => {
    setActivePunchIndex((prev) => (prev + 1) % simulatedPunches.length);
  };

  const currentPunch = simulatedPunches[activePunchIndex];

  return (
    <section id="biometria" className="py-20 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Glow effects de fondo */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header de Sección */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-bold text-indigo-400">
            <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>NOVEDAD V1.5 • CORPORATIVO PLAN PREMIUM</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Control de Acceso Biométrico & Time Attendance{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-emerald-400 to-teal-300">
              (Hikvision ISAPI Ready)
            </span>
          </h2>

          <p className="text-base text-slate-300">
            Conectá los molinetes y lectores faciales de tu fábrica directamente con WerkOS.
            Validación de operarios en menos de 0.2 segundos, cálculo automatizado de horas extra y habilitación
            inmediata para salida de cuadrillas a obra.
          </p>
        </div>

        {/* Grid Principal: 4 Pilares Comerciales + Terminal Hikvision Mockup Interactivo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Lado Izquierdo: 4 Pilares Funcionales */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pilar 1 */}
              <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 hover:border-indigo-400/50 transition-all backdrop-blur-xs">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3">
                  <ScanFace className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">
                  Validación facial instantánea para taller y colocadores
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Lectura facial de alta velocidad en menos de 0.2s sin contacto. Detección de temperatura y algoritmos antifraude mediante cámaras duales Hikvision MinMoe.
                </p>
              </div>

              {/* Pilar 2 */}
              <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 hover:border-emerald-400/50 transition-all backdrop-blur-xs">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">
                  Cálculo automatizado de liquidación de horas
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Cómputo en tiempo real de horas normales (base 8h), horas extras al 50%/100% y tardanzas acumuladas. Exportación directa a Excel/CSV lista para contabilidad.
                </p>
              </div>

              {/* Pilar 3 */}
              <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 hover:border-teal-400/50 transition-all backdrop-blur-xs">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center mb-3">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">
                  Disponibilidad automática para cuadrillas de obra
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sincronización con el Asignador de Flotas y Rutas. Si un instalador no validó su entrada en el molinete de fábrica, el sistema bloquea su asignación para evitar retrasos en obra.
                </p>
              </div>

              {/* Pilar 4 */}
              <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 hover:border-amber-400/50 transition-all backdrop-blur-xs">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3">
                  <Server className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">
                  Protocolo Nativo ISAPI & ZKTeco Webhook
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sin software intermediario pesado. Escucha directa de eventos XML/JSON vía protocolo ISAPI de Hikvision. Conexión plug-and-play con IP local en tu red de fábrica.
                </p>
              </div>
            </div>

            {/* CTAs Comerciales */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenRegister('premium')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Activar Biometría en Plan Premium</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {onOpenAccessControlDemo && (
                <button
                  type="button"
                  onClick={onOpenAccessControlDemo}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ScanFace className="w-4 h-4 text-indigo-400" />
                  <span>Ver Consola de Acceso en Vivo</span>
                </button>
              )}
            </div>
          </div>

          {/* Lado Derecho: Simulación Visual del Terminal Hikvision MinMoe */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 rounded-3xl p-6 border-2 border-slate-800 shadow-2xl relative overflow-hidden">
              {/* Header del Terminal */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
                  <span className="font-mono text-xs font-black uppercase text-slate-300">
                    HIKVISION MinMoe DS-K1T673DX
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold">
                  ISAPI ONLINE (12ms)
                </span>
              </div>

              {/* Visor de Cámara Facial */}
              <div className="relative mt-5 rounded-2xl overflow-hidden aspect-4/3 bg-black border border-slate-800 flex items-center justify-center">
                <img
                  src={currentPunch.avatar}
                  alt={currentPunch.name}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {/* Marco de Reconocimiento Facial */}
                <div className="absolute inset-8 border-2 border-emerald-400 rounded-xl pointer-events-none animate-pulse flex flex-col justify-between p-2">
                  <div className="flex justify-between items-center text-[10px] font-mono text-emerald-300 font-bold bg-black/60 px-2 py-0.5 rounded-md">
                    <span>FACE ID: {currentPunch.score}%</span>
                    <span>TEMP: 36.4°C</span>
                  </div>

                  <div className="text-center">
                    <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-md">
                      ✓ ACCESO AUTORIZADO
                    </span>
                  </div>
                </div>

                {/* Badge en vivo */}
                <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-mono text-slate-300 flex items-center gap-1.5 border border-slate-800">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  {currentPunch.time} • {currentPunch.terminal}
                </div>
              </div>

              {/* Info del Operario Reconocido */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-black text-white">{currentPunch.name}</h4>
                    {currentPunch.tardanza ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" /> Tardanza {currentPunch.minTardanza}m
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> A tiempo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {currentPunch.rol} • Cuadrilla Habilitada
                  </p>
                </div>

                <button
                  onClick={handleSimulatePass}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Simular paso del siguiente operario"
                >
                  <Play className="w-3 h-3" />
                  Siguiente
                </button>
              </div>

              {/* Pie con métricas en tiempo real */}
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-800/40">
                  <span className="text-slate-400 block text-[10px]">Turno Base</span>
                  <span className="font-bold text-white font-mono">08:00 AM</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-800/40">
                  <span className="text-slate-400 block text-[10px]">Tolerancia</span>
                  <span className="font-bold text-emerald-400 font-mono">5 min</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-800/40">
                  <span className="text-slate-400 block text-[10px]">Velocidad</span>
                  <span className="font-bold text-indigo-400 font-mono">&lt; 0.2 seg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
