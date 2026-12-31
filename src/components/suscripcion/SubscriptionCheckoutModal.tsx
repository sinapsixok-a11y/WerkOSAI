/**
 * @license
 * WerkOS v1.8 - Modal de Checkout y Facturación de Suscripciones SaaS
 * Integración con Pasarelas: Google Pay, Mercado Pago y Tarjetas (Stripe)
 */

import React, { useState } from 'react';
import {
  X,
  Check,
  ShieldCheck,
  CreditCard,
  Building2,
  Mail,
  Phone,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
  Radio,
  Zap,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { apiClient } from '../../services/apiClient';

interface SubscriptionCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlanId?: PlanTierId;
  onSuccessSubscription: (planId: PlanTierId) => void;
}

const PLAN_DATA: Record<PlanTierId, { name: string; usd: number; ars: number; subtitle: string }> = {
  starter: { name: 'Plan Starter', usd: 49, ars: 49000, subtitle: 'Cotizador, Pedidos & Taller' },
  pro: { name: 'Plan Pro', usd: 99, ars: 99000, subtitle: 'Pipeline, Stock, Nesting & Caja' },
  premium: { name: 'Plan Premium', usd: 199, ars: 199000, subtitle: 'Multi-Sucursal & Tracking Completo' },
  factory: { name: 'Plan Factory Enterprise', usd: 349, ars: 349000, subtitle: 'Multi-Planta & Distribución Mayorista' },
};

export const SubscriptionCheckoutModal: React.FC<SubscriptionCheckoutModalProps> = ({
  isOpen,
  onClose,
  initialPlanId = 'pro',
  onSuccessSubscription,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId>(initialPlanId);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS');
  const [paymentMethod, setPaymentMethod] = useState<'google_pay' | 'card' | 'mercadopago'>('mercadopago');

  // Form states
  const [empresaNombre, setEmpresaNombre] = useState('');
  const [cuitRut, setCuitRut] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string>('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentPlanInfo = PLAN_DATA[selectedPlan];
  const monthlyPrice = currency === 'ARS' ? currentPlanInfo.ars : currentPlanInfo.usd;
  const totalPrice = billingCycle === 'annual' ? monthlyPrice * 10 : monthlyPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setCheckoutError(null);

    try {
      const res = await apiClient.createSubscriptionCheckout(
        {
          planId: selectedPlan,
          billingCycle,
          email: email.trim() || undefined,
          paymentMethod,
        },
        werkosStore.getCurrentEmpresaId()
      );

      if (!res.success) {
        setIsLoading(false);
        setCheckoutError(res.error || 'No se pudo procesar la suscripción. Verificá tu sesión e intentá nuevamente.');
        return;
      }

      if (res.mode === 'mercadopago_redirect' && res.init_point) {
        window.location.href = res.init_point;
        return;
      }

      werkosStore.upgradeSubscriptionPlan(selectedPlan);
      setCheckoutMessage(
        res.message || `Tu cuenta quedó activa en el ${currentPlanInfo.name}.`
      );
      setIsLoading(false);
      setIsSuccess(true);

      setTimeout(() => {
        onSuccessSubscription(selectedPlan);
        onClose();
        setIsSuccess(false);
      }, 1500);
    } catch (err: any) {
      setIsLoading(false);
      setCheckoutError(err.message || 'Error de conexión al procesar la suscripción.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-900 to-indigo-950 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black">Activar Suscripción WerkOS</h3>
              <p className="text-xs text-slate-300">Checkout Seguro • 14 días de prueba sin cargo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {checkoutError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {checkoutError}
            </div>
          )}
          {isSuccess ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-black text-slate-900">¡Suscripción Activada!</h4>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {checkoutMessage || `Tu cuenta quedó activa en el ${currentPlanInfo.name}.`}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 1. Selección de Plan y Ciclo */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    1. Selecciona tu Plan
                  </label>
                  {/* Currency switcher */}
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-bold border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setCurrency('ARS')}
                      className={`px-2 py-0.5 rounded ${currency === 'ARS' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                    >
                      ARS ($)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency('USD')}
                      className={`px-2 py-0.5 rounded ${currency === 'USD' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                    >
                      USD ($)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(PLAN_DATA) as PlanTierId[]).map((planKey) => {
                    const plan = PLAN_DATA[planKey];
                    const isSelected = selectedPlan === planKey;
                    return (
                      <button
                        key={planKey}
                        type="button"
                        onClick={() => setSelectedPlan(planKey)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-black text-slate-900">{plan.name}</div>
                        <div className="text-xs font-mono font-bold text-indigo-700 mt-1">
                          {currency === 'ARS' ? `$${plan.ars.toLocaleString()}` : `$${plan.usd}`}/mes
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Ciclo Mensual vs Anual */}
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <span className="font-semibold text-slate-700">Frecuencia de Pago:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-xs border border-slate-200' : 'text-slate-500'
                      }`}
                    >
                      Mensual
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 ${
                        billingCycle === 'annual' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-emerald-700'
                      }`}
                    >
                      <span>Anual</span>
                      <span className="bg-emerald-200 text-emerald-900 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                        2 Meses Gratis
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Datos de la Cortinería / Empresa */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  2. Datos de la Empresa
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">Razón Social / Cortinería</span>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Ej: Cortinas & Deco SRL"
                        value={empresaNombre}
                        onChange={(e) => setEmpresaNombre(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">CUIT / Identificación Fiscal</span>
                    <input
                      type="text"
                      required
                      placeholder="30-71458923-8"
                      value={cuitRut}
                      onChange={(e) => setCuitRut(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 text-xs"
                    />
                  </div>

                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">Email del Administrador</span>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        placeholder="administracion@cortineria.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-700 block mb-1">WhatsApp / Teléfono</span>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        placeholder="+54 9 11 5555-0199"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:border-indigo-600 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Método de Pago (Con soporte Google Pay) */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  3. Pasarela de Pago
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('google_pay')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === 'google_pay'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-black text-xs text-slate-900 flex items-center gap-1">
                      <span className="text-blue-500">G</span>
                      <span className="text-red-500">o</span>
                      <span className="text-yellow-500">o</span>
                      <span className="text-blue-500">g</span>
                      <span className="text-green-500">l</span>
                      <span className="text-red-500">e</span>
                      <span className="font-bold text-slate-700 ml-0.5">Pay</span>
                    </div>
                    <span className="text-[10px] text-slate-500">1-Clic Seguro</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mercadopago')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === 'mercadopago'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-black text-xs text-sky-600">Mercado Pago</div>
                    <span className="text-[10px] text-slate-500">Débito / Crédito</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-slate-800">
                      <CreditCard className="w-3.5 h-3.5 text-slate-600" />
                      <span>Stripe Card</span>
                    </div>
                    <span className="text-[10px] text-slate-500">Visa / Master</span>
                  </button>
                </div>
              </div>

              {/* Total Summary */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Total a Facturar</span>
                  <span className="text-xl font-black font-mono text-emerald-400">
                    {currency === 'ARS' ? `$${totalPrice.toLocaleString()} ARS` : `$${totalPrice} USD`}
                  </span>
                  <span className="text-[11px] text-slate-300 block">
                    {billingCycle === 'annual' ? 'Facturación anual (12 meses al precio de 10)' : 'Facturación mensual'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Iniciar Prueba Gratuita</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" /> Cifrado Bancario 256-bit
                </span>
                <span>•</span>
                <span>Cancela en cualquier momento</span>
                <span>•</span>
                <span>Garantía de reembolso de 14 días</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
