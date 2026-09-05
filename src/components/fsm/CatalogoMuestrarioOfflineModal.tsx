/**
 * @license
 * WerkOS - Módulo Catálogo Digital de Muestrarios Offline (FSM)
 * Muestrario de telas con simulación de paso de luz día/noche, bloqueo UV, fichas técnicas y precios por m2
 */

import React, { useState } from 'react';
import {
  Layers,
  Sun,
  Moon,
  ShieldCheck,
  CheckCircle2,
  Search,
  Filter,
  DollarSign,
  Info,
  Maximize2,
  Sparkles,
  WifiOff,
  X,
  Palette,
  Eye,
  Sliders,
} from 'lucide-react';
import { MuestrarioTelaDigital } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface CatalogoMuestrarioOfflineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTela?: (tela: MuestrarioTelaDigital) => void;
}

export const CatalogoMuestrarioOfflineModal: React.FC<CatalogoMuestrarioOfflineModalProps> = ({
  isOpen,
  onClose,
  onSelectTela,
}) => {
  const [selectedCategoria, setSelectedCategoria] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTela, setSelectedTela] = useState<MuestrarioTelaDigital | null>(null);

  // Solar simulation state
  const [solarTimeMode, setSolarTimeMode] = useState<'dia_sol' | 'noche_luz'>('dia_sol');
  const [sunlightIntensity, setSunlightIntensity] = useState<number>(85); // 0 to 100%

  if (!isOpen) return null;

  const catalog = werkosStore.getMuestrariosTelas();

  // Active selection defaults to first if none
  const currentTela = selectedTela || catalog[0];

  const filteredCatalog = catalog.filter((t) => {
    if (selectedCategoria !== 'todas' && t.categoria !== selectedCategoria) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.nombre_coleccion.toLowerCase().includes(q) ||
      t.codigo_articulo.toLowerCase().includes(q) ||
      t.color_nombre.toLowerCase().includes(q) ||
      t.descripcion_comercial.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-indigo-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
              <Layers className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Catálogo Digital de Muestrarios
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full flex items-center gap-1">
                  <WifiOff className="w-3 h-3" />
                  100% Offline Ready
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Texturas en alta resolución, simulador de paso de luz solar y calculadora de m² para visitas en obra.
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

        {/* Categories Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {[
              { id: 'todas', label: 'Todas las Telas' },
              { id: 'sunscreen', label: 'Sunscreen (1%, 3%, 5%)' },
              { id: 'blackout', label: 'Blackout 100%' },
              { id: 'translúcida', label: 'Translúcidas / Lino' },
              { id: 'toldo_exterior', label: 'Toldos & Acrílicos' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoria(cat.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  selectedCategoria === cat.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por color, código..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>
        </div>

        {/* Main Grid: Catalog List (Left) & Solar Simulator (Right) */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: Swatches List (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredCatalog.map((tela) => {
                const isSelected = currentTela?.id === tela.id;
                return (
                  <div
                    key={tela.id}
                    onClick={() => setSelectedTela(tela)}
                    className={`cursor-pointer bg-white rounded-xl border p-3 transition-all relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Swatch color / texture box */}
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 mb-2.5 shadow-inner">
                      <div
                        className="w-full h-full flex items-center justify-center text-xs font-bold"
                        style={{
                          backgroundColor: tela.color_hex,
                          color: tela.color_hex.toLowerCase().includes('fff') || tela.color_hex.toLowerCase().includes('eee') || tela.color_hex.toLowerCase().includes('f4') ? '#0f172a' : '#ffffff',
                        }}
                      >
                        {/* Simulated texture overlay */}
                        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:6px_6px]" />
                        <span className="relative z-10 text-[10px] font-mono opacity-80">
                          {tela.factor_apertura_porcentaje > 0 ? `${tela.factor_apertura_porcentaje}% Apertura` : '100% Oscuridad'}
                        </span>
                      </div>

                      <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-slate-900/80 text-white text-[9px] font-bold rounded">
                        ${tela.precio_m2_ars.toLocaleString('es-AR')}/m²
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-indigo-600 font-bold block">
                        {tela.codigo_articulo}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {tela.nombre_coleccion}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">
                        {tela.color_nombre}
                      </p>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span>UV: {tela.bloqueo_uv_porcentaje}%</span>
                      <span className="text-emerald-700 font-semibold">{tela.stock_disponible_ml} ml disp.</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: High-Res Details & Sunlight Simulation (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {currentTela && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                {/* Header detail */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded-md">
                      {currentTela.categoria.toUpperCase()}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1">
                      {currentTela.nombre_coleccion}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Color: <strong className="text-slate-800">{currentTela.color_nombre}</strong> • {currentTela.composicion}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-slate-900">
                      ${currentTela.precio_m2_ars.toLocaleString('es-AR')}
                    </span>
                    <span className="text-[10px] text-slate-400 block">por m² confeccionado</span>
                  </div>
                </div>

                {/* Interactive Solar Simulator Box */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Simulador de Paso de Luz
                    </label>
                    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
                      <button
                        onClick={() => setSolarTimeMode('dia_sol')}
                        className={`px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-semibold transition-all ${
                          solarTimeMode === 'dia_sol' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        <Sun className="w-3 h-3" /> Día (Sol)
                      </button>
                      <button
                        onClick={() => setSolarTimeMode('noche_luz')}
                        className={`px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-semibold transition-all ${
                          solarTimeMode === 'noche_luz' ? 'bg-indigo-900 text-white shadow-xs' : 'text-slate-600'
                        }`}
                      >
                        <Moon className="w-3 h-3" /> Noche (Interior)
                      </button>
                    </div>
                  </div>

                  {/* Visual Simulation Canvas / Preview */}
                  <div
                    className={`h-40 rounded-xl relative overflow-hidden border border-slate-300 shadow-inner flex flex-col justify-between p-3 transition-colors ${
                      solarTimeMode === 'dia_sol'
                        ? 'bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100'
                        : 'bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white'
                    }`}
                  >
                    {/* Background outside world */}
                    <div className="text-[10px] font-semibold opacity-70">
                      {solarTimeMode === 'dia_sol' ? '☀️ Exterior soleado (80.000 lux)' : '🌙 Vista exterior de noche'}
                    </div>

                    {/* The Fabric Curtain Filter Overlay */}
                    <div
                      className="absolute inset-x-2 inset-y-2 rounded-lg border-2 border-dashed border-slate-400/40 flex flex-col items-center justify-center p-3 text-center shadow-lg transition-all"
                      style={{
                        backgroundColor: currentTela.color_hex,
                        opacity: currentTela.factor_apertura_porcentaje === 0
                          ? 0.98
                          : 0.45 + (1 - currentTela.factor_apertura_porcentaje / 100) * 0.45,
                        color: currentTela.color_hex.toLowerCase().includes('fff') || currentTela.color_hex.toLowerCase().includes('eee') ? '#0f172a' : '#ffffff',
                      }}
                    >
                      <span className="text-xs font-bold">
                        {currentTela.factor_apertura_porcentaje === 0
                          ? 'Oscuridad 100% (Blackout Total)'
                          : `Transparencia: ${currentTela.factor_apertura_porcentaje}% de luz`}
                      </span>
                      <span className="text-[10px] opacity-80 mt-0.5">
                        {solarTimeMode === 'dia_sol'
                          ? 'Excelente visión hacia el exterior sin reflejos molestos'
                          : 'Privacidad absoluta desde la calle con luz encendida'}
                      </span>
                    </div>

                    <div className="relative z-10 text-[10px] text-right font-mono">
                      Bloqueo UV: {currentTela.bloqueo_uv_porcentaje}%
                    </div>
                  </div>
                </div>

                {/* Tech Specs */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-2 text-xs text-slate-600">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Ancho Máximo Rollo:</span>
                      <strong className="text-slate-800">{currentTela.ancho_rollo_mm} mm ({(currentTela.ancho_rollo_mm/1000).toFixed(1)}m)</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Gramaje:</span>
                      <strong className="text-slate-800">{currentTela.peso_g_m2} g/m²</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Protección Térmica:</span>
                      <strong className="text-slate-800 capitalize">{currentTela.aislamiento_termico}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Ignífugo:</span>
                      <strong className="text-emerald-700">{currentTela.ignifugo ? 'Certificado NFPA 701 ✓' : 'Estándar'}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 leading-relaxed">
                    {currentTela.descripcion_comercial}
                  </p>
                </div>

                {/* Action button: select for quote */}
                {onSelectTela && (
                  <button
                    onClick={() => {
                      onSelectTela(currentTela);
                      onClose();
                    }}
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Seleccionar Tela para Cotización
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
