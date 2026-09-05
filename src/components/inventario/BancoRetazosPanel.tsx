/**
 * @license
 * WerkOS - Banco de Retazos & Mermas Reutilizables de Taller
 * Permite registrar y aprovechar sobrantes de tela en pedidos de ventanas pequeñas
 */

import React, { useState, useMemo } from 'react';
import {
  Scissors,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Layers,
  Sparkles,
  MapPin,
  Tag,
  Box,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { RetazoMaterial } from '../../types/werkos';

interface BancoRetazosPanelProps {
  onSelectRetazoForOrder?: (retazo: RetazoMaterial) => void;
}

export const BancoRetazosPanel: React.FC<BancoRetazosPanelProps> = ({
  onSelectRetazoForOrder,
}) => {
  const store = werkosStore.getState();
  const retazos = store.retazos || [];

  const [search, setSearch] = useState('');
  const [filterDisponible, setFilterDisponible] = useState<'todos' | 'disponibles' | 'usados'>('disponibles');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // New Retazo Form state
  const [nombreTela, setNombreTela] = useState('Sunscreen 5% White/Linen');
  const [anchoMm, setAnchoMm] = useState('1400');
  const [altoMm, setAltoMm] = useState('1600');
  const [ubicacion, setUbicacion] = useState('Rack Retazos A-01 (Taller)');
  const [notas, setNotas] = useState('');

  const filteredRetazos = useMemo(() => {
    return retazos.filter((r) => {
      const matchSearch =
        r.nombre_tela.toLowerCase().includes(search.toLowerCase()) ||
        r.ubicacion_estante.toLowerCase().includes(search.toLowerCase()) ||
        (r.notas && r.notas.toLowerCase().includes(search.toLowerCase()));

      let matchDisp = true;
      if (filterDisponible === 'disponibles') matchDisp = r.disponible;
      if (filterDisponible === 'usados') matchDisp = !r.disponible;

      return matchSearch && matchDisp;
    });
  }, [retazos, search, filterDisponible]);

  const handleCreateRetazo = (e: React.FormEvent) => {
    e.preventDefault();
    werkosStore.addRetazo({
      material_id: 'mat-001',
      nombre_tela: nombreTela,
      codigo_color: '#E8E4D9',
      ancho_mm: parseInt(anchoMm, 10) || 1200,
      alto_mm: parseInt(altoMm, 10) || 1500,
      ubicacion_estante: ubicacion,
      notas: notas || 'Registrado desde panel de mermas',
    });
    setIsNewModalOpen(false);
    setNotas('');
  };

  const disponiblesCount = retazos.filter((r) => r.disponible).length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold">Banco de Retazos & Mermas Reutilizables</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/30 text-emerald-300 font-bold">
                {disponiblesCount} DISPONIBLES
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Aprovechamiento de sobrantes de corte para ahorrar insumos en ventanas chicas
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsNewModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Ingresar Nuevo Retazo</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por tipo de tela, ubicación o notas..."
            className="w-full bg-white pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterDisponible('disponibles')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              filterDisponible === 'disponibles'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            Disponibles ({disponiblesCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterDisponible('todos')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              filterDisponible === 'todos'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            Todos ({retazos.length})
          </button>
        </div>
      </div>

      {/* Retazos Grid */}
      <div className="p-5">
        {filteredRetazos.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <Scissors className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">No se encontraron retazos con el criterio seleccionado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRetazos.map((r) => (
              <div
                key={r.id}
                className={`p-4 rounded-xl border transition-all ${
                  r.disponible
                    ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{r.nombre_tela}</h4>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {r.ubicacion_estante}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.disponible
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {r.disponible ? 'DISPONIBLE' : 'UTILIZADO'}
                  </span>
                </div>

                {/* Dimensions Badge */}
                <div className="my-3 p-2.5 bg-slate-100 rounded-lg flex items-center justify-between font-mono">
                  <span className="text-xs text-slate-500 font-sans">Medidas del Retazo:</span>
                  <span className="text-sm font-black text-slate-900">
                    {r.ancho_mm} x {r.alto_mm} mm
                  </span>
                </div>

                {r.notas && (
                  <p className="text-xs text-slate-500 italic line-clamp-2 mb-3">
                    "{r.notas}"
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  {r.disponible ? (
                    <button
                      type="button"
                      onClick={() => werkosStore.marcarRetazoUsado(r.id)}
                      className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Marcar como Usado</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Ya aprovechado</span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('¿Eliminar este retazo del inventario?')) {
                        werkosStore.eliminarRetazo(r.id);
                      }
                    }}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Eliminar retazo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Ingresar Nuevo Retazo */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h4 className="font-bold text-base text-slate-900">Registrar Retazo de Tela</h4>
              <button
                type="button"
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRetazo} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tipo / Colección de Tela:
                </label>
                <select
                  value={nombreTela}
                  onChange={(e) => setNombreTela(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium"
                >
                  <option value="Sunscreen 5% White/Linen">Sunscreen 5% White/Linen</option>
                  <option value="Blackout Vinílico Premium Blanco">Blackout Vinílico Premium Blanco</option>
                  <option value="Sunscreen 1% Charcoal/Grey Antracita">Sunscreen 1% Charcoal/Grey Antracita</option>
                  <option value="Gasa de Lino Rústica Natural">Gasa de Lino Rústica Natural</option>
                  <option value="Blackout Textil Lino Beige">Blackout Textil Lino Beige</option>
                  <option value="Lona Acrílica Toldo Exterior">Lona Acrílica Toldo Exterior</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Ancho (mm):
                  </label>
                  <input
                    type="number"
                    value={anchoMm}
                    onChange={(e) => setAnchoMm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                    placeholder="1400"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Alto (mm):
                  </label>
                  <input
                    type="number"
                    value={altoMm}
                    onChange={(e) => setAltoMm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                    placeholder="1600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ubicación Física en Taller / Estante:
                </label>
                <input
                  type="text"
                  value={ubicacion}
                  onChange={(e) => setUbicacion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium"
                  placeholder="Ej: Rack Retazos A-02"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Notas u Origen:
                </label>
                <textarea
                  rows={2}
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  placeholder="Ej: Sobrante limpio de paño de cocina"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-xs"
                >
                  Guardar Retazo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
