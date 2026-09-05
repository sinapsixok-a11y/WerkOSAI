import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Filter,
  SlidersHorizontal,
  Package,
  History,
  Tag,
  Building2,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  Calculator,
  Warehouse,
  TrendingDown,
  TrendingUp,
  Scissors,
  Sparkles,
} from 'lucide-react';
import {
  MaterialItem,
  MovimientoStock,
  Proveedor,
  CategoriaMaterial,
  UnidadMedidaMaterial,
  TipoMovimientoStock,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { BancoRetazosPanel } from './BancoRetazosPanel';
import { AjusteMasivoPreciosModal } from '../proveedores/AjusteMasivoPreciosModal';
import { NestingCorteModal } from '../taller/NestingCorteModal';
import { EtiquetasTermicasModal } from '../taller/EtiquetasTermicasModal';

interface InventarioManagerProps {
  materiales: MaterialItem[];
  movimientosStock: MovimientoStock[];
  proveedores: Proveedor[];
}

export const InventarioManager: React.FC<InventarioManagerProps> = ({
  materiales,
  movimientosStock,
  proveedores,
}) => {
  const [activeTab, setActiveTab] = useState<'catalogo' | 'kardex' | 'alertas' | 'retazos'>('catalogo');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('todas');
  const [selectedProveedor, setSelectedProveedor] = useState<string>('todos');

  // Modals
  const [showNewMaterialModal, setShowNewMaterialModal] = useState(false);
  const [showMovimientoModal, setShowMovimientoModal] = useState(false);
  const [selectedMaterialForMov, setSelectedMaterialForMov] = useState<MaterialItem | null>(null);
  const [showAjustePreciosModal, setShowAjustePreciosModal] = useState(false);
  const [showNestingModal, setShowNestingModal] = useState(false);
  const [showEtiquetasModal, setShowEtiquetasModal] = useState(false);

  // Form states - New Material
  const [newMatData, setNewMatData] = useState({
    sku: '',
    nombre: '',
    categoria: 'tela' as CategoriaMaterial,
    unidad_medida: 'metros_lineales' as UnidadMedidaMaterial,
    stock_actual: 0,
    stock_minimo: 10,
    costo_unitario_promedio: 0,
    ultimo_costo_compra: 0,
    precio_venta_sugerido: 0,
    ubicacion_deposito: 'Estantería A-1',
    proveedor_principal_id: proveedores[0]?.id || '',
    descripcion: '',
  });

  // Form states - Movimiento Manual
  const [movData, setMovData] = useState({
    material_id: materiales[0]?.id || '',
    tipo_movimiento: 'entrada_compra' as TipoMovimientoStock,
    cantidad: 10,
    costo_unitario: 0,
    referencia_origen: '',
    motivo: '',
  });

  // Filtered materials
  const filteredMateriales = materiales.filter((m) => {
    const matchesSearch =
      m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.descripcion && m.descripcion.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategoria = selectedCategoria === 'todas' || m.categoria === selectedCategoria;
    const matchesProveedor = selectedProveedor === 'todos' || m.proveedor_principal_id === selectedProveedor;
    return matchesSearch && matchesCategoria && matchesProveedor;
  });

  // Metrics
  const totalItems = materiales.length;
  const valorTotalInventario = materiales.reduce((acc, m) => acc + m.stock_actual * m.costo_unitario_promedio, 0);
  const materialesBajoStock = materiales.filter((m) => m.stock_actual <= m.stock_minimo);
  const materialesAgotados = materiales.filter((m) => m.stock_actual === 0);

  // Submit New Material
  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatData.sku || !newMatData.nombre) return;

    werkosStore.addMaterial(newMatData);
    setShowNewMaterialModal(false);
    setNewMatData({
      sku: '',
      nombre: '',
      categoria: 'tela',
      unidad_medida: 'metros_lineales',
      stock_actual: 0,
      stock_minimo: 10,
      costo_unitario_promedio: 0,
      ultimo_costo_compra: 0,
      precio_venta_sugerido: 0,
      ubicacion_deposito: 'Estantería A-1',
      proveedor_principal_id: proveedores[0]?.id || '',
      descripcion: '',
    });
  };

  // Submit Manual Movement
  const handleSaveMovimiento = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movData.material_id || movData.cantidad <= 0) return;

    werkosStore.registrarMovimientoManualStock(
      movData.material_id,
      movData.tipo_movimiento,
      movData.cantidad,
      movData.costo_unitario,
      movData.referencia_origen,
      movData.motivo
    );

    setShowMovimientoModal(false);
    setSelectedMaterialForMov(null);
  };

  const openMovementForMaterial = (mat: MaterialItem) => {
    setSelectedMaterialForMov(mat);
    setMovData({
      material_id: mat.id,
      tipo_movimiento: 'salida_obra',
      cantidad: 1,
      costo_unitario: mat.costo_unitario_promedio,
      referencia_origen: 'Obra en Taller',
      motivo: 'Salida de insumos para confección',
    });
    setShowMovimientoModal(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Main Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Warehouse className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Control de Inventario y Kardex</h1>
              <p className="text-xs text-slate-500">
                Trazabilidad de telas, herrajes, perfiles y motores con alertas de stock mínimo y valoración PPP.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAjustePreciosModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-lg hover:bg-emerald-100 transition-colors shadow-xs"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            Ajuste Masivo Precios
          </button>
          <button
            onClick={() => setShowNestingModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold rounded-lg hover:bg-purple-100 transition-colors shadow-xs"
          >
            <Scissors className="w-3.5 h-3.5 text-purple-600" />
            Optimizador Nesting
          </button>
          <button
            onClick={() => setShowEtiquetasModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors shadow-xs"
          >
            <Tag className="w-3.5 h-3.5 text-slate-600" />
            Etiquetas Térmicas
          </button>
          <button
            onClick={() => {
              setSelectedMaterialForMov(null);
              setShowMovimientoModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600" />
            Movimiento Manual
          </button>
          <button
            onClick={() => setShowNewMaterialModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo Ítem
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Valorización Depósito (PPP)</span>
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-md">
              <Calculator className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">${valorTotalInventario.toLocaleString('es-AR')}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">En {totalItems} referencias de catálogo</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Alertas de Stock Bajo</span>
            <span className="p-1.5 bg-amber-50 text-amber-700 rounded-md">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-700">{materialesBajoStock.length}</span>
            <span className="text-xs text-amber-600 font-medium">Requieren reposición</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">{materialesAgotados.length} en quiebre total (stock 0)</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Insumos en Tránsito</span>
            <span className="p-1.5 bg-blue-50 text-blue-700 rounded-md">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-blue-700">
              {materiales.reduce((acc, m) => acc + (m.stock_en_transito || 0), 0)}
            </span>
            <span className="text-xs text-slate-400">unidades pedidas</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">En órdenes de compra abiertas</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Movimientos Registrados</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-md">
              <History className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700">{movimientosStock.length}</span>
            <span className="text-xs text-emerald-600 font-medium">Kardex activo</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">Auditoría 100% trazable</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-slate-200 space-x-6 text-sm">
        <button
          onClick={() => setActiveTab('catalogo')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'catalogo'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Catálogo y Niveles de Stock ({materiales.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('alertas')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'alertas'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Alertas de Reabastecimiento ({materialesBajoStock.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('kardex')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'kardex'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Trazabilidad y Movimientos ({movimientosStock.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('retazos')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'retazos'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-purple-600" />
            Banco de Retazos & Mermas
          </span>
        </button>
      </div>

      {/* TAB 1: CATÁLOGO DE MATERIALES */}
      {activeTab === 'catalogo' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por SKU, nombre, descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Categoría:</span>
                <select
                  value={selectedCategoria}
                  onChange={(e) => setSelectedCategoria(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
                >
                  <option value="todas">Todas las categorías</option>
                  <option value="tela">Telas de Cortina & Toldo</option>
                  <option value="mecanismo">Mecanismos & Tubos</option>
                  <option value="herraje">Herrajes & Soportes</option>
                  <option value="motor_somfy">Motores & Domótica</option>
                  <option value="perfil_aluminio">Perfiles de Aluminio</option>
                  <option value="insumo_confeccion">Insumos de Confección</option>
                  <option value="producto_terminado">Producto Terminado</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Proveedor:</span>
                <select
                  value={selectedProveedor}
                  onChange={(e) => setSelectedProveedor(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 max-w-[180px]"
                >
                  <option value="todos">Todos los proveedores</option>
                  {proveedores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre_comercial}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">SKU / Insumo</th>
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">Stock Actual</th>
                    <th className="py-3 px-4">Mínimo / Tránsito</th>
                    <th className="py-3 px-4">Costo PPP</th>
                    <th className="py-3 px-4">Valor Total</th>
                    <th className="py-3 px-4">Proveedor Principal</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredMateriales.map((m) => {
                    const isBajo = m.stock_actual <= m.stock_minimo;
                    const isAgotado = m.stock_actual === 0;
                    const valoracionItem = m.stock_actual * m.costo_unitario_promedio;

                    return (
                      <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-slate-900">{m.sku}</div>
                          <div className="font-medium text-slate-700">{m.nombre}</div>
                          <div className="text-[10px] text-slate-400">Ubicación: {m.ubicacion_deposito || 'Depósito'}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] capitalize">
                            {m.categoria.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold text-sm ${
                                isAgotado ? 'text-rose-600' : isBajo ? 'text-amber-600' : 'text-slate-900'
                              }`}
                            >
                              {m.stock_actual}
                            </span>
                            <span className="text-[11px] text-slate-400">{m.unidad_medida.replace('_', ' ')}</span>
                          </div>

                          {/* Progress indicator vs safety stock */}
                          <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1 overflow-hidden">
                            <div
                              className={`h-full ${
                                isAgotado ? 'bg-rose-500' : isBajo ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{
                                width: `${Math.min(100, Math.round((m.stock_actual / (m.stock_minimo * 2)) * 100))}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-600">
                            Min: <strong>{m.stock_minimo}</strong>
                          </div>
                          {m.stock_en_transito ? (
                            <div className="text-[10px] text-blue-600 font-semibold">
                              + {m.stock_en_transito} en camino
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-400">0 en tránsito</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">${m.costo_unitario_promedio.toLocaleString('es-AR')}</div>
                          <div className="text-[10px] text-slate-400">
                            Últ: ${m.ultimo_costo_compra.toLocaleString('es-AR')}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-bold text-indigo-700">
                          ${valoracionItem.toLocaleString('es-AR')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-800">
                            {m.proveedor_principal_nombre || 'No asignado'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => openMovementForMaterial(m)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-md transition-colors inline-flex items-center gap-1 text-[11px]"
                          >
                            <SlidersHorizontal className="w-3 h-3" />
                            Ajustar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALERTAS DE REABASTECIMIENTO */}
      {activeTab === 'alertas' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 text-sm">Ítems por debajo del stock mínimo de seguridad</h3>
              <p className="text-xs text-amber-700 mt-0.5">
                Los siguientes insumos requieren emisión inmediata de orden de compra para no frenar la producción del taller ni las instalaciones programadas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {materialesBajoStock.map((m) => {
              const prv = proveedores.find((p) => p.id === m.proveedor_principal_id);
              const deficit = m.stock_minimo - m.stock_actual;

              return (
                <div
                  key={m.id}
                  className="bg-white border border-amber-200 rounded-xl p-4 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-xs font-bold text-amber-700">{m.sku}</span>
                        <h4 className="font-bold text-slate-900 text-sm mt-0.5">{m.nombre}</h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700">
                        {m.stock_actual === 0 ? 'AGOTADO' : 'STOCK BAJO'}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Stock Actual</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {m.stock_actual} {m.unidad_medida}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Mínimo Requerido</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {m.stock_minimo} {m.unidad_medida}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-600">
                      <p>
                        Proveedor: <strong>{prv?.nombre_comercial || 'No asignado'}</strong>
                      </p>
                      <p className="text-slate-400 text-[11px]">
                        Contacto: {prv?.contacto_nombre} ({prv?.telefono})
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-amber-700 font-medium">Déficit: {deficit} unidades</span>
                    <button
                      onClick={() => {
                        setSelectedMaterialForMov(m);
                        setMovData({
                          material_id: m.id,
                          tipo_movimiento: 'entrada_compra',
                          cantidad: deficit > 0 ? deficit * 2 : 10,
                          costo_unitario: m.costo_unitario_promedio,
                          referencia_origen: 'Reposición por Alerta',
                          motivo: 'Compra de reposición de stock mínimo',
                        });
                        setShowMovimientoModal(true);
                      }}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs"
                    >
                      Ingresar Reposición
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: KARDEX Y MOVIMIENTOS */}
      {activeTab === 'kardex' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Libro Diario de Movimientos (Kardex)</h3>
                <p className="text-xs text-slate-500">Registro inalterable de entradas por compra, salidas por obra y ajustes.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Fecha / Hora</th>
                    <th className="py-3 px-4">Material</th>
                    <th className="py-3 px-4">Tipo Movimiento</th>
                    <th className="py-3 px-4">Cantidad</th>
                    <th className="py-3 px-4">Stock Resultante</th>
                    <th className="py-3 px-4">Costo Unitario</th>
                    <th className="py-3 px-4">Referencia / Motivo</th>
                    <th className="py-3 px-4">Operario</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {movimientosStock.map((mov) => {
                    const isPositive = mov.cantidad > 0;

                    return (
                      <tr key={mov.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono text-[11px]">
                          {new Date(mov.fecha).toLocaleString('es-AR')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono font-semibold text-slate-900">{mov.material_sku}</span>
                          <div className="text-[11px] text-slate-500">{mov.material_nombre}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {isPositive ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                            {mov.tipo_movimiento.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`font-bold ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {isPositive ? `+${mov.cantidad}` : mov.cantidad}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{mov.stock_resultante}</td>
                        <td className="py-3 px-4 font-medium text-slate-800">
                          ${mov.costo_unitario.toLocaleString('es-AR')}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-800">{mov.referencia_origen}</div>
                          <div className="text-[11px] text-slate-400">{mov.motivo}</div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">{mov.operario_nombre}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BANCO DE RETAZOS & MERMAS REUTILIZABLES */}
      {activeTab === 'retazos' && <BancoRetazosPanel />}

      {/* MODAL: NUEVO MATERIAL AL CATÁLOGO */}
      {showNewMaterialModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Registrar Nuevo Material o Insumo</h3>
              </div>
              <button onClick={() => setShowNewMaterialModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterial} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SKU / Código Interno *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: TEL-BK-VIN-01"
                    value={newMatData.sku}
                    onChange={(e) => setNewMatData({ ...newMatData, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Material / Insumo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Blackout Vinílico Blanco 3.00m"
                    value={newMatData.nombre}
                    onChange={(e) => setNewMatData({ ...newMatData, nombre: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
                  <select
                    value={newMatData.categoria}
                    onChange={(e) => setNewMatData({ ...newMatData, categoria: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="tela">Tela de Cortina & Toldo</option>
                    <option value="mecanismo">Mecanismo / Tubo / Sistema</option>
                    <option value="herraje">Herraje / Soporte / Cadena</option>
                    <option value="motor_somfy">Motorización & Domótica</option>
                    <option value="perfil_aluminio">Perfilería de Aluminio</option>
                    <option value="insumo_confeccion">Insumo de Confección</option>
                    <option value="producto_terminado">Producto Terminado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unidad de Medida</label>
                  <select
                    value={newMatData.unidad_medida}
                    onChange={(e) => setNewMatData({ ...newMatData, unidad_medida: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="metros_lineales">Metros Lineales (m)</option>
                    <option value="metros_cuadrados">Metros Cuadrados (m²)</option>
                    <option value="unidades">Unidades (u)</option>
                    <option value="juegos">Juegos / Kits</option>
                    <option value="rollos">Rollos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Inicial</label>
                  <input
                    type="number"
                    min="0"
                    value={newMatData.stock_actual}
                    onChange={(e) => setNewMatData({ ...newMatData, stock_actual: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Mínimo de Seguridad</label>
                  <input
                    type="number"
                    min="1"
                    value={newMatData.stock_minimo}
                    onChange={(e) => setNewMatData({ ...newMatData, stock_minimo: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Costo Unitario Inicial ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={newMatData.costo_unitario_promedio}
                    onChange={(e) => {
                      const c = Number(e.target.value);
                      setNewMatData({
                        ...newMatData,
                        costo_unitario_promedio: c,
                        ultimo_costo_compra: c,
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Proveedor Principal</label>
                  <select
                    value={newMatData.proveedor_principal_id}
                    onChange={(e) => setNewMatData({ ...newMatData, proveedor_principal_id: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre_comercial} ({p.rubro})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ubicación en Depósito</label>
                  <input
                    type="text"
                    placeholder="Ej: Estantería B-3 / Racks Telas"
                    value={newMatData.ubicacion_deposito}
                    onChange={(e) => setNewMatData({ ...newMatData, ubicacion_deposito: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewMaterialModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
                >
                  Guardar en Catálogo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR MOVIMIENTO MANUAL DE STOCK */}
      {showMovimientoModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Registrar Movimiento de Stock</h3>
              </div>
              <button onClick={() => setShowMovimientoModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMovimiento} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Insumo / Material *</label>
                <select
                  value={movData.material_id}
                  onChange={(e) => {
                    const mat = materiales.find((m) => m.id === e.target.value);
                    setMovData({
                      ...movData,
                      material_id: e.target.value,
                      costo_unitario: mat?.costo_unitario_promedio || 0,
                    });
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  {materiales.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.sku} - {m.nombre} (Stock actual: {m.stock_actual} {m.unidad_medida})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Movimiento</label>
                  <select
                    value={movData.tipo_movimiento}
                    onChange={(e) => setMovData({ ...movData, tipo_movimiento: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="salida_obra">Salida para Confección / Obra (-)</option>
                    <option value="entrada_compra">Entrada Directa (+)</option>
                    <option value="merma_desperdicio">Merma / Descarte Técnico (-)</option>
                    <option value="ajuste_positivo">Ajuste Positivo de Auditoría (+)</option>
                    <option value="ajuste_negativo">Ajuste Negativo de Auditoría (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cantidad *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={movData.cantidad}
                    onChange={(e) => setMovData({ ...movData, cantidad: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Referencia / N° Obra</label>
                <input
                  type="text"
                  placeholder="Ej: Orden ORD-2026-104 o Remito R-990"
                  value={movData.referencia_origen}
                  onChange={(e) => setMovData({ ...movData, referencia_origen: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Motivo / Justificación</label>
                <textarea
                  rows={2}
                  value={movData.motivo}
                  onChange={(e) => setMovData({ ...movData, motivo: e.target.value })}
                  placeholder="Motivo del movimiento en depósito..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowMovimientoModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
                >
                  Confirmar Movimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AJUSTE MASIVO DE PRECIOS */}
      <AjusteMasivoPreciosModal
        isOpen={showAjustePreciosModal}
        onClose={() => setShowAjustePreciosModal(false)}
      />

      {/* MODAL: OPTIMIZADOR NESTING 1D / 2D */}
      <NestingCorteModal
        isOpen={showNestingModal}
        onClose={() => setShowNestingModal(false)}
      />

      {/* MODAL: ETIQUETAS TÉRMICAS */}
      <EtiquetasTermicasModal
        isOpen={showEtiquetasModal}
        onClose={() => setShowEtiquetasModal(false)}
      />
    </div>
  );
};

