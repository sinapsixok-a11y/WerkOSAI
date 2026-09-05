/**
 * @license
 * WerkOS - Cotizador Técnico de Cortinas, Toldos y Blanquería por Ambientes
 */

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Calculator,
  CheckCircle,
  FileText,
  Building,
  User,
  MapPin,
  Sparkles,
  Printer,
  ChevronRight,
  ShieldCheck,
  Camera,
  Bluetooth,
  Ruler,
  Image as ImageIcon,
  Eye,
  Lock,
  EyeOff,
  DollarSign,
} from 'lucide-react';
import {
  TipoProductoCortineria,
  TipoAbertura,
  SistemaMando,
  TipoConfeccion,
  DetalleTecnicoItem,
} from '../../types/werkos';
import { werkosStore, calculateCortinaPrice } from '../../services/store';
import { SimuladorCortinaModal } from '../simulador/SimuladorCortinaModal';
import { ModalFotoMedicionLaserAmbiente } from '../campo/ModalFotoMedicionLaserAmbiente';

interface RoomDraft {
  id: string;
  ambiente: string;
  tipo_producto: TipoProductoCortineria;
  ancho_mm: number;
  alto_mm: number;
  tipo_abertura: TipoAbertura;
  tela_sku: string;
  color_tela: string;
  sistema_mando: SistemaMando;
  tipo_confeccion?: TipoConfeccion;
  mermas_porcentaje: number;
  observaciones_tecnicas?: string;
  foto_laser_url?: string;
}

const FABRICS_LIST = [
  'Sunscreen 5% White/Linen (Filtrado Solar)',
  'Sunscreen 1% Charcoal/Grey (Máximo Bloqueo UV)',
  'Blackout Vinílico Premium 4 Capas (100% Oscuridad)',
  'Blackout Textil Soft Touch Termoacústico',
  'Voile de Lino Flamé Texturado',
  'Gasa de Algodón Prelavada 100%',
  'Lona Microperforada Soltis 86 para Toldos',
  'Lona Acrílica Sauleda Waterproof',
  'Bandas Verticales 89mm PVC Lavable Ignífugo',
  'Tussor Algodón Pesado para Fundas/Camas',
];

interface CotizadorObraProps {
  onOrderCreated: (pedidoId: string) => void;
  onOpenPinModal: () => void;
}

export const CotizadorObra: React.FC<CotizadorObraProps> = ({
  onOrderCreated,
  onOpenPinModal,
}) => {
  const store = werkosStore.getState();
  const { contactos, activeOperario } = store;

  const clientes = contactos.filter((c) => c.tipo_contacto === 'cliente_final');
  const profesionales = contactos.filter(
    (c) => c.tipo_contacto === 'arquitecto' || c.tipo_contacto === 'decorador'
  );

  const [isCreatingNewClient, setIsCreatingNewClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');

  // Form Header State
  const [clienteId, setClienteId] = useState(clientes[0]?.id || '');
  const [profesionalId, setProfesionalId] = useState<string>('');
  const [comisionPct, setComisionPct] = useState<number>(10);
  const [direccionObra, setDireccionObra] = useState('Av. Del Libertador 3200, Piso 5');
  const [localidadObra, setLocalidadObra] = useState('Palermo, CABA');
  const [subtotalInstalacion, setSubtotalInstalacion] = useState<number>(85000);
  const [notasObra, setNotasObra] = useState('');

  // Auto-sync address when client is selected
  const handleSelectClient = (id: string) => {
    setClienteId(id);
    const selected = contactos.find((c) => c.id === id);
    if (selected) {
      if (selected.direccion) setDireccionObra(selected.direccion);
      if (selected.ciudad) setLocalidadObra(selected.ciudad);
    }
  };

  // Rooms list
  const [rooms, setRooms] = useState<RoomDraft[]>([
    {
      id: 'r-1',
      ambiente: 'Living Comedor',
      tipo_producto: 'roller',
      ancho_mm: 2600,
      alto_mm: 2400,
      tipo_abertura: 'corrediza 2 hojas',
      tela_sku: 'Sunscreen 5% White/Linen (Filtrado Solar)',
      color_tela: 'Blanco Lino',
      sistema_mando: 'motorizado_somfy',
      mermas_porcentaje: 10,
      observaciones_tecnicas: 'Soporte doble con motor Somfy RTS.',
    },
    {
      id: 'r-2',
      ambiente: 'Dormitorio Principal',
      tipo_producto: 'roller',
      ancho_mm: 2000,
      alto_mm: 2200,
      tipo_abertura: 'standard',
      tela_sku: 'Blackout Vinílico Premium 4 Capas (100% Oscuridad)',
      color_tela: 'Gris Perla',
      sistema_mando: 'manual_cadena_metal',
      mermas_porcentaje: 8,
      observaciones_tecnicas: 'Guías laterales en U para oscuridad total.',
    },
  ]);

  const [isCreatedSuccess, setIsCreatedSuccess] = useState(false);
  const [isSimuladorOpen, setIsSimuladorOpen] = useState(false);
  const [simuladorTargetRoomId, setSimuladorTargetRoomId] = useState<string | null>(null);
  const [isLaserPhotoModalOpen, setIsLaserPhotoModalOpen] = useState(false);
  const [laserPhotoTargetRoomId, setLaserPhotoTargetRoomId] = useState<string | null>(null);

  // Calculate pricing for all rooms
  const roomsWithCalculations = rooms.map((room) => {
    const calc = calculateCortinaPrice(
      room.ancho_mm,
      room.alto_mm,
      room.tipo_producto,
      room.tela_sku,
      room.sistema_mando,
      room.tipo_confeccion,
      room.mermas_porcentaje,
      comisionPct
    );
    return {
      ...room,
      ...calc,
    };
  });

  const subtotalMateriales = roomsWithCalculations.reduce(
    (acc, r) => acc + r.subtotal_item,
    0
  );
  const totalGeneral = subtotalMateriales + (subtotalInstalacion || 0);
  const totalComision = roomsWithCalculations.reduce(
    (acc, r) => acc + r.comision_profesional,
    0
  );

  // WerkOS v1.8 - Granular Multi-Role & Cost Privacy ($)
  const canSeeCosts = werkosStore.canCurrentUserSeeMarginsAndCosts();
  const costoTotalInsumos = Math.round(
    roomsWithCalculations.reduce(
      (acc, r) =>
        acc +
        (r.precio_tela * 0.52 +
          r.precio_mecanismo * 0.55 +
          (r.precio_motor ? r.precio_motor * 0.65 : 0)),
      0
    )
  );
  const costoTotalTaller = Math.round(subtotalMateriales * 0.18);
  const utilidadBrutaPesos = Math.max(0, subtotalMateriales - costoTotalInsumos - costoTotalTaller);
  const porcentajeUtilidad =
    subtotalMateriales > 0 ? Math.round((utilidadBrutaPesos / subtotalMateriales) * 100) : 38;

  const handleAddRoom = () => {
    const newRoom: RoomDraft = {
      id: `r-${Date.now()}`,
      ambiente: `Ambiente ${rooms.length + 1}`,
      tipo_producto: 'roller',
      ancho_mm: 2200,
      alto_mm: 2100,
      tipo_abertura: 'standard',
      tela_sku: FABRICS_LIST[0],
      color_tela: 'Blanco',
      sistema_mando: 'manual_cadena_metal',
      mermas_porcentaje: 10,
    };
    setRooms([...rooms, newRoom]);
  };

  const handleRemoveRoom = (id: string) => {
    setRooms(rooms.filter((r) => r.id !== id));
  };

  const handleUpdateRoom = (id: string, updates: Partial<RoomDraft>) => {
    setRooms(rooms.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const handleCreateOrder = () => {
    let effectiveClienteId = clienteId;

    if (isCreatingNewClient) {
      if (!newClientName.trim()) {
        alert('Por favor ingresa el nombre del nuevo cliente');
        return;
      }

      // Find selected pro details if any
      const proContacto = profesionalId ? contactos.find((c) => c.id === profesionalId) : null;

      // Auto-register new contact in database
      const newContact = werkosStore.findOrCreateContacto({
        nombre: newClientName.trim(),
        telefono: newClientPhone.trim() || '+54 9 11 0000-0000',
        email: newClientEmail.trim() || `${newClientName.trim().toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
        direccion: direccionObra.trim() || 'Dirección de obra',
        ciudad: localidadObra.trim() || 'CABA / GBA',
        tipo_contacto: 'cliente_final',
        categoria_rol: 'cliente',
        profesional_referido_id: proContacto ? proContacto.id : undefined,
        profesional_referido_nombre: proContacto ? proContacto.nombre : undefined,
        profesional_comision_pct: proContacto ? comisionPct : undefined,
        notas: 'Cliente creado automáticamente desde Cotizador de Obra.',
      });

      effectiveClienteId = newContact.id;
    } else {
      if (!clienteId) {
        alert('Por favor selecciona un cliente');
        return;
      }
    }

    const itemsData = roomsWithCalculations.map((r) => ({
      ambiente: r.ambiente,
      tipo_producto: r.tipo_producto,
      detalle_tecnico: {
        ancho_mm: r.ancho_mm,
        alto_mm: r.alto_mm,
        tipo_abertura: r.tipo_abertura,
        tela_sku: r.tela_sku,
        color_tela: r.color_tela,
        sistema_mando: r.sistema_mando,
        tipo_confeccion: r.tipo_confeccion,
        mermas_porcentaje: r.mermas_porcentaje,
        observaciones_tecnicas: r.observaciones_tecnicas,
      } as DetalleTecnicoItem,
      subtotal_item: r.subtotal_item,
      foto_laser_url: r.foto_laser_url,
      fotos_ambiente: r.foto_laser_url ? [r.foto_laser_url] : [],
    }));

    const created = werkosStore.createPedidoWithItems(
      {
        cliente_id: effectiveClienteId,
        profesional_id: profesionalId || null,
        comision_especifica_porcentaje: comisionPct,
        direccion_obra: direccionObra,
        localidad_obra: localidadObra,
        subtotal_instalacion: subtotalInstalacion,
        notas_obra: notasObra,
      },
      itemsData
    );

    setIsCreatedSuccess(true);
    setTimeout(() => {
      onOrderCreated(created.id);
    }, 800);
  };

  const handleSaveAsPresupuesto = () => {
    let effectiveClienteId = clienteId;
    if (isCreatingNewClient) {
      if (!newClientName.trim()) {
        alert('Por favor ingresa el nombre del nuevo cliente');
        return;
      }
      const newContact = werkosStore.addContacto({
        nombre: newClientName.trim(),
        telefono: newClientPhone.trim() || '+54 9 11 0000-0000',
        email: newClientEmail.trim() || 'cliente@ejemplo.com',
        direccion: direccionObra || 'Dirección de obra',
        tipo_contacto: 'cliente_final',
        comision_base_porcentaje: 0,
      });
      effectiveClienteId = newContact.id;
    } else {
      if (!clienteId) {
        alert('Por favor selecciona un cliente para guardar el presupuesto formal');
        return;
      }
    }

    const itemsData = roomsWithCalculations.map((r) => ({
      ambiente: r.ambiente,
      tipo_producto: r.tipo_producto,
      ancho_mm: r.ancho_mm,
      alto_mm: r.alto_mm,
      tela_sku: r.tela_sku,
      color_tela: r.color_tela,
      sistema_mando: r.sistema_mando,
      tipo_confeccion: r.tipo_confeccion,
      cantidad: 1,
      precio_unitario: r.subtotal_item,
      subtotal: r.subtotal_item,
      detalle_tecnico: {
        ancho_mm: r.ancho_mm,
        alto_mm: r.alto_mm,
        tipo_abertura: r.tipo_abertura,
        tela_sku: r.tela_sku,
        color_tela: r.color_tela,
        sistema_mando: r.sistema_mando,
        tipo_confeccion: r.tipo_confeccion,
        mermas_porcentaje: r.mermas_porcentaje,
        observaciones_tecnicas: r.observaciones_tecnicas,
      } as DetalleTecnicoItem,
    }));

    const presup = werkosStore.createPresupuesto({
      cliente_id: effectiveClienteId,
      profesional_id: profesionalId || null,
      comision_profesional_porcentaje: comisionPct,
      direccion_obra: direccionObra,
      localidad_obra: localidadObra,
      subtotal_instalacion: subtotalInstalacion,
      observaciones_obra: notasObra,
      tiempo_entrega_estimado_dias: 15,
      items: itemsData,
    });

    alert(`📄 Presupuesto formal ${presup.numero_presupuesto} guardado con éxito.`);
  };

  const handleConvertBudget = (presupuestoId: string) => {
    const res = werkosStore.convertirPresupuestoAPedido(presupuestoId);
    if (res.status === 'ok' && res.pedido) {
      let msg = `✅ Presupuesto convertido exitosamente a Pedido de Producción: ${res.pedido.numero_orden}\n`;
      msg += `⏱️ SLA Calculado: ${res.pedido.plazo_prometido_dias} días hábiles (Promesa: ${new Date(res.pedido.fecha_prometida_entrega || '').toLocaleDateString('es-AR')})\n`;
      if (res.ordenesCompraGeneradas && res.ordenesCompraGeneradas.length > 0) {
        msg += `📦 Stock faltante detectado. Se generaron automáticamente ${res.ordenesCompraGeneradas.length} Órdenes de Compra a proveedores.`;
      } else {
        msg += `✨ Stock 100% disponible en depósito central.`;
      }
      alert(msg);
      onOrderCreated(res.pedido.id);
    } else {
      alert(`Error al convertir: ${res.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            Motor de Cálculo Técnico & Presupuestos
          </span>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 mt-1">
            Cotizador de Cortinas, Toldos & Blanquería
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer border border-slate-200"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir Presupuesto</span>
          </button>
        </div>
      </div>

      {/* Protected Privacy Banner for Sellers & Field Teams */}
      {!canSeeCosts && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-200/80 border border-amber-300 flex items-center justify-center shrink-0 text-amber-900">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xs uppercase tracking-tight">
                  Modo Comercial Protegido: Costos y márgenes restringidos por rol
                </span>
                <span className="px-2 py-0.2 rounded text-[9.5px] font-extrabold bg-amber-200 text-amber-900">
                  RLS Activo
                </span>
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Los campos CostoInsumos, CostoTaller y %Utilidad están ocultos para este perfil. Se renderiza únicamente el Precio de Venta Final para resguardo confidencial en showroom y obra.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-amber-700 font-bold bg-amber-100/80 px-2.5 py-1 rounded-lg border border-amber-300/80 shrink-0">
            Usuario: {werkosStore.getCurrentUser()?.nombre || 'Operador'}
          </span>
        </div>
      )}

      {/* General Work / Client Details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>Datos del Cliente & Profesional Asignado</span>
          </h2>

          <button
            type="button"
            onClick={() => setIsCreatingNewClient(!isCreatingNewClient)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isCreatingNewClient ? 'Elegir Cliente Existente' : 'Nuevo Cliente Rápido (+ Auto-Guardar)'}</span>
          </button>
        </div>

        {isCreatingNewClient ? (
          /* NEW CLIENT INLINE FORM */
          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Alta de Nuevo Cliente (Se guardará automáticamente en la Base de Contactos)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Completo / Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="Ej: Laura Santillán"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="text"
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  placeholder="+54 9 11 5566-7788"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email de Contacto
                </label>
                <input
                  type="email"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Cliente */}
          {!isCreatingNewClient && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cliente Registrado:
              </label>
              <select
                value={clienteId}
                onChange={(e) => handleSelectClient(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-blue-500"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.telefono})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Profesional / Arquitecto */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Arquitecto / Diseñador (Opcional):
            </label>
            <select
              value={profesionalId}
              onChange={(e) => {
                setProfesionalId(e.target.value);
                const prof = profesionales.find((p) => p.id === e.target.value);
                if (prof) setComisionPct(prof.comision_base_porcentaje);
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Sin profesional / Venta directa --</option>
              {profesionales.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.comision_base_porcentaje}% com.)
                </option>
              ))}
            </select>
          </div>

          {/* Comisión */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Comisión Profesional (%):
            </label>
            <input
              type="number"
              value={comisionPct}
              onChange={(e) => setComisionPct(parseFloat(e.target.value) || 0)}
              disabled={!profesionalId}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-semibold disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          {/* Dirección */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Dirección de la Obra:
            </label>
            <input
              type="text"
              value={direccionObra}
              onChange={(e) => setDireccionObra(e.target.value)}
              placeholder="Ej: Av. del Libertador 4890, Piso 8 A"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>

          {/* Localidad */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Localidad / Barrio:
            </label>
            <input
              type="text"
              value={localidadObra}
              onChange={(e) => setLocalidadObra(e.target.value)}
              placeholder="Ej: Palermo, CABA"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Room by Room Configurator */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span>Desglose por Ambientes ({rooms.length})</span>
          </h2>
          <button
            type="button"
            onClick={handleAddRoom}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Ambiente</span>
          </button>
        </div>

        <div className="space-y-4">
          {roomsWithCalculations.map((room, idx) => (
            <div
              key={room.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
            >
              {/* Room Top Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                    {idx + 1}
                  </div>
                  <input
                    type="text"
                    value={room.ambiente}
                    onChange={(e) => handleUpdateRoom(room.id, { ambiente: e.target.value })}
                    className="font-bold text-sm text-slate-900 border-b border-dashed border-slate-300 hover:border-slate-600 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                  {/* BOTÓN: FOTO Y MEDIDOR LÁSER BLUETOOTH */}
                  <button
                    type="button"
                    onClick={() => {
                      setLaserPhotoTargetRoomId(room.id);
                      setIsLaserPhotoModalOpen(true);
                    }}
                    className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all shadow-2xs cursor-pointer ${
                      room.foto_laser_url
                        ? 'text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-300'
                        : 'text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border-slate-200 hover:border-rose-200'
                    }`}
                    title="Añadir foto del ambiente e importar medidas desde distanciómetro láser Bluetooth"
                  >
                    <Camera className="w-3.5 h-3.5 text-rose-600" />
                    <Bluetooth className="w-3 h-3 text-blue-600" />
                    <span>{room.foto_laser_url ? 'Foto & Láser (1)' : 'Añadir Foto con Láser BT'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSimuladorTargetRoomId(room.id);
                      setIsSimuladorOpen(true);
                    }}
                    className="flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-lg border border-purple-200 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    <span>Simular Tela</span>
                  </button>

                  <div className="text-right font-mono text-xs">
                    <span className="text-slate-400">Subtotal Ambiente: </span>
                    <span className="font-bold text-slate-900 text-sm">
                      ${room.subtotal_item.toLocaleString('es-AR')}
                    </span>
                  </div>
                  {rooms.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRoom(room.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg cursor-pointer"
                      title="Eliminar ambiente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Banner de Foto Láser adjunta si existe */}
              {room.foto_laser_url && (
                <div className="bg-rose-50/60 border border-rose-200/80 rounded-xl p-2.5 flex items-center justify-between gap-3 animate-in fade-in">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      onClick={() => {
                        setLaserPhotoTargetRoomId(room.id);
                        setIsLaserPhotoModalOpen(true);
                      }}
                      className="relative w-16 h-12 rounded-lg overflow-hidden border border-rose-300 bg-slate-900 shrink-0 cursor-pointer group shadow-2xs"
                    >
                      <img
                        src={room.foto_laser_url}
                        alt={`Vano ${room.ambiente}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye className="w-3.5 h-3.5 text-white" />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-rose-900 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-rose-600" />
                          <span>Relevamiento Fotográfico Vinculado</span>
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[9.5px] font-extrabold bg-rose-200 text-rose-800 uppercase tracking-wider">
                          Láser BLE
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 truncate">
                        Cotas registradas: <strong>{room.ancho_mm} mm</strong> de ancho × <strong>{room.alto_mm} mm</strong> de alto
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLaserPhotoTargetRoomId(room.id);
                      setIsLaserPhotoModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-[10px] shrink-0 transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
                  >
                    <Ruler className="w-3 h-3" />
                    <span>Re-medir Vano</span>
                  </button>
                </div>
              )}

              {/* Room Form Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Tipo de Producto */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tipo de Cortina / Toldo:
                  </label>
                  <select
                    value={room.tipo_producto}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, {
                        tipo_producto: e.target.value as TipoProductoCortineria,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-semibold"
                  >
                    <option value="roller">Cortina Roller</option>
                    <option value="tradicional">Tradicional / Plisada</option>
                    <option value="bandas">Bandas Verticales</option>
                    <option value="toldo">Toldo Exterior / Galería</option>
                    <option value="blanco_extra">Blanquería / Almohadones</option>
                  </select>
                </div>

                {/* Ancho mm */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ancho (mm):
                  </label>
                  <input
                    type="number"
                    value={room.ancho_mm}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, { ancho_mm: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold text-blue-700"
                  />
                </div>

                {/* Alto mm */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Alto (mm):
                  </label>
                  <input
                    type="number"
                    value={room.alto_mm}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, { alto_mm: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold text-emerald-700"
                  />
                </div>

                {/* Sistema Mando */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Accionamiento:
                  </label>
                  <select
                    value={room.sistema_mando}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, {
                        sistema_mando: e.target.value as SistemaMando,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs"
                  >
                    <option value="manual_cadena_metal">Cadena Metálica Reforzada</option>
                    <option value="manual_cadena_plastica">Cadena Plástica</option>
                    <option value="motorizado_somfy">Motor Somfy RTS (Control Remoto)</option>
                    <option value="motorizado_tubular_rf">Motor Tubular RF Standard</option>
                    <option value="manual_manivela">Manivela Reductora (Toldos)</option>
                  </select>
                </div>

                {/* Tela SKU */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tela & SKU Seleccionado:
                  </label>
                  <select
                    value={room.tela_sku}
                    onChange={(e) => handleUpdateRoom(room.id, { tela_sku: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-medium"
                  >
                    {FABRICS_LIST.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tipo Abertura */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tipo de Abertura:
                  </label>
                  <select
                    value={room.tipo_abertura}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, {
                        tipo_abertura: e.target.value as TipoAbertura,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs"
                  >
                    <option value="standard">Standard Ventana Simple</option>
                    <option value="corrediza 2 hojas">Corrediza 2 Hojas</option>
                    <option value="4 hojas">4 Hojas Puerta Balcón</option>
                    <option value="L">En L (Esquinero)</option>
                    <option value="Bay Window">Bay Window</option>
                    <option value="paño fijo+corrediza">Paño Fijo + Corrediza</option>
                  </select>
                </div>

                {/* Confección (para tradicionales) */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Confección / Cabezal:
                  </label>
                  <select
                    value={room.tipo_confeccion || 'onda_perfecta'}
                    onChange={(e) =>
                      handleUpdateRoom(room.id, {
                        tipo_confeccion: e.target.value as TipoConfeccion,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs"
                  >
                    <option value="onda_perfecta">Onda Perfecta (Riel Suizo)</option>
                    <option value="pellizco_doble">Pellizco Doble</option>
                    <option value="pellizco_triple">Pellizco Triple Francés</option>
                    <option value="tabla_encontrada">Tabla Encontrada</option>
                    <option value="ojalillos">Ojalillos Metálicos</option>
                  </select>
                </div>
              </div>

              {/* Technical Breakdown summary pill */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                <div className="flex items-center gap-3 flex-wrap">
                  <span>
                    Superficie vano: <strong className="text-slate-900">{room.m2_tela} m²</strong> (con {room.mermas_porcentaje}% merma)
                  </span>
                  {canSeeCosts ? (
                    <>
                      <span>•</span>
                      <span>
                        Costo Insumos:{' '}
                        <strong className="text-slate-700">
                          $
                          {Math.round(
                            room.precio_tela * 0.52 +
                              room.precio_mecanismo * 0.55 +
                              (room.precio_motor ? room.precio_motor * 0.65 : 0)
                          ).toLocaleString('es-AR')}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Costo Taller:{' '}
                        <strong className="text-slate-700">
                          ${Math.round(room.subtotal_item * 0.18).toLocaleString('es-AR')}
                        </strong>
                      </span>
                      <span>•</span>
                      <span className="text-emerald-700 font-extrabold">% Utilidad: 38%</span>
                    </>
                  ) : (
                    <>
                      <span>•</span>
                      <span className="text-amber-800 font-medium italic flex items-center gap-1">
                        <Lock className="w-3 h-3 text-amber-700" />
                        <span>Costos confidenciales (Modo Protegido)</span>
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono">
                  <span className="text-slate-400 text-xs">Precio Venta Final:</span>
                  <span className="font-black text-slate-900 text-xs sm:text-sm">
                    ${room.subtotal_item.toLocaleString('es-AR')}
                  </span>
                  {profesionalId && (
                    <span className="text-purple-700 font-medium text-[10px] ml-2">
                      (Com. Arq: ${room.comision_profesional.toLocaleString('es-AR')})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Global Financial Summary & Order Confirmation */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">
                Resumen Económico & Términos de Contratación
              </h3>
              {!canSeeCosts && (
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Costos Ocultos ($)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Presupuesto válido por 15 días corridos • Seña 50% al confirmar
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-0.5">
                Costo Colocación & Flete ($):
              </label>
              <input
                type="number"
                value={subtotalInstalacion}
                onChange={(e) => setSubtotalInstalacion(parseFloat(e.target.value) || 0)}
                className="w-36 bg-slate-950 border border-slate-700 rounded-lg p-1.5 text-xs text-right font-mono font-bold text-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Financial Metrics Cards: Conditional rendering based on verMárgenesYCostos */}
        {canSeeCosts ? (
          /* FULL FINANCIAL BREAKDOWN FOR OWNER / GERENTE */
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Costo Insumos:</span>
              <span className="text-base font-mono font-bold text-slate-200 mt-1 block">
                ${costoTotalInsumos.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Telas + perfiles</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Costo Taller:</span>
              <span className="text-base font-mono font-bold text-slate-200 mt-1 block">
                ${costoTotalTaller.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Confección</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">% Utilidad:</span>
              <span className="text-base font-mono font-bold text-emerald-400 mt-1 block">
                {porcentajeUtilidad}%
              </span>
              <span className="text-[10px] text-emerald-500/80 font-mono">
                +${utilidadBrutaPesos.toLocaleString('es-AR')}
              </span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Precio Venta Final:</span>
              <span className="text-base font-mono font-bold text-white mt-1 block">
                ${subtotalMateriales.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">{rooms.length} vano(s)</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Instalación en Obra:</span>
              <span className="text-base font-mono font-bold text-cyan-400 mt-1 block">
                ${(subtotalInstalacion || 0).toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Flete + colocador</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-blue-900/50 bg-blue-950/20">
              <span className="text-blue-300 block text-[11px] font-bold">Total Presupuesto:</span>
              <span className="text-lg font-mono font-black text-blue-400 mt-1 block">
                ${totalGeneral.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-blue-300/80">Final al cliente</span>
            </div>

            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Seña Inicial (50%):</span>
              <span className="text-base font-mono font-bold text-amber-400 mt-1 block">
                ${Math.round(totalGeneral * 0.5).toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Para iniciar corte</span>
            </div>
          </div>
        ) : (
          /* PROTECTED FINANCIAL VIEW FOR VENDEDOR / MEDIDOR / INSTALADOR:
             Hides CostoInsumos, CostoTaller, %Utilidad and renders ONLY PrecioVentaFinal */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Precio Venta Final:</span>
              <span className="text-xl font-mono font-black text-white mt-1 block">
                ${subtotalMateriales.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Total materiales vanos</span>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Instalación en Obra:</span>
              <span className="text-xl font-mono font-bold text-emerald-400 mt-1 block">
                ${(subtotalInstalacion || 0).toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Colocación & flete pactado</span>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-blue-800/60 bg-blue-950/30">
              <span className="text-blue-300 block text-[11px] font-bold">Total Presupuesto:</span>
              <span className="text-2xl font-mono font-black text-blue-400 mt-1 block">
                ${totalGeneral.toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-blue-300/80">Valor final a cobrar</span>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Seña Inicial (50%):</span>
              <span className="text-xl font-mono font-bold text-amber-400 mt-1 block">
                ${Math.round(totalGeneral * 0.5).toLocaleString('es-AR')}
              </span>
              <span className="text-[10px] text-slate-500">Anticipo de confirmación</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleSaveAsPresupuesto}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs shadow-xs transition-all cursor-pointer border border-slate-700"
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Guardar como Presupuesto Formal</span>
          </button>

          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={isCreatedSuccess}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white font-bold text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            {isCreatedSuccess ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span>¡Orden de Producción Creada!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Confirmar y Crear Orden Directa</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECCIÓN: PRESUPUESTOS GUARDADOS & CONVERSIÓN CON VALIDACIÓN DE STOCK */}
      {werkosStore.getState().presupuestos && werkosStore.getState().presupuestos.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Pipeline de Cotizaciones
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Cotizaciones Guardadas & Conversión Automática a Pedido</span>
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Validación de Stock en Tiempo Real & Creación de O.C.
            </span>
          </div>

          <div className="space-y-3">
            {werkosStore.getState().presupuestos.map((p) => {
              const client = werkosStore.getState().contactos.find((c) => c.id === p.cliente_id);
              const isAccepted = p.estado === 'aceptado';

              return (
                <div
                  key={p.id}
                  className="bg-slate-50 hover:bg-slate-100/80 transition-colors p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-900">
                        {p.numero_presupuesto}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          p.estado === 'aceptado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.estado === 'enviado'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {p.estado}
                      </span>
                      {p.pedido_convertido_id && (
                        <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                          Orden #{p.pedido_convertido_numero || p.pedido_convertido_id}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{client?.nombre || p.cliente_nombre || 'Cliente'}</span> • {p.direccion_obra || 'Sin dirección'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {p.items?.length || 0} vano(s) • Total: <strong className="text-slate-700 font-mono">${p.total?.toLocaleString('es-AR')}</strong> • Validez: {new Date(p.fecha_validez).toLocaleDateString('es-AR')}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isAccepted ? (
                      <button
                        type="button"
                        onClick={() => handleConvertBudget(p.id)}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                        title="Valida stock de insumos, crea orden de compra automática si falta tela y fija SLA de entrega"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Convertir a Pedido (Stock + SLA)</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Pedido en Producción</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: SIMULADOR VISUAL DE CORTINAS SOBRE FOTO */}
      <SimuladorCortinaModal
        isOpen={isSimuladorOpen}
        onClose={() => {
          setIsSimuladorOpen(false);
          setSimuladorTargetRoomId(null);
        }}
        onApplyToQuote={(cfg) => {
          if (simuladorTargetRoomId) {
            handleUpdateRoom(simuladorTargetRoomId, {
              tipo_producto: cfg.tipo,
              tela_sku: cfg.telaSku,
              color_tela: cfg.color,
            });
          }
        }}
      />

      {/* MODAL: FOTO Y MEDICIÓN LÁSER BLUETOOTH POR AMBIENTE */}
      {laserPhotoTargetRoomId && (
        <ModalFotoMedicionLaserAmbiente
          isOpen={isLaserPhotoModalOpen}
          onClose={() => {
            setIsLaserPhotoModalOpen(false);
            setLaserPhotoTargetRoomId(null);
          }}
          ambienteNombre={
            rooms.find((r) => r.id === laserPhotoTargetRoomId)?.ambiente || 'Ambiente'
          }
          initialAnchoMm={
            rooms.find((r) => r.id === laserPhotoTargetRoomId)?.ancho_mm || 2000
          }
          initialAltoMm={
            rooms.find((r) => r.id === laserPhotoTargetRoomId)?.alto_mm || 2200
          }
          initialFotoUrl={
            rooms.find((r) => r.id === laserPhotoTargetRoomId)?.foto_laser_url
          }
          tipoProducto={
            rooms.find((r) => r.id === laserPhotoTargetRoomId)?.tipo_producto || 'roller'
          }
          onApplyMeasurements={(res) => {
            if (laserPhotoTargetRoomId) {
              handleUpdateRoom(laserPhotoTargetRoomId, {
                ancho_mm: res.ancho_mm,
                alto_mm: res.alto_mm,
                foto_laser_url: res.foto_url,
              });
            }
          }}
        />
      )}
    </div>
  );
};

