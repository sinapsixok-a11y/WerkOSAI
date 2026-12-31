/**
 * @license
 * WerkOS - Modo SuperAdmin (Backoffice de Plataforma)
 * Panel exclusivo para el dueño/fundador de WerkOS para gestión global de Tenants, MRR y Accesos
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Settings,
  AlertTriangle,
  Lock,
  Unlock,
  Sparkles,
  ArrowUpRight,
  ExternalLink,
  ChevronRight,
  Filter,
  ShieldCheck,
  FileText,
  X,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { EmpresaTenant, PlanTierId, EstadoSuscripcion } from '../../types/werkos';
import { PLANS_CATALOG } from '../../services/dbSeed';
import { werkosStore } from '../../services/store';

interface SuperAdminBackofficeProps {
  onSwitchTenant?: (empresaId: string) => void;
  onExitSuperAdmin: () => void;
}

export const SuperAdminBackoffice: React.FC<SuperAdminBackofficeProps> = ({
  onSwitchTenant,
  onExitSuperAdmin,
}) => {
  const [tenants, setTenants] = useState<EmpresaTenant[]>(werkosStore.getTenants());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | EstadoSuscripcion>('todos');
  const [planFilter, setPlanFilter] = useState<'todos' | PlanTierId>('todos');

  // Modal actions
  const [selectedTenant, setSelectedTenant] = useState<EmpresaTenant | null>(null);
  const [actionModal, setActionModal] = useState<'suspend' | 'change_plan' | 'extend_trial' | 'create_tenant' | 'view_summary' | null>(null);
  const [suspendMotivo, setSuspendMotivo] = useState('Falta de pago de suscripción mensual recurrente');
  const [newPlanSelection, setNewPlanSelection] = useState<PlanTierId>('pro');
  const [extraTrialDays, setExtraTrialDays] = useState<number>(14);

  // New tenant manual form
  const [newNombre, setNewNombre] = useState('');
  const [newCuit, setNewCuit] = useState('');
  const [newOwnerNombre, setNewOwnerNombre] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newPlan, setNewPlan] = useState<PlanTierId>('pro');

  const refreshData = () => {
    setTenants([...werkosStore.getTenants()]);
  };

  const metrics = werkosStore.getSuperAdminMetrics();

  // Filtered tenants
  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      t.nombre_comercial.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.owner_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.cuit.includes(searchQuery) ||
      t.ciudad.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'todos' || t.estado_suscripcion === statusFilter;
    const matchesPlan = planFilter === 'todos' || t.plan_tier === planFilter;

    return matchesSearch && matchesStatus && matchesPlan;
  });

  const handleConfirmSuspend = () => {
    if (!selectedTenant) return;
    werkosStore.suspendTenant(selectedTenant.id, suspendMotivo);
    refreshData();
    setActionModal(null);
    setSelectedTenant(null);
  };

  const handleConfirmReactivate = (tenant: EmpresaTenant) => {
    werkosStore.reactivateTenant(tenant.id);
    refreshData();
  };

  const handleConfirmExtendTrial = () => {
    if (!selectedTenant) return;
    werkosStore.extendTrial(selectedTenant.id, extraTrialDays);
    refreshData();
    setActionModal(null);
    setSelectedTenant(null);
  };

  const handleConfirmPlanChange = () => {
    if (!selectedTenant) return;
    werkosStore.changeTenantPlan(selectedTenant.id, newPlanSelection, selectedTenant.ciclo_facturacion || 'mensual');
    refreshData();
    setActionModal(null);
    setSelectedTenant(null);
  };

  const handleCreateTenantManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim() || !newOwnerEmail.trim()) return;

    werkosStore.registerNewTenant({
      nombre_comercial: newNombre.trim(),
      cuit: newCuit.trim() || '30-00000000-0',
      owner_nombre: newOwnerNombre.trim() || 'Administrador',
      owner_email: newOwnerEmail.trim().toLowerCase(),
      plan_tier: newPlan,
      ciudad: 'Buenos Aires',
    });

    refreshData();
    setActionModal(null);
    setNewNombre('');
    setNewOwnerEmail('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-8 font-sans">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">👑</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Modo SuperAdmin — Backoffice WerkOS
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Control maestro de instancias multitenant, facturación SaaS MRR y estados de acceso.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActionModal('create_tenant')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-lg shadow-amber-400/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Empresa</span>
          </button>

          <button
            type="button"
            onClick={onExitSuperAdmin}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Salir de SuperAdmin</span>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* SAAS METRICS 4 CARDS */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MRR */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>MRR (Monthly Recurring)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            ${metrics.mrr_usd.toLocaleString('es-AR')} USD
          </div>
          <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>ARR Proyectado: ${(metrics.arr_usd).toLocaleString('es-AR')} USD</span>
          </div>
        </div>

        {/* Active Companies */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Empresas Registradas</span>
            <Building2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {metrics.total_empresas} <span className="text-xs font-normal text-slate-500">cortinerías</span>
          </div>
          <div className="text-xs text-slate-400">
            <span className="text-emerald-400 font-bold">{metrics.empresas_activas} activas</span> •{' '}
            <span className="text-amber-400 font-bold">{metrics.empresas_trialing} en prueba</span>
          </div>
        </div>

        {/* Platform Orders Processed */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Pedidos en la Plataforma</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            +{metrics.total_pedidos_plataforma}
          </div>
          <div className="text-xs text-slate-400">
            Tráfico global procesado por WerkOS
          </div>
        </div>

        {/* Churn & Health */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Tasa de Churn & Suspendidas</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {metrics.churn_rate_pct}%
          </div>
          <div className="text-xs text-slate-400">
            {metrics.empresas_suspendidas > 0 ? (
              <span className="text-rose-400 font-bold">{metrics.empresas_suspendidas} suspendidas</span>
            ) : (
              <span className="text-emerald-400">0 suspensiones</span>
            )}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TENANT MANAGEMENT TABLE */}
      {/* ==================================================================== */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden space-y-4">
        {/* Table Toolbar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-white text-base">Directorio de Empresas (Tenants)</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {filteredTenants.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar empresa, CUIT o email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
            >
              <option value="todos">Todos los Estados</option>
              <option value="active">Activas</option>
              <option value="trialing">En Prueba (Trial)</option>
              <option value="suspended">Suspendidas</option>
            </select>

            {/* Plan Filter */}
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
            >
              <option value="todos">Todos los Planes</option>
              <option value="starter">Plan Starter</option>
              <option value="pro">Plan Pro</option>
              <option value="factory">Plan Premium / Fábrica</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Empresa / Taller</th>
                <th className="py-3 px-4">Dueño & Contacto</th>
                <th className="py-3 px-4">Plan Activo</th>
                <th className="py-3 px-4">Estado Suscripción</th>
                <th className="py-3 px-4">Próximo Cobro / Vencimiento</th>
                <th className="py-3 px-4">Límites & Uso</th>
                <th className="py-3 px-4 text-right">Acciones de Backoffice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredTenants.map((tenant) => {
                const plan = PLANS_CATALOG.find((p) => p.id === tenant.plan_tier);
                const isSuspended = !tenant.activo || tenant.estado_suscripcion === 'suspended';
                const isTrial = tenant.estado_suscripcion === 'trialing';

                return (
                  <tr
                    key={tenant.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isSuspended ? 'bg-rose-950/20' : ''
                    }`}
                  >
                    {/* Company */}
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-white text-sm">{tenant.nombre_comercial}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono">ID: {tenant.id}</span>
                        <span>•</span>
                        <span>CUIT: {tenant.cuit}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{tenant.ciudad}, {tenant.pais}</div>
                    </td>

                    {/* Owner */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-200">{tenant.owner_nombre}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{tenant.owner_email}</div>
                      <div className="text-[10px] text-slate-500">{tenant.telefono}</div>
                    </td>

                    {/* Plan */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded text-[11px]">
                        {plan?.nombre || tenant.plan_tier}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono mt-1">
                        ${plan?.precio_mensual_usd} USD/mes ({tenant.ciclo_facturacion})
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {isSuspended ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            <XCircle className="w-3 h-3" />
                            <span>SUSPENDIDO</span>
                          </span>
                          {tenant.motivo_suspension && (
                            <p className="text-[10px] text-rose-400/80 line-clamp-1">
                              {tenant.motivo_suspension}
                            </p>
                          )}
                        </div>
                      ) : isTrial ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          <Clock className="w-3 h-3" />
                          <span>EN PRUEBA ({tenant.dias_trial_restantes || 14} DÍAS)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <CheckCircle className="w-3 h-3" />
                          <span>ACTIVO</span>
                        </span>
                      )}
                    </td>

                    {/* Expiration */}
                    <td className="py-3.5 px-4 font-mono text-[11px]">
                      <div className="text-slate-300">
                        {new Date(tenant.proximo_cobro || tenant.fecha_registro).toLocaleDateString('es-AR')}
                      </div>
                      <div className="text-[10px] text-slate-500">{tenant.metodo_pago_resumen || 'Sin tarjeta'}</div>
                    </td>

                    {/* Limits */}
                    <td className="py-3.5 px-4 text-[11px] text-slate-400">
                      <div>Usuarios: <strong className="text-white">{tenant.limite_usuarios > 50 ? 'Ilimitados' : tenant.limite_usuarios}</strong></div>
                      <div>Vehículos GPS: <strong className="text-white">{tenant.limite_vehiculos}</strong></div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Account Summary (Privacy Safe) */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTenant(tenant);
                            setActionModal('view_summary');
                          }}
                          title="Ver Resumen de Cuenta SaaS (Protección de Privacidad)"
                          className="px-2.5 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3 h-3 text-indigo-400" />
                          <span>Resumen</span>
                        </button>

                        {/* Change Plan */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTenant(tenant);
                            setNewPlanSelection(tenant.plan_tier);
                            setActionModal('change_plan');
                          }}
                          title="Cambiar Plan de Suscripción"
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                        >
                          Plan
                        </button>

                        {/* Extend Trial */}
                        {isTrial && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTenant(tenant);
                              setActionModal('extend_trial');
                            }}
                            title="Extender Días de Prueba"
                            className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-bold cursor-pointer"
                          >
                            +14d
                          </button>
                        )}

                        {/* Suspend or Reactivate */}
                        {isSuspended ? (
                          <button
                            type="button"
                            onClick={() => handleConfirmReactivate(tenant)}
                            title="Reactivar acceso a la empresa"
                            className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Reactivar</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTenant(tenant);
                              setActionModal('suspend');
                            }}
                            title="Suspender acceso por falta de pago"
                            className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Suspender</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL: SUSPEND ACCESS */}
      {/* ==================================================================== */}
      {actionModal === 'suspend' && selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-bold text-white text-base">Suspender Acceso al ERP</h3>
            </div>

            <p className="text-xs text-slate-300">
              Estás a punto de bloquear el acceso a la empresa{' '}
              <strong className="text-white">{selectedTenant.nombre_comercial}</strong>. Ninguno de sus operarios o administradores podrá ingresar hasta que se regularice.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Motivo de la suspensión (visible al usuario):</label>
              <textarea
                rows={3}
                value={suspendMotivo}
                onChange={(e) => setSuspendMotivo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmSuspend}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30"
              >
                Confirmar Suspensión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: CHANGE PLAN */}
      {/* ==================================================================== */}
      {actionModal === 'change_plan' && selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <CreditCard className="w-6 h-6" />
              <h3 className="font-bold text-white text-base">Modificar Plan de Suscripción</h3>
            </div>

            <p className="text-xs text-slate-300">
              Empresa: <strong className="text-white">{selectedTenant.nombre_comercial}</strong>
            </p>

            <div className="space-y-2">
              {PLANS_CATALOG.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setNewPlanSelection(p.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                    newPlanSelection === p.id
                      ? 'bg-amber-500/10 border-amber-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div>
                    <div className="font-bold text-xs">{p.nombre}</div>
                    <div className="text-[10px] text-slate-500">${p.precio_mensual_usd} USD/mes</div>
                  </div>
                  {newPlanSelection === p.id && <CheckCircle className="w-4 h-4 text-amber-400" />}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPlanChange}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-lg"
              >
                Guardar Cambio de Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: EXTEND TRIAL */}
      {/* ==================================================================== */}
      {actionModal === 'extend_trial' && selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <Clock className="w-6 h-6" />
              <h3 className="font-bold text-white text-base">Extender Período de Prueba</h3>
            </div>

            <p className="text-xs text-slate-300">
              Añade días de cortesía para <strong className="text-white">{selectedTenant.nombre_comercial}</strong>.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Días adicionales de prueba gratis:</label>
              <div className="flex gap-2">
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setExtraTrialDays(d)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      extraTrialDays === d
                        ? 'bg-amber-400 text-black border-amber-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    +{d} Días
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmExtendTrial}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-lg"
              >
                Confirmar Extensión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: CREATE TENANT MANUAL */}
      {/* ==================================================================== */}
      {actionModal === 'create_tenant' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <Building2 className="w-6 h-6" />
              <h3 className="font-bold text-white text-base">Crear Nueva Empresa Manualmente</h3>
            </div>

            <form onSubmit={handleCreateTenantManual} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Nombre de la Empresa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Cortinas del Parque"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Email del Dueño *</label>
                <input
                  type="email"
                  required
                  placeholder="contacto@cortinas.com"
                  value={newOwnerEmail}
                  onChange={(e) => setNewOwnerEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Plan Inicial</label>
                <select
                  value={newPlan}
                  onChange={(e) => setNewPlan(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="starter">Plan Taller Starter ($49 USD)</option>
                  <option value="pro">Plan Pro ($99 USD)</option>
                  <option value="factory">Plan Fábrica Enterprise ($199 USD)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActionModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-lg"
                >
                  Crear & Provisionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: VIEW ACCOUNT SUMMARY (STRICT PRIVACY - NO PRIVATE DATA)       */}
      {/* ==================================================================== */}
      {actionModal === 'view_summary' && selectedTenant && (() => {
        const tenantPlan = PLANS_CATALOG.find((p) => p.id === selectedTenant.plan_tier);
        const facturas = werkosStore.getTenantFacturas(selectedTenant.id);
        const isSuspended = !selectedTenant.activo || selectedTenant.estado_suscripcion === 'suspended';
        const isTrial = selectedTenant.estado_suscripcion === 'trialing';

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center font-black">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-white text-base">
                        {selectedTenant.nombre_comercial}
                      </h3>
                      {isSuspended ? (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          Suspendida
                        </span>
                      ) : isTrial ? (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Prueba ({selectedTenant.dias_trial_restantes || 14} días)
                        </span>
                      ) : (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Activa
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                      ID Tenant: {selectedTenant.id} • CUIT: {selectedTenant.cuit}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActionModal(null);
                    setSelectedTenant(null);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Privacy Notice Banner */}
              <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-200 text-xs flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-white text-xs">
                    🛡️ Resumen Administrativo Protegido — Privacidad de Clientes Garantizada
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Por estrictas políticas de confidencialidad comercial y cumplimiento de protección de datos, el SuperAdmin únicamente tiene acceso al estado de cuenta SaaS, límites asignados e historial de cobros. Los contactos, clientes finales, pedidos, medidas, obras y finanzas de este taller se encuentran cifrados y aislados en su propio espacio de trabajo.
                  </p>
                </div>
              </div>

              {/* Account Data Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Datos de Contacto y Empresa */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Datos del Taller / Empresa</span>
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Titular / Owner:</span>
                      <span className="font-bold text-white">{selectedTenant.owner_nombre}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Email Administrativo:</span>
                      <span className="font-mono text-slate-300">{selectedTenant.owner_email}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Teléfono:</span>
                      <span className="text-slate-300">{selectedTenant.telefono || 'No registrado'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Ubicación:</span>
                      <span className="text-slate-300">{selectedTenant.ciudad}, {selectedTenant.pais}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Fecha de Alta:</span>
                      <span className="text-slate-300 font-mono">
                        {new Date(selectedTenant.fecha_registro).toLocaleDateString('es-AR')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Plan y Límites */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Suscripción SaaS & Cuota</span>
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Plan Actual:</span>
                      <span className="font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded text-[11px]">
                        {tenantPlan?.nombre || selectedTenant.plan_tier}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Precio Cuota:</span>
                      <span className="font-mono font-bold text-white">
                        ${tenantPlan?.precio_mensual_usd} USD ({selectedTenant.ciclo_facturacion || 'mensual'})
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Próximo Cobro:</span>
                      <span className="font-mono text-slate-300">
                        {new Date(selectedTenant.proximo_cobro || selectedTenant.fecha_registro).toLocaleDateString('es-AR')}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-500">Límite Usuarios:</span>
                      <span className="font-bold text-white">
                        {selectedTenant.limite_usuarios > 50 ? 'Ilimitados' : `${selectedTenant.limite_usuarios} usuarios`}
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Vehículos GPS:</span>
                      <span className="font-bold text-white">{selectedTenant.limite_vehiculos} unidades</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Facturas de la Suscripción SaaS emitidas */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Historial de Facturas de Suscripción SaaS (WerkOS)</span>
                  </h4>
                  <span className="text-[11px] font-mono text-slate-500">
                    {facturas.length} comprobante(s)
                  </span>
                </div>

                {facturas.length === 0 ? (
                  <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-center text-xs text-slate-500">
                    No se registran facturas de suscripción emitidas para este taller.
                  </div>
                ) : (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">N° Factura</th>
                          <th className="py-2.5 px-3">Fecha</th>
                          <th className="py-2.5 px-3">Importe</th>
                          <th className="py-2.5 px-3">Medio de Pago</th>
                          <th className="py-2.5 px-3 text-right">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {facturas.map((fac) => (
                          <tr key={fac.id} className="hover:bg-slate-800/30">
                            <td className="py-2 px-3 font-mono text-white font-bold">{fac.numero_factura}</td>
                            <td className="py-2 px-3 text-slate-400 font-mono">
                              {new Date(fac.fecha).toLocaleDateString('es-AR')}
                            </td>
                            <td className="py-2 px-3 font-mono text-emerald-400 font-bold">
                              ${fac.monto_usd} USD
                            </td>
                            <td className="py-2 px-3 text-slate-300 text-[11px]">{fac.metodo_pago}</td>
                            <td className="py-2 px-3 text-right">
                              {fac.estado === 'pagada' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>PAGADA</span>
                                </span>
                              ) : fac.estado === 'pendiente' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  <Clock className="w-3 h-3" />
                                  <span>PENDIENTE</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                  <XCircle className="w-3 h-3" />
                                  <span>FALLIDA</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewPlanSelection(selectedTenant.plan_tier);
                      setActionModal('change_plan');
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    Modificar Plan
                  </button>

                  {isSuspended ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleConfirmReactivate(selectedTenant);
                        setActionModal(null);
                        setSelectedTenant(null);
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 cursor-pointer"
                    >
                      Reactivar Cuenta
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActionModal('suspend')}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer"
                    >
                      Suspender Acceso
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActionModal(null);
                    setSelectedTenant(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black shadow-lg cursor-pointer"
                >
                  Cerrar Resumen
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
