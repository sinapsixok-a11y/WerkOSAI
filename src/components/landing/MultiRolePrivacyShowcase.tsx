/**
 * @license
 * WerkOS v1.8 - Showcase Comercial: Permisos Multirrol y Privacidad Financiera
 * Matriz granular de permisos y ocultamiento de datos sensibles ($)
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  CheckCircle2,
  DollarSign,
  Smartphone,
  Check,
  ArrowRight,
  Sparkles,
  Sliders,
  FileText,
  Truck,
  Users,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';

interface MultiRolePrivacyShowcaseProps {
  onOpenRegister: (planId?: PlanTierId) => void;
  onEnterApp?: () => void;
}

export const MultiRolePrivacyShowcase: React.FC<MultiRolePrivacyShowcaseProps> = ({
  onOpenRegister,
  onEnterApp,
}) => {
  const [selectedDemoRole, setSelectedDemoRole] = useState<'owner' | 'vendedor' | 'instalador'>('vendedor');

  return (
    <section id="permisos-privacidad" className="py-20 bg-slate-50 border-b border-slate-200 relative overflow-hidden">
      {/* Background soft ambient accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300/80 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>WerkOS v1.8 • Matriz Granular & Privacidad Financiera</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Permisos Multirrol y Ocultamiento de Costos ($)
          </h2>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Protege el secreto comercial de tu cortinería. Define al milímetro qué vendedor, medidor o instalador puede ver tus márgenes de ganancia, costos de compra de tela y órdenes asignadas.
          </p>
        </div>

        {/* Interactive Comparison Demo Card */}
        <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-16">
          {/* Top Bar with Role Switcher */}
          <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <Sliders className="w-4 h-4" />
                <span>SIMULADOR EN VIVO DE PERMISOS RLS</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Observa cómo cambia la pantalla de cotización según el rol del usuario conectado:
              </p>
            </div>

            {/* Role Buttons */}
            <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-xl border border-slate-700 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setSelectedDemoRole('owner')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedDemoRole === 'owner'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Dueño / Gerente</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDemoRole('vendedor')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedDemoRole === 'vendedor'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Vendedor / Local</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDemoRole('instalador')}
                className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedDemoRole === 'instalador'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Instalador en Calle</span>
              </button>
            </div>
          </div>

          {/* Visual Simulation Content */}
          <div className="p-5 sm:p-7 space-y-6">
            {/* Status explanation badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">Perfil actual:</span>
                <span className={`px-2.5 py-0.5 rounded-md font-bold uppercase tracking-wider text-[11px] ${
                  selectedDemoRole === 'owner'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : selectedDemoRole === 'vendedor'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                }`}>
                  {selectedDemoRole === 'owner' && 'Owner / Gerente • Ver Márgenes y Costos: SÍ'}
                  {selectedDemoRole === 'vendedor' && 'Vendedor de Salón • Ver Márgenes y Costos: NO'}
                  {selectedDemoRole === 'instalador' && 'Instalador • Modo Ruta Simplificado: ACTIVO'}
                </span>
              </div>

              <div className="flex items-center gap-3 text-slate-500 font-medium">
                {selectedDemoRole === 'owner' ? (
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Visibilidad total habilitada
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-600 font-semibold">
                    <Lock className="w-3.5 h-3.5" /> Capa de privacidad RLS activada
                  </span>
                )}
              </div>
            </div>

            {/* Presupuesto Preview Card */}
            {selectedDemoRole === 'instalador' ? (
              // Modo Instalador Simplificado
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-950">App Móvil: Mi Ruta y Obras de Hoy</h4>
                      <p className="text-xs text-emerald-700">Vista simplificada para cuadrillas de colocación</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">
                    Sin Acceso a ERP
                  </span>
                </div>

                <div className="bg-white rounded-lg p-3 border border-emerald-200/80 text-xs space-y-2">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>📍 Obra #1024 • Casa Nordelta (Lote 45)</span>
                    <span className="text-emerald-600">3 Vanos Roller</span>
                  </div>
                  <p className="text-slate-500">Dirección: Av. de los Lagos 1420 • Cliente: Mariana Soria</p>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Hojas de corte y remito digital con firma</span>
                    <span className="text-slate-300">|</span>
                    <Lock className="w-3 h-3 text-amber-600" />
                    <span className="text-amber-700 font-semibold">Precios, costos y facturación ocultos</span>
                  </div>
                </div>
              </div>
            ) : (
              // Ficha de Cotización con y sin costos
              <div className="space-y-4">
                {selectedDemoRole === 'vendedor' && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-800">
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="font-bold">Modo Confidencial Activado:</span> Costos de tela al proveedor, mano de obra de taller y porcentaje de rentabilidad están ocultos para este usuario. Solo se visualiza el Precio de Venta Final al Cliente.
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Card Costo Insumos */}
                  <div className={`p-4 rounded-xl border transition-all ${
                    selectedDemoRole === 'owner'
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-slate-100/70 border-dashed border-slate-300 opacity-60'
                  }`}>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>Costo Insumos (Tela)</span>
                      {selectedDemoRole === 'vendedor' && <Lock className="w-3 h-3 text-slate-400" />}
                    </div>
                    <div className="text-lg font-mono font-bold mt-1 text-slate-800">
                      {selectedDemoRole === 'owner' ? '$142.500 ARS' : '••••••••'}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {selectedDemoRole === 'owner' ? 'Blackout USA 18.5m' : 'Oculto por política'}
                    </div>
                  </div>

                  {/* Card Costo Taller */}
                  <div className={`p-4 rounded-xl border transition-all ${
                    selectedDemoRole === 'owner'
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-slate-100/70 border-dashed border-slate-300 opacity-60'
                  }`}>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>Mano de Obra Taller</span>
                      {selectedDemoRole === 'vendedor' && <Lock className="w-3 h-3 text-slate-400" />}
                    </div>
                    <div className="text-lg font-mono font-bold mt-1 text-slate-800">
                      {selectedDemoRole === 'owner' ? '$38.000 ARS' : '••••••••'}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {selectedDemoRole === 'owner' ? 'Armado y termofusión' : 'Oculto por política'}
                    </div>
                  </div>

                  {/* Card Utilidad */}
                  <div className={`p-4 rounded-xl border transition-all ${
                    selectedDemoRole === 'owner'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-slate-100/70 border-dashed border-slate-300 opacity-60'
                  }`}>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>Margen / Utilidad</span>
                      {selectedDemoRole === 'vendedor' && <Lock className="w-3 h-3 text-slate-400" />}
                    </div>
                    <div className={`text-lg font-mono font-black mt-1 ${
                      selectedDemoRole === 'owner' ? 'text-emerald-700' : 'text-slate-800'
                    }`}>
                      {selectedDemoRole === 'owner' ? '+56.8% ($184.500)' : '••••••••'}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {selectedDemoRole === 'owner' ? 'Rentabilidad neta obra' : 'Oculto por política'}
                    </div>
                  </div>

                  {/* Card Precio Venta Final (Siempre Visible) */}
                  <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-950 shadow-2xs">
                    <div className="text-[11px] font-black text-indigo-700 uppercase tracking-wider flex items-center justify-between">
                      <span>Precio Venta Final</span>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <div className="text-xl font-mono font-black mt-1 text-indigo-900">
                      $365.000 ARS
                    </div>
                    <div className="text-[10px] text-indigo-600 font-bold mt-0.5">
                      Visible para cotizar al cliente
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card Footer Features */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-emerald-600" />
                Filtrado de órdenes asignadas
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-emerald-600" />
                Políticas RLS en Supabase
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4 text-emerald-600" />
                PIN de operario para taller
              </span>
            </div>

            <button
              type="button"
              onClick={onEnterApp}
              className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Ver matriz en vivo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Costos de Proveedores Protegidos</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Tus vendedores y cadetes no tienen por qué conocer el costo mayorista por metro que negocias con Rielamericano, Vertilux o Bandalux. Evita filtraciones comerciales.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Instaladores con Visión Enfocada</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              La cuadrilla en obra solo visualiza las medidas de colocación, notas técnicas y remito digital de sus obras asignadas del día, sin distracciones contables.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Multi-Rol Combinable sin Límites</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              ¿Un empleado mide y a la vez instala? Asigna roles simultáneos (`medidor` + `instalador`) configurando exactamente qué módulos de WerkOS tiene habilitados.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
