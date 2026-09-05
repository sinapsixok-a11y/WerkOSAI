/**
 * @license
 * WerkOS v1.8 - Panel de Gestión de Roles Múltiples, Permisos Granulares y Privacidad Financiera ($)
 * ERP Multitenant - Supabase RLS Matrix & Cost Obfuscation Controls
 */

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Users,
  Eye,
  EyeOff,
  DollarSign,
  Filter,
  Check,
  Lock,
  Plus,
  Trash2,
  Copy,
  CheckCheck,
  Terminal,
  Sparkles,
  Info,
  Shield,
  Smartphone,
  Save,
  RotateCcw,
  UserCheck,
  Layers,
  ChevronRight,
  Search,
  Key,
} from 'lucide-react';
import {
  PerfilUsuario,
  PermisoModulo,
  RolGranular,
  ModuloPermiso,
  AccionPermiso,
  MODULOS_DISPONIBLES,
  ROLES_METADATA,
  ALL_ACCIONES,
  buildDefaultPermissionsForRoles,
  generateSupabaseRlsSql,
} from '../../types/auth';
import { werkosStore } from '../../services/store';
import { UsuarioAuth } from '../../types/werkos';

export const UserPermissionsView: React.FC = () => {
  const [storeState, setStoreState] = useState(werkosStore.getState());
  const currentTenantId = werkosStore.getCurrentEmpresaId();

  // Filter users belonging to current tenant
  const tenantUsers: UsuarioAuth[] = useMemo(() => {
    return storeState.authUsers.filter(
      (u) => u.empresa_id === currentTenantId || u.rol === 'superadmin'
    );
  }, [storeState.authUsers, currentTenantId]);

  const [selectedUserId, setSelectedUserId] = useState<string>(
    tenantUsers[0]?.id || 'usr-owner-01'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // New user form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserCargo, setNewUserCargo] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRoles, setNewUserRoles] = useState<RolGranular[]>(['vendedor']);

  // Selected user normalized to PerfilUsuario
  const rawUser = tenantUsers.find((u) => u.id === selectedUserId) || tenantUsers[0];

  const selectedPerfil: PerfilUsuario = useMemo(() => {
    if (!rawUser) {
      return {
        id: 'usr-default',
        nombre: 'Usuario Demo',
        email: 'demo@werkos.app',
        roles: ['owner'],
        verMárgenesYCostos: true,
        verMargenesYCostos: true,
        filtrarSoloAsignados: false,
        permisos: buildDefaultPermissionsForRoles(['owner']),
        activo: true,
        empresa_id: currentTenantId,
      };
    }

    const roles: RolGranular[] =
      rawUser.roles && rawUser.roles.length > 0
        ? rawUser.roles
        : rawUser.rol === 'owner'
        ? ['owner']
        : rawUser.rol === 'vendedor'
        ? ['vendedor']
        : rawUser.rol === 'operario_campo'
        ? ['instalador']
        : ['gerente'];

    const verCostos =
      rawUser.verMárgenesYCostos !== undefined
        ? rawUser.verMárgenesYCostos
        : rawUser.verMargenesYCostos !== undefined
        ? rawUser.verMargenesYCostos
        : roles.includes('owner') || roles.includes('gerente');

    const filtrarAsignados =
      rawUser.filtrarSoloAsignados !== undefined
        ? rawUser.filtrarSoloAsignados
        : roles.includes('instalador') || roles.includes('medidor');

    const permisos: PermisoModulo[] =
      rawUser.permisos && rawUser.permisos.length > 0
        ? rawUser.permisos
        : buildDefaultPermissionsForRoles(roles);

    return {
      id: rawUser.id,
      nombre: rawUser.nombre,
      email: rawUser.email,
      roles,
      verMárgenesYCostos: verCostos,
      verMargenesYCostos: verCostos,
      filtrarSoloAsignados: filtrarAsignados,
      permisos,
      activo: rawUser.activo ?? true,
      avatar_color: rawUser.avatar_color || '#4f46e5',
      telefono: rawUser.telefono,
      cargo: rawUser.cargo,
      empresa_id: rawUser.empresa_id,
      empresa_nombre: rawUser.empresa_nombre,
      ultimo_login: rawUser.ultimo_login,
    };
  }, [rawUser, currentTenantId]);

  // Working state for active edits on selected user
  const [editablePerfil, setEditablePerfil] = useState<PerfilUsuario>(selectedPerfil);

  // Sync working state when selected user changes
  React.useEffect(() => {
    setEditablePerfil(selectedPerfil);
  }, [selectedPerfil]);

  const handleToggleRole = (rol: RolGranular) => {
    const currentRoles = [...editablePerfil.roles];
    const index = currentRoles.indexOf(rol);
    let newRoles: RolGranular[];

    if (index > -1) {
      // Don't allow empty roles array
      if (currentRoles.length === 1) return;
      newRoles = currentRoles.filter((r) => r !== rol);
    } else {
      newRoles = [...currentRoles, rol];
    }

    // Recalculate default financial privacy and permissions based on new roles
    const shouldSeeCosts = newRoles.includes('owner') || newRoles.includes('gerente');
    const shouldFilter =
      !newRoles.includes('owner') &&
      !newRoles.includes('gerente') &&
      (newRoles.includes('instalador') || newRoles.includes('medidor'));

    setEditablePerfil({
      ...editablePerfil,
      roles: newRoles,
      verMárgenesYCostos: shouldSeeCosts,
      verMargenesYCostos: shouldSeeCosts,
      filtrarSoloAsignados: shouldFilter,
      permisos: buildDefaultPermissionsForRoles(newRoles),
    });
  };

  const handleTogglePermission = (modulo: ModuloPermiso, accion: AccionPermiso) => {
    const currentPerms = [...editablePerfil.permisos];
    const modIndex = currentPerms.findIndex((p) => p.modulo === modulo);

    if (modIndex === -1) {
      currentPerms.push({ modulo, acciones: [accion] });
    } else {
      const existingAcciones = [...currentPerms[modIndex].acciones];
      const accIndex = existingAcciones.indexOf(accion);
      if (accIndex > -1) {
        existingAcciones.splice(accIndex, 1);
      } else {
        existingAcciones.push(accion);
      }
      currentPerms[modIndex] = { modulo, acciones: existingAcciones };
    }

    setEditablePerfil({
      ...editablePerfil,
      permisos: currentPerms,
    });
  };

  const handleApplyPresetPermissions = () => {
    setEditablePerfil({
      ...editablePerfil,
      permisos: buildDefaultPermissionsForRoles(editablePerfil.roles),
    });
  };

  const handleToggleAllPermissionsForModule = (modulo: ModuloPermiso) => {
    const currentPerms = [...editablePerfil.permisos];
    const modIndex = currentPerms.findIndex((p) => p.modulo === modulo);
    const existingAcciones = modIndex > -1 ? currentPerms[modIndex].acciones : [];

    const hasAll = ALL_ACCIONES.every((a) => existingAcciones.includes(a));
    const newAcciones: AccionPermiso[] = hasAll ? [] : [...ALL_ACCIONES];

    if (modIndex === -1) {
      currentPerms.push({ modulo, acciones: newAcciones });
    } else {
      currentPerms[modIndex] = { modulo, acciones: newAcciones };
    }

    setEditablePerfil({
      ...editablePerfil,
      permisos: currentPerms,
    });
  };

  const handleSaveUserPermissions = () => {
    werkosStore.updateUserPermissions(editablePerfil.id, {
      roles: editablePerfil.roles,
      verMárgenesYCostos: editablePerfil.verMárgenesYCostos,
      verMargenesYCostos: editablePerfil.verMárgenesYCostos,
      filtrarSoloAsignados: editablePerfil.filtrarSoloAsignados,
      permisos: editablePerfil.permisos,
      activo: editablePerfil.activo,
      cargo: editablePerfil.cargo,
      telefono: editablePerfil.telefono,
    });

    setStoreState(werkosStore.getState());
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3500);
  };

  const handleImpersonateUser = () => {
    werkosStore.switchUser(editablePerfil.id);
    setStoreState(werkosStore.getState());
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3500);
  };

  const handleCopySql = () => {
    const sql = generateSupabaseRlsSql(editablePerfil);
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const newId = `usr-${Date.now().toString().slice(-6)}`;
    const shouldSeeCosts = newUserRoles.includes('owner') || newUserRoles.includes('gerente');
    const shouldFilter =
      !newUserRoles.includes('owner') &&
      !newUserRoles.includes('gerente') &&
      (newUserRoles.includes('instalador') || newUserRoles.includes('medidor'));

    const newUser: UsuarioAuth = {
      id: newId,
      empresa_id: currentTenantId,
      empresa_nombre: werkosStore.getCurrentTenant()?.nombre_comercial,
      nombre: newUserName.trim(),
      email: newUserEmail.trim().toLowerCase(),
      cargo: newUserCargo.trim() || 'Colaborador',
      telefono: newUserPhone.trim() || '+54 9 11 0000-0000',
      rol: newUserRoles.includes('owner')
        ? 'owner'
        : newUserRoles.includes('vendedor')
        ? 'vendedor'
        : newUserRoles.includes('gerente')
        ? 'gerente'
        : 'operario_campo',
      roles: newUserRoles,
      verMárgenesYCostos: shouldSeeCosts,
      verMargenesYCostos: shouldSeeCosts,
      filtrarSoloAsignados: shouldFilter,
      permisos: buildDefaultPermissionsForRoles(newUserRoles),
      activo: true,
      avatar_color: '#3b82f6',
      ultimo_login: 'Nunca',
    };

    werkosStore.addUser(newUser);
    setStoreState(werkosStore.getState());
    setSelectedUserId(newId);
    setIsCreatingUser(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserCargo('');
    setNewUserPhone('');
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3500);
  };

  const filteredUsers = tenantUsers.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.nombre.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.cargo && u.cargo.toLowerCase().includes(q))
    );
  });

  const currentUser = werkosStore.getCurrentUser();
  const isSelectedActive = currentUser?.id === editablePerfil.id;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0 text-indigo-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-black text-slate-900 tracking-tight">
                  Matriz de Permisos, Roles Múltiples & Privacidad Financiera
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                  WerkOS v1.8 Security
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <Key className="w-3 h-3" />
                  Supabase RLS Ready
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
                Asigna roles combinados (ej: instalador + medidor), parametriza permisos por módulo y
                restringe la visibilidad de costos de compra de tela y márgenes de ganancia ($) para
                vendedores y cuadrillas de calle.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsCreatingUser(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Usuario</span>
            </button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in">
            <CheckCheck className="w-4 h-4 text-emerald-600" />
            <span>
              ¡Permisos y directivas de seguridad guardadas con éxito en el store de WerkOS!
            </span>
          </div>
        )}
      </div>

      {/* Main Grid: User Selector & Permissions Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Users Directory (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-600" />
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  Usuarios del Tenant ({tenantUsers.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {werkosStore.getCurrentTenant()?.nombre_comercial}
              </span>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, cargo o email..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            {/* Users List */}
            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {filteredUsers.map((u) => {
                const isSelected = u.id === selectedUserId;
                const isCurrentLogged = currentUser?.id === u.id;
                const roles = u.roles || [u.rol];
                const canSeeCosts = u.verMárgenesYCostos ?? u.verMargenesYCostos ?? false;

                return (
                  <div
                    key={u.id}
                    onClick={() => setSelectedUserId(u.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-300 shadow-2xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white shrink-0 shadow-2xs"
                          style={{ backgroundColor: u.avatar_color || '#4f46e5' }}
                        >
                          {u.nombre.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {u.nombre}
                            </span>
                            {isCurrentLogged && (
                              <span className="px-1.5 py-0.2 rounded text-[9.5px] font-extrabold bg-emerald-100 text-emerald-800 uppercase">
                                En uso
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 block truncate">
                            {u.email}
                          </span>
                        </div>
                      </div>

                      {canSeeCosts ? (
                        <span
                          className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] font-extrabold flex items-center gap-0.5 shrink-0"
                          title="Acceso total a costos y márgenes ($)"
                        >
                          <DollarSign className="w-3 h-3" />
                          <span>$ Full</span>
                        </span>
                      ) : (
                        <span
                          className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-extrabold flex items-center gap-0.5 shrink-0"
                          title="Costos ocultos - Solo precio venta"
                        >
                          <EyeOff className="w-3 h-3 text-slate-400" />
                          <span>$ Oculto</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-slate-100/80">
                      <div className="flex items-center gap-1 flex-wrap">
                        {roles.map((r) => (
                          <span
                            key={r}
                            className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-slate-100 text-slate-700 uppercase tracking-tight"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400 truncate font-medium">
                        {u.cargo || 'Operativo'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Impersonate / Test Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Simulador de Experiencia de Rol
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Activa la sesión instantánea con el usuario seleccionado para verificar cómo ve el ERP,
              el cotizador sin costos o la app móvil de campo.
            </p>
            <button
              type="button"
              onClick={handleImpersonateUser}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {isSelectedActive
                  ? 'Sesión Activa con este Perfil'
                  : `Probar ERP como "${editablePerfil.nombre}"`}
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Multi-Role Matrix & Privacy Controls (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* User Profile Summary Header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-2xs shrink-0"
                  style={{ backgroundColor: editablePerfil.avatar_color || '#4f46e5' }}
                >
                  {editablePerfil.nombre.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-slate-900">
                      {editablePerfil.nombre}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        editablePerfil.activo
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {editablePerfil.activo ? 'Activo' : 'Suspendido'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {editablePerfil.email} • {editablePerfil.cargo || 'Sin cargo definido'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveUserPermissions}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </div>

            {/* Multi-Role Selector Chips */}
            <div className="mt-4 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Roles Múltiples Asignados (Selección combinada):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(Object.keys(ROLES_METADATA) as RolGranular[]).map((rolKey) => {
                  const meta = ROLES_METADATA[rolKey];
                  const isAssigned = editablePerfil.roles.includes(rolKey);

                  return (
                    <button
                      key={rolKey}
                      type="button"
                      onClick={() => handleToggleRole(rolKey)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                        isAssigned
                          ? `${meta.bgBadge} ${meta.borderBadge} ring-2 ring-indigo-500/20 shadow-2xs`
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 opacity-70'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-xs block text-slate-900">
                          {meta.titulo}
                        </span>
                        <span className="text-[10.5px] text-slate-500 block leading-tight line-clamp-2 mt-0.5">
                          {meta.descripcion}
                        </span>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${
                          isAssigned
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isAssigned && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* HIGHLIGHTED FINANCIAL PRIVACY & ASSIGNMENT TOGGLES */}
            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Toggle 1: Financial Privacy ($) */}
              <div
                onClick={() =>
                  setEditablePerfil({
                    ...editablePerfil,
                    verMárgenesYCostos: !editablePerfil.verMárgenesYCostos,
                    verMargenesYCostos: !editablePerfil.verMárgenesYCostos,
                  })
                }
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  editablePerfil.verMárgenesYCostos
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : 'bg-amber-50/60 border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        editablePerfil.verMárgenesYCostos
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {editablePerfil.verMárgenesYCostos ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <span className="font-black text-xs text-slate-900 block">
                        Ver Márgenes y Costos de Compra ($)
                      </span>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                        {editablePerfil.verMárgenesYCostos
                          ? 'Visibilidad total de costos unitarios de tela, costo taller y utilidad %.'
                          : 'OCULTO: Solo renderiza Precio Venta Final. Costo telas y márgenes quedan bloqueados.'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={editablePerfil.verMárgenesYCostos}
                    onChange={() => {}}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer mt-0.5"
                  />
                </div>
              </div>

              {/* Toggle 2: Filter Assigned Only */}
              <div
                onClick={() =>
                  setEditablePerfil({
                    ...editablePerfil,
                    filtrarSoloAsignados: !editablePerfil.filtrarSoloAsignados,
                  })
                }
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  editablePerfil.filtrarSoloAsignados
                    ? 'bg-cyan-50/60 border-cyan-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        editablePerfil.filtrarSoloAsignados
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      <Filter className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-black text-xs text-slate-900 block">
                        Filtrar Solo Trabajos Asignados
                      </span>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                        {editablePerfil.filtrarSoloAsignados
                          ? 'ACTIVO: En listados de pedidos, visitas y obras solo ve lo asignado a él.'
                          : 'INACTIVO: Visión global de todos los vanos y pedidos del tenant.'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={editablePerfil.filtrarSoloAsignados}
                    onChange={() => {}}
                    className="w-4 h-4 accent-cyan-600 cursor-pointer mt-0.5"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Granular Module Permissions Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Matriz Granular de Permisos por Módulo</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Define las acciones permitidas (ver, crear, editar, eliminar) para cada área del negocio.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleApplyPresetPermissions}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  title="Restaura los permisos recomendados según los roles seleccionados arriba"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Permisos Recomendados por Rol</span>
                </button>
              </div>
            </div>

            {/* Table Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                    <th className="pb-3 font-extrabold text-slate-700">Módulo del ERP</th>
                    <th className="pb-3 text-center w-20">Ver</th>
                    <th className="pb-3 text-center w-20">Crear</th>
                    <th className="pb-3 text-center w-20">Editar</th>
                    <th className="pb-3 text-center w-20">Eliminar</th>
                    <th className="pb-3 text-right w-24">Acceso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MODULOS_DISPONIBLES.map((mod) => {
                    const modPerm = editablePerfil.permisos.find((p) => p.modulo === mod.modulo);
                    const activeAcciones = modPerm ? modPerm.acciones : [];
                    const hasAll = ALL_ACCIONES.every((a) => activeAcciones.includes(a));
                    const hasNone = activeAcciones.length === 0;

                    return (
                      <tr key={mod.modulo} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="font-bold text-slate-900 text-xs">{mod.nombre}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {mod.descripcion}
                          </div>
                        </td>

                        {ALL_ACCIONES.map((accion) => {
                          const isChecked = activeAcciones.includes(accion);
                          return (
                            <td key={accion} className="py-3 text-center">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleTogglePermission(mod.modulo, accion)}
                                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                              />
                            </td>
                          );
                        })}

                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleAllPermissionsForModule(mod.modulo)}
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-tight transition-colors cursor-pointer ${
                              hasAll
                                ? 'bg-emerald-100 text-emerald-800'
                                : hasNone
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {hasAll ? 'Total' : hasNone ? 'Bloqueado' : 'Parcial'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dynamic Supabase Row Level Security (RLS) Policy Viewer */}
          <div className="bg-slate-950 text-white rounded-2xl p-5 border border-slate-800 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <span>Generador Supabase RLS & PostgreSQL DDL</span>
                    <span className="px-1.5 py-0.2 rounded text-[9.5px] font-extrabold bg-emerald-950 text-emerald-400 border border-emerald-800">
                      Live Mirror
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Reglas de aislamiento generadas dinámicamente según los roles y flags seleccionados.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopySql}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors cursor-pointer border border-slate-700"
              >
                {copiedSql ? (
                  <>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar SQL</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 bg-slate-900/90 rounded-xl text-[11px] font-mono text-emerald-400/95 overflow-x-auto leading-relaxed border border-slate-800/80">
              {generateSupabaseRlsSql(editablePerfil)}
            </pre>
          </div>
        </div>
      </div>

      {/* Modal: Create New User */}
      {isCreatingUser && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-sm text-slate-900">
                  Dar de Alta Nuevo Usuario en {werkosStore.getCurrentTenant()?.nombre_comercial}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingUser(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewUser} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre Completo:
                </label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Ej: Sofía Benítez"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo Electrónico (Login):
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="sofia@lacasadelascortinas.com.ar"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cargo:</label>
                  <input
                    type="text"
                    value={newUserCargo}
                    onChange={(e) => setNewUserCargo(e.target.value)}
                    placeholder="Ej: Vendedora Showroom"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono:</label>
                  <input
                    type="text"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    placeholder="+54 9 11 2345-6789"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rol(es) Iniciales:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(ROLES_METADATA) as RolGranular[]).map((rolKey) => {
                    const isSelected = newUserRoles.includes(rolKey);
                    return (
                      <button
                        key={rolKey}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            if (newUserRoles.length > 1) {
                              setNewUserRoles(newUserRoles.filter((r) => r !== rolKey));
                            }
                          } else {
                            setNewUserRoles([...newUserRoles, rolKey]);
                          }
                        }}
                        className={`p-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {ROLES_METADATA[rolKey].titulo}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreatingUser(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
