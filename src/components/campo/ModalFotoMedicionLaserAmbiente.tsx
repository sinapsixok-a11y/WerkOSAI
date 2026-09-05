/**
 * @license
 * WerkOS - Modal de Captura de Foto y Medición Láser Bluetooth por Ambiente
 * Integra el motor RelevamientoFotografico con calibración híbrida Bosch BLE y visión espacial.
 */

import React from 'react';
import { X, Sparkles, Building2 } from 'lucide-react';
import {
  RelevamientoFotografico,
  RelevamientoFotograficoResult,
} from './RelevamientoFotografico';

export interface LaserMeasurementResult {
  ancho_mm: number;
  alto_mm: number;
  foto_url: string;
  margen_aplicado?: number;
  notas_vano?: string;
  cotas?: {
    tipo: 'ancho' | 'alto' | 'dintel' | 'receso';
    valor_mm: number;
    posX: number;
    posY: number;
    p1?: { x: number; y: number };
    p2?: { x: number; y: number };
  }[];
  relevamiento_entorno?: any;
}

interface ModalFotoMedicionLaserAmbienteProps {
  isOpen: boolean;
  onClose: () => void;
  ambienteNombre: string;
  initialAnchoMm?: number;
  initialAltoMm?: number;
  initialFotoUrl?: string;
  tipoProducto?: string;
  onApplyMeasurements: (result: LaserMeasurementResult) => void;
}

export const ModalFotoMedicionLaserAmbiente: React.FC<ModalFotoMedicionLaserAmbienteProps> = ({
  isOpen,
  onClose,
  ambienteNombre,
  initialAnchoMm = 2400,
  initialAltoMm = 2100,
  initialFotoUrl,
  tipoProducto = 'roller',
  onApplyMeasurements,
}) => {
  if (!isOpen) return null;

  const handleApply = (result: RelevamientoFotograficoResult) => {
    onApplyMeasurements({
      ancho_mm: result.ancho_mm,
      alto_mm: result.alto_mm,
      foto_url: result.foto_url,
      margen_aplicado: result.margen_aplicado,
      notas_vano: result.notas_tecnicas?.join(' | '),
      cotas: [
        {
          tipo: 'ancho',
          valor_mm: result.relevamiento_entorno.ancho_vano_mm,
          posX: 50,
          posY: 30,
        },
        {
          tipo: 'alto',
          valor_mm: result.relevamiento_entorno.alto_vano_mm,
          posX: 20,
          posY: 50,
        },
        {
          tipo: 'dintel',
          valor_mm: result.relevamiento_entorno.distancia_techo_dintel_mm,
          posX: 50,
          posY: 10,
        },
      ],
      relevamiento_entorno: result.relevamiento_entorno,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden border border-slate-700 max-h-[92vh] flex flex-col my-auto animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 sm:px-6 text-white flex items-center justify-between border-b border-indigo-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white">
                  Relevamiento Fotográfico 3D & Calibración Láser
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950">
                  WERKOS MAGIC VISION
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">
                Ambiente: <strong className="text-white">{ambienteNombre}</strong> • Detección de Vano, Dintel, Mochetas y Obstáculos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50/50">
          <RelevamientoFotografico
            ambienteNombre={ambienteNombre}
            initialAnchoMm={initialAnchoMm}
            initialAltoMm={initialAltoMm}
            initialFotoUrl={initialFotoUrl}
            tipoProducto={tipoProducto}
            onApplyRelevamiento={handleApply}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};
