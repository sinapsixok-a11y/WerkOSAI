import React, { useState, useRef } from 'react';
import {
  X,
  Plus,
  Ruler,
  Camera,
  Home,
  CheckCircle2,
  Layers,
  Sparkles,
  Tag,
  FileText,
  Upload,
  Trash2,
  Bluetooth,
} from 'lucide-react';
import { Pedido, PedidoItem, TipoProductoCortineria } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { ModalFotoMedicionLaserAmbiente } from './ModalFotoMedicionLaserAmbiente';

interface ModalNuevoAmbienteMedidaProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  existingItems: PedidoItem[];
  currentAmbienteName?: string;
  onItemCreated: (createdItem: PedidoItem) => void;
}

const PRESET_AMBIENTES = [
  'Living Principal',
  'Comedor',
  'Cocina',
  'Dormitorio Principal',
  'Dormitorio 2',
  'Dormitorio 3',
  'Escritorio / Oficina',
  'Balcón / Galería',
  'Toilette / Baño',
  'Quincho',
];

const PRESET_PRODUCTOS: { id: TipoProductoCortineria; label: string; sub: string }[] = [
  { id: 'roller', label: 'Roller Blackout', sub: 'Bloqueo 100% térmico' },
  { id: 'roller', label: 'Roller Sunscreen 5%', sub: 'Visión & Filtro UV' },
  { id: 'roller', label: 'Roller Doble (Duo)', sub: 'Blackout + Sunscreen' },
  { id: 'tradicional', label: 'Tradicional Onda Serena', sub: 'Con riel europeo' },
  { id: 'tradicional', label: 'Tradicional Pellizco Doble', sub: 'Con barral o riel' },
  { id: 'roller', label: 'Veneciana Aluminio 25mm', sub: 'Láminas microperforadas' },
  { id: 'roller', label: 'Veneciana Madera 50mm', sub: 'Lignum Wood / Bambú' },
  { id: 'tradicional', label: 'Panel Oriental', sub: '3 a 5 vías deslizantes' },
  { id: 'bandas', label: 'Bandas Verticales 89mm', sub: 'Giro 180° y repliegue' },
  { id: 'toldo', label: 'Toldo Brazo Invisible', sub: 'Lona acrílica exterior' },
];

const PRESET_TELAS = [
  'Sunscreen 5% White Pearl',
  'Sunscreen 5% Charcoal Grey',
  'Sunscreen 1% Sand Beige',
  'Blackout Vinílico Premium Blanco',
  'Blackout Texturado Lino Gris',
  'Lino Natural Traslúcido',
  'Voile Suizo Blanco Óptico',
  'Aluminio Anodizado Plata 25mm',
  'Madera Natural Lapacho 50mm',
];

export const ModalNuevoAmbienteMedida: React.FC<ModalNuevoAmbienteMedidaProps> = ({
  isOpen,
  onClose,
  pedido,
  existingItems,
  currentAmbienteName,
  onItemCreated,
}) => {
  if (!isOpen || !pedido) return null;

  // Mode: 'otra_medida' in current environment vs 'nuevo_ambiente'
  const [modo, setModo] = useState<'otra_medida' | 'nuevo_ambiente'>(
    currentAmbienteName ? 'otra_medida' : 'nuevo_ambiente'
  );

  // Form State
  const defaultAmbienteBase = currentAmbienteName || 'Living';
  const existingCountInAmbiente = existingItems.filter(
    (i) => i.ambiente.toLowerCase().includes(defaultAmbienteBase.toLowerCase())
  ).length;

  const initialNombreAmbiente =
    modo === 'otra_medida' && currentAmbienteName
      ? `${currentAmbienteName} - Ventana ${existingCountInAmbiente + 1}`
      : 'Dormitorio Principal';

  const [ambienteNombre, setAmbienteNombre] = useState<string>(initialNombreAmbiente);
  const [tipoProducto, setTipoProducto] = useState<TipoProductoCortineria>('roller');
  const [telaSku, setTelaSku] = useState<string>('Sunscreen 5% White Pearl');
  const [anchoMm, setAnchoMm] = useState<string>('2000');
  const [altoMm, setAltoMm] = useState<string>('2200');
  const [sistemaMando, setSistemaMando] = useState<string>('manual_cadena_metalica');
  const [notas, setNotas] = useState<string>('');
  const [fotosAdjuntas, setFotosAdjuntas] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [isLaserModalOpen, setIsLaserModalOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSwitchModo = (newModo: 'otra_medida' | 'nuevo_ambiente') => {
    setModo(newModo);
    if (newModo === 'otra_medida' && currentAmbienteName) {
      setAmbienteNombre(`${currentAmbienteName} - Ventana ${existingCountInAmbiente + 1}`);
    } else {
      setAmbienteNombre('Dormitorio Principal');
    }
  };

  const handleSelectPresetAmbiente = (preset: string) => {
    if (modo === 'otra_medida') {
      const count = existingItems.filter((i) =>
        i.ambiente.toLowerCase().includes(preset.toLowerCase())
      ).length;
      setAmbienteNombre(`${preset} - Ventana ${count + 1}`);
    } else {
      setAmbienteNombre(preset);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFotosAdjuntas((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFoto = (index: number) => {
    setFotosAdjuntas((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddSampleObraPhoto = () => {
    const sampleUrls = [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
    ];
    const randomPhoto = sampleUrls[Math.floor(Math.random() * sampleUrls.length)];
    setFotosAdjuntas((prev) => [...prev, randomPhoto]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ambienteNombre.trim()) return;

    const ancho = parseInt(anchoMm, 10) || 2000;
    const alto = parseInt(altoMm, 10) || 2000;

    const newItem = werkosStore.addPedidoItem(pedido.id, {
      ambiente: ambienteNombre.trim(),
      tipo_producto: tipoProducto,
      ancho_mm: ancho,
      alto_mm: alto,
      tela_sku: telaSku,
      sistema_mando: sistemaMando,
      notas: notas.trim(),
      fotos_ambiente: fotosAdjuntas,
    });

    onItemCreated(newItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight text-white flex items-center gap-1.5">
                <span>Agregar Medida o Ambiente</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-indigo-600/80 text-indigo-100">
                  {pedido.numero_orden}
                </span>
              </h3>
              <p className="text-[11px] text-slate-300">
                Relevamiento técnico en obra • Instalador móvil
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Selector de Modo: Otra Medida vs Nuevo Ambiente */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => handleSwitchModo('otra_medida')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                modo === 'otra_medida'
                  ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>+ Otra Medida en Ambiente</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchModo('nuevo_ambiente')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                modo === 'nuevo_ambiente'
                  ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>+ Nuevo Ambiente</span>
            </button>
          </div>

          {/* Nombre del Ambiente / Ventana */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                {modo === 'otra_medida' ? 'Nombre o Identificación de la Medida:' : 'Nombre del Ambiente:'}
              </label>
              <span className="text-[10px] text-indigo-600 font-semibold">Ej: Living - Ventana 2</span>
            </div>
            <input
              type="text"
              required
              value={ambienteNombre}
              onChange={(e) => setAmbienteNombre(e.target.value)}
              placeholder="Ej: Living - Paño Izquierdo, Dormitorio Suite, Cocina..."
              className="w-full px-3 py-2 text-xs font-bold text-slate-900 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />

            {/* Quick chips presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none">
              {PRESET_AMBIENTES.map((amb) => (
                <button
                  key={amb}
                  type="button"
                  onClick={() => handleSelectPresetAmbiente(amb)}
                  className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap shrink-0 border border-slate-200 cursor-pointer"
                >
                  {amb}
                </button>
              ))}
            </div>
          </div>

          {/* Tipo de Producto Cortinería */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Tipo de Cortina / Sistema:</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_PRODUCTOS.slice(0, 6).map((prod, idx) => {
                const isSelected = tipoProducto === prod.id && telaSku.includes(prod.label.split(' ')[1] || '');
                return (
                  <button
                    key={`${prod.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      setTipoProducto(prod.id);
                      if (prod.label.includes('Blackout')) setTelaSku('Blackout Vinílico Premium Blanco');
                      else if (prod.label.includes('Sunscreen 5%')) setTelaSku('Sunscreen 5% White Pearl');
                      else if (prod.label.includes('Doble')) setTelaSku('Blackout + Sunscreen Duo');
                      else if (prod.label.includes('Onda Serena')) setTelaSku('Lino Natural Traslúcido');
                      else if (prod.label.includes('Aluminio')) setTelaSku('Aluminio Anodizado Plata 25mm');
                      else if (prod.label.includes('Madera')) setTelaSku('Madera Natural Lapacho 50mm');
                    }}
                    className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                        : 'border-slate-200 hover:bg-slate-50 bg-white'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-900 leading-tight">
                      {prod.label}
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal truncate">
                      {prod.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dimensiones (Ancho x Alto mm) */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase flex items-center justify-between">
                <span>Ancho (mm)</span>
                <span className="text-indigo-600 font-mono">{(parseInt(anchoMm, 10) / 1000 || 0).toFixed(2)}m</span>
              </label>
              <div className="relative mt-1">
                <input
                  type="number"
                  required
                  min="300"
                  max="10000"
                  step="5"
                  value={anchoMm}
                  onChange={(e) => setAnchoMm(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 uppercase flex items-center justify-between">
                <span>Alto (mm)</span>
                <span className="text-emerald-600 font-mono">{(parseInt(altoMm, 10) / 1000 || 0).toFixed(2)}m</span>
              </label>
              <div className="relative mt-1">
                <input
                  type="number"
                  required
                  min="300"
                  max="10000"
                  step="5"
                  value={altoMm}
                  onChange={(e) => setAltoMm(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Tela SKU / Color */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-500" />
              <span>Tela / SKU / Acabado:</span>
            </label>
            <input
              type="text"
              value={telaSku}
              onChange={(e) => setTelaSku(e.target.value)}
              placeholder="Ej: Sunscreen 5% White Pearl, Blackout Blanco..."
              className="w-full px-3 py-2 text-xs font-semibold text-slate-900 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
            <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5 scrollbar-none">
              {PRESET_TELAS.map((tela) => (
                <button
                  key={tela}
                  type="button"
                  onClick={() => setTelaSku(tela)}
                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap shrink-0 border border-slate-200 cursor-pointer"
                >
                  {tela}
                </button>
              ))}
            </div>
          </div>

          {/* SECCIÓN ADJUNTAR IMÁGENES AL AMBIENTE */}
          <div className="space-y-2 pt-1 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-sky-600" />
                <span>Adjuntar Imágenes del Ambiente ({fotosAdjuntas.length})</span>
              </label>
              <button
                type="button"
                onClick={handleAddSampleObraPhoto}
                className="text-[10px] text-sky-700 hover:text-sky-900 font-semibold underline cursor-pointer"
              >
                + Simular Foto Obra
              </button>
            </div>

            {/* Botón Destacado: Importar Medición con Foto y Láser Bluetooth */}
            <button
              type="button"
              onClick={() => setIsLaserModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between transition-colors shadow-2xs cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-rose-600 text-white">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span>Añadir Foto con Medidor Láser Bluetooth</span>
                    <Bluetooth className="w-3 h-3 text-blue-600" />
                  </div>
                  <span className="text-[10px] text-rose-600/80 font-normal">
                    Importa ancho y alto con cotas CAD superpuestas
                  </span>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
            </button>

            {/* Selector de Archivos / Cámara Nativa */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-100/70 text-sky-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4 text-sky-600" />
                <span>Cámara Rápida</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Subir de Galería</span>
              </button>
            </div>

            {/* Gallery Preview of Attached Photos */}
            {fotosAdjuntas.length > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {fotosAdjuntas.map((foto, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-video rounded-lg overflow-hidden border border-slate-300 bg-slate-100 group shadow-2xs"
                  >
                    <img
                      src={foto}
                      alt={`Foto ambiente ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFoto(idx)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-rose-600/90 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                      title="Eliminar foto"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded text-[9px] font-bold bg-black/60 text-white">
                      #{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Observaciones Técnicas / Obstáculos */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Observaciones Técnicas / Obstáculos en Obra:</span>
            </label>
            <textarea
              rows={2}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Picaporte sobresale 4cm, caja de persiana existente, requiere fijación a durlock con tarugo mariposa..."
              className="w-full px-3 py-2 text-xs text-slate-900 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>

          {/* Footer Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar y Medir este Ambiente</span>
            </button>
          </div>
        </form>

        {/* Modal de Foto y Medición Láser Bluetooth */}
        <ModalFotoMedicionLaserAmbiente
          isOpen={isLaserModalOpen}
          onClose={() => setIsLaserModalOpen(false)}
          ambienteNombre={ambienteNombre}
          initialAnchoMm={parseInt(anchoMm, 10) || 2000}
          initialAltoMm={parseInt(altoMm, 10) || 2200}
          initialFotoUrl={fotosAdjuntas[fotosAdjuntas.length - 1]}
          tipoProducto={tipoProducto}
          onApplyMeasurements={(res) => {
            setAnchoMm(String(res.ancho_mm));
            setAltoMm(String(res.alto_mm));
            if (res.foto_url && !fotosAdjuntas.includes(res.foto_url)) {
              setFotosAdjuntas((prev) => [...prev, res.foto_url]);
            }
          }}
        />
      </div>
    </div>
  );
};
