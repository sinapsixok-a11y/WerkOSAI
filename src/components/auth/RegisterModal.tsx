/**
 * @license
 * WerkOS - Modal de Registro y Self-Service Onboarding en 3 Pasos
 * Crea automáticamente el Tenant con aislamiento estricto de empresa_id
 */

import React, { useState } from 'react';
import {
  Building2,
  User,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  X,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Lock,
} from 'lucide-react';
import { PlanTierId } from '../../types/werkos';
import { PLANS_CATALOG } from '../../services/dbSeed';
import { apiClient } from '../../services/apiClient';
import { werkosStore } from '../../services/store';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialPlanId?: PlanTierId;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialPlanId = 'pro',
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedPlan, setSelectedPlan] = useState<PlanTierId>(initialPlanId);

  // Step 1: Business details
  const [nombreTaller, setNombreTaller] = useState('');
  const [cuit, setCuit] = useState('');
  const [ciudad, setCiudad] = useState('Buenos Aires');
  const [telefono, setTelefono] = useState('');

  // Step 2: Owner details
  const [ownerNombre, setOwnerNombre] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (step === 1) {
      if (!nombreTaller.trim()) {
        setErrorMsg('Por favor ingresa el nombre de tu cortinería o taller');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!ownerNombre.trim() || !ownerEmail.trim()) {
        setErrorMsg('Por favor completa tu nombre y correo electrónico');
        return;
      }
      if (!ownerEmail.includes('@')) {
        setErrorMsg('Ingresa un correo electrónico válido');
        return;
      }
      if (!password || password.length < 6) {
        setErrorMsg('La contraseña debe tener al menos 6 caracteres');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await apiClient.register({
        nombre_comercial: nombreTaller.trim(),
        cuit: cuit.trim() || undefined,
        owner_nombre: ownerNombre.trim(),
        owner_email: ownerEmail.trim().toLowerCase(),
        password: password,
        plan_tier: selectedPlan,
        telefono: telefono.trim() || undefined,
        ciudad: ciudad.trim() || undefined,
      });

      setLoading(false);

      if (res.success && res.user) {
        if (res.token) {
          apiClient.setToken(res.token);
        }
        werkosStore.setCurrentUser(res.user);
        onSuccess();
      } else {
        setErrorMsg(res.error || 'Error al crear la cuenta del taller en el servidor');
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(err?.message || 'Error al crear la cuenta del taller');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-black font-black flex items-center justify-center text-lg shadow-md">
              W
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Crear Cuenta en WerkOS</h3>
              <p className="text-xs text-slate-400">14 días de prueba gratuita completa • Sin tarjeta</p>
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

        {/* Step Progress Bar */}
        <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 flex items-center justify-between text-xs font-semibold">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-amber-400' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
              1
            </span>
            <span>Tu Taller</span>
          </div>
          <div className="w-8 h-[1px] bg-slate-800" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-amber-400' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
              2
            </span>
            <span>Cuenta Dueño</span>
          </div>
          <div className="w-8 h-[1px] bg-slate-800" />
          <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-amber-400' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
              3
            </span>
            <span>Plan & Inicio</span>
          </div>
        </div>

        {/* Content Body */}
        <form onSubmit={handleNext} className="p-6 overflow-y-auto flex-1 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: BUSINESS DETAILS */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Nombre Comercial de la Cortinería / Taller *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Ej: Cortinas del Parque, Taller Roller Express"
                    value={nombreTaller}
                    onChange={(e) => setNombreTaller(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">CUIT / RUT / Identificación Fiscal</label>
                  <input
                    type="text"
                    placeholder="Ej: 30-71234567-8"
                    value={cuit}
                    onChange={(e) => setCuit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Ciudad / Provincia</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Ej: Buenos Aires, Rosario, Córdoba"
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Teléfono / WhatsApp de Contacto</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="tel"
                    placeholder="Ej: +54 9 11 5544-3322"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: OWNER ACCOUNT */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Nombre Completo del Dueño / Administrador *</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Ej: Maximiliano Rossi"
                    value={ownerNombre}
                    onChange={(e) => setOwnerNombre(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Correo Electrónico (Tu usuario de acceso) *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="maxi@tallerdecortinas.com"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Contraseña Segura *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PLAN SELECTION & CONFIRMATION */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <label className="text-xs font-bold text-slate-300 block">
                Selecciona el plan para tu prueba gratuita de 14 días:
              </label>

              <div className="space-y-2.5">
                {PLANS_CATALOG.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedPlan === plan.id
                        ? 'bg-amber-500/10 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm">{plan.nombre}</span>
                        {plan.destacado && (
                          <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-400 text-black">
                            Recomendado
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{plan.tagline}</p>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-amber-400">${plan.precio_mensual_usd} USD/m</div>
                      <span className="text-[10px] text-emerald-400">14 días $0 gratis</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Garantía de Aislamiento WerkOS</span>
                </div>
                <p>
                  Tu base de datos quedará estrictamente aislada bajo tu propio identificador de empresa con Row Level Security.
                </p>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Atrás</span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-amber-400 hover:bg-amber-300 text-black shadow-lg shadow-amber-400/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {loading ? (
                <span>Creando entorno...</span>
              ) : step === 3 ? (
                <>
                  <span>Acceder a mi Taller</span>
                  <Sparkles className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Siguiente</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
