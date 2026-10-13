import React, { useState } from 'react';
import {
  X,
  Plus,
  MapPin,
  Edit2,
  MessageSquare,
  Trash2,
  UserCheck,
  Briefcase,
  Clock,
  CheckCircle2,
  Phone,
  Mail,
  Compass,
  Building2,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useCliente360Snapshot } from '../../hooks/useCliente360Snapshot';
import { werkosStore } from '../../services/store';
import { TipoRegistroComunicacion, Contacto } from '../../types/werkos';

interface Cliente360ModalProps {
  isOpen: boolean;
  onClose: () => void;
  empresaId: string;
  clienteId: string;
  onSelectContactoForQuote?: (clienteId: string) => void;
  onEditContact?: (contacto: Contacto) => void;
  activeOperario?: { id: string; nombre: string; rol: string };
}

const getComInfo = (tipo: TipoRegistroComunicacion) => {
  switch (tipo) {
    case 'whatsapp':
      return { label: 'WhatsApp', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: MessageSquare };
    case 'llamada':
      return { label: 'Llamada Telefónica', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: Phone };
    case 'email':
      return { label: 'Correo Electrónico', color: 'text-indigo-700 bg-indigo-50 border-indigo-200', icon: Mail };
    case 'visita_obra':
      return { label: 'Visita / Medición en Obra', color: 'text-amber-700 bg-amber-50 border-amber-200', icon: Compass };
    case 'reunion_showroom':
      return { label: 'Reunión en Showroom', color: 'text-purple-700 bg-purple-50 border-purple-200', icon: Building2 };
    case 'envio_presupuesto':
      return { label: 'Envío de Presupuesto', color: 'text-cyan-700 bg-cyan-50 border-cyan-200', icon: FileText };
    case 'reclamo_garantia':
      return { label: 'Servicio / Garantía', color: 'text-rose-700 bg-rose-50 border-rose-200', icon: ShieldCheck };
    case 'nota_interna':
    default:
      return { label: 'Nota Interna CRM', color: 'text-slate-700 bg-slate-50 border-slate-200', icon: Edit2 };
  }
};

export const Cliente360Modal: React.FC<Cliente360ModalProps> = ({
  isOpen,
  onClose,
  empresaId,
  clienteId,
  onSelectContactoForQuote,
  onEditContact,
  activeOperario,
}) => {
  const [activeDrawerTab, setActiveDrawerTab] = useState<'historial' | 'procesos' | 'comunicaciones' | 'finanzas' | 'campos'>('historial');
  const [isLogComModalOpen, setIsLogComModalOpen] = useState(false);
  const [comTipo, setComTipo] = useState<TipoRegistroComunicacion>('whatsapp');
  const [comResumen, setComResumen] = useState('');
  const [comResultado, setComResultado] = useState<'exitoso' | 'pendiente_respuesta' | 'visita_agendada' | 'presupuesto_solicitado' | 'conformidad' | 'en_proceso'>('exitoso');
  const [comProximaAccion, setComProximaAccion] = useState('');
  const [drawerNewFieldKey, setDrawerNewFieldKey] = useState('');
  const [drawerNewFieldValue, setDrawerNewFieldValue] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { snapshot, loading, reload } = useCliente360Snapshot(empresaId, clienteId);

  const store = werkosStore.getState();
  // Filter transactions linked to this client's orders
  const clientOrderIds = new Set((snapshot?.trabajos || []).map(t => t.id));
  const selectedContactTransactions = store.transacciones.filter(tx => clientOrderIds.has(tx.pedido_id));

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!isOpen) return null;

  if (loading && !snapshot) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-end">
        <div className="bg-white w-full max-w-2xl min-h-screen shadow-2xl p-6 flex flex-col justify-center items-center">
           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-2"></div>
           <p className="text-slate-500 text-sm">Cargando ficha 360...</p>
        </div>
      </div>
    );
  }

  const selectedContact = snapshot?.cliente;
  const selectedContactOrders = snapshot?.trabajos || [];

  if (!selectedContact) {
     return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-end">
        <div className="bg-white w-full max-w-2xl min-h-screen shadow-2xl p-6 flex flex-col justify-center items-center">
           <p className="text-rose-500 text-sm mb-4">No se pudo cargar el cliente.</p>
           <button onClick={onClose} className="px-4 py-2 bg-slate-200 rounded">Cerrar</button>
        </div>
      </div>
    );
  }

  const handleSaveCommunication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comResumen.trim()) {
      alert('Por favor escribe un resumen de la comunicación.');
      return;
    }

    werkosStore.addComunicacion(clienteId, {
      tipo: comTipo,
      resumen: comResumen.trim(),
      resultado: comResultado,
      proxima_accion: comProximaAccion.trim() || undefined,
      operario_nombre: activeOperario?.nombre || 'Operario',
    });

    setComResumen('');
    setComProximaAccion('');
    setIsLogComModalOpen(false);
    showToast('Comunicación registrada exitosamente en el historial del contacto.');
    await reload(); // Reload snapshot
  };

  const handleAddDrawerCustomField = async () => {
    if (!drawerNewFieldKey.trim() || !drawerNewFieldValue.trim()) {
      alert('Ingresa el nombre del campo y su valor.');
      return;
    }

    werkosStore.addCampoPersonalizado(clienteId, {
      clave: drawerNewFieldKey.trim(),
      valor: drawerNewFieldValue.trim(),
      tipo: 'texto',
    });

    setDrawerNewFieldKey('');
    setDrawerNewFieldValue('');
    showToast('Nuevo campo agregado a la ficha.');
    await reload(); // Reload snapshot
  };

  const handleDeleteCustomField = async (fieldId: string) => {
    werkosStore.removeCampoPersonalizado(clienteId, fieldId);
    showToast('Campo eliminado.');
    await reload();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-end">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[60] bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="bg-white w-full max-w-2xl min-h-screen shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-5">
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-xs">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedContact.nombre} {selectedContact.apellido || ''}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedContact.estudio_o_empresa || selectedContact.especialidad_o_rubro || 'Ficha WerkOS'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Category & Referral Highlights */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Categoría & Tipo
              </span>
              <span className="text-xs font-bold text-slate-900">
                {selectedContact.categoria_rol?.toUpperCase()} — {selectedContact.tipo_contacto.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>

            {selectedContact.profesional_referido_nombre && (
              <div className="px-2.5 py-1 bg-purple-100 text-purple-900 rounded-lg text-xs font-bold border border-purple-200 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-purple-700" />
                <span>Recomendado por: {selectedContact.profesional_referido_nombre}</span>
                {selectedContact.profesional_comision_pct !== undefined && (
                  <span className="text-purple-700">({selectedContact.profesional_comision_pct}%)</span>
                )}
              </div>
            )}

            {(selectedContact.comision_base_porcentaje ?? 0) > 0 && (
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-purple-600 tracking-wider block">
                  Comisión Acordada
                </span>
                <span className="text-sm font-bold text-purple-800">
                  {selectedContact.comision_base_porcentaje}%
                </span>
              </div>
            )}
          </div>

          {/* Navigation Tabs in Drawer */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveDrawerTab('historial')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeDrawerTab === 'historial'
                  ? 'bg-white text-indigo-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Obras & Compras ({selectedContactOrders.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawerTab('procesos')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeDrawerTab === 'procesos'
                  ? 'bg-white text-indigo-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Procesos & Pipeline
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawerTab('comunicaciones')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeDrawerTab === 'comunicaciones'
                  ? 'bg-white text-indigo-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Comunicaciones ({(selectedContact.comunicaciones || []).length})
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawerTab('finanzas')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeDrawerTab === 'finanzas'
                  ? 'bg-white text-indigo-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Finanzas & Pagos
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawerTab('campos')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                activeDrawerTab === 'campos'
                  ? 'bg-white text-indigo-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Campos Personalizados ({(selectedContact.campos_personalizados || []).length})
            </button>
          </div>

          {/* TAB 1: HISTORIAL DE OBRAS & COMPRAS */}
          {activeDrawerTab === 'historial' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Historial de Obras & Cotizaciones
                </h4>
                {onSelectContactoForQuote && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectContactoForQuote(selectedContact.id);
                    }}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Cotizar Nueva Obra</span>
                  </button>
                )}
              </div>

              {selectedContactOrders.length === 0 ? (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                  No posee obras o pedidos registrados actualmente.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {selectedContactOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-indigo-700 text-xs">
                            {ord.numero_orden}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold uppercase">
                            {ord.estado_logistico.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-900">
                          ${ord.total.toLocaleString('es-AR')}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{ord.direccion_obra}</span>
                      </div>

                      {(ord as any).items && (ord as any).items.length > 0 && (
                        <div className="bg-white p-2 rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                          {((ord as any).items as Array<{ambiente: string; tipo_cortina: string; tela_codigo: string; precio_total: number}>).map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-slate-600">
                              <span>• {item.ambiente}: {item.tipo_cortina.replace(/_/g, ' ')} ({item.tela_codigo})</span>
                              <span className="font-semibold text-slate-800">${item.precio_total.toLocaleString('es-AR')}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200">
                        <span className="text-slate-400">
                          {ord?.creado_at ? new Date(ord.creado_at).toLocaleDateString('es-AR') : 'Reciente'}
                        </span>
                        <span
                          className={`font-semibold ${
                            ord.saldo_pendiente === 0 ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {ord.saldo_pendiente === 0 ? '100% Saldado' : `Saldo Pendiente: $${(ord.saldo_pendiente || 0).toLocaleString('es-AR')}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: HISTORIAL DE PROCESOS & PIPELINE */}
          {activeDrawerTab === 'procesos' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Evolución de Procesos & Etapas
              </h4>

              {selectedContactOrders.length === 0 ? (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                  No hay procesos activos en el pipeline para este contacto.
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedContactOrders.map((ord) => (
                    <div key={ord.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-indigo-700">{ord.numero_orden}</span>
                        <span className="text-xs font-semibold text-slate-600">{ord.direccion_obra}</span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                        {[
                          { key: 'relevamiento', label: '1. Relevamiento' },
                          { key: 'presupuesto', label: '2. Presupuesto' },
                          { key: 'seña', label: '3. Seña Cobrada' },
                          { key: 'confeccion', label: '4. Confección' },
                          { key: 'qa', label: '5. Control Calidad' },
                          { key: 'logistica', label: '6. En Logística' },
                          { key: 'instalado', label: '7. Instalado' },
                          { key: 'saldado', label: '8. Saldado & Fin' },
                        ].map((step, sIdx) => {
                          return (
                            <div
                              key={sIdx}
                              className={`p-1.5 rounded text-center font-bold ${
                                ord.saldo_pendiente === 0
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : sIdx < 5
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {step.label}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REGISTRO DE COMUNICACIONES & CRM */}
          {activeDrawerTab === 'comunicaciones' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Log de Interacciones & CRM
                </h4>
                <button
                  type="button"
                  onClick={() => setIsLogComModalOpen(true)}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Registrar Comunicación</span>
                </button>
              </div>

              {isLogComModalOpen && (
                <form onSubmit={handleSaveCommunication} className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-950">
                      Nueva Interacción con el Contacto
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsLogComModalOpen(false)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        Canal / Tipo de Comunicación
                      </label>
                      <select
                        value={comTipo}
                        onChange={(e) => setComTipo(e.target.value as TipoRegistroComunicacion)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                      >
                        <option value="whatsapp">💬 WhatsApp</option>
                        <option value="llamada">📞 Llamada Telefónica</option>
                        <option value="email">✉️ Correo Electrónico</option>
                        <option value="visita_obra">📐 Visita / Medición en Obra</option>
                        <option value="reunion_showroom">🏬 Reunión en Showroom</option>
                        <option value="envio_presupuesto">📄 Envío de Presupuesto</option>
                        <option value="reclamo_garantia">🔧 Servicio Técnico / Garantía</option>
                        <option value="nota_interna">📝 Nota Interna CRM</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        Resultado de la Interacción
                      </label>
                      <select
                        value={comResultado}
                        onChange={(e) => setComResultado(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                      >
                        <option value="exitoso">Exitoso / Conforme</option>
                        <option value="pendiente_respuesta">Pendiente de Respuesta</option>
                        <option value="visita_agendada">Visita Agendada</option>
                        <option value="presupuesto_solicitado">Presupuesto Solicitado</option>
                        <option value="conformidad">Aprobado / Conforme</option>
                        <option value="en_proceso">En Proceso</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                      Resumen / Minuta de la Conversación *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={comResumen}
                      onChange={(e) => setComResumen(e.target.value)}
                      placeholder="Ej: Se comunicó para consultar fecha de instalación del motor Somfy..."
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                      Próxima Acción / Recordatorio
                    </label>
                    <input
                      type="text"
                      value={comProximaAccion}
                      onChange={(e) => setComProximaAccion(e.target.value)}
                      placeholder="Ej: Llamar el viernes para coordinar horario de colocación"
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsLogComModalOpen(false)}
                      className="px-3 py-1 bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Guardar Registro
                    </button>
                  </div>
                </form>
              )}

              {(!selectedContact.comunicaciones || selectedContact.comunicaciones.length === 0) ? (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                  No hay registros de comunicaciones cargados aún. Usá el botón "+ Registrar Comunicación" para asentar llamadas, WhatsApps o visitas.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {selectedContact.comunicaciones.map((com) => {
                    const info = getComInfo(com.tipo);
                    const ComIcon = info.icon;
                    return (
                      <div
                        key={com.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${info.color}`}>
                            <ComIcon className="w-3 h-3" />
                            <span>{info.label}</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(com.fecha).toLocaleString('es-AR', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })} • Por {com.operario_nombre}
                          </span>
                        </div>

                        <p className="text-xs text-slate-800 leading-relaxed font-medium">
                          {com.resumen}
                        </p>

                        {com.proxima_accion && (
                          <div className="text-[11px] text-amber-900 bg-amber-50 px-2 py-1 rounded border border-amber-200 flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>Próxima acción: {com.proxima_accion}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FINANZAS & PAGOS */}
          {activeDrawerTab === 'finanzas' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Movimientos de Caja & Transacciones
              </h4>

              {selectedContactTransactions.length === 0 ? (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                  No hay transacciones registradas en caja vinculadas a este contacto.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedContactTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800 block capitalize">
                          {tx.destino.replace(/_/g, ' ')} — {tx.medio_pago.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(tx.creado_at).toLocaleDateString('es-AR')} • {tx.medio_pago.toUpperCase()}
                          {tx.datos_comprobante?.notas && ` • ${tx.datos_comprobante.notas}`}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-emerald-700">
                        +${tx.monto.toLocaleString('es-AR')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: CAMPOS PERSONALIZADOS & DATOS COMPLETOS */}
          {activeDrawerTab === 'campos' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Datos Fundamentales Registrados
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Nombre Completo:</span>
                    <span className="font-bold text-slate-800">{selectedContact.nombre} {selectedContact.apellido || ''}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Teléfono Principal:</span>
                    <span className="font-mono font-bold text-slate-800">{selectedContact.telefono}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Dirección:</span>
                    <span className="font-bold text-slate-800">{selectedContact.direccion}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Localidad / Ciudad:</span>
                    <span className="font-bold text-slate-800">{selectedContact.ciudad || 'CABA'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">CUIT / CUIL:</span>
                    <span className="font-mono font-bold text-slate-800">{selectedContact.cuit_cuil || 'No informado'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email:</span>
                    <span className="font-bold text-slate-800 truncate block">{selectedContact.email}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                <span className="text-xs font-bold text-indigo-900 block">
                  + Agregar Campo Adicional a esta Ficha
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={drawerNewFieldKey}
                      onChange={(e) => setDrawerNewFieldKey(e.target.value)}
                      placeholder="Etiqueta (Ej: Horario de entrega)"
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={drawerNewFieldValue}
                      onChange={(e) => setDrawerNewFieldValue(e.target.value)}
                      placeholder="Valor (Ej: De 14 a 17hs)"
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddDrawerCustomField}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Atributos & Campos Dinámicos
                </h4>

                {(!selectedContact.campos_personalizados || selectedContact.campos_personalizados.length === 0) ? (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
                    No posee campos personalizados cargados aún.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {selectedContact.campos_personalizados.map((field) => (
                      <div
                        key={field.id}
                        className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs shadow-2xs"
                      >
                        <div>
                          <span className="font-bold text-slate-800 mr-2">{field.clave}:</span>
                          <span className="text-slate-600">{field.valor}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomField(field.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Bottom Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2 mt-6">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onEditContact) onEditContact(selectedContact);
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Editar Ficha Completa</span>
          </button>

          {selectedContact.telefono && (
            <a
              href={`https://wa.me/${selectedContact.telefono.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Enviar WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
