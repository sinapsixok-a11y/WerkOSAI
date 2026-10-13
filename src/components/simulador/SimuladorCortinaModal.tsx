/**
 * @license
 * WerkOS - Simulador Visual de Cortinas (Demo Mode)
 * NOTE: This component is currently a demo placeholder. Future implementation will replace simulation with real GPS, photo upload, pricing, and webhook integration.
 */

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Camera,
  Upload,
  Layers,
  Sun,
  Moon,
  Sliders,
  Check,
  X,
  Eye,
  RotateCcw,
  Share2,
  Calculator,
} from 'lucide-react';
import { TipoProductoCortineria } from '../../types/werkos';

interface SimuladorCortinaModalProps {
  isOpen: boolean;
  onClose: () => void;
  fotoObraInicialUrl?: string;
  onApplyToQuote?: (config: {
    tipo: TipoProductoCortineria;
    telaSku: string;
    color: string;
  }) => void;
}

const PRESET_ROOMS = [
  {
    id: 'living',
    label: 'Living Comedor Ventanal',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'dormitorio',
    label: 'Dormitorio Suite',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'cocina',
    label: 'Cocina / Comedor Diario',
    url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'oficina',
    label: 'Oficina / Estudio',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  },
];

const FABRIC_OPTIONS = [
  {
    id: 'sunscreen_5',
    nombre: 'Sunscreen 5% Microperforado',
    tipo: 'roller' as TipoProductoCortineria,
    opacidad: 0.7,
    textura: 'dots',
    colores: [
      { nombre: 'Blanco Lino', hex: '#F4F1EA', textColor: '#1e293b' },
      { nombre: 'Gris Perla', hex: '#D1D5DB', textColor: '#1e293b' },
      { nombre: 'Antracita', hex: '#374151', textColor: '#ffffff' },
      { nombre: 'Beige Arena', hex: '#E5DFD3', textColor: '#1e293b' },
    ],
  },
  {
    id: 'sunscreen_1',
    nombre: 'Sunscreen 1% Privacidad & Térmico',
    tipo: 'roller' as TipoProductoCortineria,
    opacidad: 0.85,
    textura: 'dense',
    colores: [
      { nombre: 'Blanco Puro', hex: '#FFFFFF', textColor: '#1e293b' },
      { nombre: 'Gris Charcoal', hex: '#4B5563', textColor: '#ffffff' },
      { nombre: 'Bronce', hex: '#78350F', textColor: '#ffffff' },
    ],
  },
  {
    id: 'blackout',
    nombre: 'Blackout Vinílico 100% Oscuridad',
    tipo: 'roller' as TipoProductoCortineria,
    opacidad: 0.98,
    textura: 'solid',
    colores: [
      { nombre: 'Blanco Nieve', hex: '#FFFFFF', textColor: '#1e293b' },
      { nombre: 'Gris Plomo', hex: '#1F2937', textColor: '#ffffff' },
      { nombre: 'Beige Cálido', hex: '#F3E8DC', textColor: '#1e293b' },
      { nombre: 'Negro Azabache', hex: '#111827', textColor: '#ffffff' },
    ],
  },
  {
    id: 'doble_roller',
    nombre: 'Sistema Doble Roller (Dúo Noche & Día)',
    tipo: 'roller' as TipoProductoCortineria,
    opacidad: 0.9,
    textura: 'duo',
    colores: [
      { nombre: 'Blanco / Blanco', hex: '#F8FAFC', textColor: '#1e293b' },
      { nombre: 'Gris / Antracita', hex: '#475569', textColor: '#ffffff' },
      { nombre: 'Beige / Lino', hex: '#E2D9C8', textColor: '#1e293b' },
    ],
  },
  {
    id: 'tradicional',
    nombre: 'Tradicional Gasa de Lino Plisada',
    tipo: 'tradicional' as TipoProductoCortineria,
    opacidad: 0.6,
    textura: 'pleated',
    colores: [
      { nombre: 'Lino Natural Rústico', hex: '#EDE6D6', textColor: '#1e293b' },
      { nombre: 'Blanco Óptico', hex: '#FFFFFF', textColor: '#1e293b' },
      { nombre: 'Tostado Suave', hex: '#D7C4B7', textColor: '#1e293b' },
    ],
  },
];

export const SimuladorCortinaModal: React.FC<SimuladorCortinaModalProps> = ({
  isOpen,
  onClose,
  fotoObraInicialUrl,
  onApplyToQuote,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [currentImage, setCurrentImage] = useState<string>(
    fotoObraInicialUrl || PRESET_ROOMS[0].url
  );
  const [selectedFabricId, setSelectedFabricId] = useState<string>('sunscreen_5');
  const [selectedColorHex, setSelectedColorHex] = useState<string>('#F4F1EA');
  const [selectedColorNombre, setSelectedColorNombre] = useState<string>('Blanco Lino');
  const [curtainHeightPct, setCurtainHeightPct] = useState<number>(75); // 0% to 100% closed
  const [lightFilterPct, setLightFilterPct] = useState<number>(50); // Ambient light effect
  const [showOriginal, setShowOriginal] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentFabric =
    FABRIC_OPTIONS.find((f) => f.id === selectedFabricId) || FABRIC_OPTIONS[0];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCurrentImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectFabric = (fabricId: string) => {
    setSelectedFabricId(fabricId);
    const fab = FABRIC_OPTIONS.find((f) => f.id === fabricId);
    if (fab && fab.colores.length > 0) {
      setSelectedColorHex(fab.colores[0].hex);
      setSelectedColorNombre(fab.colores[0].nombre);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-rose-500 text-white rounded-xl shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Simulador Visual de Cortinas sobre Foto de Obra</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500 text-white font-bold">
                  RENDER EN VIVO
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Previsualización hiperrealista con textura, filtración de luz y caída de tela
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Canvas Preview Area */}
          <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center relative p-4 overflow-hidden select-none">
            {/* Viewport Frame */}
            <div className="relative w-full max-w-2xl aspect-4/3 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900">
              {/* Background Window Image */}
              <img
                src={currentImage}
                alt="Vano / Ventana"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />

              {/* Curtain Overlay Canvas */}
              {!showOriginal && (
                <div
                  className="absolute inset-x-8 top-6 transition-all duration-150 pointer-events-none rounded-b-md shadow-2xl flex flex-col justify-between"
                  style={{
                    height: `${(curtainHeightPct / 100) * 82}%`,
                    backgroundColor: selectedColorHex,
                    opacity: currentFabric.opacidad,
                    backgroundImage:
                      currentFabric.textura === 'dots'
                        ? 'radial-gradient(circle, rgba(0,0,0,0.15) 1px, transparent 1px)'
                        : currentFabric.textura === 'pleated'
                        ? 'repeating-linear-gradient(90deg, transparent, transparent 15px, rgba(0,0,0,0.08) 15px, rgba(0,0,0,0.08) 30px)'
                        : currentFabric.textura === 'dense'
                        ? 'radial-gradient(circle, rgba(0,0,0,0.25) 0.8px, transparent 0.8px)'
                        : 'none',
                    backgroundSize:
                      currentFabric.textura === 'dots' || currentFabric.textura === 'dense'
                        ? '8px 8px'
                        : 'auto',
                  }}
                >
                  {/* Top Roller Tube / Header */}
                  <div className="h-4 bg-slate-800/40 border-b border-black/20 w-full shrink-0 flex items-center justify-center">
                    <div className="w-12 h-1 bg-white/40 rounded-full" />
                  </div>

                  {/* Bottom Weight Bar / Zócalo */}
                  <div className="h-4 bg-black/30 border-t border-black/20 w-full shrink-0 flex items-center justify-center">
                    <span className="text-[9px] font-mono font-bold tracking-widest text-black/50">
                      LA CASA DE LAS CORTINAS
                    </span>
                  </div>
                </div>
              )}

              {/* Floating Badge */}
              <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs flex items-center gap-2 border border-slate-700">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedColorHex }} />
                <span className="font-semibold">{currentFabric.nombre}</span>
                <span className="text-slate-400 font-normal">({selectedColorNombre})</span>
              </div>

              {/* Compare Before/After Toggle */}
              <div className="absolute top-3 right-3">
                <button
                  type="button"
                  onMouseDown={() => setShowOriginal(true)}
                  onMouseUp={() => setShowOriginal(false)}
                  onTouchStart={() => setShowOriginal(true)}
                  onTouchEnd={() => setShowOriginal(false)}
                  className="px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold backdrop-blur-md border border-slate-700 flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showOriginal ? 'Viendo Original' : 'Mantener para ver Antes'}</span>
                </button>
              </div>
            </div>

            {/* Height Slider Bar Under Image */}
            <div className="w-full max-w-2xl mt-4 px-4 py-2 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between gap-4 text-white text-xs">
              <span className="text-slate-400 font-medium whitespace-nowrap">
                Posición Cortina: <strong>{curtainHeightPct}% cerrada</strong>
              </span>
              <input
                type="range"
                min="5"
                max="100"
                value={curtainHeightPct}
                onChange={(e) => setCurtainHeightPct(parseInt(e.target.value, 10))}
                className="flex-1 accent-indigo-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
              />
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="w-full lg:w-96 p-5 bg-slate-50 border-l border-slate-200 overflow-y-auto space-y-5 text-xs">
            {/* 1. Window Photo Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-bold text-slate-800 block">1. Foto del Vano / Ambiente:</label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir Foto de Obra</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PRESET_ROOMS.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setCurrentImage(room.url)}
                    className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      currentImage === room.url
                        ? 'border-indigo-600 bg-indigo-50/80 font-bold text-indigo-900'
                        : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <img
                      src={room.url}
                      alt={room.label}
                      className="w-8 h-8 rounded-lg object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="truncate text-[11px]">{room.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Fabric Type Selection */}
            <div>
              <label className="font-bold text-slate-800 block mb-2">2. Modelo & Tela de Cortina:</label>
              <div className="space-y-1.5">
                {FABRIC_OPTIONS.map((fab) => (
                  <button
                    key={fab.id}
                    type="button"
                    onClick={() => handleSelectFabric(fab.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all ${
                      selectedFabricId === fab.id
                        ? 'border-indigo-600 bg-indigo-50/80 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">{fab.nombre}</span>
                      {selectedFabricId === fab.id && (
                        <Check className="w-4 h-4 text-indigo-600" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Color Palette */}
            <div>
              <label className="font-bold text-slate-800 block mb-2">
                3. Color de Tela Seleccionado: <span className="text-indigo-600">{selectedColorNombre}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {currentFabric.colores.map((col) => (
                  <button
                    key={col.nombre}
                    type="button"
                    onClick={() => {
                      setSelectedColorHex(col.hex);
                      setSelectedColorNombre(col.nombre);
                    }}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all ${
                      selectedColorNombre === col.nombre
                        ? 'border-slate-900 bg-white shadow-xs font-bold'
                        : 'border-slate-200 bg-white hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300 shadow-xs shrink-0"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="truncate text-slate-800 text-[11px]">{col.nombre}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 space-y-2 border-t border-slate-200">
              {onApplyToQuote && (
                <button
                  type="button"
                  onClick={() => {
                    onApplyToQuote({
                      tipo: currentFabric.tipo,
                      telaSku: currentFabric.nombre,
                      color: selectedColorNombre,
                    });
                    onClose();
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Aplicar al Cotizador de Obra</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const msg = `¡Mirá cómo queda la cortina ${currentFabric.nombre} en color ${selectedColorNombre} simulada sobre tu ambiente!`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Compartir Simulación por WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
