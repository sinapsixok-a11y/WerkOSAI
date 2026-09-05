import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  Plus,
  Trash2,
  Maximize2,
  Ruler,
  Image as ImageIcon,
  Sparkles,
  X,
  Tag,
  CheckCircle2,
  Bluetooth,
  Zap,
} from 'lucide-react';
import { Pedido, PedidoItem, FotoMedicionLaser } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { ModalFotoMedicionLaserAmbiente } from './ModalFotoMedicionLaserAmbiente';

interface AmbienteFotosGalleryProps {
  pedido: Pedido;
  item: PedidoItem;
  onOpenLaserPhotoModal?: (fotoId?: string, itemId?: string) => void;
  onToast?: (msg: string) => void;
}

export const AmbienteFotosGallery: React.FC<AmbienteFotosGalleryProps> = ({
  pedido,
  item,
  onOpenLaserPhotoModal,
  onToast,
}) => {
  const [selectedZoomPhoto, setSelectedZoomPhoto] = useState<string | null>(null);
  const [isLaserDirectModalOpen, setIsLaserDirectModalOpen] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Photos attached directly to the item
  const fotosAmbiente = item.fotos_ambiente || [];

  // Laser photos for this order matching this item or room
  const laserPhotosMatching = (pedido.fotos_medicion_laser || []).filter(
    (f) =>
      f.item_id === item.id ||
      (f.ambiente_nombre &&
        item.ambiente &&
        f.ambiente_nombre.toLowerCase().trim() === item.ambiente.toLowerCase().trim())
  );

  const totalFotosCount = fotosAmbiente.length + laserPhotosMatching.length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const fotoData = reader.result;
          werkosStore.addFotoToItem(item.id, fotoData);

          // Also save as a laser photo entry ready for annotations
          const newLaserFoto: FotoMedicionLaser = {
            id: `foto-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            pedido_id: pedido.id,
            item_id: item.id,
            ambiente_nombre: item.ambiente,
            imagen_url: fotoData,
            origen: 'camara_directa',
            cotas: [],
            notas: `Relevamiento en obra de ${item.ambiente}`,
            creado_at: new Date().toISOString(),
          };
          werkosStore.saveFotoMedicionLaser(pedido.id, newLaserFoto);

          if (onToast) onToast(`📸 Foto adjuntada a ${item.ambiente}. ¡Lista para agregar cotas láser!`);
        }
      };
      reader.readAsDataURL(file);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleAddSamplePhoto = () => {
    const samples = [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80',
    ];
    const randomSample = samples[Math.floor(Math.random() * samples.length)];
    
    // Save to item
    werkosStore.addFotoToItem(item.id, randomSample);

    // Save to laser measurement photos
    const newLaserFoto: FotoMedicionLaser = {
      id: `foto-${Date.now()}`,
      pedido_id: pedido.id,
      item_id: item.id,
      ambiente_nombre: item.ambiente,
      imagen_url: randomSample,
      origen: 'bosch_measure_on',
      cotas: [
        {
          id: `cota-${Date.now()}-1`,
          tipo: 'ancho_vano',
          valor_mm: item.detalle_tecnico.ancho_mm || 2400,
          posX: 50,
          posY: 35,
          etiqueta: 'Ancho Vano',
        },
        {
          id: `cota-${Date.now()}-2`,
          tipo: 'alto_vano',
          valor_mm: item.detalle_tecnico.alto_mm || 2200,
          posX: 20,
          posY: 50,
          etiqueta: 'Alto Vano',
        },
      ],
      notas: `Relevamiento fotográfico de ${item.ambiente}`,
      creado_at: new Date().toISOString(),
    };
    werkosStore.saveFotoMedicionLaser(pedido.id, newLaserFoto);

    if (onToast) onToast(`📸 Foto y cotas de muestra añadidas a ${item.ambiente}`);
  };

  const handleDeleteItemPhoto = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    werkosStore.removeFotoFromItem(item.id, index);
    if (onToast) onToast(`🗑️ Foto eliminada de ${item.ambiente}`);
  };

  // Convert an existing item photo into an annotated laser photo if not yet linked
  const handleOpenPhotoInLaser = (fotoUrl: string) => {
    const existingLaser = (pedido.fotos_medicion_laser || []).find((f) => f.imagen_url === fotoUrl);
    if (existingLaser) {
      if (onOpenLaserPhotoModal) onOpenLaserPhotoModal(existingLaser.id, item.id);
    } else {
      const newFoto: FotoMedicionLaser = {
        id: `foto-${Date.now()}`,
        pedido_id: pedido.id,
        item_id: item.id,
        ambiente_nombre: item.ambiente,
        imagen_url: fotoUrl,
        origen: 'camara_directa',
        cotas: [],
        notas: `Relevamiento fotográfico de ${item.ambiente}`,
        creado_at: new Date().toISOString(),
      };
      werkosStore.saveFotoMedicionLaser(pedido.id, newFoto);
      if (onOpenLaserPhotoModal) onOpenLaserPhotoModal(newFoto.id, item.id);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-2xs">
      {/* Header with Title and Photo Count */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-rose-500/10 text-rose-700 flex items-center justify-center font-bold">
            <Camera className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-800">
              Fotos del Vano & Cotas: <span className="text-rose-700">{item.ambiente}</span>
            </span>
            <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
              {totalFotosCount} {totalFotosCount === 1 ? 'foto' : 'fotos'}
            </span>
          </div>
        </div>

        {/* Quick sample button for testing */}
        <button
          type="button"
          onClick={handleAddSamplePhoto}
          className="text-[10px] text-rose-700 hover:text-rose-900 font-semibold underline cursor-pointer"
        >
          + Cargar Foto Muestra
        </button>
      </div>

      {/* Hidden File Inputs for Native Camera / Gallery */}
      <input
        type="file"
        ref={cameraInputRef}
        accept="image/*"
        capture="environment"
        onChange={handleFileUpload}
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        multiple
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Action Buttons: Camera Upload + Laser Annotations */}
      <div className="space-y-2">
        {/* Botón Principal: Añadir Imagen con Medidor Láser Bluetooth */}
        <button
          type="button"
          onClick={() => setIsLaserDirectModalOpen(true)}
          className="w-full p-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-bold flex items-center justify-between transition-all shadow-xs cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-white/20 text-white">
              <Camera className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span>Añadir Imagen & Medidas con Láser Bluetooth</span>
                <Bluetooth className="w-3.5 h-3.5 text-sky-200" />
              </div>
              <span className="text-[10px] text-rose-100 font-normal">
                Foto en obra con importación directa de cotas BLE
              </span>
            </div>
          </div>
          <Sparkles className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          {/* Button: Add / Take Photo */}
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer group"
          >
            <Camera className="w-3.5 h-3.5 text-rose-600 group-hover:scale-110 transition-transform" />
            <span>+ Foto Rápida</span>
          </button>

          {/* Button: Open Laser Photo Modal */}
          {onOpenLaserPhotoModal && (
            <button
              type="button"
              onClick={() => onOpenLaserPhotoModal(undefined, item.id)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer group"
            >
              <Ruler className="w-3.5 h-3.5 text-rose-400 group-hover:scale-110 transition-transform" />
              <span>Ver Cotas CAD</span>
            </button>
          )}
        </div>
      </div>

      {/* Photos Carousel / Grid */}
      {totalFotosCount === 0 ? (
        <div
          onClick={() => cameraInputRef.current?.click()}
          className="py-5 px-3 rounded-xl border border-dashed border-slate-300 bg-white/70 text-center hover:bg-slate-100/70 transition-colors cursor-pointer"
        >
          <Camera className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
          <p className="text-xs font-semibold text-slate-700">
            Sin fotos adjuntas para {item.ambiente}
          </p>
          <p className="text-[11px] text-slate-500">
            Tocá aquí para abrir la cámara o medir directamente con el distanciómetro Bluetooth
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {/* Laser Annotated Photos matching this environment */}
          {laserPhotosMatching.map((laserFoto, idx) => (
            <div
              key={`laser-foto-${laserFoto.id}`}
              onClick={() => {
                if (onOpenLaserPhotoModal) {
                  onOpenLaserPhotoModal(laserFoto.id, item.id);
                } else {
                  setSelectedZoomPhoto(laserFoto.imagen_url);
                }
              }}
              className="relative aspect-video rounded-lg overflow-hidden border-2 border-rose-500 bg-slate-900 shadow-2xs group cursor-pointer"
            >
              <img
                src={laserFoto.imagen_url}
                alt={`Foto Láser ${laserFoto.ambiente_nombre}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider bg-rose-600 text-white flex items-center gap-0.5 shadow-xs">
                <Ruler className="w-2.5 h-2.5" />
                <span>{laserFoto.cotas.length} Cotas</span>
              </div>
              <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-[10px] font-bold text-white bg-rose-600 px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                  <Ruler className="w-3 h-3" />
                  <span>Editar Cotas</span>
                </span>
              </div>
            </div>
          ))}

          {/* Direct Item Photos without duplicate in laser matching */}
          {fotosAmbiente.map((fotoUrl, idx) => {
            const isAlreadyInLaser = laserPhotosMatching.some((lf) => lf.imagen_url === fotoUrl);
            if (isAlreadyInLaser) return null;

            return (
              <div
                key={`item-foto-${idx}`}
                onClick={() => handleOpenPhotoInLaser(fotoUrl)}
                className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-900 shadow-2xs group cursor-pointer"
              >
                <img
                  src={fotoUrl}
                  alt={`Foto ${item.ambiente} ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  <span className="text-[9.5px] font-bold text-white bg-rose-600 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                    <Ruler className="w-2.5 h-2.5" />
                    <span>+ Cotas Láser</span>
                  </span>
                </div>
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/70 text-white">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleDeleteItemPhoto(idx, e)}
                  className="absolute top-1 right-1 p-1 rounded bg-rose-600/90 text-white hover:bg-rose-700 transition-colors"
                  title="Eliminar foto"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox / Zoom Modal */}
      {selectedZoomPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
          onClick={() => setSelectedZoomPhoto(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 bg-slate-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-bold">
                  {item.ambiente} • Foto de Relevamiento
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedZoomPhoto(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[75vh] flex items-center justify-center bg-black p-2">
              <img
                src={selectedZoomPhoto}
                alt="Zoom ambiente"
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal Directo: Foto con Medidor Láser Bluetooth */}
      <ModalFotoMedicionLaserAmbiente
        isOpen={isLaserDirectModalOpen}
        onClose={() => setIsLaserDirectModalOpen(false)}
        ambienteNombre={item.ambiente}
        initialAnchoMm={item.detalle_tecnico.ancho_mm || 2000}
        initialAltoMm={item.detalle_tecnico.alto_mm || 2200}
        initialFotoUrl={fotosAmbiente[0] || laserPhotosMatching[0]?.imagen_url}
        tipoProducto={item.tipo_producto}
        onApplyMeasurements={(res) => {
          // 1. Add photo to item if not exists
          if (res.foto_url && !fotosAmbiente.includes(res.foto_url)) {
            werkosStore.addFotoToItem(item.id, res.foto_url);
          }

          // 2. Update item dimensions and recalculate subtotal
          werkosStore.updateItemDimensions(
            item.id,
            res.ancho_mm,
            res.alto_mm,
            'Medición directa importada desde Distanciómetro Láser Bluetooth'
          );

          // 3. Save as laser annotation photo
          const newLaserFoto: FotoMedicionLaser = {
            id: `foto-${Date.now()}`,
            pedido_id: pedido.id,
            item_id: item.id,
            ambiente_nombre: item.ambiente,
            imagen_url: res.foto_url,
            origen: 'bosch_measure_on',
            cotas:
              res.cotas?.map((c, i) => ({
                id: `cota-${Date.now()}-${i}`,
                tipo: c.tipo === 'ancho' ? 'ancho_vano' : 'alto_vano',
                valor_mm: c.valor_mm,
                posX: c.posX,
                posY: c.posY,
                etiqueta: c.tipo === 'ancho' ? 'Ancho Vano' : 'Alto Vano',
              })) || [
                {
                  id: `cota-${Date.now()}-1`,
                  tipo: 'ancho_vano',
                  valor_mm: res.ancho_mm,
                  posX: 50,
                  posY: 35,
                  etiqueta: 'Ancho Vano',
                },
                {
                  id: `cota-${Date.now()}-2`,
                  tipo: 'alto_vano',
                  valor_mm: res.alto_mm,
                  posX: 20,
                  posY: 55,
                  etiqueta: 'Alto Vano',
                },
              ],
            notas: `Foto con cotas láser importadas para ${item.ambiente}`,
            creado_at: new Date().toISOString(),
          };
          werkosStore.saveFotoMedicionLaser(pedido.id, newLaserFoto);

          if (onToast) {
            onToast(
              `🎯 Medidas de ${item.ambiente} actualizadas (${res.ancho_mm}×${res.alto_mm} mm) e imagen láser vinculada`
            );
          }
        }}
      />
    </div>
  );
};
