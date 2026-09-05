import React, { useState } from 'react';
import {
  Sparkles,
  Lock,
  CheckCircle2,
  Zap,
  Bot,
  Receipt,
  FileText,
  ShieldCheck,
  Fuel,
  ArrowRight,
  X,
  CreditCard,
  MessageCircle,
} from 'lucide-react';
import { SubscriptionModule, TIERED_PLANS, SUBSCRIPTION_MODULES_CATALOG } from '../../types/subscription';
import { werkosStore } from '../../services/store';

interface UpgradePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredModule?: SubscriptionModule;
  featureName?: string;
  featureDescription?: string;
  onSuccessUpgrade?: () => void;
}

export const UpgradePlanModal: React.FC<UpgradePlanModalProps> = ({
  isOpen,
  onClose,
  requiredModule = 'bot_whatsapp_24_7',
  featureName,
  featureDescription,
  onSuccessUpgrade,
}) => {
  const [upgrading, setUpgrading] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'anual'>('mensual');

  if (!isOpen) return null;

  const currentPlan = werkosStore.getCurrentPlanType();
  const premiumPlan = TIERED_PLANS.premium;

  const featureDetail = SUBSCRIPTION_MODULES_CATALOG.find((m) => m.id === requiredModule);
  const displayTitle = featureName || featureDetail?.nombre || 'Módulo Exclusivo Plan Premium';
  const displayDesc =
    featureDescription ||
    featureDetail?.descripcion ||
    'Esta funcionalidad avanzada está disponible exclusivamente para clientes con Plan Fábrica Industrial (Premium).';

  const handleExecuteUpgrade = () => {
    setUpgrading(true);
    setTimeout(() => {
      werkosStore.upgradeCurrentTenantPlan('premium');
      setUpgrading(false);
      if (onSuccessUpgrade) {
        onSuccessUpgrade();
      }
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header con gradiente Premium */}
        <div className="relative p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Sparkles className="w-48 h-48 text-indigo-400" />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
              <Lock className="w-3.5 h-3.5" />
              Módulo Premium Requerido
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Tu plan actual: <strong className="text-white capitalize">{currentPlan}</strong>
            </span>
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-400 shrink-0" />
            Desbloquea {displayTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-xl">
            {displayDesc}
          </p>
        </div>

        {/* Cuerpo del Modal */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Tarjeta de Feature Highlight */}
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-indigo-600 text-white shadow-xs shrink-0 mt-0.5">
              {requiredModule === 'bot_whatsapp_24_7' ? (
                <Bot className="w-5 h-5" />
              ) : requiredModule === 'facturacion_campo' ? (
                <Receipt className="w-5 h-5" />
              ) : requiredModule === 'telemetria_avanzada' ? (
                <Fuel className="w-5 h-5" />
              ) : (
                <Zap className="w-5 h-5" />
              )}
            </div>
            <div>
              <h4 className="text-sm font-bold text-indigo-950">{displayTitle}</h4>
              <p className="text-xs text-indigo-800/90 mt-1 leading-normal">
                Automatiza tu operación, aumenta el ticket promedio con ventas cruzadas y acelera el flujo de caja cobrando en obra sin esperas.
              </p>
            </div>
          </div>

          {/* Selector de Ciclo Mensual / Anual */}
          <div className="flex items-center justify-between p-1.5 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle('mensual')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all ${
                billingCycle === 'mensual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Facturación Mensual
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('anual')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                billingCycle === 'anual'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Pago Anual (Ahorro 20%)</span>
              <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-emerald-100 text-emerald-800 rounded-sm">
                2 MESES OFF
              </span>
            </button>
          </div>

          {/* Resumen del Plan Premium */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-indigo-950 text-white shadow-lg border border-slate-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-extrabold tracking-wider uppercase bg-amber-400 text-slate-950">
                  {premiumPlan.badge}
                </span>
                <h3 className="text-xl font-black mt-2 text-white">{premiumPlan.nombre}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{premiumPlan.tagline}</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-white">
                  ${billingCycle === 'anual' ? premiumPlan.precio_anual_usd : premiumPlan.precio_mensual_usd}
                  <span className="text-xs font-normal text-slate-300"> USD/mes</span>
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  o ${(billingCycle === 'anual' ? premiumPlan.precio_anual_ars : premiumPlan.precio_mensual_ars).toLocaleString('es-AR')} ARS/mes
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800/80">
              <h5 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2.5">
                Todo lo que desbloqueas hoy:
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                {premiumPlan.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer con Acciones */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 text-center sm:text-left flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Garantía de activación instantánea sin interrupciones.</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleExecuteUpgrade}
              disabled={upgrading}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-black shadow-md shadow-indigo-200 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
            >
              {upgrading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Procesando Upgrade...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Activar Plan Premium Ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
