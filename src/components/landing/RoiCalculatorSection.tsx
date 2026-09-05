import React, { useState, useMemo } from 'react';
import {
  Sliders,
  TrendingUp,
  Truck,
  Fuel,
  CheckCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Radio,
  MapPin,
  MessageSquare,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface RoiCalculatorSectionProps {
  onOpenRegister: (planId?: PlanTierId) => void;
}

export const RoiCalculatorSection: React.FC<RoiCalculatorSectionProps> = ({
  onOpenRegister,
}) => {
  // Operational inputs
  const [monthlyVanos, setMonthlyVanos] = useState<number>(55);
  const [fabricPricePerMeter, setFabricPricePerMeter] = useState<number>(18); // USD
  const [fleetVehicles, setFleetVehicles] = useState<number>(3);
  const [monthlyKmPerVehicle, setMonthlyKmPerVehicle] = useState<number>(1400); // km

  // Calculations
  const roiCalculations = useMemo(() => {
    // 1. Fabric Savings: 4.4% waste reduction on 2.8m avg per window
    const ordersPerMonth = Math.ceil(monthlyVanos / 3.5);
    const metersFabricUsed = monthlyVanos * 2.8;
    const fabricWasteSavedMeters = metersFabricUsed * 0.044;
    const monthlyFabricSavingsUsd = Math.round(fabricWasteSavedMeters * fabricPricePerMeter);

    // 2. Admin & Measurement Labor Hours Saved:
    // Instant BLE quoting + Auto-dispatch: 1.2 hours per order + 0.25h per vano
    const hoursSavedPerMonth = Math.round(ordersPerMonth * 1.2 + (monthlyVanos * 0.25));
    const laborHourlyRateUsd = 12;
    const monthlyLaborSavingsUsd = Math.round(hoursSavedPerMonth * laborHourlyRateUsd);

    // 3. Logistics & Fuel Savings:
    // Assumptions: 10 L / 100km fuel consumption, $1.10 USD per liter of fuel
    // Fleet optimization saves 12% in fuel by preventing off-route travel, excess idling and duplicate visits
    const totalKmFleet = fleetVehicles * monthlyKmPerVehicle;
    const totalLitersConsumed = (totalKmFleet / 100) * 10;
    const fuelSavedLiters = Math.round(totalLitersConsumed * 0.12);
    const fuelPricePerLiterUsd = 1.15;
    const monthlyFuelSavingsUsd = Math.round(fuelSavedLiters * fuelPricePerLiterUsd);

    // 4. Prevention of Failed Double Visits (wrong measurement / missing parts):
    // 2 avoided return trips per vehicle per month ($25 USD cost per return trip)
    const avoidedDuplicateTripsCount = fleetVehicles * 2;
    const monthlyTripsSavingsUsd = avoidedDuplicateTripsCount * 25;

    // Total Savings
    const totalMonthlySavingsUsd =
      monthlyFabricSavingsUsd +
      monthlyLaborSavingsUsd +
      monthlyFuelSavingsUsd +
      monthlyTripsSavingsUsd;

    const werkosProPlanCostUsd = 99;
    const roiMultiplier = (totalMonthlySavingsUsd / werkosProPlanCostUsd).toFixed(1);
    const totalMonthlySavingsArs = totalMonthlySavingsUsd * 1250;

    return {
      ordersPerMonth,
      fabricWasteSavedMeters: Math.round(fabricWasteSavedMeters),
      monthlyFabricSavingsUsd,
      hoursSavedPerMonth,
      monthlyLaborSavingsUsd,
      fuelSavedLiters,
      monthlyFuelSavingsUsd,
      avoidedDuplicateTripsCount,
      monthlyTripsSavingsUsd,
      totalMonthlySavingsUsd,
      totalMonthlySavingsArs,
      roiMultiplier,
    };
  }, [monthlyVanos, fabricPricePerMeter, fleetVehicles, monthlyKmPerVehicle]);

  return (
    <section id="calculadora" className="py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Calculadora de Retorno de Inversión (ROI) V1.2</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            ¿Cuánto dinero recupera tu taller al mes con WerkOS?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
            Mueve los controles según la escala de tu negocio. El cálculo incluye ahorro en rollos de tela, horas hombre de cotización y costes logísticos de flota.
          </p>

          {/* Badges Hub */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <span className="px-3 py-1 rounded-full bg-white border border-indigo-200 text-[11px] font-bold text-indigo-700 shadow-2xs flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-indigo-600" />
              <span>Hardware GPS Ready</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-[11px] font-bold text-emerald-700 shadow-2xs flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Geofencing Activo</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white border border-purple-200 text-[11px] font-bold text-purple-700 shadow-2xs flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-purple-600" />
              <span>Bot WhatsApp 24/7 Integrado</span>
            </span>
          </div>
        </div>

        {/* Calculator Interactive Grid */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Inputs Column */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Variables de Operativa & Flotas</h3>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-400">
                Ajuste interactivo
              </span>
            </div>

            {/* Slider 1: Vanos */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-700">Vanos / Ventanas confeccionadas por mes:</label>
                <span className="font-mono font-bold text-base text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                  {monthlyVanos} vanos
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="200"
                step="5"
                value={monthlyVanos}
                onChange={(e) => setMonthlyVanos(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>15 (Taller chico)</span>
                <span>80 (Mediano)</span>
                <span>200+ (Fábrica grande)</span>
              </div>
            </div>

            {/* Slider 2: Precio tela */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-700">Costo promedio de tela por metro (USD):</label>
                <span className="font-mono font-bold text-base text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                  ${fabricPricePerMeter} USD/m
                </span>
              </div>
              <input
                type="range"
                min="8"
                max="45"
                step="1"
                value={fabricPricePerMeter}
                onChange={(e) => setFabricPricePerMeter(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>$8 (Sunscreen estándar)</span>
                <span>$20 (Blackout premium)</span>
                <span>$45 (Telas térmicas/deco)</span>
              </div>
            </div>

            {/* Slider 3: Vehículos en flota */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Camionetas / Vehículos en flota activa:</span>
                </label>
                <span className="font-mono font-bold text-base text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                  {fleetVehicles} {fleetVehicles === 1 ? 'móvil' : 'móviles'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                step="1"
                value={fleetVehicles}
                onChange={(e) => setFleetVehicles(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>1 vehículo</span>
                <span>4 vehículos</span>
                <span>12+ cuadrillas</span>
              </div>
            </div>

            {/* Slider 4: Km mensual por vehículo */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Fuel className="w-3.5 h-3.5 text-amber-600" />
                  <span>Recorrido promedio por móvil al mes (km):</span>
                </label>
                <span className="font-mono font-bold text-base text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
                  {monthlyKmPerVehicle.toLocaleString('es-AR')} km / mes
                </span>
              </div>
              <input
                type="range"
                min="600"
                max="3500"
                step="100"
                value={monthlyKmPerVehicle}
                onChange={(e) => setMonthlyKmPerVehicle(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>600 km (Zona local)</span>
                <span>1.500 km (Urbano/AMBA)</span>
                <span>3.500 km (Interurbano)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                Cálculo validado sobre <strong>32 años de experiencia en talleres de cortinería</strong>: reduce 4.4% de mermas de tela, 12% en consumo de nafta/gasoil y 14 horas semanales de gestión.
              </p>
            </div>
          </div>

          {/* Results High-Contrast Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-6 border border-indigo-800 relative overflow-hidden">
            {/* Top Multiplier Pill */}
            <div className="flex items-center justify-between border-b border-indigo-800/80 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Ahorro Total Estimado
                </span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                {roiCalculations.roiMultiplier}x ROI Mensual
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-300 font-medium">Ahorro mensual neto para tu taller:</div>
                <div className="text-4xl font-mono font-black text-white tracking-tight mt-1">
                  ${roiCalculations.totalMonthlySavingsUsd.toLocaleString('es-AR')}{' '}
                  <span className="text-xl text-emerald-400 font-sans font-bold">USD / mes</span>
                </div>
                <div className="text-xs font-mono text-emerald-300 mt-1">
                  ≈ ${(roiCalculations.totalMonthlySavingsArs).toLocaleString('es-AR')} ARS cada mes
                </div>
              </div>

              {/* Breakdown 4 items */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-indigo-800/60 text-xs">
                <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Mermas de Tela</div>
                  <div className="text-base font-bold text-white font-mono">
                    ${roiCalculations.monthlyFabricSavingsUsd} <span className="text-[10px] text-slate-400 font-sans">USD</span>
                  </div>
                  <div className="text-[10px] text-emerald-400">{roiCalculations.fabricWasteSavedMeters} m de tela salvados</div>
                </div>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Horas Cotización</div>
                  <div className="text-base font-bold text-white font-mono">
                    ${roiCalculations.monthlyLaborSavingsUsd} <span className="text-[10px] text-slate-400 font-sans">USD</span>
                  </div>
                  <div className="text-[10px] text-indigo-300">{roiCalculations.hoursSavedPerMonth} hs libres para vender</div>
                </div>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Combustible Flota</div>
                  <div className="text-base font-bold text-white font-mono">
                    ${roiCalculations.monthlyFuelSavingsUsd} <span className="text-[10px] text-slate-400 font-sans">USD</span>
                  </div>
                  <div className="text-[10px] text-amber-300">{roiCalculations.fuelSavedLiters} L de nafta/gasoil</div>
                </div>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Viajes Dobles Evitados</div>
                  <div className="text-base font-bold text-white font-mono">
                    ${roiCalculations.monthlyTripsSavingsUsd} <span className="text-[10px] text-slate-400 font-sans">USD</span>
                  </div>
                  <div className="text-[10px] text-emerald-400">{roiCalculations.avoidedDuplicateTripsCount} visitas fallidas menos</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenRegister('pro')}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>Comenzar Prueba Gratis de 14 Días</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-center text-[10px] text-slate-400 font-medium">
              Activación inmediata • Sin tarjeta de crédito
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
