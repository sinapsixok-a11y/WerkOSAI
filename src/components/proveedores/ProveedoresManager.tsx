import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Search,
  ShoppingCart,
  Receipt,
  Truck,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  Calculator,
  User,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ChevronDown,
  X,
  Layers,
  Filter,
} from 'lucide-react';
import {
  Proveedor,
  OrdenCompra,
  FacturaProveedor,
  MaterialItem,
  TerminoPago,
  EstadoOrdenCompra,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface ProveedoresManagerProps {
  proveedores: Proveedor[];
  materiales: MaterialItem[];
  ordenesCompra: OrdenCompra[];
  facturasProveedor: FacturaProveedor[];
}

export const ProveedoresManager: React.FC<ProveedoresManagerProps> = ({
  proveedores,
  materiales,
  ordenesCompra,
  facturasProveedor,
}) => {
  const [activeTab, setActiveTab] = useState<'proveedores' | 'ordenes' | 'recepcion' | 'facturas'>('proveedores');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRubro, setSelectedRubro] = useState<string>('todos');

  // Modals state
  const [showNewProveedorModal, setShowNewProveedorModal] = useState(false);
  const [showNewOcModal, setShowNewOcModal] = useState(false);
  const [showRecepcionModal, setShowRecepcionModal] = useState(false);
  const [showNewFacturaModal, setShowNewFacturaModal] = useState(false);
  const [selectedOcForRecepcion, setSelectedOcForRecepcion] = useState<OrdenCompra | null>(null);
  const [selectedProveedorDetail, setSelectedProveedorDetail] = useState<Proveedor | null>(null);

  // Form states - New Proveedor
  const [newProvData, setNewProvData] = useState({
    razon_social: '',
    nombre_comercial: '',
    cuit: '',
    rubro: 'Telas y Confección',
    contacto_nombre: '',
    telefono: '',
    email: '',
    direccion: '',
    ciudad: 'Buenos Aires',
    terminos_pago: '30_dias' as TerminoPago,
    descuento_habitual_pct: 0,
    calificacion: 5,
    notas: '',
  });

  // Form states - New OC
  const [newOcData, setNewOcData] = useState({
    proveedor_id: proveedores[0]?.id || '',
    fecha_entrega_estimada: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
    condicion_pago: '30_dias' as TerminoPago,
    notas: '',
  });
  const [newOcItems, setNewOcItems] = useState<Array<{ material_id: string; cantidad_pedida: number; precio_unitario: number }>>([
    { material_id: materiales[0]?.id || '', cantidad_pedida: 10, precio_unitario: materiales[0]?.costo_unitario_promedio || 0 },
  ]);

  // Form states - Recepción Material
  const [recepcionRemito, setRecepcionRemito] = useState('');
  const [recepcionItems, setRecepcionItems] = useState<Array<{ material_id: string; cantidad: number; costo_unitario: number }>>([]);
  const [recepcionObs, setRecepcionObs] = useState('');
  const [recepcionInspeccion, setRecepcionInspeccion] = useState<'aprobado' | 'con_observaciones' | 'rechazado'>('aprobado');

  // Form states - New Factura
  const [newFacturaData, setNewFacturaData] = useState({
    proveedor_id: proveedores[0]?.id || '',
    orden_compra_id: '',
    tipo_comprobante: 'FA-A' as 'FA-A' | 'FA-B' | 'NC-A' | 'Recibo',
    numero_factura: 'A0001-00000001',
    fecha_emision: new Date().toISOString().slice(0, 10),
    fecha_vencimiento: new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10),
    monto_neto: 0,
    monto_iva: 0,
    monto_total: 0,
    estado_pago: 'pendiente' as 'pendiente' | 'pagada',
    notas: '',
  });

  // Filtered providers
  const filteredProveedores = proveedores.filter((p) => {
    const matchesSearch =
      p.nombre_comercial.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.cuit.includes(searchTerm) ||
      p.contacto_nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRubro = selectedRubro === 'todos' || p.rubro.toLowerCase().includes(selectedRubro.toLowerCase());
    return matchesSearch && matchesRubro;
  });

  // Calculate totals
  const totalGastoCompras = facturasProveedor.reduce((acc, f) => acc + f.monto_total, 0);
  const facturasPendientesPago = facturasProveedor.filter((f) => f.estado_pago === 'pendiente');
  const saldoPendienteProveedores = facturasPendientesPago.reduce((acc, f) => acc + (f.saldo_a_pagar || f.monto_total), 0);
  const ocEnTransito = ordenesCompra.filter((o) => o.estado === 'enviada' || o.estado === 'recibida_parcial');

  // Open Recepcion Modal with selected OC
  const handleOpenRecepcion = (oc: OrdenCompra) => {
    setSelectedOcForRecepcion(oc);
    setRecepcionRemito(`REM-${Math.floor(1000 + Math.random() * 9000)}`);
    const initialItems = oc.items.map((itm) => {
      const mat = materiales.find((m) => m.id === itm.material_id);
      const pendiente = Math.max(0, itm.cantidad_pedida - (itm.cantidad_recibida || 0));
      return {
        material_id: itm.material_id,
        cantidad: pendiente > 0 ? pendiente : itm.cantidad_pedida,
        costo_unitario: itm.precio_unitario || mat?.costo_unitario_promedio || 0,
      };
    });
    setRecepcionItems(initialItems);
    setShowRecepcionModal(true);
  };

  // Submit New Proveedor
  const handleSaveProveedor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvData.nombre_comercial || !newProvData.cuit) return;

    werkosStore.addProveedor({
      ...newProvData,
      activo: true,
    });

    setShowNewProveedorModal(false);
    setNewProvData({
      razon_social: '',
      nombre_comercial: '',
      cuit: '',
      rubro: 'Telas y Confección',
      contacto_nombre: '',
      telefono: '',
      email: '',
      direccion: '',
      ciudad: 'Buenos Aires',
      terminos_pago: '30_dias',
      descuento_habitual_pct: 0,
      calificacion: 5,
      notas: '',
    });
  };

  // Submit New OC
  const handleSaveOc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOcData.proveedor_id || newOcItems.length === 0) return;

    werkosStore.createOrdenCompra(newOcData, newOcItems);
    setShowNewOcModal(false);
  };

  // Submit Recepcion
  const handleSaveRecepcion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOcForRecepcion || !recepcionRemito || recepcionItems.length === 0) return;

    werkosStore.registrarRecepcionMaterial(
      selectedOcForRecepcion.id,
      recepcionRemito,
      recepcionItems,
      recepcionObs,
      recepcionInspeccion
    );

    setShowRecepcionModal(false);
    setSelectedOcForRecepcion(null);
  };

  // Submit Factura
  const handleSaveFactura = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacturaData.proveedor_id || !newFacturaData.numero_factura || newFacturaData.monto_total <= 0) return;

    werkosStore.asociarFacturaProveedor(newFacturaData);
    setShowNewFacturaModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Building2 className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Gestión de Proveedores y Abastecimiento</h1>
              <p className="text-xs text-slate-500">
                Control de compras, recepción de mercadería con cálculo automático de Costo Promedio Ponderado (PPP) y facturación.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewProveedorModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-white text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 text-slate-600" />
            Nuevo Proveedor
          </button>
          <button
            onClick={() => setShowNewOcModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
          >
            <ShoppingCart className="w-4 h-4" />
            Emitir Orden de Compra
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Proveedores Activos</span>
            <span className="p-1.5 bg-slate-100 text-slate-700 rounded-md">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{proveedores.filter((p) => p.activo).length}</span>
            <span className="text-xs text-slate-400">de {proveedores.length} registrados</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Órdenes en Tránsito</span>
            <span className="p-1.5 bg-amber-50 text-amber-700 rounded-md">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-700">{ocEnTransito.length}</span>
            <span className="text-xs text-amber-600 font-medium">
              ${ocEnTransito.reduce((acc, o) => acc + o.total, 0).toLocaleString('es-AR')} pendientes
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Deuda Corriente / Facturas</span>
            <span className="p-1.5 bg-rose-50 text-rose-700 rounded-md">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-700">
              ${saldoPendienteProveedores.toLocaleString('es-AR')}
            </span>
            <span className="text-xs text-slate-400">({facturasPendientesPago.length} comprobantes)</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Costo Promedio (PPP)</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-md">
              <Calculator className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700">Automático</span>
            <span className="text-xs text-emerald-600 font-medium">Recálculo en remitos</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center border-b border-slate-200 space-x-6 text-sm">
        <button
          onClick={() => setActiveTab('proveedores')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'proveedores'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Directorio de Proveedores ({proveedores.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ordenes')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'ordenes'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            Órdenes de Compra ({ordenesCompra.length})
          </span>
        </button>

        <button
          onClick={() => setActiveTab('recepcion')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'recepcion'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Truck className="w-4 h-4" />
            Recepción y Costo PPP
          </span>
        </button>

        <button
          onClick={() => setActiveTab('facturas')}
          className={`pb-3 font-semibold transition-all relative ${
            activeTab === 'facturas'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="flex items-center gap-2">
            <Receipt className="w-4 h-4" />
            Facturas de Proveedores ({facturasProveedor.length})
          </span>
        </button>
      </div>

      {/* TAB 1: DIRECTORIO DE PROVEEDORES */}
      {activeTab === 'proveedores' && (
        <div className="space-y-4">
          {/* Filters and search */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre, CUIT, contacto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-slate-500 font-medium">Rubro:</span>
              <select
                value={selectedRubro}
                onChange={(e) => setSelectedRubro(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
              >
                <option value="todos">Todos los rubros</option>
                <option value="Telas">Telas y Confección</option>
                <option value="Herrajes">Herrajes y Sistemas</option>
                <option value="Motores">Motorización y Automatización</option>
                <option value="Toldos">Toldos y Perfiles</option>
              </select>
            </div>
          </div>

          {/* Suppliers Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProveedores.map((prov) => {
              const ocsDelProveedor = ordenesCompra.filter((o) => o.proveedor_id === prov.id);
              const facturasDelProveedor = facturasProveedor.filter((f) => f.proveedor_id === prov.id);
              const totalComprado = facturasDelProveedor.reduce((acc, f) => acc + f.monto_total, 0);
              const saldoPendiente = facturasDelProveedor
                .filter((f) => f.estado_pago === 'pendiente')
                .reduce((acc, f) => acc + (f.saldo_a_pagar || f.monto_total), 0);

              return (
                <div
                  key={prov.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-base">{prov.nombre_comercial}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              prov.activo ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {prov.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{prov.razon_social} · CUIT: {prov.cuit}</p>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md">
                        {prov.rubro}
                      </span>
                    </div>

                    {/* Contact details */}
                    <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium text-slate-800">{prov.contacto_nombre}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prov.telefono}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prov.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{prov.direccion}, {prov.ciudad}</span>
                      </div>
                    </div>

                    {/* Commercial Terms */}
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-lg text-xs space-y-1 border border-slate-100">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Término de Pago:</span>
                        <span className="font-semibold text-slate-800 uppercase">{prov.terminos_pago.replace('_', ' ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Descuento Habitual:</span>
                        <span className="font-semibold text-emerald-700">{prov.descuento_habitual_pct ?? 0}%</span>
                      </div>
                      {prov.cbu_alias && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Alias/CBU:</span>
                          <span className="font-mono text-[11px] text-slate-700">{prov.cbu_alias}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer & Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-400 text-[11px] block">Total Comprado</span>
                      <span className="font-bold text-slate-900">${totalComprado.toLocaleString('es-AR')}</span>
                      {saldoPendiente > 0 && (
                        <span className="block text-[10px] text-rose-600 font-semibold">
                          Debe: ${saldoPendiente.toLocaleString('es-AR')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setNewOcData((prev) => ({ ...prev, proveedor_id: prov.id, condicion_pago: prov.terminos_pago }));
                          setShowNewOcModal(true);
                        }}
                        className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md font-semibold text-xs transition-colors flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Pedir
                      </button>
                      <button
                        onClick={() => {
                          setNewFacturaData((prev) => ({ ...prev, proveedor_id: prov.id }));
                          setShowNewFacturaModal(true);
                        }}
                        className="px-2.5 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-md font-semibold text-xs transition-colors flex items-center gap-1"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Factura
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ÓRDENES DE COMPRA */}
      {activeTab === 'ordenes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
            <h2 className="text-sm font-bold text-slate-900">Historial y Emisión de Órdenes de Compra (OC)</h2>
            <button
              onClick={() => setShowNewOcModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Nueva Orden de Compra
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">N° OC</th>
                    <th className="py-3 px-4">Proveedor</th>
                    <th className="py-3 px-4">Emisión / Entrega</th>
                    <th className="py-3 px-4">Ítems</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {ordenesCompra.map((oc) => {
                    const prov = proveedores.find((p) => p.id === oc.proveedor_id);
                    const isTotalmenteRecibida = oc.estado === 'recibida_total';

                    return (
                      <tr key={oc.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-700">{oc.numero_oc}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{prov?.nombre_comercial || 'Proveedor'}</div>
                          <div className="text-[11px] text-slate-400">{oc.condicion_pago.replace('_', ' ')}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div>{new Date(oc.fecha_emision).toLocaleDateString('es-AR')}</div>
                          <div className="text-[11px] text-slate-400">
                            Est: {new Date(oc.fecha_entrega_estimada).toLocaleDateString('es-AR')}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-800">{oc.items.length} insumo(s)</div>
                          <div className="text-[11px] text-slate-400">
                            {oc.items.map((i) => `${i.cantidad_pedida}x ${i.descripcion}`).slice(0, 2).join(', ')}
                            {oc.items.length > 2 && '...'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">${oc.total.toLocaleString('es-AR')}</div>
                          <div className="text-[10px] text-slate-400">Subt: ${oc.subtotal.toLocaleString('es-AR')} + IVA</div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              oc.estado === 'recibida_total'
                                ? 'bg-emerald-50 text-emerald-700'
                                : oc.estado === 'recibida_parcial'
                                ? 'bg-amber-50 text-amber-700'
                                : oc.estado === 'enviada'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {oc.estado === 'recibida_total' && <CheckCircle2 className="w-3 h-3" />}
                            {oc.estado === 'recibida_parcial' && <Clock className="w-3 h-3" />}
                            {oc.estado === 'enviada' && <Truck className="w-3 h-3" />}
                            {oc.estado.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!isTotalmenteRecibida ? (
                            <button
                              onClick={() => handleOpenRecepcion(oc)}
                              className="px-2.5 py-1 bg-emerald-600 text-white font-semibold rounded-md hover:bg-emerald-700 transition-colors inline-flex items-center gap-1 shadow-xs"
                            >
                              <Truck className="w-3 h-3" />
                              Recibir Remito
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-600 font-medium">Recepcionado Total</span>
                          )}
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

      {/* TAB 3: RECEPCIÓN Y CÁLCULO DE COSTO PROMEDIO PONDERADO (PPP) */}
      {activeTab === 'recepcion' && (
        <div className="space-y-6">
          {/* Formula Explanation Card */}
          <div className="bg-indigo-900 text-white p-5 rounded-xl shadow-xs">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-indigo-800 rounded-lg text-indigo-300">
                <Calculator className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm text-white">Motor de Costo Promedio Ponderado (PPP) en WerkOS</h3>
                <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                  Cada vez que se registra un remito de compra, el sistema recalcula en tiempo real el costo unitario del inventario
                  ponderando el stock remanente con el nuevo lote ingresado. Esto garantiza márgenes exactos al cotizar cortinas y toldos.
                </p>
                <div className="mt-3 p-3 bg-indigo-950/60 rounded-lg font-mono text-xs text-indigo-300 flex items-center justify-between border border-indigo-800/50">
                  <span>Costo_PPP = ((Stock_Actual × Costo_Actual) + (Cant_Recibida × Costo_Ingreso)) ÷ (Stock_Actual + Cant_Recibida)</span>
                  <span className="text-[11px] text-emerald-400 font-sans font-semibold">100% Automático</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Receivables */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-4">Órdenes de Compra Pendientes de Recepción</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ordenesCompra
                .filter((oc) => oc.estado !== 'recibida_total' && oc.estado !== 'cancelada')
                .map((oc) => {
                  const prov = proveedores.find((p) => p.id === oc.proveedor_id);
                  return (
                    <div
                      key={oc.id}
                      className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-white hover:border-indigo-200 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-mono font-bold text-indigo-700 text-xs">{oc.numero_oc}</span>
                            <h4 className="font-bold text-slate-900 text-sm mt-0.5">{prov?.nombre_comercial}</h4>
                          </div>
                          <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">
                            {oc.estado.toUpperCase()}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                          <p className="font-medium text-slate-800">Insumos esperados:</p>
                          <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-slate-500">
                            {oc.items.map((itm) => {
                              const pendiente = itm.cantidad_pedida - (itm.cantidad_recibida || 0);
                              return (
                                <li key={itm.id}>
                                  <span className="font-semibold text-slate-700">{itm.descripcion}:</span>{' '}
                                  {pendiente} {itm.unidad_medida} pendientes (Pedidas: {itm.cantidad_pedida})
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          Entrega Est: <strong>{new Date(oc.fecha_entrega_estimada).toLocaleDateString('es-AR')}</strong>
                        </span>
                        <button
                          onClick={() => handleOpenRecepcion(oc)}
                          className="px-3 py-1.5 bg-emerald-600 text-white font-semibold rounded-lg text-xs hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Ingresar Mercadería
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FACTURAS DE PROVEEDORES */}
      {activeTab === 'facturas' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Comprobantes y Facturas de Compra</h2>
              <p className="text-xs text-slate-500">Asociación de comprobantes impositivos a órdenes de compra y control de vencimientos.</p>
            </div>
            <button
              onClick={() => setShowNewFacturaModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Cargar Comprobante
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Comprobante</th>
                    <th className="py-3 px-4">Proveedor</th>
                    <th className="py-3 px-4">OC Asociada</th>
                    <th className="py-3 px-4">Emisión / Vencimiento</th>
                    <th className="py-3 px-4">Neto Gravado</th>
                    <th className="py-3 px-4">IVA 21%</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Estado Pago</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {facturasProveedor.map((fac) => {
                    const prov = proveedores.find((p) => p.id === fac.proveedor_id);
                    const oc = ordenesCompra.find((o) => o.id === fac.orden_compra_id);

                    return (
                      <tr key={fac.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900">{fac.numero_factura}</span>
                          <span className="block text-[10px] text-slate-400 font-semibold">{fac.tipo_comprobante}</span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{prov?.nombre_comercial || 'Proveedor'}</td>
                        <td className="py-3 px-4">
                          {oc ? (
                            <span className="font-mono text-indigo-700 font-medium">{oc.numero_oc}</span>
                          ) : (
                            <span className="text-slate-400 italic">Gasto Directo</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div>{new Date(fac.fecha_emision).toLocaleDateString('es-AR')}</div>
                          <div className="text-[11px] text-rose-600 font-medium">
                            Vence: {new Date(fac.fecha_vencimiento).toLocaleDateString('es-AR')}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium">${fac.monto_neto.toLocaleString('es-AR')}</td>
                        <td className="py-3 px-4 font-medium text-slate-500">${fac.monto_iva.toLocaleString('es-AR')}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">${fac.monto_total.toLocaleString('es-AR')}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              fac.estado_pago === 'pagada'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {fac.estado_pago === 'pagada' ? 'PAGADA' : 'PENDIENTE'}
                          </span>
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

      {/* MODAL: NUEVO PROVEEDOR */}
      {showNewProveedorModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Registrar Nuevo Proveedor</h3>
              </div>
              <button
                onClick={() => setShowNewProveedorModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProveedor} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Comercial *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Texlar Telas"
                    value={newProvData.nombre_comercial}
                    onChange={(e) => setNewProvData({ ...newProvData, nombre_comercial: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Razón Social</label>
                  <input
                    type="text"
                    placeholder="Ej: Texlar Textil S.A."
                    value={newProvData.razon_social}
                    onChange={(e) => setNewProvData({ ...newProvData, razon_social: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CUIT *</label>
                  <input
                    type="text"
                    required
                    placeholder="30-71829384-9"
                    value={newProvData.cuit}
                    onChange={(e) => setNewProvData({ ...newProvData, cuit: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rubro / Especialidad</label>
                  <select
                    value={newProvData.rubro}
                    onChange={(e) => setNewProvData({ ...newProvData, rubro: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Telas y Confección">Telas y Confección</option>
                    <option value="Herrajes y Sistemas">Herrajes y Sistemas</option>
                    <option value="Motorización y Automatización">Motorización y Automatización</option>
                    <option value="Toldos y Perfiles">Toldos y Perfiles</option>
                    <option value="Blanquería e Insumos">Blanquería e Insumos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contacto Principal</label>
                  <input
                    type="text"
                    placeholder="Ej: Laura Benítez"
                    value={newProvData.contacto_nombre}
                    onChange={(e) => setNewProvData({ ...newProvData, contacto_nombre: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
                  <input
                    type="text"
                    placeholder="+54 11 4455-6677"
                    value={newProvData.telefono}
                    onChange={(e) => setNewProvData({ ...newProvData, telefono: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="ventas@proveedor.com"
                    value={newProvData.email}
                    onChange={(e) => setNewProvData({ ...newProvData, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Términos de Pago Habituales</label>
                  <select
                    value={newProvData.terminos_pago}
                    onChange={(e) => setNewProvData({ ...newProvData, terminos_pago: e.target.value as TerminoPago })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="contado">Contado Contra Entrega</option>
                    <option value="15_dias">Cuenta Corriente 15 Días</option>
                    <option value="30_dias">Cuenta Corriente 30 Días</option>
                    <option value="60_dias">Cuenta Corriente 60 Días</option>
                    <option value="anticipado">50% Anticipado / 50% Saldo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Descuento Comercial (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={newProvData.descuento_habitual_pct}
                    onChange={(e) => setNewProvData({ ...newProvData, descuento_habitual_pct: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewProveedorModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
                >
                  Guardar Proveedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NUEVA ORDEN DE COMPRA */}
      {showNewOcModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Emitir Orden de Compra (OC)</h3>
              </div>
              <button onClick={() => setShowNewOcModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOc} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Proveedor Destino *</label>
                  <select
                    value={newOcData.proveedor_id}
                    onChange={(e) => {
                      const prv = proveedores.find((p) => p.id === e.target.value);
                      setNewOcData({
                        ...newOcData,
                        proveedor_id: e.target.value,
                        condicion_pago: prv?.terminos_pago || '30_dias',
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre_comercial} ({p.rubro})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Entrega Estimada</label>
                  <input
                    type="date"
                    value={newOcData.fecha_entrega_estimada}
                    onChange={(e) => setNewOcData({ ...newOcData, fecha_entrega_estimada: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Condición de Pago</label>
                  <select
                    value={newOcData.condicion_pago}
                    onChange={(e) => setNewOcData({ ...newOcData, condicion_pago: e.target.value as TerminoPago })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="contado">Contado</option>
                    <option value="15_dias">15 Días</option>
                    <option value="30_dias">30 Días</option>
                    <option value="60_dias">60 Días</option>
                  </select>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">Ítems de Insumos</label>
                  <button
                    type="button"
                    onClick={() =>
                      setNewOcItems([
                        ...newOcItems,
                        {
                          material_id: materiales[0]?.id || '',
                          cantidad_pedida: 1,
                          precio_unitario: materiales[0]?.costo_unitario_promedio || 0,
                        },
                      ])
                    }
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Ítem
                  </button>
                </div>

                <div className="space-y-2">
                  {newOcItems.map((itm, idx) => {
                    const subtotal = itm.cantidad_pedida * itm.precio_unitario;
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        <div className="flex-1">
                          <select
                            value={itm.material_id}
                            onChange={(e) => {
                              const mat = materiales.find((m) => m.id === e.target.value);
                              const updated = [...newOcItems];
                              updated[idx].material_id = e.target.value;
                              updated[idx].precio_unitario = mat?.costo_unitario_promedio || 0;
                              setNewOcItems(updated);
                            }}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none"
                          >
                            {materiales.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.sku} - {m.nombre} ({m.unidad_medida})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24">
                          <input
                            type="number"
                            min="1"
                            placeholder="Cant"
                            value={itm.cantidad_pedida}
                            onChange={(e) => {
                              const updated = [...newOcItems];
                              updated[idx].cantidad_pedida = Number(e.target.value);
                              setNewOcItems(updated);
                            }}
                            className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                          />
                        </div>
                        <div className="w-32">
                          <input
                            type="number"
                            min="0"
                            placeholder="Precio Unit"
                            value={itm.precio_unitario}
                            onChange={(e) => {
                              const updated = [...newOcItems];
                              updated[idx].precio_unitario = Number(e.target.value);
                              setNewOcItems(updated);
                            }}
                            className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
                          />
                        </div>
                        <div className="w-28 text-right font-bold text-xs text-slate-800">
                          ${subtotal.toLocaleString('es-AR')}
                        </div>
                        {newOcItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setNewOcItems(newOcItems.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Total Summary */}
              {(() => {
                const subtotal = newOcItems.reduce((acc, itm) => acc + itm.cantidad_pedida * itm.precio_unitario, 0);
                const iva = Math.round(subtotal * 0.21);
                const total = subtotal + iva;
                return (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal Neto Gravado:</span>
                      <span className="font-semibold text-slate-900">${subtotal.toLocaleString('es-AR')}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>IVA (21%):</span>
                      <span className="font-semibold text-slate-900">${iva.toLocaleString('es-AR')}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-indigo-700 pt-2 border-t border-slate-200">
                      <span>Total Orden de Compra:</span>
                      <span>${total.toLocaleString('es-AR')}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewOcModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
                >
                  Emitir Orden de Compra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECEPCIÓN DE MATERIALES Y CÁLCULO DE COSTO PPP */}
      {showRecepcionModal && selectedOcForRecepcion && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Recepción de Mercadería (Remito)</h3>
                  <p className="text-xs text-slate-500">Orden de Compra: {selectedOcForRecepcion.numero_oc}</p>
                </div>
              </div>
              <button onClick={() => setShowRecepcionModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecepcion} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">N° de Remito del Proveedor *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: R0004-00012948"
                    value={recepcionRemito}
                    onChange={(e) => setRecepcionRemito(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inspección de Calidad</label>
                  <select
                    value={recepcionInspeccion}
                    onChange={(e) => setRecepcionInspeccion(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="aprobado">Aprobado 100% (Sin defectos)</option>
                    <option value="con_observaciones">Con observaciones leves</option>
                    <option value="rechazado">Rechazado (Devolución a fábrica)</option>
                  </select>
                </div>
              </div>

              {/* Insumos & Recálculo de Costo Promedio en Vivo */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Cantidades Recibidas y Simulación de Costo Promedio (PPP)
                  </label>
                </div>

                <div className="space-y-3">
                  {recepcionItems.map((recItm, idx) => {
                    const material = materiales.find((m) => m.id === recItm.material_id);
                    if (!material) return null;

                    const stockActual = material.stock_actual;
                    const costoActual = material.costo_unitario_promedio;
                    const cantIngresada = recItm.cantidad;
                    const costoIngreso = recItm.costo_unitario;

                    // Simulated new PPP
                    let nuevoCostoSimulado = costoIngreso;
                    if (stockActual > 0) {
                      nuevoCostoSimulado = Math.round(
                        ((stockActual * costoActual) + (cantIngresada * costoIngreso)) / (stockActual + cantIngresada)
                      );
                    }

                    return (
                      <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 text-xs">{material.nombre} ({material.sku})</span>
                          <span className="text-[11px] text-slate-500">
                            Stock Actual: <strong>{stockActual} {material.unidad_medida}</strong> @ ${costoActual.toLocaleString('es-AR')}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-slate-600 mb-0.5">Cantidad Recibida ({material.unidad_medida})</label>
                            <input
                              type="number"
                              min="1"
                              value={recItm.cantidad}
                              onChange={(e) => {
                                const updated = [...recepcionItems];
                                updated[idx].cantidad = Number(e.target.value);
                                setRecepcionItems(updated);
                              }}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-600 mb-0.5">Costo Unitario de Compra ($)</label>
                            <input
                              type="number"
                              min="0"
                              value={recItm.costo_unitario}
                              onChange={(e) => {
                                const updated = [...recepcionItems];
                                updated[idx].costo_unitario = Number(e.target.value);
                                setRecepcionItems(updated);
                              }}
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-bold text-slate-900"
                            />
                          </div>
                        </div>

                        {/* Live PPP Preview Pill */}
                        <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 p-2 rounded-lg text-xs border border-emerald-200">
                          <span className="font-medium">Nuevo Costo Promedio Ponderado resultante:</span>
                          <span className="font-bold text-emerald-900 text-sm">
                            ${nuevoCostoSimulado.toLocaleString('es-AR')} / {material.unidad_medida}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Observaciones / Notas del Remito</label>
                <textarea
                  rows={2}
                  value={recepcionObs}
                  onChange={(e) => setRecepcionObs(e.target.value)}
                  placeholder="Detalle de rollos, cajas de mecanismos o estado del embalaje..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecepcionModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 shadow-xs"
                >
                  Confirmar Recepción y Actualizar PPP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NUEVA FACTURA DE PROVEEDOR */}
      {showNewFacturaModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Cargar Factura de Proveedor</h3>
              </div>
              <button onClick={() => setShowNewFacturaModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFactura} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Proveedor *</label>
                  <select
                    value={newFacturaData.proveedor_id}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, proveedor_id: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {proveedores.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre_comercial} ({p.cuit})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Asociar a Orden de Compra (Opcional)</label>
                  <select
                    value={newFacturaData.orden_compra_id}
                    onChange={(e) => {
                      const oc = ordenesCompra.find((o) => o.id === e.target.value);
                      if (oc) {
                        setNewFacturaData({
                          ...newFacturaData,
                          orden_compra_id: oc.id,
                          proveedor_id: oc.proveedor_id,
                          monto_neto: oc.subtotal,
                          monto_iva: oc.iva,
                          monto_total: oc.total,
                        });
                      } else {
                        setNewFacturaData({ ...newFacturaData, orden_compra_id: '' });
                      }
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                  >
                    <option value="">Sin OC (Gasto Directo)</option>
                    {ordenesCompra.map((oc) => (
                      <option key={oc.id} value={oc.id}>
                        {oc.numero_oc} - ${oc.total.toLocaleString('es-AR')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Comprobante</label>
                  <select
                    value={newFacturaData.tipo_comprobante}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, tipo_comprobante: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="FA-A">Factura A</option>
                    <option value="FA-B">Factura B</option>
                    <option value="NC-A">Nota de Crédito A</option>
                    <option value="Recibo">Recibo Oficial</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Número de Factura *</label>
                  <input
                    type="text"
                    required
                    placeholder="A0003-00049210"
                    value={newFacturaData.numero_factura}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, numero_factura: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Neto Gravado ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={newFacturaData.monto_neto}
                    onChange={(e) => {
                      const neto = Number(e.target.value);
                      const iva = Math.round(neto * 0.21);
                      setNewFacturaData({
                        ...newFacturaData,
                        monto_neto: neto,
                        monto_iva: iva,
                        monto_total: neto + iva,
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">IVA 21% ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={newFacturaData.monto_iva}
                    onChange={(e) => {
                      const iva = Number(e.target.value);
                      setNewFacturaData({
                        ...newFacturaData,
                        monto_iva: iva,
                        monto_total: newFacturaData.monto_neto + iva,
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monto Total ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={newFacturaData.monto_total}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, monto_total: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-bold text-indigo-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Emisión</label>
                  <input
                    type="date"
                    value={newFacturaData.fecha_emision}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, fecha_emision: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Vencimiento</label>
                  <input
                    type="date"
                    value={newFacturaData.fecha_vencimiento}
                    onChange={(e) => setNewFacturaData({ ...newFacturaData, fecha_vencimiento: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewFacturaModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
                >
                  Registrar Comprobante
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
