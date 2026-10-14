/**
 * @license
 * WerkOS - Módulo de Suscripción & "Mi Plan"
 * Permite a la empresa visualizar su estado de facturación, límites y actualizar su plan
 */

import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle,
  Clock,
  Sparkles,
  Users,
  Navigation,
  FileText,
  Download,
  AlertTriangle,
  ArrowRight,
  X,
  ShieldCheck,
  Building2,
  Check,
  KeyRound,
  Copy,
  Trash2,
  Lock,
} from 'lucide-react';
import { PLANS_CATALOG } from '../../services/dbSeed';
import { PlanTierId } from '../../types/werkos';
import { werkosStore } from '../../services/store';

interface MiPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccountDeleted?: () => void;
}

export const MiPlanModal: React.FC<MiPlanModalProps> = ({ isOpen, onClose, onAccountDeleted }) => {
  const [tenant, setTenant] = useState(werkosStore.getCurrentTenant());
  const [facturas, setFacturas] = useState(werkosStore.getTenantFacturas());
  const [selectedPlanUpgrade, setSelectedPlanUpgrade] = useState<PlanTierId>(tenant.plan_tier);
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'anual'>('mensual');
  const [isUpgrading, setIsUpgrading] = useState<boolean>(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentPlan = PLANS_CATALOG.find((p) => p.id === tenant.plan_tier) || PLANS_CATALOG[1];
  const state = werkosStore.getState();
  const currentUsersCount = state.operarios.filter((o) => o.empresa_id === tenant.id).length || 1;
  const currentVehiclesCount = state.operarios.filter((o) => o.empresa_id === tenant.id && o.vehiculo_asignado).length || 1;
  const currentOrdersCount = state.pedidos.filter((p) => p.empresa_id === tenant.id).length;

  const handleConfirmUpgrade = () => {
    werkosStore.changeTenantPlan(tenant.id, selectedPlanUpgrade, billingCycle);
    const updatedTenant = werkosStore.getCurrentTenant();
    setTenant(updatedTenant);
    setFacturas(werkosStore.getTenantFacturas());
    setIsUpgrading(false);
    setPaymentSuccessMsg(`¡Suscripción actualizada exitosamente al ${PLANS_CATALOG.find((p) => p.id === selectedPlanUpgrade)?.nombre}!`);
    setTimeout(() => setPaymentSuccessMsg(''), 6000);
  };

  const handleCopySecureLink = () => {
    const link = werkosStore.getTenantSecureAccessLink(tenant.id);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleConfirmDeleteAccount = () => {
    if (confirmDeleteText !== 'BORRAR') return;
    setIsDeleting(true);
    setTimeout(() => {
      werkosStore.deleteTenantAccount(tenant.id, 'Baja y borrado definitivo de cuenta solicitado por el titular');
      setShowDeleteModal(false);
      setIsDeleting(false);
      onClose();
      if (onAccountDeleted) {
        onAccountDeleted();
      }
    }, 400);
  };

  const handleDownloadInvoice = (invoiceNumber: string) => {
    alert(`Descargando comprobante fiscal ${invoiceNumber}.pdf...`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-black font-black flex items-center justify-center text-lg shadow-md">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Mi Suscripción & Plan WerkOS</h3>
              <p className="text-xs text-slate-400">
                Empresa: <strong className="text-slate-200">{tenant.nombre_comercial}</strong> • CUIT {tenant.cuit}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {paymentSuccessMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{paymentSuccessMsg}</span>
            </div>
          )}

          {/* Current Plan Overview Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-bold text-slate-400">Plan Actual</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-black bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {currentPlan.nombre}
                  </span>
                </div>
                <div className="text-2xl font-black text-white mt-1">
                  ${currentPlan.precio_mensual_usd} USD <span className="text-xs font-normal text-slate-400">/ mes</span>
                </div>
              </div>

              {/* Status Badge */}
              <div>
                {tenant.estado_suscripcion === 'trialing' ? (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>PERÍODO DE PRUEBA ({tenant.dias_trial_restantes || 14} días restantes)</span>
                  </div>
                ) : tenant.estado_suscripcion === 'active' ? (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    <span>SUSCRIPCIÓN ACTIVA & AL DÍA</span>
                  </div>
                ) : (
                  <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>ACCESO SUSPENDIDO</span>
                  </div>
                )}
              </div>
            </div>

            {/* Limits and Usage Meters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    <span>Usuarios / Operarios</span>
                  </span>
                  <span className="font-mono font-bold text-white">
                    {currentUsersCount} / {tenant.limite_usuarios > 50 ? '∞' : tenant.limite_usuarios}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-400 rounded-full"
                    style={{ width: `${Math.min(100, (currentUsersCount / (tenant.limite_usuarios || 5)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Vehículos con GPS</span>
                  </span>
                  <span className="font-mono font-bold text-white">
                    {currentVehiclesCount} / {tenant.limite_vehiculos}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${Math.min(100, (currentVehiclesCount / (tenant.limite_vehiculos || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cotizaciones con IA</span>
                  </span>
                  <span className="font-mono font-bold text-amber-300">Ilimitadas</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full w-full" />
                </div>
              </div>
            </div>

            {/* Payment method summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
              <div>
                <span>Próximo cobro: </span>
                <strong className="text-white font-mono">
                  {new Date(tenant.proximo_cobro || Date.now()).toLocaleDateString('es-AR')}
                </strong>
                <span className="text-slate-500"> • {tenant.metodo_pago_resumen || 'Tarjeta Crédito'}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsUpgrading(!isUpgrading)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isUpgrading ? 'Ocultar Planes' : 'Actualizar / Cambiar Plan'}</span>
              </button>
            </div>
          </div>

          {/* Enlace Superseguro de Acceso al Workspace */}
          <div className="bg-slate-950 border border-indigo-500/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <span>Enlace Superseguro de Acceso al Workspace</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-bold">
                      Privado
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Por seguridad, el ingreso al taller está retirado de la web pública. Guarda este enlace privado en tus marcadores para acceder cuando quieras.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-indigo-300 truncate select-all">
                {werkosStore.getTenantSecureAccessLink(tenant.id)}
              </div>
              <button
                type="button"
                onClick={handleCopySecureLink}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-sm shadow-indigo-600/30"
                title="Copiar enlace secreto al portapapeles"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Enlace Secreto</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Upgrade / Change Plan Selector */}
          {isUpgrading && (
            <div className="bg-slate-950 border border-amber-500/30 rounded-2xl p-5 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-sm">Selecciona tu nuevo plan</h4>
                  <p className="text-xs text-slate-400">El cambio entra en vigencia de inmediato</p>
                </div>

                {/* Billing cycle toggle */}
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('mensual')}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      billingCycle === 'mensual' ? 'bg-amber-400 text-black' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    Mensual
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('anual')}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer flex items-center gap-1 ${
                      billingCycle === 'anual' ? 'bg-amber-400 text-black' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    <span>Anual</span>
                    <span className="text-[9px] bg-emerald-500 text-black px-1 rounded">-20%</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PLANS_CATALOG.map((plan) => {
                  const price = billingCycle === 'anual' ? plan.precio_anual_usd : plan.precio_mensual_usd;
                  const isSelected = selectedPlanUpgrade === plan.id;

                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanUpgrade(plan.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-400 text-white shadow-lg'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-white">{plan.nombre}</span>
                          {plan.destacado && (
                            <span className="text-[8px] uppercase font-bold px-1 bg-amber-400 text-black rounded">
                              Top
                            </span>
                          )}
                        </div>
                        <div className="text-base font-black text-amber-400">${price} USD/m</div>
                        <p className="text-[11px] text-slate-400">{plan.tagline}</p>
                      </div>

                      <div className="pt-3">
                        <div
                          className={`w-full py-1 rounded-lg text-center text-[11px] font-bold ${
                            isSelected ? 'bg-amber-400 text-black' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {isSelected ? '✓ Seleccionado' : 'Elegir'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUpgrading(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmUpgrade}
                  className="px-5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-lg shadow-amber-400/20 hover:from-amber-300 hover:to-amber-400 cursor-pointer"
                >
                  Confirmar y Pagar vía Stripe / Mercado Pago
                </button>
              </div>
            </div>
          )}

          {/* Billing & Invoices History Table */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Historial de Facturas de Suscripción</span>
            </h4>

            {facturas.length === 0 ? (
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 text-center text-xs text-slate-400">
                No hay facturas emitidas todavía. Tu cuenta se encuentra en período de prueba gratuito.
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3.5">N° Factura</th>
                      <th className="py-2.5 px-3.5">Fecha</th>
                      <th className="py-2.5 px-3.5">Monto USD / ARS</th>
                      <th className="py-2.5 px-3.5">Método de Pago</th>
                      <th className="py-2.5 px-3.5">Estado</th>
                      <th className="py-2.5 px-3.5 text-right">Comprobante</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {facturas.map((fac) => (
                      <tr key={fac.id} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-3.5 font-bold text-white">{fac.numero_factura}</td>
                        <td className="py-2.5 px-3.5 text-slate-300">
                          {new Date(fac.fecha).toLocaleDateString('es-AR')}
                        </td>
                        <td className="py-2.5 px-3.5 text-amber-300">
                          ${fac.monto_usd} USD (${fac.monto_ars.toLocaleString('es-AR')} ARS)
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-400 font-sans">{fac.metodo_pago}</td>
                        <td className="py-2.5 px-3.5 font-sans">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            PAGADA
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-right font-sans">
                          <button
                            type="button"
                            onClick={() => handleDownloadInvoice(fac.numero_factura)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Descargar PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Zona de Peligro / Baja de Cuenta y Cancelación */}
          <div className="bg-rose-950/20 border border-rose-900/40 rounded-2xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-rose-300 text-sm">Zona de Peligro: Baja o Borrar Cuenta</h4>
                  <p className="text-xs text-rose-200/70">
                    Cancela de inmediato la suscripción recurrente y elimina los datos del taller ({tenant.nombre_comercial}).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteText('');
                  setShowDeleteModal(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer shrink-0 shadow-md shadow-rose-950/50 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Dar de baja o borrar cuenta</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Submodal de Confirmación de Borrado Definitivo */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-rose-800/80 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-black text-white">¿Dar de baja y borrar cuenta definitivamente?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Estás a punto de cancelar tu suscripción y borrar la cuenta de <strong className="text-rose-400">{tenant.nombre_comercial}</strong>.
                Se eliminarán permanentemente tus pedidos, contactos, presupuestos y accesos de operarios. Esta acción <strong className="text-white">no se puede deshacer</strong>.
              </p>
            </div>

            <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
              <label className="text-xs font-bold text-slate-400 block">
                Para confirmar, escribe <span className="text-rose-400 font-mono font-black">BORRAR</span>:
              </label>
              <input
                type="text"
                value={confirmDeleteText}
                onChange={(e) => setConfirmDeleteText(e.target.value.toUpperCase())}
                placeholder="Escribe BORRAR"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                disabled={confirmDeleteText !== 'BORRAR' || isDeleting}
                className="flex-1 py-2.5 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:hover:bg-rose-600 text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-rose-900/40"
              >
                {isDeleting ? (
                  <span>Borrando cuenta...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmar Borrado</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
