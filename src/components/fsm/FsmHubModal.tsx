/**
 * @license
 * WerkOS - FSM Hub (Field Service Management Central Command)
 * Centro de control unificado para Auvo Desk (QR), Geocerca, Flota/Gastos, NPS y Muestrario Digital
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  QrCode,
  MapPin,
  Truck,
  Star,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Gauge,
  MessageSquare,
  X,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { AuvoDeskQrModal } from './AuvoDeskQrModal';
import { GeocercaObraModal } from './GeocercaObraModal';
import { ControlVehiculosModal } from './ControlVehiculosModal';
import { EncuestaNpsModal } from './EncuestaNpsModal';
import { CatalogoMuestrarioOfflineModal } from './CatalogoMuestrarioOfflineModal';
import { Pedido } from '../../types/werkos';

interface FsmHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPedido?: (pedidoId: string) => void;
}

export const FsmHubModal: React.FC<FsmHubModalProps> = ({
  isOpen,
  onClose,
  onSelectPedido,
}) => {
  const [activeModal, setActiveModal] = useState<
    'auvo_desk' | 'geocerca' | 'vehiculos' | 'nps' | 'muestrario' | null
  >(null);

  if (!isOpen) return null;

  const tenant = werkosStore.getCurrentTenant();
  const etiquetasCount = werkosStore.getTenantEtiquetasQr().length;
  const ticketsAbiertos = werkosStore.getTenantTicketsPostventa().filter((t) => t.estado !== 'cerrado').length;
  const vehiculosCount = werkosStore.getTenantVehiculos().length;
  const encuestasCount = werkosStore.getTenantEncuestasNps().length;
  const telasCount = werkosStore.getMuestrariosTelas().length;
  const pedidos = werkosStore.getTenantPedidos();
  const activePedido: Pedido = pedidos[0] || ({
    id: 'ped-default',
    numero_orden: 'ORD-2026-0042',
    empresa_id: tenant.id,
    cliente_id: 'ct-001',
    cliente: { id: 'ct-001', empresa_id: tenant.id, nombre: 'María Eugenia Rossi', telefono: '5491148219988', tipo_contacto: 'cliente_particular', categoria_rol: 'cliente', creado_at: '', updated_at: '' },
    comision_especifica_porcentaje: 0,
    subtotal_materiales: 350000,
    subtotal_instalacion: 100000,
    total: 450000,
    saldo_pendiente: 180000,
    creado_by_operario: 'Valeria Gómez',
    direccion_obra: 'Av. del Libertador 4890, Piso 12B, Palermo',
    estado_logistico: 'en_instalacion',
    creado_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as unknown as Pedido);

  return createPortal(
    <>
      <div className="fixed inset-0 z-[1100] overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white flex items-center justify-between border-b border-indigo-800/40">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shadow-inner">
                <Sparkles className="w-6 h-6 text-indigo-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    Centro FSM • Trabajo de Campo Especializado
                  </h2>
                  <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                    Auvo / Orderry Suite
                  </span>
                </div>
                <p className="text-xs text-indigo-200/80 mt-0.5">
                  5 herramientas diseñadas para la salud mental del dueño y la autonomía del instalador en obra.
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

          {/* Modules Grid */}
          <div className="p-6 bg-slate-50/50 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Auvo Desk / QR Postventa */}
              <div
                onClick={() => setActiveModal('auvo_desk')}
                className="group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-100 text-indigo-800 rounded-full">
                      {ticketsAbiertos > 0 ? `${ticketsAbiertos} tickets activos` : `${etiquetasCount} QR emitidos`}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    1. "Auvo Desk" • Central de Reclamos & QR
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Stickers QR pegados en cada cortina. El cliente escanea, ve la ficha técnica exacta y pide service sin llamar por teléfono.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span>Gestionar pasaportes & reclamos</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* 2. Geocerca & Check-in en Obra */}
              <div
                onClick={() => setActiveModal('geocerca')}
                className="group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 rounded-full">
                      Radio 100m Satelital
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                    2. Check-in con Geocerca & Remito Digital
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Audita la llegada y salida en obra por GPS. Firma de conformidad digital en pantalla y remito automático por WhatsApp.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                  <span>Abrir check-in GPS & remito</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* 3. Control de Km y Gastos Flota */}
              <div
                onClick={() => setActiveModal('vehiculos')}
                className="group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200 hover:border-amber-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Truck className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-100 text-amber-800 rounded-full">
                      {vehiculosCount} furgones activos
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                    3. Control de Km, Fiorinos & Rendición de Ruta
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Odómetro al salir/entrar, carga rápida de tickets de nafta y peajes con foto, y costo real por km recorrido.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-600">
                  <span>Auditar flota & gastos</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* 4. Encuesta NPS Automatizada */}
              <div
                onClick={() => setActiveModal('nps')}
                className="group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200 hover:border-purple-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Star className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-purple-100 text-purple-800 rounded-full">
                      NPS +92 • Google Maps 5⭐
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                    4. Encuesta de Satisfacción Automatizada (NPS)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Envío automático post-colocación: los 5⭐ van directo a Google Maps y los reclamos activan alerta de taller para no perder clientes.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-600">
                  <span>Ver métricas & simulador</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* 5. Catálogo Digital de Muestrarios Offline (Full Width on mobile) */}
              <div
                onClick={() => setActiveModal('muestrario')}
                className="md:col-span-2 group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-md transition-all flex items-center justify-between flex-wrap gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        5. Catálogo Digital de Muestrarios Offline
                      </h3>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-800 rounded-full">
                        {telasCount} colecciones en memoria
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 max-w-xl">
                      Texturas HD, simulador interactivo de paso de luz solar (Día/Noche), fichas técnicas de apertura UV y precios por m² para visitas técnicas.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <span>Abrir muestrario táctil</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Child Modals */}
      {activeModal === 'auvo_desk' && (
        <AuvoDeskQrModal isOpen={true} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'geocerca' && (
        <GeocercaObraModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          pedido={activePedido}
        />
      )}
      {activeModal === 'vehiculos' && (
        <ControlVehiculosModal isOpen={true} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'nps' && (
        <EncuestaNpsModal isOpen={true} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'muestrario' && (
        <CatalogoMuestrarioOfflineModal isOpen={true} onClose={() => setActiveModal(null)} />
      )}
    </>,
    document.body
  );
};
