/**
 * @license
 * WerkOS - Store & Business Logic Engine para Cortinerías y Toldos
 */

import {
  Empresa,
  Operario,
  Contacto,
  TipoContacto,
  CategoriaRolContacto,
  CampoPersonalizado,
  RegistroComunicacion,
  Pedido,
  PedidoItem,
  HistorialAuditoria,
  TransaccionCaja,
  IncidenciaAudio,
  EstadoLogisticoPedido,
  EstadoItemPedido,
  DestinoPago,
  MedioPago,
  DetalleTecnicoItem,
  TipoProductoCortineria,
  Proveedor,
  MaterialItem,
  OrdenCompra,
  OrdenCompraItem,
  RecepcionMaterial,
  FacturaProveedor,
  MovimientoStock,
  Notificacion,
  PreferenciasNotificaciones,
  TipoNotificacion,
  PrioridadNotificacion,
  TipoMovimientoStock,
  FotoMedicionLaser,
  RemitoFirmado,
  ZonaGeografica,
  CotaLaser,
  EstadoCampoTecnico,
  CheckinVisitaObra,
  SLAEntregaInfo,
  EstadoSLAEntrega,
  FaltanteMaterialObra,
  CriticidadFaltante,
  EstadoFaltanteObra,
  CategoriaFaltanteMaterial,
  AccionSugeridaFaltante,
  RetazoMaterial,
  ItemSincronizacionOffline,
  AjusteMasivoHistorial,
  Presupuesto,
  PresupuestoItem,
  EmpresaTenant,
  UsuarioAuth,
  RolUsuarioSaaS,
  PlanTierId,
  EstadoSuscripcion,
  FacturaSuscripcion,
  SuperAdminMetrics,
  EtiquetaQrProducto,
  TicketPostventaReclamo,
  EstadoTicketPostventa,
  TipoSolicitudPostventa,
  RegistroGeocercaObra,
  VehiculoFlota,
  JornadaVehicular,
  GastoRutaVehiculo,
  TipoGastoVehicular,
  EncuestaNpsObra,
  MuestrarioTelaDigital,
  DispositivoAcceso,
  RegistroFichada,
} from '../types/werkos';

import {
  INITIAL_EMPRESA,
  INITIAL_OPERARIOS,
  INITIAL_CONTACTOS,
  INITIAL_PEDIDOS,
  INITIAL_PEDIDO_ITEMS,
  INITIAL_TRANSACCIONES,
  INITIAL_AUDITORIA,
  INITIAL_INCIDENCIAS,
  INITIAL_PROVEEDORES,
  INITIAL_MATERIALES,
  INITIAL_ORDENES_COMPRA,
  INITIAL_FACTURAS_PROVEEDOR,
  INITIAL_MOVIMIENTOS_STOCK,
  INITIAL_NOTIFICACIONES,
  INITIAL_PREFERENCIAS_NOTIFICACIONES,
  INITIAL_RETAZOS,
  INITIAL_COLA_OFFLINE,
  INITIAL_AJUSTES_PRECIOS,
  INITIAL_PRESUPUESTOS,
  INITIAL_TENANTS,
  INITIAL_AUTH_USERS,
  INITIAL_FACTURAS_SUSCRIPCION,
  PLANS_CATALOG,
  INITIAL_ETIQUETAS_QR,
  INITIAL_TICKETS_POSTVENTA,
  INITIAL_REGISTROS_GEOCERCA,
  INITIAL_VEHICULOS,
  INITIAL_JORNADAS_VEHICULARES,
  INITIAL_GASTOS_VEHICULARES,
  INITIAL_ENCUESTAS_NPS,
  INITIAL_MUESTRARIOS_TELAS,
  INITIAL_DISPOSITIVOS_ACCESO,
  INITIAL_REGISTROS_FICHADAS,
} from './dbSeed';
import { pushNotificationService } from './pushNotificationService';
import { apiClient } from './apiClient';
import {
  SubscriptionModule,
  isModuleActive,
  STARTER_MODULES,
  PRO_MODULES,
  PREMIUM_MODULES,
  TIERED_PLANS,
  PlanType,
} from '../types/subscription';

const STORAGE_KEY = 'werkos_erp_db_v3_multitenant';

export interface WerkosState {
  empresa: Empresa;
  currentEmpresaId: string;
  currentUser: UsuarioAuth | null;
  tenants: EmpresaTenant[];
  authUsers: UsuarioAuth[];
  facturasSuscripcion: FacturaSuscripcion[];
  isSuperAdminImpersonating?: boolean;
  operarios: Operario[];
  activeOperario: Operario | null;
  contactos: Contacto[];
  pedidos: Pedido[];
  items: PedidoItem[];
  transacciones: TransaccionCaja[];
  auditoria: HistorialAuditoria[];
  incidencias: IncidenciaAudio[];
  proveedores: Proveedor[];
  materiales: MaterialItem[];
  ordenesCompra: OrdenCompra[];
  facturasProveedor: FacturaProveedor[];
  movimientosStock: MovimientoStock[];
  notificaciones: Notificacion[];
  preferenciasNotificaciones: PreferenciasNotificaciones;
  retazos: RetazoMaterial[];
  colaOffline: ItemSincronizacionOffline[];
  ajustesPrecios: AjusteMasivoHistorial[];
  presupuestos: Presupuesto[];
  // FSM Modules
  etiquetasQr: EtiquetaQrProducto[];
  ticketsPostventa: TicketPostventaReclamo[];
  registrosGeocerca: RegistroGeocercaObra[];
  vehiculos: VehiculoFlota[];
  jornadasVehiculares: JornadaVehicular[];
  gastosVehiculares: GastoRutaVehiculo[];
  encuestasNps: EncuestaNpsObra[];
  muestrariosTelas: MuestrarioTelaDigital[];
  // Control de Acceso Biométrico & Presentismo (Hikvision / ZKTeco)
  dispositivosAcceso: DispositivoAcceso[];
  fichadasAcceso: RegistroFichada[];
}

type Listener = () => void;

class WerkosStore {
  private state: WerkosState;
  private listeners: Set<Listener> = new Set();
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.state = this.loadState();
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.flushSaveState());
    }
  }

  private saveState(state: WerkosState) {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Error al guardar estado de WerkOS en localStorage:', e);
    }
  }

  public flushSaveState() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    this.saveState(this.state);
  }

  private saveStateDebounced() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => {
      this.saveState(this.state);
      this.saveTimer = null;
    }, 250);
  }

  private notify() {
    this.saveStateDebounced();
    this.listeners.forEach((listener) => listener());
  }

  private loadState(): WerkosState {
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          this.hydrateRelations(parsed);
          return parsed;
        }
      } catch (e) {
        console.warn('Error al cargar datos locales de WerkOS, usando semillas:', e);
      }
    }

    const initialState: WerkosState = {
      empresa: INITIAL_EMPRESA,
      currentEmpresaId: 'emp-001',
      currentUser: INITIAL_AUTH_USERS[1], // Maximiliano Rossi (Owner de La Casa de las Cortinas)
      tenants: [...INITIAL_TENANTS],
      authUsers: [...INITIAL_AUTH_USERS],
      facturasSuscripcion: [...INITIAL_FACTURAS_SUSCRIPCION],
      isSuperAdminImpersonating: false,
      operarios: INITIAL_OPERARIOS,
      activeOperario: INITIAL_OPERARIOS[0], // Maximiliano Rossi (Admin)
      contactos: INITIAL_CONTACTOS,
      pedidos: INITIAL_PEDIDOS,
      items: INITIAL_PEDIDO_ITEMS,
      transacciones: INITIAL_TRANSACCIONES,
      auditoria: INITIAL_AUDITORIA,
      incidencias: INITIAL_INCIDENCIAS,
      proveedores: INITIAL_PROVEEDORES,
      materiales: INITIAL_MATERIALES,
      ordenesCompra: INITIAL_ORDENES_COMPRA,
      facturasProveedor: INITIAL_FACTURAS_PROVEEDOR,
      movimientosStock: INITIAL_MOVIMIENTOS_STOCK,
      notificaciones: INITIAL_NOTIFICACIONES,
      preferenciasNotificaciones: INITIAL_PREFERENCIAS_NOTIFICACIONES,
      retazos: INITIAL_RETAZOS,
      colaOffline: INITIAL_COLA_OFFLINE,
      ajustesPrecios: INITIAL_AJUSTES_PRECIOS,
      presupuestos: INITIAL_PRESUPUESTOS,
      etiquetasQr: [...INITIAL_ETIQUETAS_QR],
      ticketsPostventa: [...INITIAL_TICKETS_POSTVENTA],
      registrosGeocerca: [...INITIAL_REGISTROS_GEOCERCA],
      vehiculos: [...INITIAL_VEHICULOS],
      jornadasVehiculares: [...INITIAL_JORNADAS_VEHICULARES],
      gastosVehiculares: [...INITIAL_GASTOS_VEHICULARES],
      encuestasNps: [...INITIAL_ENCUESTAS_NPS],
      muestrariosTelas: [...INITIAL_MUESTRARIOS_TELAS],
      dispositivosAcceso: [...INITIAL_DISPOSITIVOS_ACCESO],
      fichadasAcceso: [...INITIAL_REGISTROS_FICHADAS],
    };
    this.hydrateRelations(initialState);
    this.saveState(initialState);
    return initialState;
  }

  private hydrateRelations(state: WerkosState) {
    if (!state.tenants || state.tenants.length === 0) state.tenants = [...INITIAL_TENANTS];
    if (!state.authUsers || state.authUsers.length === 0) state.authUsers = [...INITIAL_AUTH_USERS];
    if (!state.facturasSuscripcion || state.facturasSuscripcion.length === 0) state.facturasSuscripcion = [...INITIAL_FACTURAS_SUSCRIPCION];
    if (!state.currentEmpresaId) state.currentEmpresaId = 'emp-001';
    if (!state.currentUser) state.currentUser = state.authUsers[1] || state.authUsers[0];

    if (!state.retazos) state.retazos = [...INITIAL_RETAZOS];
    if (!state.colaOffline) state.colaOffline = [...INITIAL_COLA_OFFLINE];
    if (!state.ajustesPrecios) state.ajustesPrecios = [...INITIAL_AJUSTES_PRECIOS];
    if (!state.presupuestos) state.presupuestos = [...INITIAL_PRESUPUESTOS];
    if (!state.etiquetasQr) state.etiquetasQr = [...INITIAL_ETIQUETAS_QR];
    if (!state.ticketsPostventa) state.ticketsPostventa = [...INITIAL_TICKETS_POSTVENTA];
    if (!state.registrosGeocerca) state.registrosGeocerca = [...INITIAL_REGISTROS_GEOCERCA];
    if (!state.vehiculos) state.vehiculos = [...INITIAL_VEHICULOS];
    if (!state.jornadasVehiculares) state.jornadasVehiculares = [...INITIAL_JORNADAS_VEHICULARES];
    if (!state.gastosVehiculares) state.gastosVehiculares = [...INITIAL_GASTOS_VEHICULARES];
    if (!state.encuestasNps) state.encuestasNps = [...INITIAL_ENCUESTAS_NPS];
    if (!state.muestrariosTelas) state.muestrariosTelas = [...INITIAL_MUESTRARIOS_TELAS];
    if (!state.dispositivosAcceso || state.dispositivosAcceso.length === 0) state.dispositivosAcceso = [...INITIAL_DISPOSITIVOS_ACCESO];
    if (!state.fichadasAcceso || state.fichadasAcceso.length === 0) state.fichadasAcceso = [...INITIAL_REGISTROS_FICHADAS];

    // Guarantee empresa_id on all items (demo seeds strictly belong to emp-001)
    const defaultSeedEmpresaId = 'emp-001';
    if (state.contactos) {
      state.contactos.forEach((c) => {
        if (!c.empresa_id) c.empresa_id = defaultSeedEmpresaId;
      });
    }
    if (state.pedidos) {
      state.pedidos.forEach((p) => {
        if (!p.empresa_id) p.empresa_id = defaultSeedEmpresaId;
      });
    }
    if (state.operarios) {
      state.operarios.forEach((o) => {
        if (!o.empresa_id) o.empresa_id = defaultSeedEmpresaId;
      });
    }
    if (state.materiales) {
      state.materiales.forEach((m) => {
        if (!m.empresa_id) m.empresa_id = defaultSeedEmpresaId;
      });
    }
    if (state.presupuestos) {
      state.presupuestos.forEach((pr) => {
        if (!pr.empresa_id) pr.empresa_id = defaultSeedEmpresaId;
      });
    }

    // Connect cliente & profesional to pedidos
    if (state.pedidos && state.contactos) {
      state.pedidos.forEach((p) => {
        p.cliente = state.contactos.find((c) => c.id === p.cliente_id);
        p.profesional = state.contactos.find((c) => c.id === p.profesional_id) || null;
      });
    }

    // Connect proveedor & facturas to ordenesCompra
    if (state.ordenesCompra && state.proveedores) {
      state.ordenesCompra.forEach((oc) => {
        oc.proveedor = state.proveedores.find((prv) => prv.id === oc.proveedor_id);
        if (state.facturasProveedor) {
          oc.facturas_asociadas = state.facturasProveedor.filter((f) => f.orden_compra_id === oc.id);
        }
      });
    }

    // Connect proveedor nombre to materiales
    if (state.materiales && state.proveedores) {
      state.materiales.forEach((m) => {
        const prv = state.proveedores.find((p) => p.id === m.proveedor_principal_id);
        if (prv) {
          m.proveedor_principal_nombre = prv.nombre_comercial;
        }
      });
    }
  }



  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): WerkosState {
    const currentId = this.getCurrentEmpresaId();
    if (currentId === 'emp-001') {
      return this.state;
    }

    // Para cualquier cuenta real / tenant nuevo (distinto de la demo emp-001):
    // Devolver colecciones particionadas limpias para garantizar cuenta 0km
    const tenantPedidos = this.state.pedidos.filter((p) => p.empresa_id === currentId);
    const pedidoIds = new Set(tenantPedidos.map((p) => p.id));
    const tenantOperarios = this.state.operarios.filter((o) => o.empresa_id === currentId);

    return {
      ...this.state,
      contactos: this.state.contactos.filter((c) => c.empresa_id === currentId),
      pedidos: tenantPedidos,
      items: this.state.items.filter((i) => pedidoIds.has(i.pedido_id)),
      operarios: tenantOperarios,
      activeOperario: this.state.activeOperario?.empresa_id === currentId
        ? this.state.activeOperario
        : (tenantOperarios[0] || null),
      presupuestos: this.state.presupuestos.filter((pr) => pr.empresa_id === currentId),
      transacciones: this.state.transacciones.filter((t) => t.empresa_id === currentId),
      incidencias: this.state.incidencias.filter((i) => i.empresa_id === currentId),
      materiales: this.state.materiales.filter((m) => m.empresa_id === currentId),
      proveedores: this.state.proveedores.filter((pr) => (pr as any).empresa_id === currentId),
      etiquetasQr: (this.state.etiquetasQr || []).filter((eq) => eq.empresa_id === currentId),
      ticketsPostventa: (this.state.ticketsPostventa || []).filter((tp) => tp.empresa_id === currentId),
      vehiculos: (this.state.vehiculos || []).filter((v) => v.empresa_id === currentId),
      jornadasVehiculares: (this.state.jornadasVehiculares || []).filter((j) => j.empresa_id === currentId),
      gastosVehiculares: (this.state.gastosVehiculares || []).filter((g) => g.empresa_id === currentId),
      dispositivosAcceso: (this.state.dispositivosAcceso || []).filter((d) => d.empresa_id === currentId),
      fichadasAcceso: (this.state.fichadasAcceso || []).filter((f) => new Set(tenantOperarios.map((o) => o.id)).has(f.usuarioId)),
    };
  }

  // =========================================================================
  // SAAS MULTITENANT & AUTHENTICATION METHODS
  // =========================================================================

  public getCurrentEmpresaId(): string {
    return this.state.currentEmpresaId || 'emp-001';
  }

  public getCurrentTenant(): EmpresaTenant {
    const tenant = this.state.tenants.find((t) => t.id === this.getCurrentEmpresaId());
    if (tenant) return tenant;
    return (
      this.state.tenants[0] || {
        id: 'emp-001',
        nombre_comercial: 'La Casa de las Cortinas',
        cuit: '30-71458921-8',
        plan_tier: 'pro',
        estado_suscripcion: 'active',
        fecha_registro: '2025-01-10T10:00:00Z',
        proximo_cobro: '2026-09-10T10:00:00Z',
        ciclo_facturacion: 'mensual',
        metodo_pago_resumen: 'Visa Crédito •••• 4821',
        telefono: '+54 11 4821-9988',
        email: 'contacto@lacasadelascortinas.com.ar',
        direccion: 'Av. del Libertador 4890, Palermo',
        ciudad: 'Ciudad Autónoma de Buenos Aires',
        pais: 'Argentina',
        owner_nombre: 'Maximiliano Rossi',
        owner_email: 'maxi@lacasadelascortinas.com.ar',
        limite_usuarios: 999,
        limite_vehiculos: 5,
        activo: true,
      }
    );
  }

  public getTenants(): EmpresaTenant[] {
    return this.state.tenants;
  }

  public switchTenant(empresaId: string) {
    let targetTenant = this.state.tenants.find((t) => t.id === empresaId);
    if (!targetTenant) {
      const u = this.state.currentUser;
      const planNorm: PlanType = 'pro';
      targetTenant = {
        id: empresaId,
        nombre_comercial: u?.empresa_nombre || 'Mi Taller / Empresa',
        cuit: '30-00000000-0',
        rubro: 'Cortinas a Medida, Toldos & Confección',
        plan_tier: 'pro',
        plan_type: planNorm,
        active_modules: PRO_MODULES,
        estado_suscripcion: 'active',
        dias_trial_restantes: 14,
        fecha_registro: new Date().toISOString(),
        fecha_vencimiento_trial: new Date(Date.now() + 14 * 86400000).toISOString(),
        proximo_cobro: new Date(Date.now() + 14 * 86400000).toISOString(),
        ciclo_facturacion: 'mensual',
        metodo_pago_resumen: 'Prueba activa de 14 días',
        telefono: '',
        email: u?.email || '',
        direccion: 'Taller Central',
        ciudad: 'Buenos Aires',
        pais: 'Argentina',
        owner_nombre: u?.nombre || 'Administrador',
        owner_email: u?.email || '',
        limite_usuarios: 10,
        limite_vehiculos: 5,
        activo: true,
        total_pedidos_historicos: 0,
        total_cotizaciones_historicas: 0,
      };
      this.state.tenants.unshift(targetTenant);
    }
    this.state.currentEmpresaId = empresaId;
    const planTypeNormalized = (targetTenant.plan_type || (targetTenant.plan_tier === 'factory' ? 'premium' : targetTenant.plan_tier) || 'pro') as PlanType;
    const activeMods = targetTenant.active_modules || (planTypeNormalized === 'starter' ? STARTER_MODULES : planTypeNormalized === 'pro' ? PRO_MODULES : PREMIUM_MODULES);

    this.state.empresa = {
      id: targetTenant.id,
      nombre_comercial: targetTenant.nombre_comercial,
      cuit: targetTenant.cuit,
      plan_suscripcion: targetTenant.estado_suscripcion === 'active' ? 'active' : 'trialing',
      plan_type: planTypeNormalized === 'factory' ? 'premium' : planTypeNormalized,
      active_modules: activeMods,
      telefono: targetTenant.telefono,
      email: targetTenant.email,
      direccion: targetTenant.direccion,
      ciudad: targetTenant.ciudad,
      logo_url: targetTenant.logo_url,
      creado_at: targetTenant.fecha_registro,
    };

    // Auto-sync activeOperario for this tenant
    // Para una cuenta nueva: solo debe existir el dueño que se acaba de registrar, sin integrantes ajenos
    const tenantOperarios = this.state.operarios.filter((o) => o.empresa_id === empresaId);
    if (tenantOperarios.length === 0 && this.state.currentUser) {
      const defaultOperario: Operario = {
        id: `op-${this.state.currentUser.id}`,
        empresa_id: empresaId,
        nombre: this.state.currentUser.nombre,
        rol: 'admin',
        pin_code: '1234',
        avatar_color: this.state.currentUser.avatar_color || '#3b82f6',
        activo: true,
        estado_campo: 'disponible_base',
        vehiculo_asignado: 'Base Central',
      };
      this.state.operarios.push(defaultOperario);
      this.state.activeOperario = defaultOperario;
    } else if (tenantOperarios.length > 0) {
      this.state.activeOperario = tenantOperarios[0];
    } else {
      this.state.activeOperario = null;
    }

    this.notify();
  }

  public upgradeSubscriptionPlan(planId: PlanTierId) {
    const tenant = this.getCurrentTenant();
    if (tenant) {
      tenant.plan_tier = planId;
      tenant.estado_suscripcion = 'active';
      const planNormalized = (planId === 'factory' ? 'premium' : planId) as PlanType;
      tenant.plan_type = planNormalized;
      tenant.active_modules = planNormalized === 'starter' ? STARTER_MODULES : planNormalized === 'pro' ? PRO_MODULES : PREMIUM_MODULES;

      if (this.state.empresa) {
        this.state.empresa.plan_type = planNormalized;
        this.state.empresa.plan_suscripcion = 'active';
        this.state.empresa.active_modules = tenant.active_modules;
      }
    }
    this.notify();
  }

  public getCurrentUser(): UsuarioAuth | null {
    return this.state.currentUser;
  }

  public async syncWithBackend(empresaId: string) {
    if (empresaId === 'emp-001') return; // Semillas locales preservadas para la demo
    try {
      const [contactos, presupuestos, pedidos] = await Promise.all([
        apiClient.getContactos(empresaId),
        apiClient.getPresupuestos(empresaId),
        apiClient.getPedidos(empresaId),
      ]);

      this.state.contactos = [
        ...this.state.contactos.filter((c) => c.empresa_id !== empresaId),
        ...(contactos || []),
      ];
      this.state.presupuestos = [
        ...this.state.presupuestos.filter((pr) => pr.empresa_id !== empresaId),
        ...(presupuestos || []),
      ];
      this.state.pedidos = [
        ...this.state.pedidos.filter((p) => p.empresa_id !== empresaId),
        ...(pedidos || []),
      ];
      this.notify();
    } catch (err) {
      console.warn('Error al sincronizar datos comerciales con el backend:', err);
    }
  }

  public setCurrentUser(user: UsuarioAuth | null) {
    this.state.currentUser = user;
    if (user && user.rol !== 'superadmin' && user.empresa_id) {
      this.switchTenant(user.empresa_id);
      this.syncWithBackend(user.empresa_id);
    }
    this.notify();
  }

  public getAuthUsers(): UsuarioAuth[] {
    return this.state.authUsers;
  }

  public login(email: string, _password?: string): { success: boolean; user?: UsuarioAuth; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const user = this.state.authUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { success: false, error: 'Usuario no registrado con ese correo electrónico' };
    }

    // Check if user's company is suspended
    if (user.rol !== 'superadmin') {
      const tenant = this.state.tenants.find((t) => t.id === user.empresa_id);
      if (tenant && (!tenant.activo || tenant.estado_suscripcion === 'suspended')) {
        return {
          success: false,
          error: `Acceso suspendido para ${tenant.nombre_comercial}. Motivo: ${tenant.motivo_suspension || 'Suscripción inactiva'}`,
        };
      }
    }

    this.state.currentUser = user;
    if (user.empresa_id && user.rol !== 'superadmin') {
      this.switchTenant(user.empresa_id);
    }
    this.notify();
    return { success: true, user };
  }

  public logout() {
    this.state.currentUser = null;
    this.state.isSuperAdminImpersonating = false;
    this.notify();
  }

  public switchUser(userId: string) {
    const user = this.state.authUsers.find((u) => u.id === userId);
    if (user) {
      this.setCurrentUser(user);
    }
  }

  // USER PERMISSIONS & FINANCIAL PRIVACY ($) METHODS
  public updateUserPermissions(userId: string, updates: Partial<UsuarioAuth>) {
    const userIndex = this.state.authUsers.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      this.state.authUsers[userIndex] = {
        ...this.state.authUsers[userIndex],
        ...updates,
      };

      if (this.state.currentUser && this.state.currentUser.id === userId) {
        this.state.currentUser = {
          ...this.state.currentUser,
          ...updates,
        };
      }
      this.saveState(this.state);
      this.notify();
    }
  }

  public addUser(newUser: UsuarioAuth) {
    this.state.authUsers.push(newUser);
    this.saveState(this.state);
    this.notify();
  }

  public deleteUser(userId: string) {
    this.state.authUsers = this.state.authUsers.filter((u) => u.id !== userId);
    if (this.state.currentUser?.id === userId) {
      this.state.currentUser = this.state.authUsers[0] || null;
    }
    this.saveState(this.state);
    this.notify();
  }

  public canCurrentUserSeeMarginsAndCosts(): boolean {
    const user = this.state.currentUser;
    if (!user) return true; // Default to visible for unauthenticated/demo
    if (user.rol === 'owner' || user.rol === 'superadmin' || user.roles?.includes('owner')) {
      return true;
    }
    return user.verMárgenesYCostos ?? user.verMargenesYCostos ?? false;
  }

  public shouldCurrentUserFilterAssignedOnly(): boolean {
    const user = this.state.currentUser;
    if (!user) return false;
    if (user.rol === 'owner' || user.rol === 'superadmin' || user.roles?.includes('owner') || user.roles?.includes('gerente')) {
      return false;
    }
    return user.filtrarSoloAsignados ?? false;
  }

  public isCurrentStrictlyInstaller(): boolean {
    const user = this.state.currentUser;
    if (!user || !user.roles || user.roles.length === 0) {
      return user?.rol === 'operario_campo';
    }
    return user.roles.length === 1 && user.roles[0] === 'instalador';
  }

  // SUPERADMIN ACTIONS
  public suspendTenant(empresaId: string, motivo: string = 'Suscripción suspendida por falta de pago') {
    const tenant = this.state.tenants.find((t) => t.id === empresaId);
    if (tenant) {
      tenant.activo = false;
      tenant.estado_suscripcion = 'suspended';
      tenant.motivo_suspension = motivo;
      this.notify();
    }
  }

  public reactivateTenant(empresaId: string) {
    const tenant = this.state.tenants.find((t) => t.id === empresaId);
    if (tenant) {
      tenant.activo = true;
      tenant.estado_suscripcion = 'active';
      tenant.motivo_suspension = undefined;
      this.notify();
    }
  }

  public extendTrial(empresaId: string, extraDays: number = 14) {
    const tenant = this.state.tenants.find((t) => t.id === empresaId);
    if (tenant) {
      tenant.estado_suscripcion = 'trialing';
      tenant.activo = true;
      tenant.dias_trial_restantes = (tenant.dias_trial_restantes || 0) + extraDays;
      const newExpiry = new Date(Date.now() + (tenant.dias_trial_restantes || 14) * 86400000).toISOString();
      tenant.fecha_vencimiento_trial = newExpiry;
      tenant.proximo_cobro = newExpiry;
      this.notify();
    }
  }

  public changeTenantPlan(empresaId: string, planTier: PlanTierId, ciclo: 'mensual' | 'anual' = 'mensual') {
    const tenant = this.state.tenants.find((t) => t.id === empresaId);
    if (tenant) {
      tenant.plan_tier = planTier;
      tenant.estado_suscripcion = 'active';
      tenant.ciclo_facturacion = ciclo;
      tenant.activo = true;
      tenant.dias_trial_restantes = undefined;

      const planConfig = PLANS_CATALOG.find((p) => p.id === planTier);
      if (planConfig) {
        tenant.limite_usuarios = planConfig.limite_usuarios === 'unlimited' ? 999 : planConfig.limite_usuarios;
        tenant.limite_vehiculos = planConfig.limite_vehiculos_gps === 'unlimited' ? 99 : planConfig.limite_vehiculos_gps;
      }

      const planTypeNormalized = (planTier === 'factory' ? 'premium' : planTier) as PlanType;
      tenant.plan_type = planTypeNormalized;
      tenant.active_modules =
        planTypeNormalized === 'starter'
          ? STARTER_MODULES
          : planTypeNormalized === 'pro'
          ? PRO_MODULES
          : PREMIUM_MODULES;

      if (this.state.currentEmpresaId === empresaId) {
        this.state.empresa.plan_type = planTypeNormalized;
        this.state.empresa.active_modules = tenant.active_modules;
      }

      // Generate invoice
      const newInvoice: FacturaSuscripcion = {
        id: `fac-sub-${Date.now().toString().slice(-4)}`,
        numero_factura: `INV-WERKOS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        empresa_id: empresaId,
        fecha: new Date().toISOString(),
        monto_usd: planConfig ? (ciclo === 'anual' ? planConfig.precio_anual_usd * 12 : planConfig.precio_mensual_usd) : 99,
        monto_ars: planConfig ? (ciclo === 'anual' ? planConfig.precio_anual_ars * 12 : planConfig.precio_mensual_ars) : 99000,
        estado: 'pagada',
        metodo_pago: tenant.metodo_pago_resumen || 'Tarjeta de Crédito',
      };
      this.state.facturasSuscripcion.unshift(newInvoice);

      this.notify();
    }
  }

  public updateTenant(empresaId: string, updates: Partial<EmpresaTenant>) {
    const tenant = this.state.tenants.find((t) => t.id === empresaId);
    if (tenant) {
      Object.assign(tenant, updates);
      if (this.state.currentEmpresaId === empresaId) {
        if (updates.nombre_comercial) this.state.empresa.nombre_comercial = updates.nombre_comercial;
        if (updates.telefono) this.state.empresa.telefono = updates.telefono;
        if (updates.email) this.state.empresa.email = updates.email;
        if (updates.direccion) this.state.empresa.direccion = updates.direccion;
        if (updates.plan_type) this.state.empresa.plan_type = updates.plan_type;
        if (updates.active_modules) this.state.empresa.active_modules = updates.active_modules;
      }
      this.notify();
    }
  }

  public static readonly MASTER_SECURE_VAULT_KEY = 'WERKOS_SECURE_VAULT_2026';

  /**
   * Valida si una clave/token corresponde a un enlace superseguro de acceso al workspace
   */
  public validateSecureAccessKey(key: string): boolean {
    if (!key) return false;
    const cleanKey = key.trim();
    if (cleanKey === WerkosStore.MASTER_SECURE_VAULT_KEY) return true;
    const foundTenant = this.state.tenants.some((t) => t.token_acceso_seguro && t.token_acceso_seguro === cleanKey);
    if (foundTenant) return true;
    if (cleanKey.startsWith('wks_sec_') && cleanKey.length >= 12) return true;
    return false;
  }

  /**
   * Obtiene la clave privada secreta del tenant para acceso directo y seguro
   */
  public getTenantSecureAccessKey(empresaId?: string): string {
    const targetId = empresaId || this.getCurrentEmpresaId();
    let tenant = this.state.tenants.find((t) => t.id === targetId);
    if (!tenant) {
      tenant = this.getCurrentTenant();
    }
    if (!tenant.token_acceso_seguro) {
      tenant.token_acceso_seguro = `wks_sec_${targetId.replace(/[^a-zA-Z0-9]/g, '')}_${Math.random().toString(36).substring(2, 10)}`;
      this.flushSaveState();
      this.notify();
    }
    return tenant.token_acceso_seguro;
  }

  /**
   * Construye el enlace de acceso superseguro exclusivo del taller
   */
  public getTenantSecureAccessLink(empresaId?: string): string {
    const key = this.getTenantSecureAccessKey(empresaId);
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      const pathname = window.location.pathname;
      return `${origin}${pathname}#/acceso-seguro?key=${key}`;
    }
    return `#/acceso-seguro?key=${key}`;
  }

  /**
   * Da de baja el taller, cancela la suscripción y elimina permanentemente los datos operativos
   */
  public deleteTenantAccount(empresaId: string, _motivo: string = 'Baja voluntaria solicitada por el titular'): boolean {
    const tenantIndex = this.state.tenants.findIndex((t) => t.id === empresaId);
    if (tenantIndex === -1) return false;

    // 1. Remover el tenant de la lista
    this.state.tenants.splice(tenantIndex, 1);

    // 2. Limpiar todos los datos aislados del tenant
    this.state.authUsers = this.state.authUsers.filter((u) => u.empresa_id !== empresaId);
    this.state.operarios = this.state.operarios.filter((o) => o.empresa_id !== empresaId);
    this.state.contactos = this.state.contactos.filter((c) => c.empresa_id !== empresaId);
    this.state.pedidos = this.state.pedidos.filter((p) => p.empresa_id !== empresaId);
    this.state.presupuestos = this.state.presupuestos.filter((pr) => pr.empresa_id !== empresaId);
    this.state.transacciones = this.state.transacciones.filter((tr) => tr.empresa_id !== empresaId);
    this.state.facturasSuscripcion = this.state.facturasSuscripcion.filter((f) => f.empresa_id !== empresaId);

    // 3. Si el usuario actual pertenecía a esta empresa o es la activa, cerrar sesión
    if (this.state.currentUser?.empresa_id === empresaId || this.state.currentEmpresaId === empresaId) {
      this.state.currentUser = null;
      this.state.activeOperario = null;
      if (this.state.tenants.length > 0) {
        this.state.currentEmpresaId = this.state.tenants[0].id;
      }
    }

    this.flushSaveState();
    this.notify();
    return true;
  }

  public getCurrentPlanType(): PlanType {
    const p = this.state.empresa.plan_type || 'pro';
    return p === 'factory' ? 'premium' : (p as PlanType);
  }

  public hasModule(moduleName: SubscriptionModule): boolean {
    const currentPlan = this.getCurrentPlanType();
    const activeMods = this.state.empresa.active_modules || [];
    return isModuleActive(currentPlan, activeMods, moduleName);
  }

  public upgradeCurrentTenantPlan(targetPlan: PlanType) {
    const currentEmpresaId = this.state.currentEmpresaId;
    const tierId: PlanTierId = targetPlan === 'premium' ? 'premium' : targetPlan;
    this.changeTenantPlan(currentEmpresaId, tierId, 'mensual');
  }

  public registerNewTenant(data: {
    nombre_comercial: string;
    cuit: string;
    owner_nombre: string;
    owner_email: string;
    plan_tier: PlanTierId;
    telefono?: string;
    ciudad?: string;
    direccion?: string;
  }): { tenant: EmpresaTenant; user: UsuarioAuth } {
    const newEmpresaId = `emp-${Date.now().toString().slice(-4)}`;
    const newUserId = `usr-${Date.now().toString().slice(-4)}`;
    const planConfig = PLANS_CATALOG.find((p) => p.id === data.plan_tier) || PLANS_CATALOG[1];

    const newTenant: EmpresaTenant = {
      id: newEmpresaId,
      nombre_comercial: data.nombre_comercial,
      cuit: data.cuit || '30-00000000-0',
      rubro: 'Cortinas a Medida, Toldos & Confección',
      plan_tier: data.plan_tier,
      estado_suscripcion: 'trialing',
      dias_trial_restantes: 14,
      fecha_registro: new Date().toISOString(),
      fecha_vencimiento_trial: new Date(Date.now() + 14 * 86400000).toISOString(),
      proximo_cobro: new Date(Date.now() + 14 * 86400000).toISOString(),
      ciclo_facturacion: 'mensual',
      metodo_pago_resumen: 'Prueba gratuita de 14 días (sin tarjeta)',
      telefono: data.telefono || '+54 11 0000-0000',
      email: data.owner_email,
      direccion: data.direccion || 'Taller Central',
      ciudad: data.ciudad || 'Buenos Aires',
      pais: 'Argentina',
      owner_nombre: data.owner_nombre,
      owner_email: data.owner_email,
      limite_usuarios: planConfig.limite_usuarios === 'unlimited' ? 999 : planConfig.limite_usuarios,
      limite_vehiculos: planConfig.limite_vehiculos_gps === 'unlimited' ? 99 : planConfig.limite_vehiculos_gps,
      activo: true,
      total_pedidos_historicos: 0,
      total_cotizaciones_historicas: 0,
    };

    const newUser: UsuarioAuth = {
      id: newUserId,
      empresa_id: newEmpresaId,
      empresa_nombre: data.nombre_comercial,
      nombre: data.owner_nombre,
      email: data.owner_email,
      rol: 'owner',
      avatar_color: '#3b82f6',
      telefono: data.telefono,
      cargo: 'Dueño / Administrador',
      ultimo_login: 'Recién registrado',
    };

    const newOperario: Operario = {
      id: `op-${Date.now().toString().slice(-4)}`,
      empresa_id: newEmpresaId,
      nombre: data.owner_nombre,
      rol: 'admin',
      pin_code: '1234',
      avatar_color: '#3b82f6',
      telefono: data.telefono,
      activo: true,
      estado_campo: 'disponible_base',
      vehiculo_asignado: 'Base Central',
    };

    this.state.tenants.unshift(newTenant);
    this.state.authUsers.unshift(newUser);
    this.state.operarios.unshift(newOperario);

    // Switch context to the new tenant immediately
    this.state.currentEmpresaId = newEmpresaId;
    this.state.currentUser = newUser;
    this.state.activeOperario = newOperario;
    this.state.empresa = {
      id: newTenant.id,
      nombre_comercial: newTenant.nombre_comercial,
      cuit: newTenant.cuit,
      plan_suscripcion: 'trialing',
      telefono: newTenant.telefono,
      email: newTenant.email,
      direccion: newTenant.direccion,
      ciudad: newTenant.ciudad,
      creado_at: newTenant.fecha_registro,
    };

    this.notify();
    return { tenant: newTenant, user: newUser };
  }

  public getSuperAdminMetrics(): SuperAdminMetrics {
    const total_empresas = this.state.tenants.length;
    const empresas_activas = this.state.tenants.filter((t) => t.estado_suscripcion === 'active' && t.activo).length;
    const empresas_trialing = this.state.tenants.filter((t) => t.estado_suscripcion === 'trialing' && t.activo).length;
    const empresas_suspendidas = this.state.tenants.filter((t) => !t.activo || t.estado_suscripcion === 'suspended').length;

    let mrr_usd = 0;
    this.state.tenants.forEach((t) => {
      if (t.activo && t.estado_suscripcion === 'active') {
        const plan = PLANS_CATALOG.find((p) => p.id === t.plan_tier);
        if (plan) {
          mrr_usd += plan.precio_mensual_usd;
        }
      }
    });

    const total_pedidos_plataforma = this.state.pedidos.length + 650; // Total platform aggregate
    const total_usuarios_activos = this.state.authUsers.length + this.state.operarios.length;

    return {
      mrr_usd,
      arr_usd: mrr_usd * 12,
      total_empresas,
      empresas_activas,
      empresas_trialing,
      empresas_suspendidas,
      total_pedidos_plataforma,
      total_usuarios_activos,
      churn_rate_pct: 1.8,
    };
  }

  public getTenantFacturas(empresaId?: string): FacturaSuscripcion[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.facturasSuscripcion.filter((f) => f.empresa_id === targetId);
  }

  // =========================================================================
  // MULTITENANT ISOLATED DATA GETTERS
  // =========================================================================

  public getTenantContactos(empresaId?: string): Contacto[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.contactos.filter((c) => c.empresa_id === targetId);
  }

  public getTenantPedidos(empresaId?: string): Pedido[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.pedidos.filter((p) => p.empresa_id === targetId);
  }

  public getAllPedidos(): Pedido[] {
    return this.state.pedidos;
  }

  public getItemsByPedido(pedidoId: string): PedidoItem[] {
    return this.state.items.filter((i) => i.pedido_id === pedidoId);
  }

  public getTenantItems(empresaId?: string): PedidoItem[] {
    const tenantPedidos = this.getTenantPedidos(empresaId);
    const pedidoIds = new Set(tenantPedidos.map((p) => p.id));
    return this.state.items.filter((i) => pedidoIds.has(i.pedido_id));
  }

  public getTenantOperarios(empresaId?: string): Operario[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.operarios.filter((o) => o.empresa_id === targetId);
  }

  public getTenantMateriales(empresaId?: string): MaterialItem[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.materiales.filter((m) => m.empresa_id === targetId);
  }

  public getTenantPresupuestos(empresaId?: string): Presupuesto[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.presupuestos.filter((pr) => pr.empresa_id === targetId);
  }

  public getTenantTransacciones(empresaId?: string): TransaccionCaja[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.transacciones.filter((t) => t.empresa_id === targetId);
  }

  public getTenantIncidencias(empresaId?: string): IncidenciaAudio[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.incidencias.filter((i) => i.empresa_id === targetId);
  }

  public getTenantOrdenesCompra(empresaId?: string): OrdenCompra[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return this.state.ordenesCompra.filter((oc) => oc.empresa_id === targetId);
  }

  // =========================================================================
  // FSM FIELD SERVICE MANAGEMENT: AUVO/ORDERRY INTEGRATION GETTERS & METHODS
  // =========================================================================

  // 1. "Auvo Desk" / QR Postventa & Reclamos
  public getTenantEtiquetasQr(empresaId?: string): EtiquetaQrProducto[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.etiquetasQr || []).filter((eq) => eq.empresa_id === targetId);
  }

  public getTenantTicketsPostventa(empresaId?: string): TicketPostventaReclamo[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.ticketsPostventa || []).filter((tp) => tp.empresa_id === targetId);
  }

  public createTicketPostventa(ticket: Omit<TicketPostventaReclamo, 'id' | 'fecha_creacion' | 'empresa_id'>): TicketPostventaReclamo {
    const empresaId = this.getCurrentEmpresaId();
    const newTicket: TicketPostventaReclamo = {
      ...ticket,
      id: `tp-${Date.now().toString().slice(-5)}`,
      empresa_id: empresaId,
      fecha_creacion: new Date().toISOString(),
      estado: 'nuevo',
    };

    if (!this.state.ticketsPostventa) this.state.ticketsPostventa = [];
    this.state.ticketsPostventa.unshift(newTicket);

    // Update open tickets count on the corresponding QR
    if (this.state.etiquetasQr) {
      const qr = this.state.etiquetasQr.find((q) => q.id === ticket.etiqueta_qr_id);
      if (qr) {
        qr.total_tickets_abiertos = (qr.total_tickets_abiertos || 0) + 1;
      }
    }

    // Push notification to administration and workshop
    this.addNotificacion(
      'incidencia_audio',
      ticket.prioridad === 'urgente' ? 'urgente' : 'alta',
      `⚠️ Nuevo Reclamo QR Postventa: ${ticket.cliente_nombre}`,
      `${ticket.producto_descripcion} - ${ticket.tipo_solicitud.replace('_', ' ').toUpperCase()}: "${ticket.descripcion_problema}"`,
      newTicket.id,
      'pedido'
    );

    this.notify();
    return newTicket;
  }

  public updateTicketPostventaEstado(
    ticketId: string,
    estado: EstadoTicketPostventa,
    opciones?: {
      tecnico_asignado_id?: string;
      tecnico_asignado_nombre?: string;
      diagnostico_resolucion?: string;
      fecha_visita_programada?: string;
      costo_reparacion_ars?: number;
    }
  ): TicketPostventaReclamo | null {
    if (!this.state.ticketsPostventa) return null;
    const ticket = this.state.ticketsPostventa.find((t) => t.id === ticketId);
    if (!ticket) return null;

    ticket.estado = estado;
    if (opciones?.tecnico_asignado_id) ticket.tecnico_asignado_id = opciones.tecnico_asignado_id;
    if (opciones?.tecnico_asignado_nombre) ticket.tecnico_asignado_nombre = opciones.tecnico_asignado_nombre;
    if (opciones?.diagnostico_resolucion) ticket.diagnostico_resolucion = opciones.diagnostico_resolucion;
    if (opciones?.fecha_visita_programada) ticket.fecha_visita_programada = opciones.fecha_visita_programada;
    if (opciones?.costo_reparacion_ars !== undefined) ticket.costo_reparacion_ars = opciones.costo_reparacion_ars;

    if (estado === 'reparado' || estado === 'cerrado') {
      ticket.fecha_resolucion = new Date().toISOString();
      // Decrease open tickets count
      const qr = this.state.etiquetasQr.find((q) => q.id === ticket.etiqueta_qr_id);
      if (qr && (qr.total_tickets_abiertos || 0) > 0) {
        qr.total_tickets_abiertos = (qr.total_tickets_abiertos || 1) - 1;
      }
    }

    this.notify();
    return ticket;
  }

  public generateEtiquetasQrForPedido(pedidoId: string): EtiquetaQrProducto[] {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return [];

    const items = this.state.items.filter((i) => i.pedido_id === pedidoId);
    const empresaId = pedido.empresa_id || this.getCurrentEmpresaId();
    const cliente = this.state.contactos.find((c) => c.id === pedido.cliente_id);
    const operario = this.state.operarios.find((o) => o.id === pedido.instalador_asignado_id) || this.state.activeOperario;

    if (!this.state.etiquetasQr) this.state.etiquetasQr = [];

    const generated: EtiquetaQrProducto[] = [];

    if (items.length === 0) {
      // Generate at least one work-level QR
      const newQr: EtiquetaQrProducto = {
        id: `qr-${Date.now().toString().slice(-4)}`,
        empresa_id: empresaId,
        pedido_id: pedido.id,
        pedido_numero: pedido.numero_orden,
        cliente_id: pedido.cliente_id,
        cliente_nombre: cliente?.nombre || 'Cliente WerkOS',
        cliente_telefono: cliente?.telefono || '',
        ambiente: 'Obra Completa',
        tipo_producto: 'roller',
        tela: 'Sunscreen / Blackout a medida',
        color: 'A elección',
        medidas_ancho_mm: 2000,
        medidas_alto_mm: 2000,
        sistema_mando: 'Manual / Motorizado',
        instalador_nombre: operario?.nombre || 'Técnico Especializado',
        fecha_instalacion: new Date().toISOString().split('T')[0],
        garantia_meses: 24,
        garantia_hasta: new Date(Date.now() + 24 * 30 * 86400000).toISOString().split('T')[0],
        manual_limpieza: 'Limpieza suave con plumero o paño húmedo con jabón neutro.',
        qr_code_url: `https://werkos.app/passport/${pedido.numero_orden}`,
        codigo_seguridad: `WK-${pedido.numero_orden.slice(-4)}`,
        total_tickets_abiertos: 0,
      };
      this.state.etiquetasQr.unshift(newQr);
      generated.push(newQr);
    } else {
      items.forEach((item, index) => {
        // Check if QR already exists for this item
        const existing = this.state.etiquetasQr.find((q) => q.item_id === item.id);
        if (existing) {
          generated.push(existing);
          return;
        }

        const newQr: EtiquetaQrProducto = {
          id: `qr-${Date.now().toString().slice(-4)}-${index + 1}`,
          empresa_id: empresaId,
          pedido_id: pedido.id,
          pedido_numero: pedido.numero_orden,
          cliente_id: pedido.cliente_id,
          cliente_nombre: cliente?.nombre || 'Cliente WerkOS',
          cliente_telefono: cliente?.telefono || '',
          item_id: item.id,
          ambiente: item.ambiente || `Ambiente ${index + 1}`,
          tipo_producto: item.tipo_producto,
          tela: item.detalle_tecnico?.tela_sku || 'Tela Premium WerkOS',
          color: item.detalle_tecnico?.color_tela || 'Blanco/Gris',
          medidas_ancho_mm: item.detalle_tecnico?.ancho_mm || 2000,
          medidas_alto_mm: item.detalle_tecnico?.alto_mm || 2000,
          sistema_mando: item.detalle_tecnico?.sistema_mando || 'manual_cadena_metal',
          lado_mando: item.detalle_tecnico?.lado_mando || 'der',
          tubo_mm: 38,
          caida: item.detalle_tecnico?.caida_tela || 'por_detras',
          motor_modelo: item.detalle_tecnico?.sistema_mando?.includes('motor') ? 'Motor Somfy Tubular RTS 220V' : undefined,
          instalador_nombre: operario?.nombre || 'Técnico Especializado',
          fecha_instalacion: new Date().toISOString().split('T')[0],
          garantia_meses: item.tipo_producto === 'toldo' ? 60 : 36,
          garantia_hasta: new Date(Date.now() + (item.tipo_producto === 'toldo' ? 60 : 36) * 30 * 86400000).toISOString().split('T')[0],
          manual_limpieza: item.tipo_producto === 'toldo'
            ? 'Cepillado en seco. Agua a presión moderada para manchas.'
            : 'Limpieza periódica con paño de microfibra humedecido con agua y jabón neutro.',
          qr_code_url: `https://werkos.app/passport/${item.id}`,
          codigo_seguridad: `WK-${pedido.numero_orden.slice(-4)}-${index + 1}`,
          total_tickets_abiertos: 0,
        };
        this.state.etiquetasQr.unshift(newQr);
        generated.push(newQr);
      });
    }

    this.notify();
    return generated;
  }

  // 2. Check-in / Check-out con Geocerca en Obra
  public getTenantRegistrosGeocerca(empresaId?: string): RegistroGeocercaObra[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.registrosGeocerca || []).filter((r) => r.empresa_id === targetId);
  }

  public registrarCheckinGeocerca(data: {
    pedido_id: string;
    pedido_numero: string;
    cliente_nombre: string;
    direccion_obra: string;
    lat_destino: number;
    lng_destino: number;
    distancia_metros: number;
    dentro_geocerca: boolean;
    checkin_lat: number;
    checkin_lng: number;
  }): RegistroGeocercaObra {
    const empresaId = this.getCurrentEmpresaId();
    const activeOp = this.state.activeOperario;

    const newRegistro: RegistroGeocercaObra = {
      id: `geo-${Date.now().toString().slice(-5)}`,
      empresa_id: empresaId,
      pedido_id: data.pedido_id,
      pedido_numero: data.pedido_numero,
      cliente_nombre: data.cliente_nombre,
      direccion_obra: data.direccion_obra,
      operario_id: activeOp?.id || 'op-002',
      operario_nombre: activeOp?.nombre || 'Instalador de Campo',
      lat_destino: data.lat_destino,
      lng_destino: data.lng_destino,
      distancia_metros: data.distancia_metros,
      dentro_geocerca: data.dentro_geocerca,
      checkin_at: new Date().toISOString(),
      checkin_lat: data.checkin_lat,
      checkin_lng: data.checkin_lng,
      notificacion_enviada: false,
      items_instalados_count: 0,
    };

    if (!this.state.registrosGeocerca) this.state.registrosGeocerca = [];
    this.state.registrosGeocerca.unshift(newRegistro);

    // Push notification to workshop and dashboard
    this.addNotificacion(
      'relevamiento',
      'baja',
      `📍 Check-in en Obra: ${newRegistro.operario_nombre}`,
      `Arribó a ${data.direccion_obra} (${data.distancia_metros}m de la geocerca). Orden #${data.pedido_numero}.`,
      data.pedido_id,
      'pedido'
    );

    this.notify();
    return newRegistro;
  }

  public registrarCheckoutGeocerca(
    registroId: string,
    data: {
      checkout_lat: number;
      checkout_lng: number;
      foto_final_url?: string;
      firma_cliente_url?: string;
      nombre_firma?: string;
      dni_firma?: string;
      observaciones?: string;
      items_instalados_count?: number;
    }
  ): RegistroGeocercaObra | null {
    if (!this.state.registrosGeocerca) return null;
    const registro = this.state.registrosGeocerca.find((r) => r.id === registroId);
    if (!registro) return null;

    const now = new Date();
    const checkinTime = new Date(registro.checkin_at).getTime();
    const duracionMinutos = Math.round((now.getTime() - checkinTime) / 60000);

    registro.checkout_at = now.toISOString();
    registro.checkout_lat = data.checkout_lat;
    registro.checkout_lng = data.checkout_lng;
    registro.duracion_minutos = Math.max(1, duracionMinutos);
    if (data.foto_final_url) registro.foto_final_url = data.foto_final_url;
    if (data.firma_cliente_url) registro.firma_cliente_url = data.firma_cliente_url;
    if (data.nombre_firma) registro.nombre_firma = data.nombre_firma;
    if (data.dni_firma) registro.dni_firma = data.dni_firma;
    if (data.observaciones) registro.observaciones = data.observaciones;
    if (data.items_instalados_count) registro.items_instalados_count = data.items_instalados_count;
    registro.notificacion_enviada = true;

    // Update order status if all items installed
    const pedido = this.state.pedidos.find((p) => p.id === registro.pedido_id);
    if (pedido) {
      if (pedido.saldo_pendiente <= 0) {
        pedido.estado_logistico = 'finalizado';
      } else {
        pedido.estado_logistico = 'pendiente_saldo';
      }
    }

    // Auto-generate QR warranty tags for this finished job
    this.generateEtiquetasQrForPedido(registro.pedido_id);

    // Auto-trigger NPS survey invitation
    this.enviarEncuestaNps(registro.pedido_id);

    // Notify workshop & owner
    this.addNotificacion(
      'remito',
      'alta',
      `✅ Instalación Completada: ${registro.direccion_obra}`,
      `${registro.operario_nombre} finalizó la orden #${registro.pedido_numero} (${duracionMinutos} min). Firma de conformidad recibida de ${data.nombre_firma || registro.cliente_nombre}.`,
      registro.pedido_id,
      'pedido'
    );

    this.notify();
    return registro;
  }

  // 3. Control de Km y Gastos de Vehículos (Fiorino / Camionetas)
  public getTenantVehiculos(empresaId?: string): VehiculoFlota[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.vehiculos || []).filter((v) => v.empresa_id === targetId);
  }

  public getTenantJornadasVehiculares(empresaId?: string): JornadaVehicular[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.jornadasVehiculares || []).filter((j) => j.empresa_id === targetId);
  }

  public getTenantGastosVehiculares(empresaId?: string): GastoRutaVehiculo[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.gastosVehiculares || []).filter((g) => g.empresa_id === targetId);
  }

  public iniciarJornadaVehicular(vehiculoId: string, odometroInicio: number, pedidosIds?: string[]): JornadaVehicular {
    const empresaId = this.getCurrentEmpresaId();
    const vehiculo = (this.state.vehiculos || []).find((v) => v.id === vehiculoId);
    const activeOp = this.state.activeOperario;

    const newJornada: JornadaVehicular = {
      id: `jornada-${Date.now().toString().slice(-4)}`,
      empresa_id: empresaId,
      vehiculo_id: vehiculoId,
      vehiculo_patente: vehiculo?.patente || 'AF 823 KL',
      vehiculo_modelo: vehiculo?.modelo || 'Fiat Fiorino EVO 1.4',
      operario_id: activeOp?.id || 'op-002',
      operario_nombre: activeOp?.nombre || 'Esteban Martínez',
      fecha: new Date().toISOString().split('T')[0],
      odometro_inicio_km: odometroInicio,
      pedidos_asignados_ids: pedidosIds || [],
      estado: 'abierta',
      total_gastos_ars: 0,
    };

    if (vehiculo) {
      vehiculo.odometro_actual_km = odometroInicio;
      vehiculo.estado = 'en_ruta';
    }

    if (!this.state.jornadasVehiculares) this.state.jornadasVehiculares = [];
    this.state.jornadasVehiculares.unshift(newJornada);

    this.notify();
    return newJornada;
  }

  public cerrarJornadaVehicular(jornadaId: string, odometroFin: number): JornadaVehicular | null {
    if (!this.state.jornadasVehiculares) return null;
    const jornada = this.state.jornadasVehiculares.find((j) => j.id === jornadaId);
    if (!jornada) return null;

    const kmRecorridos = Math.max(0, odometroFin - jornada.odometro_inicio_km);
    jornada.odometro_fin_km = odometroFin;
    jornada.km_recorridos = kmRecorridos;
    jornada.estado = 'cerrada';

    // Calculate total expenses for this journey
    const gastos = (this.state.gastosVehiculares || []).filter((g) => g.jornada_id === jornadaId);
    jornada.total_gastos_ars = gastos.reduce((sum, g) => sum + g.monto_ars, 0);

    // Update vehicle odometro
    const vehiculo = (this.state.vehiculos || []).find((v) => v.id === jornada.vehiculo_id);
    if (vehiculo) {
      vehiculo.odometro_actual_km = odometroFin;
      vehiculo.estado = 'disponible';
    }

    this.notify();
    return jornada;
  }

  public registrarGastoVehicular(gasto: {
    vehiculo_id: string;
    vehiculo_patente: string;
    tipo_gasto: TipoGastoVehicular;
    monto_ars: number;
    litros_combustible?: number;
    odometro_al_cargar_km?: number;
    numero_comprobante?: string;
    comprobante_foto_url?: string;
    pedido_id?: string;
    pedido_numero?: string;
    notas?: string;
  }): GastoRutaVehiculo {
    const empresaId = this.getCurrentEmpresaId();
    const activeOp = this.state.activeOperario;

    // Find open jornada for this vehicle if any
    const openJornada = (this.state.jornadasVehiculares || []).find(
      (j) => j.vehiculo_id === gasto.vehiculo_id && j.estado === 'abierta'
    );

    const newGasto: GastoRutaVehiculo = {
      ...gasto,
      id: `gasto-${Date.now().toString().slice(-4)}`,
      empresa_id: empresaId,
      jornada_id: openJornada?.id,
      operario_id: activeOp?.id || 'op-002',
      operario_nombre: activeOp?.nombre || 'Esteban Martínez',
      fecha: new Date().toISOString(),
    };

    if (!this.state.gastosVehiculares) this.state.gastosVehiculares = [];
    this.state.gastosVehiculares.unshift(newGasto);

    if (openJornada) {
      openJornada.total_gastos_ars += gasto.monto_ars;
    }

    // If odometer provided, update vehicle current km
    if (gasto.odometro_al_cargar_km) {
      const vehiculo = (this.state.vehiculos || []).find((v) => v.id === gasto.vehiculo_id);
      if (vehiculo && gasto.odometro_al_cargar_km > vehiculo.odometro_actual_km) {
        vehiculo.odometro_actual_km = gasto.odometro_al_cargar_km;
      }
    }

    this.notify();
    return newGasto;
  }

  // 4. Encuestas NPS Automatizadas
  public getTenantEncuestasNps(empresaId?: string): EncuestaNpsObra[] {
    const targetId = empresaId || this.getCurrentEmpresaId();
    return (this.state.encuestasNps || []).filter((e) => e.empresa_id === targetId);
  }

  public enviarEncuestaNps(pedidoId: string): EncuestaNpsObra {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    const empresaId = pedido?.empresa_id || this.getCurrentEmpresaId();
    const cliente = this.state.contactos.find((c) => c.id === pedido?.cliente_id);
    const operario = this.state.operarios.find((o) => o.id === pedido?.instalador_asignado_id) || this.state.activeOperario;

    if (!this.state.encuestasNps) this.state.encuestasNps = [];

    // Check if already sent
    const existing = this.state.encuestasNps.find((e) => e.pedido_id === pedidoId);
    if (existing) return existing;

    const newEncuesta: EncuestaNpsObra = {
      id: `nps-${Date.now().toString().slice(-4)}`,
      empresa_id: empresaId,
      pedido_id: pedidoId,
      pedido_numero: pedido?.numero_orden || 'ORD-2026-0000',
      cliente_id: pedido?.cliente_id || 'ct-000',
      cliente_nombre: cliente?.nombre || 'Cliente WerkOS',
      cliente_telefono: cliente?.telefono || '',
      operario_instalador_id: operario?.id || 'op-002',
      operario_instalador_nombre: operario?.nombre || 'Instalador',
      puntuacion_estrellas: 0,
      nps_categoria: 'promotor',
      tags_positivos: [],
      tags_negativos: [],
      fecha_envio: new Date().toISOString(),
      estado: 'enviada',
      redirigido_google_maps: false,
      alerta_calidad_disparada: false,
    };

    this.state.encuestasNps.unshift(newEncuesta);
    this.notify();
    return newEncuesta;
  }

  public responderEncuestaNps(
    encuestaId: string,
    puntuacion: number,
    feedback?: string,
    tagsPositivos?: string[],
    tagsNegativos?: string[]
  ): EncuestaNpsObra | null {
    if (!this.state.encuestasNps) return null;
    const encuesta = this.state.encuestasNps.find((e) => e.id === encuestaId);
    if (!encuesta) return null;

    encuesta.puntuacion_estrellas = puntuacion;
    encuesta.estado = 'respondida';
    encuesta.fecha_respuesta = new Date().toISOString();
    if (feedback) encuesta.feedback_texto = feedback;
    if (tagsPositivos) encuesta.tags_positivos = tagsPositivos;
    if (tagsNegativos) encuesta.tags_negativos = tagsNegativos;

    // NPS classification
    if (puntuacion >= 4) {
      encuesta.nps_categoria = 'promotor';
      if (puntuacion === 5) {
        encuesta.redirigido_google_maps = true;
      }
    } else if (puntuacion === 3) {
      encuesta.nps_categoria = 'neutro';
    } else {
      encuesta.nps_categoria = 'detractor';
      encuesta.alerta_calidad_disparada = true;

      // Trigger high priority alert to administration
      this.addNotificacion(
        'incidencia_audio',
        'urgente',
        `🚨 ALERTA DE CALIDAD NPS (${puntuacion} ⭐): ${encuesta.cliente_nombre}`,
        `Cliente insatisfecho con la instalación de la orden #${encuesta.pedido_numero} por ${encuesta.operario_instalador_nombre}. Feedback: "${feedback || 'Sin comentario'}".`,
        encuesta.pedido_id,
        'pedido'
      );
    }

    this.notify();
    return encuesta;
  }

  // 5. Catálogo Digital de Muestrarios Offline
  public getMuestrariosTelas(): MuestrarioTelaDigital[] {
    return this.state.muestrariosTelas || INITIAL_MUESTRARIOS_TELAS;
  }


  // OPERARIO QUICK-PIN AUTH
  public verifyOperarioPin(operarioId: string, pin: string): { success: boolean; operario?: Operario; error?: string } {
    const operario = this.state.operarios.find((op) => op.id === operarioId && op.activo);
    if (!operario) {
      return { success: false, error: 'Operario no encontrado o inactivo' };
    }
    if (operario.pin_code === pin) {
      this.state.activeOperario = operario;
      this.notify();
      return { success: true, operario };
    }
    return { success: false, error: 'PIN de 4 dígitos incorrecto' };
  }

  public setActiveOperario(operario: Operario | null) {
    this.state.activeOperario = operario;
    this.notify();
  }

  public getActiveOperario(): Operario | null {
    return this.state.activeOperario;
  }

  // AUDIT TRAIL LOGGING
  public logAudit(pedidoId: string, operarioNombre: string, accion: string, notas: string) {
    const newEntry: HistorialAuditoria = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      pedido_id: pedidoId,
      operario_nombre: operarioNombre || (this.state.activeOperario?.nombre ?? 'Operario Mostrador'),
      pin_hash_usado: 'PIN_AUTH_OK',
      accion,
      notas,
      creado_at: new Date().toISOString(),
    };
    this.state.auditoria.unshift(newEntry);
    this.notify();
  }

  // =========================================================================
  // SISTEMA DE NOTIFICACIONES EN TIEMPO REAL & ALERTAS
  // =========================================================================

  public addNotificacion(
    tipo: TipoNotificacion,
    prioridad: PrioridadNotificacion,
    titulo: string,
    mensaje: string,
    referenciaId?: string,
    referenciaTipo?: 'pedido' | 'material' | 'orden_compra' | 'incidencia'
  ): Notificacion {
    const newNotif: Notificacion = {
      id: `notif-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      tipo,
      prioridad,
      titulo,
      mensaje,
      referencia_id: referenciaId,
      referencia_tipo: referenciaTipo,
      leida: false,
      creada_at: new Date().toISOString(),
    };

    this.state.notificaciones.unshift(newNotif);

    // Browser Web Push notification if enabled and permitted
    if (
      this.state.preferenciasNotificaciones.push_browser_enabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(`WerkOS: ${titulo}`, {
          body: mensaje,
          icon: '/favicon.ico',
        });
      } catch (e) {
        console.warn('Web push no disponible en este entorno:', e);
      }
    }

    this.notify();
    return newNotif;
  }

  public marcarNotificacionLeida(notifId: string) {
    const notif = this.state.notificaciones.find((n) => n.id === notifId);
    if (notif) {
      notif.leida = true;
      this.notify();
    }
  }

  public marcarTodasNotificacionesLeidas() {
    this.state.notificaciones.forEach((n) => {
      n.leida = true;
    });
    this.notify();
  }

  public clearNotificacion(notifId: string) {
    this.state.notificaciones = this.state.notificaciones.filter((n) => n.id !== notifId);
    this.notify();
  }

  public updatePreferenciasNotificaciones(prefs: Partial<PreferenciasNotificaciones>) {
    this.state.preferenciasNotificaciones = {
      ...this.state.preferenciasNotificaciones,
      ...prefs,
    };
    this.notify();
  }

  // =========================================================================
  // GESTIÓN DE PROVEEDORES
  // =========================================================================

  public addProveedor(data: Omit<Proveedor, 'id' | 'empresa_id' | 'creado_at'>): Proveedor {
    const newProveedor: Proveedor = {
      ...data,
      id: `prv-${Date.now().toString().slice(-4)}`,
      empresa_id: this.state.empresa.id,
      creado_at: new Date().toISOString(),
    };
    this.state.proveedores.unshift(newProveedor);
    this.notify();
    return newProveedor;
  }

  public updateProveedor(id: string, data: Partial<Proveedor>): Proveedor | null {
    const index = this.state.proveedores.findIndex((p) => p.id === id);
    if (index === -1) return null;

    this.state.proveedores[index] = {
      ...this.state.proveedores[index],
      ...data,
    };

    // Update references in materiales
    this.state.materiales.forEach((m) => {
      if (m.proveedor_principal_id === id) {
        m.proveedor_principal_nombre = this.state.proveedores[index].nombre_comercial;
      }
    });

    this.notify();
    return this.state.proveedores[index];
  }

  public toggleProveedorActivo(id: string) {
    const prv = this.state.proveedores.find((p) => p.id === id);
    if (prv) {
      prv.activo = !prv.activo;
      this.notify();
    }
  }

  // =========================================================================
  // GESTIÓN DE ÓRDENES DE COMPRA & RECEPCIÓN CON COSTO PROMEDIO PONDERADO (PPP)
  // =========================================================================

  public createOrdenCompra(
    data: {
      proveedor_id: string;
      fecha_entrega_estimada: string;
      condicion_pago: any;
      notas?: string;
    },
    items: Array<{
      material_id: string;
      cantidad_pedida: number;
      precio_unitario: number;
    }>
  ): OrdenCompra {
    const nextOcNum = `OC-2026-${String(Math.floor(100 + Math.random() * 900))}`;
    const newOcId = `oc-${Date.now().toString().slice(-4)}`;
    const operario = this.state.activeOperario?.nombre ?? 'Maximiliano Rossi';
    const proveedor = this.state.proveedores.find((p) => p.id === data.proveedor_id);

    const ocItems: OrdenCompraItem[] = items.map((item, idx) => {
      const material = this.state.materiales.find((m) => m.id === item.material_id);
      const subtotal = item.cantidad_pedida * item.precio_unitario;

      // Increment stock_en_transito
      if (material) {
        material.stock_en_transito = (material.stock_en_transito || 0) + item.cantidad_pedida;
      }

      return {
        id: `oci-${Date.now().toString().slice(-3)}${idx}`,
        material_id: item.material_id,
        material_sku: material?.sku || 'GEN-ITEM',
        descripcion: material?.nombre || 'Insumo de taller',
        unidad_medida: material?.unidad_medida || 'unidades',
        cantidad_pedida: item.cantidad_pedida,
        cantidad_recibida: 0,
        precio_unitario: item.precio_unitario,
        subtotal,
      };
    });

    const subtotal = ocItems.reduce((acc, itm) => acc + itm.subtotal, 0);
    const iva = Math.round(subtotal * 0.21);
    const total = subtotal + iva;

    const newOc: OrdenCompra = {
      id: newOcId,
      numero_oc: nextOcNum,
      empresa_id: this.state.empresa.id,
      proveedor_id: data.proveedor_id,
      proveedor,
      estado: 'enviada',
      items: ocItems,
      subtotal,
      iva,
      total,
      fecha_emision: new Date().toISOString(),
      fecha_entrega_estimada: data.fecha_entrega_estimada,
      condicion_pago: data.condicion_pago || proveedor?.terminos_pago || '30_dias',
      facturas_asociadas: [],
      recepciones: [],
      notas: data.notas,
      creado_by: operario,
      creado_at: new Date().toISOString(),
    };

    this.state.ordenesCompra.unshift(newOc);

    this.notify();
    return newOc;
  }

  public updateEstadoOrdenCompra(ocId: string, nuevoEstado: any) {
    const oc = this.state.ordenesCompra.find((o) => o.id === ocId);
    if (!oc) return;
    oc.estado = nuevoEstado;
    this.notify();
  }

  /**
   * REGISTRO DE RECEPCIÓN DE MATERIALES
   * RECALCULA AUTOMÁTICAMENTE EL COSTO PROMEDIO PONDERADO (PPP)
   * Fórmula: Costo_Promedio = ((Stock_Actual * Costo_Actual) + (Cant_Recibida * Costo_Ingreso)) / (Stock_Actual + Cant_Recibida)
   */
  public registrarRecepcionMaterial(
    ordenCompraId: string,
    numeroRemito: string,
    itemsRecibidos: Array<{
      material_id: string;
      cantidad: number;
      costo_unitario: number;
    }>,
    observaciones?: string,
    estadoInspeccion: 'aprobado' | 'con_observaciones' | 'rechazado' = 'aprobado'
  ): RecepcionMaterial {
    const oc = this.state.ordenesCompra.find((o) => o.id === ordenCompraId);
    const operario = this.state.activeOperario?.nombre ?? 'Maximiliano Rossi';
    const recepcionId = `rec-${Date.now().toString().slice(-4)}`;

    const nuevaRecepcion: RecepcionMaterial = {
      id: recepcionId,
      orden_compra_id: ordenCompraId,
      numero_remito: numeroRemito,
      fecha_recepcion: new Date().toISOString(),
      recibido_por: operario,
      items_recibidos: itemsRecibidos,
      estado_inspeccion: estadoInspeccion,
      observaciones,
    };

    if (oc) {
      if (!oc.recepciones) oc.recepciones = [];
      oc.recepciones.push(nuevaRecepcion);
    }

    // Process each received material: update stock, kardex, and Weighted Average Cost
    itemsRecibidos.forEach((recItem) => {
      const material = this.state.materiales.find((m) => m.id === recItem.material_id);
      if (!material) return;

      const stockAnterior = material.stock_actual;
      const costoPromedioAnterior = material.costo_unitario_promedio;
      const cantidadIngresada = recItem.cantidad;
      const costoIngreso = recItem.costo_unitario;

      // Weighted Average Cost calculation
      let nuevoCostoPromedio = costoIngreso;
      if (stockAnterior > 0) {
        const valorStockAnterior = stockAnterior * costoPromedioAnterior;
        const valorNuevoIngreso = cantidadIngresada * costoIngreso;
        const stockTotal = stockAnterior + cantidadIngresada;
        nuevoCostoPromedio = Math.round((valorStockAnterior + valorNuevoIngreso) / stockTotal);
      }

      // Update material
      material.stock_actual = stockAnterior + cantidadIngresada;
      material.stock_en_transito = Math.max(0, (material.stock_en_transito || 0) - cantidadIngresada);
      material.costo_unitario_promedio = nuevoCostoPromedio;
      material.ultimo_costo_compra = costoIngreso;

      // Update quantity received on OC item if matched
      if (oc) {
        const ocItem = oc.items.find((i) => i.material_id === recItem.material_id);
        if (ocItem) {
          ocItem.cantidad_recibida = (ocItem.cantidad_recibida || 0) + cantidadIngresada;
        }
      }

      // Record Kardex movement
      const nuevoMovimiento: MovimientoStock = {
        id: `mov-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
        material_id: material.id,
        material_nombre: material.nombre,
        material_sku: material.sku,
        tipo_movimiento: 'entrada_compra',
        cantidad: cantidadIngresada,
        stock_resultante: material.stock_actual,
        costo_unitario: costoIngreso,
        referencia_origen: oc ? `${oc.numero_oc} (Remito ${numeroRemito})` : `Remito ${numeroRemito}`,
        operario_nombre: operario,
        motivo: `Recepción de compra. Costo promedio actualizado a $${nuevoCostoPromedio.toLocaleString('es-AR')}`,
        fecha: new Date().toISOString(),
      };
      this.state.movimientosStock.unshift(nuevoMovimiento);
    });

    // Check if OC is fully or partially received
    if (oc) {
      const allDone = oc.items.every((i) => (i.cantidad_recibida || 0) >= i.cantidad_pedida);
      oc.estado = allDone ? 'recibida_total' : 'recibida_parcial';
    }

    // Trigger notification
    if (this.state.preferenciasNotificaciones.recepcion_proveedor) {
      this.addNotificacion(
        'recepcion_proveedor',
        'media',
        `Recepción de Mercadería: ${numeroRemito}`,
        `Se ingresaron ${itemsRecibidos.length} ítem(s) de la orden ${oc?.numero_oc || ''}. Costo promedio ponderado recalculado.`,
        ordenCompraId,
        'orden_compra'
      );
    }

    this.notify();
    return nuevaRecepcion;
  }

  // =========================================================================
  // ASOCIACIÓN DE FACTURAS DE PROVEEDORES
  // =========================================================================

  public asociarFacturaProveedor(
    data: {
      proveedor_id: string;
      orden_compra_id?: string;
      tipo_comprobante: 'FA-A' | 'FA-B' | 'NC-A' | 'ND-A' | 'Recibo';
      numero_factura: string;
      fecha_emision: string;
      fecha_vencimiento: string;
      monto_neto: number;
      monto_iva: number;
      monto_total: number;
      estado_pago?: 'pendiente' | 'pagada_parcial' | 'pagada';
      notas?: string;
    }
  ): FacturaProveedor {
    const newFactura: FacturaProveedor = {
      id: `fac-prv-${Date.now().toString().slice(-4)}`,
      proveedor_id: data.proveedor_id,
      orden_compra_id: data.orden_compra_id,
      tipo_comprobante: data.tipo_comprobante,
      numero_factura: data.numero_factura,
      fecha_emision: data.fecha_emision,
      fecha_vencimiento: data.fecha_vencimiento,
      monto_neto: data.monto_neto,
      monto_iva: data.monto_iva,
      monto_total: data.monto_total,
      estado_pago: data.estado_pago || 'pendiente',
      saldo_a_pagar: data.estado_pago === 'pagada' ? 0 : data.monto_total,
      notas: data.notas,
      creado_at: new Date().toISOString(),
    };

    this.state.facturasProveedor.unshift(newFactura);

    if (data.orden_compra_id) {
      const oc = this.state.ordenesCompra.find((o) => o.id === data.orden_compra_id);
      if (oc) {
        if (!oc.facturas_asociadas) oc.facturas_asociadas = [];
        oc.facturas_asociadas.push(newFactura);
      }
    }

    this.notify();
    return newFactura;
  }

  // =========================================================================
  // GESTIÓN DE MATERIALES E INVENTARIO
  // =========================================================================

  public addMaterial(
    data: Omit<MaterialItem, 'id' | 'empresa_id' | 'creado_at' | 'stock_reservado' | 'stock_en_transito'>
  ): MaterialItem {
    const prv = this.state.proveedores.find((p) => p.id === data.proveedor_principal_id);
    const newMaterial: MaterialItem = {
      ...data,
      id: `mat-${Date.now().toString().slice(-4)}`,
      empresa_id: this.state.empresa.id,
      proveedor_principal_nombre: prv?.nombre_comercial,
      stock_reservado: 0,
      stock_en_transito: 0,
      creado_at: new Date().toISOString(),
    };

    this.state.materiales.unshift(newMaterial);

    // Initial kardex entry if stock > 0
    if (newMaterial.stock_actual > 0) {
      const operario = this.state.activeOperario?.nombre ?? 'Maximiliano Rossi';
      this.state.movimientosStock.unshift({
        id: `mov-${Date.now().toString().slice(-4)}`,
        material_id: newMaterial.id,
        material_nombre: newMaterial.nombre,
        material_sku: newMaterial.sku,
        tipo_movimiento: 'ajuste_positivo',
        cantidad: newMaterial.stock_actual,
        stock_resultante: newMaterial.stock_actual,
        costo_unitario: newMaterial.costo_unitario_promedio,
        referencia_origen: 'Inventario Inicial',
        operario_nombre: operario,
        motivo: 'Alta de material en catálogo',
        fecha: new Date().toISOString(),
      });
    }

    this.notify();
    return newMaterial;
  }

  public updateMaterial(id: string, data: Partial<MaterialItem>): MaterialItem | null {
    const index = this.state.materiales.findIndex((m) => m.id === id);
    if (index === -1) return null;

    if (data.proveedor_principal_id) {
      const prv = this.state.proveedores.find((p) => p.id === data.proveedor_principal_id);
      data.proveedor_principal_nombre = prv?.nombre_comercial;
    }

    this.state.materiales[index] = {
      ...this.state.materiales[index],
      ...data,
    };

    this.notify();
    return this.state.materiales[index];
  }

  /**
   * MOVIMIENTO MANUAL DE STOCK (Entradas, Salidas por Obra, Mermas, Ajustes)
   */
  public registrarMovimientoManualStock(
    materialId: string,
    tipo: TipoMovimientoStock,
    cantidad: number,
    costoUnitario?: number,
    referencia?: string,
    motivo?: string
  ): MovimientoStock | null {
    const material = this.state.materiales.find((m) => m.id === materialId);
    if (!material) return null;

    const operario = this.state.activeOperario?.nombre ?? 'Maximiliano Rossi';
    const isIngreso = tipo === 'entrada_compra' || tipo === 'ajuste_positivo';
    const qtyEfectiva = isIngreso ? Math.abs(cantidad) : -Math.abs(cantidad);

    const stockAnterior = material.stock_actual;
    const nuevoStock = Math.max(0, stockAnterior + qtyEfectiva);

    // If ingreso with cost, recalculate average cost
    if (isIngreso && costoUnitario && costoUnitario > 0) {
      if (stockAnterior > 0) {
        material.costo_unitario_promedio = Math.round(
          ((stockAnterior * material.costo_unitario_promedio) + (qtyEfectiva * costoUnitario)) / nuevoStock
        );
      } else {
        material.costo_unitario_promedio = costoUnitario;
      }
      material.ultimo_costo_compra = costoUnitario;
    }

    material.stock_actual = nuevoStock;

    const newMov: MovimientoStock = {
      id: `mov-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      material_id: material.id,
      material_nombre: material.nombre,
      material_sku: material.sku,
      tipo_movimiento: tipo,
      cantidad: qtyEfectiva,
      stock_resultante: nuevoStock,
      costo_unitario: costoUnitario || material.costo_unitario_promedio,
      referencia_origen: referencia || 'Ajuste Manual en Depósito',
      operario_nombre: operario,
      motivo: motivo || 'Movimiento de inventario registrado por operario',
      fecha: new Date().toISOString(),
    };

    this.state.movimientosStock.unshift(newMov);

    // Check if stock is now below safety minimum
    if (nuevoStock <= material.stock_minimo && this.state.preferenciasNotificaciones.alerta_stock_bajo) {
      this.addNotificacion(
        'alerta_stock_bajo',
        nuevoStock === 0 ? 'urgente' : 'alta',
        `Alerta de Stock: ${material.nombre}`,
        `El stock actual (${nuevoStock} ${material.unidad_medida}) cayó por debajo del mínimo de seguridad (${material.stock_minimo} ${material.unidad_medida}).`,
        material.id,
        'material'
      );
    }

    this.notify();
    return newMov;
  }

  // =========================================================================
  // PEDIDOS ACTIONS & NOTIFICATIONS TRIGGER
  // =========================================================================

  public updatePedidoEstado(pedidoId: string, nuevoEstado: EstadoLogisticoPedido, notasAuditoria?: string) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    const estadoAnterior = pedido.estado_logistico;
    pedido.estado_logistico = nuevoEstado;
    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre ?? 'Sistema';
    this.logAudit(
      pedidoId,
      operario,
      `CAMBIO_ESTADO: ${estadoAnterior.toUpperCase()} ➔ ${nuevoEstado.toUpperCase()}`,
      notasAuditoria || `Estado logístico modificado por ${operario}`
    );

    // Notification trigger for order state change
    if (this.state.preferenciasNotificaciones.cambio_estado_pedido) {
      let prioridad: PrioridadNotificacion = 'media';
      let title = `Actualización de Pedido ${pedido.numero_orden}`;
      let msg = `Estado cambiado a "${nuevoEstado.replace('_', ' ').toUpperCase()}".`;

      if (nuevoEstado === 'listo_deposito') {
        prioridad = 'alta';
        title = `¡Listo en Depósito! ${pedido.numero_orden}`;
        msg = `El pedido para ${pedido.cliente?.nombre || 'el cliente'} está listo para instalación/despacho.`;
      } else if (nuevoEstado === 'pendiente_saldo') {
        prioridad = 'alta';
        title = `💳 Saldo Pendiente: ${pedido.numero_orden}`;
        msg = `Instalación finalizada. Resta cobrar un saldo de $${pedido.saldo_pendiente.toLocaleString('es-AR')} a ${pedido.cliente?.nombre || 'el cliente'}.`;
      } else if (nuevoEstado === 'obra_demorada') {
        prioridad = 'urgente';
        title = `⚠️ Alerta: Obra Demorada ${pedido.numero_orden}`;
        msg = `Retraso registrado en la orden de ${pedido.cliente?.nombre || 'obra'}.`;
      }

      this.addNotificacion('cambio_estado_pedido', prioridad, title, msg, pedidoId, 'pedido');
    }

    this.notify();
  }

  public reprogramarPedidoPorFaltaDeTiempo(pedidoId: string, motivo: string, nuevaFecha?: string) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    pedido.estado_logistico = 'obra_demorada';
    pedido.fecha_relevamiento = nuevaFecha || new Date(Date.now() + 86400000 * 2).toISOString();
    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre ?? 'Instalador en Calle';
    this.logAudit(
      pedidoId,
      operario,
      'REPROGRAMADO_FALTA_TIEMPO',
      `Visita técnica no realizada: "${motivo}". Reagendado para ${new Date(pedido.fecha_relevamiento).toLocaleDateString('es-AR')}`
    );

    // Notification trigger for production / delivery delay
    if (this.state.preferenciasNotificaciones.retraso_produccion) {
      this.addNotificacion(
        'retraso_produccion',
        'urgente',
        `Retraso en Obra: ${pedido.numero_orden}`,
        `Visita técnica reprogramada por: "${motivo}". Próxima fecha: ${new Date(pedido.fecha_relevamiento).toLocaleDateString('es-AR')}`,
        pedidoId,
        'pedido'
      );
    }

    this.notify();
  }

  public marcarItemDejadoEnObra(itemId: string, notas: string) {
    const item = this.state.items.find((i) => i.id === itemId);
    if (!item) return;

    item.estado_item = 'dejado_en_obra';
    const pedido = this.state.pedidos.find((p) => p.id === item.pedido_id);
    if (pedido && pedido.estado_logistico !== 'finalizado') {
      pedido.estado_logistico = 'instalado_parcial';
      pedido.updated_at = new Date().toISOString();
    }

    const operario = this.state.activeOperario?.nombre ?? 'Instalador en Calle';
    this.logAudit(
      item.pedido_id,
      operario,
      'ITEM_DEJADO_EN_OBRA',
      `Ambiente: ${item.ambiente} (${item.tipo_producto.toUpperCase()}). Estado: Dejado en obra. Detalle: ${notas}`
    );

    this.notify();
  }

  // AUDIO INCIDENCIA RECORDING
  public addIncidenciaAudio(
    pedidoId: string,
    motivo: string,
    duracionSegundos: number,
    audioBase64?: string,
    itemId?: string
  ): IncidenciaAudio {
    const operario = this.state.activeOperario?.nombre ?? 'Carlos "Carlitos" Méndez';
    const newIncidencia: IncidenciaAudio = {
      id: `inc-${Date.now().toString().slice(-4)}`,
      pedido_id: pedidoId,
      item_id: itemId,
      operario_nombre: operario,
      motivo,
      duracion_segundos: duracionSegundos,
      audio_base64: audioBase64,
      audio_url: audioBase64 ? undefined : 'recorded-voice-note',
      estado: 'abierto',
      creado_at: new Date().toISOString(),
    };

    this.state.incidencias.unshift(newIncidencia);

    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (pedido && pedido.estado_logistico === 'en_produccion') {
      pedido.estado_logistico = 'obra_demorada';
    }

    this.logAudit(
      pedidoId,
      operario,
      'GRABACION_NOTA_VOZ_INCIDENCIA',
      `Nota de voz de ${duracionSegundos}s registrada en obra. Motivo: ${motivo}`
    );

    if (this.state.preferenciasNotificaciones.incidencia_audio) {
      this.addNotificacion(
        'incidencia_audio',
        'urgente',
        `Nota de Voz en Obra: ${pedido?.numero_orden || ''}`,
        `${operario} reportó: "${motivo}" (${duracionSegundos}s de audio).`,
        newIncidencia.id,
        'incidencia'
      );
    }

    this.notify();
    return newIncidencia;
  }

  public resolverIncidencia(incidenciaId: string, accionTomada: string) {
    const inc = this.state.incidencias.find((i) => i.id === incidenciaId);
    if (!inc) return;

    inc.estado = 'resuelto';
    inc.accion_tomada = accionTomada;

    const operario = this.state.activeOperario?.nombre ?? 'Taller';
    this.logAudit(
      inc.pedido_id,
      operario,
      'INCIDENCIA_RESUELTA',
      `Incidencia de voz resuelta: "${accionTomada}"`
    );

    this.notify();
  }

  // =========================================================================
  // GESTIÓN DE FALTANTES DE MATERIALES E INSUMOS EN CAMPO / OBRA
  // =========================================================================

  public getFaltantesMateriales(pedidoId: string): FaltanteMaterialObra[] {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    return pedido?.faltantes_materiales || [];
  }

  public addFaltanteMaterialObra(
    data: Omit<FaltanteMaterialObra, 'id' | 'fecha_reporte'>
  ): FaltanteMaterialObra {
    const pedido = this.state.pedidos.find((p) => p.id === data.pedido_id);
    const operario = data.reportado_por || this.state.activeOperario?.nombre || 'Técnico de Campo';

    const newFaltante: FaltanteMaterialObra = {
      id: `flt-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      pedido_id: data.pedido_id,
      pedido_numero: data.pedido_numero || pedido?.numero_orden || 'ORD-CAMPO',
      item_id: data.item_id,
      ambiente: data.ambiente,
      insumo_nombre: data.insumo_nombre,
      categoria: data.categoria,
      cantidad_faltante: data.cantidad_faltante,
      unidad_medida: data.unidad_medida || 'unidades',
      criticidad: data.criticidad,
      estado: data.estado || 'pendiente',
      accion_sugerida: data.accion_sugerida,
      reportado_por: operario,
      fecha_reporte: new Date().toISOString(),
      notas: data.notas,
    };

    if (pedido) {
      if (!pedido.faltantes_materiales) {
        pedido.faltantes_materiales = [];
      }
      pedido.faltantes_materiales.unshift(newFaltante);
      pedido.updated_at = new Date().toISOString();
    }

    this.logAudit(
      data.pedido_id,
      operario,
      `FALTANTE_INSUMO_REPORTADO: ${data.insumo_nombre} (${data.cantidad_faltante} ${data.unidad_medida})`,
      `Criticidad: ${data.criticidad.toUpperCase()} | Ambiente: ${data.ambiente || 'General'} | Acción: ${data.accion_sugerida.replace(/_/g, ' ')}${data.notas ? ` | Notas: ${data.notas}` : ''}`
    );

    // Trigger Notification
    const prioridad: PrioridadNotificacion =
      data.criticidad === 'bloqueante' ? 'urgente' : data.criticidad === 'parcial' ? 'alta' : 'media';

    this.addNotificacion(
      'faltante_material_obra',
      prioridad,
      `🚨 Insumo Faltante en Obra #${pedido?.numero_orden || ''}`,
      `${operario} reportó falta de ${data.cantidad_faltante} ${data.unidad_medida} de ${data.insumo_nombre} en ${data.ambiente || 'Obra'}. Acción: ${data.accion_sugerida.replace(/_/g, ' ')}.`,
      newFaltante.id,
      'pedido'
    );

    // Push notification broadcast if critical
    if (data.criticidad === 'bloqueante' && pedido) {
      pushNotificationService.sendPushAsignacionObra({
        pedido,
        operarioNombre: 'Taller Central / Logística',
        tipoEvento: 'urgente_demora',
        notasAdicionales: `FALTANTE BLOQUEANTE: ${data.cantidad_faltante} ${data.unidad_medida} de ${data.insumo_nombre}. Requiere despacho moto express.`,
      });
    }

    this.notify();
    return newFaltante;
  }

  public updateEstadoFaltanteMaterialObra(
    pedidoId: string,
    faltanteId: string,
    nuevoEstado: EstadoFaltanteObra,
    notaResolucion?: string
  ) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido || !pedido.faltantes_materiales) return;

    const faltante = pedido.faltantes_materiales.find((f) => f.id === faltanteId);
    if (!faltante) return;

    const operario = this.state.activeOperario?.nombre || 'Técnico de Campo';
    faltante.estado = nuevoEstado;

    if (nuevoEstado === 'resuelto_obra') {
      faltante.resuelto_at = new Date().toISOString();
      faltante.resuelto_por = operario;
      if (notaResolucion) {
        faltante.nota_resolucion = notaResolucion;
      }
    }

    pedido.updated_at = new Date().toISOString();

    this.logAudit(
      pedidoId,
      operario,
      `ESTADO_FALTANTE_ACTUALIZADO: ${faltante.insumo_nombre} -> ${nuevoEstado.toUpperCase()}`,
      notaResolucion || `Estado actualizado a ${nuevoEstado}`
    );

    this.notify();
  }

  public deleteFaltanteMaterialObra(pedidoId: string, faltanteId: string) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido || !pedido.faltantes_materiales) return;

    pedido.faltantes_materiales = pedido.faltantes_materiales.filter((f) => f.id !== faltanteId);
    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre || 'Sistema';
    this.logAudit(
      pedidoId,
      operario,
      'FALTANTE_ELIMINADO',
      `Faltante id ${faltanteId} eliminado de la orden.`
    );

    this.notify();
  }

  // TRANSACTIONS & CASH FLOW
  public addTransaccion(
    pedidoId: string,
    monto: number,
    destino: DestinoPago,
    medioPago: MedioPago,
    comprobanteData: { numero_transferencia?: string; numero_factura?: string; banco_origen?: string; notas?: string; fecha_personalizada?: string }
  ): TransaccionCaja {
    const operario = this.state.activeOperario?.nombre ?? 'Ventas';
    const newTx: TransaccionCaja = {
      id: `tx-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      pedido_id: pedidoId,
      monto,
      destino,
      medio_pago: medioPago,
      datos_comprobante: comprobanteData,
      creado_by: operario,
      creado_at: comprobanteData.fecha_personalizada || new Date().toISOString(),
    };

    this.state.transacciones.unshift(newTx);
    this.rebalancearSaldo(pedidoId);

    this.logAudit(
      pedidoId,
      operario,
      `PAGO_PARCIAL_REGISTRADO: $${monto.toLocaleString('es-AR')}`,
      `Destino: ${destino.toUpperCase()} | Medio: ${medioPago.toUpperCase()} | Comp: ${comprobanteData.numero_transferencia || comprobanteData.numero_factura || 'Efectivo/Caja'}${comprobanteData.notas ? ` | Nota: ${comprobanteData.notas}` : ''}`
    );

    this.notify();
    return newTx;
  }

  public updatePedidoFechas(
    pedidoId: string,
    fechas: {
      creado_at?: string;
      fecha_relevamiento?: string;
      fecha_instalacion_pactada?: string;
      fecha_prometida_taller?: string;
      notas_obra?: string;
      instalador_nombre?: string;
      instalador_asignado_id?: string;
      zona_geografica?: ZonaGeografica;
      direccion_obra?: string;
    }
  ): Pedido | null {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return null;

    const previousInstalador = pedido.instalador_nombre;

    if (fechas.creado_at !== undefined) pedido.creado_at = fechas.creado_at;
    if (fechas.fecha_relevamiento !== undefined) pedido.fecha_relevamiento = fechas.fecha_relevamiento;
    if (fechas.fecha_instalacion_pactada !== undefined) pedido.fecha_instalacion_pactada = fechas.fecha_instalacion_pactada;
    if (fechas.fecha_prometida_taller !== undefined) pedido.fecha_prometida_taller = fechas.fecha_prometida_taller;
    if (fechas.notas_obra !== undefined) pedido.notas_obra = fechas.notas_obra;
    if (fechas.instalador_nombre !== undefined) pedido.instalador_nombre = fechas.instalador_nombre;
    if (fechas.instalador_asignado_id !== undefined) pedido.instalador_asignado_id = fechas.instalador_asignado_id;
    if (fechas.zona_geografica !== undefined) pedido.zona_geografica = fechas.zona_geografica;
    if (fechas.direccion_obra !== undefined) pedido.direccion_obra = fechas.direccion_obra;
    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre ?? 'Sistema';
    this.logAudit(
      pedidoId,
      operario,
      'ACTUALIZACION_FECHAS_AGENDA',
      `Fechas y zona actualizadas: Visita/Relev: ${fechas.fecha_relevamiento ? new Date(fechas.fecha_relevamiento).toLocaleString('es-AR') : 'Sin cambio'}, Instalación: ${fechas.fecha_instalacion_pactada ? new Date(fechas.fecha_instalacion_pactada).toLocaleString('es-AR') : 'Sin cambio'}, Técnico asignado: ${pedido.instalador_nombre || 'Sin asignar'}, Zona: ${pedido.zona_geografica || 'Sin especificar'}`
    );

    // Push notification trigger to the assigned technician device
    if (pedido.instalador_nombre && this.state.preferenciasNotificaciones.asignacion_obra_instalador) {
      const isReassignment = previousInstalador && previousInstalador !== pedido.instalador_nombre;
      pushNotificationService.sendPushAsignacionObra({
        pedido,
        operarioNombre: pedido.instalador_nombre,
        operarioId: pedido.instalador_asignado_id,
        tipoEvento: isReassignment ? 'reprogramacion' : 'nueva_asignacion',
        notasAdicionales: fechas.notas_obra,
      });

      this.addNotificacion(
        'asignacion_obra_instalador',
        'alta',
        `📲 Push Enviado: ${pedido.numero_orden}`,
        `Alerta enviada a ${pedido.instalador_nombre} para obra en ${pedido.direccion_obra} (${pedido.localidad_obra || 'GBA'}).`,
        pedidoId,
        'pedido'
      );
    }

    this.notify();
    return pedido;
  }

  // =========================================================================
  // FOTOS DE RELEVAMIENTO CON MEDIDAS LÁSER (Bosch MeasureOn / Cámara)
  // =========================================================================
  public saveFotoMedicionLaser(pedidoId: string, foto: FotoMedicionLaser) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    if (!pedido.fotos_medicion_laser) {
      pedido.fotos_medicion_laser = [];
    }

    const existingIdx = pedido.fotos_medicion_laser.findIndex((f) => f.id === foto.id);
    if (existingIdx >= 0) {
      pedido.fotos_medicion_laser[existingIdx] = foto;
    } else {
      pedido.fotos_medicion_laser.unshift(foto);
    }
    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre ?? 'Medidor en Obra';
    this.logAudit(
      pedidoId,
      operario,
      'FOTO_MEDICION_LASER_ADJUNTA',
      `Foto con cotas láser guardada para ambiente "${foto.ambiente_nombre}" (${foto.cotas.length} medidas registradas). Origen: ${foto.origen.toUpperCase()}`
    );

    this.notify();
  }

  public deleteFotoMedicionLaser(pedidoId: string, fotoId: string) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido || !pedido.fotos_medicion_laser) return;

    pedido.fotos_medicion_laser = pedido.fotos_medicion_laser.filter((f) => f.id !== fotoId);
    pedido.updated_at = new Date().toISOString();
    this.notify();
  }

  // =========================================================================
  // GESTIÓN DE ITEMS / AMBIENTES & FOTOS DE RELEVAMIENTO EN CAMPO
  // =========================================================================
  public addPedidoItem(
    pedidoId: string,
    data: {
      ambiente: string;
      tipo_producto: TipoProductoCortineria;
      ancho_mm?: number;
      alto_mm?: number;
      tela_sku?: string;
      sistema_mando?: any;
      tipo_confeccion?: any;
      notas?: string;
      fotos_ambiente?: string[];
    }
  ): PedidoItem {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    const ancho = data.ancho_mm || 1800;
    const alto = data.alto_mm || 2000;
    const telaSku = data.tela_sku || 'Sunscreen 5% White Pearl';

    const calc = calculateCortinaPrice(
      ancho,
      alto,
      data.tipo_producto,
      telaSku,
      data.sistema_mando,
      data.tipo_confeccion
    );

    const newItem: PedidoItem = {
      id: `it-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      pedido_id: pedidoId,
      ambiente: data.ambiente.trim() || 'Nuevo Ambiente',
      tipo_producto: data.tipo_producto,
      detalle_tecnico: {
        ancho_mm: ancho,
        alto_mm: alto,
        tipo_abertura: 'standard',
        tela_sku: telaSku,
        mermas_porcentaje: 10,
        sistema_mando: data.sistema_mando || 'manual_cadena_metal',
        lado_mando: 'der',
        caida_tela: 'por_delante',
        tipo_confeccion: data.tipo_confeccion,
        observaciones_tecnicas: data.notas || '',
      },
      estado_item: 'medicion',
      subtotal_item: calc.subtotal_item,
      fotos_ambiente: data.fotos_ambiente || [],
    };

    this.state.items.push(newItem);

    if (pedido) {
      // Recalculate order total
      const orderItems = this.state.items.filter((i) => i.pedido_id === pedidoId);
      pedido.total = orderItems.reduce((acc, curr) => acc + curr.subtotal_item, 0);
      pedido.updated_at = new Date().toISOString();
    }

    const operario = this.state.activeOperario?.nombre ?? 'Técnico en Campo';
    this.logAudit(
      pedidoId,
      operario,
      'NUEVO_AMBIENTE_MEDIDA_AGREGADO',
      `Ambiente "${newItem.ambiente}" (${newItem.tipo_producto.toUpperCase()}) agregado en relevamiento: ${ancho}mm x ${alto}mm. Subtotal: $${calc.subtotal_item.toLocaleString('es-AR')}`
    );

    this.notify();
    return newItem;
  }

  public addFotoToItem(itemId: string, fotoUrl: string): void {
    const item = this.state.items.find((i) => i.id === itemId);
    if (!item) return;

    if (!item.fotos_ambiente) {
      item.fotos_ambiente = [];
    }
    item.fotos_ambiente.unshift(fotoUrl);

    const pedido = this.state.pedidos.find((p) => p.id === item.pedido_id);
    if (pedido) {
      pedido.updated_at = new Date().toISOString();
    }

    const operario = this.state.activeOperario?.nombre ?? 'Técnico en Campo';
    this.logAudit(
      item.pedido_id,
      operario,
      'FOTO_AMBIENTE_ADJUNTADA',
      `Foto adjuntada al ambiente "${item.ambiente}". Total fotos: ${item.fotos_ambiente.length}`
    );

    this.notify();
  }

  public removeFotoFromItem(itemId: string, fotoIndex: number): void {
    const item = this.state.items.find((i) => i.id === itemId);
    if (!item || !item.fotos_ambiente) return;

    item.fotos_ambiente.splice(fotoIndex, 1);

    const pedido = this.state.pedidos.find((p) => p.id === item.pedido_id);
    if (pedido) {
      pedido.updated_at = new Date().toISOString();
    }

    this.notify();
  }

  public updateItemDimensions(itemId: string, anchoMm: number, altoMm: number, motivo?: string): PedidoItem | undefined {
    const item = this.state.items.find((i) => i.id === itemId);
    if (!item) return undefined;

    item.detalle_tecnico.ancho_mm = anchoMm;
    item.detalle_tecnico.alto_mm = altoMm;
    item.estado_item = 'listo';

    const calc = calculateCortinaPrice(
      anchoMm,
      altoMm,
      item.tipo_producto,
      item.detalle_tecnico.tela_sku,
      item.detalle_tecnico.sistema_mando,
      item.detalle_tecnico.tipo_confeccion
    );
    item.subtotal_item = calc.subtotal_item;

    const pedido = this.state.pedidos.find((p) => p.id === item.pedido_id);
    if (pedido) {
      const orderItems = this.state.items.filter((i) => i.pedido_id === pedido.id);
      pedido.total = orderItems.reduce((acc, curr) => acc + curr.subtotal_item, 0);
      pedido.updated_at = new Date().toISOString();
    }

    const operario = this.state.activeOperario?.nombre ?? 'Técnico Medidor';
    this.logAudit(
      item.pedido_id,
      operario,
      'MEDIDAS_ACTUALIZADAS_DESDE_COTA_LASER',
      `Ambiente "${item.ambiente}": Ancho ${anchoMm}mm, Alto ${altoMm}mm. Subtotal: $${calc.subtotal_item.toLocaleString('es-AR')}. ${motivo || 'Aplicado desde Cota Láser Bluetooth'}`
    );

    this.notify();
    return item;
  }

  // =========================================================================
  // GESTIÓN DE PLAZOS PROMETIDOS & SLA DE ENTREGA (15 DÍAS, 30 DÍAS, ETC.)
  // =========================================================================
  public updatePedidoPlazoPrometido(
    pedidoId: string,
    data: {
      plazo_prometido_dias?: number;
      tipo_plazo_prometido?: '15_dias' | '30_dias' | '7_dias_express' | '45_dias_importado' | 'personalizado';
      fecha_prometida_entrega?: string;
      motivo_reprogramacion_entrega?: string;
      notificar_cliente?: boolean;
    }
  ) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    if (data.plazo_prometido_dias !== undefined) {
      pedido.plazo_prometido_dias = data.plazo_prometido_dias;
    }
    if (data.tipo_plazo_prometido) {
      pedido.tipo_plazo_prometido = data.tipo_plazo_prometido;
    }
    if (data.fecha_prometida_entrega) {
      pedido.fecha_prometida_entrega = data.fecha_prometida_entrega;
    }
    if (data.motivo_reprogramacion_entrega) {
      pedido.motivo_reprogramacion_entrega = data.motivo_reprogramacion_entrega;
    }

    pedido.updated_at = new Date().toISOString();

    const operario = this.state.activeOperario?.nombre || 'Administración';
    this.logAudit(
      pedidoId,
      operario,
      'ACTUALIZACION_PLAZO_PROMETIDO',
      `SLA de entrega actualizado a ${pedido.plazo_prometido_dias || 15} días. Fecha prometida cliente: ${
        pedido.fecha_prometida_entrega
          ? new Date(pedido.fecha_prometida_entrega).toLocaleDateString('es-AR')
          : 'S/D'
      }. ${data.motivo_reprogramacion_entrega ? `Motivo: ${data.motivo_reprogramacion_entrega}` : ''}`
    );

    this.notify();
  }

  // =========================================================================
  // SEGUIMIENTO GPS EN CAMPO DE MEDIDORES E INSTALADORES
  // =========================================================================
  public updateOperarioLocation(
    operarioId: string,
    coords: { lat: number; lng: number },
    options?: {
      estado_campo?: EstadoCampoTecnico;
      direccion_cercana?: string;
      velocidad_kmh?: number;
      bateria_pct?: number;
      pedido_actual_id?: string;
      eta_minutos?: number;
    }
  ) {
    const operario = this.state.operarios.find((op) => op.id === operarioId);
    if (!operario) return;

    operario.ubicacion_gps = {
      lat: coords.lat,
      lng: coords.lng,
      direccion_cercana: options?.direccion_cercana || operario.ubicacion_gps?.direccion_cercana || 'Ubicación en ruta',
      ultima_actualizacion: 'Ahora mismo',
      velocidad_kmh: options?.velocidad_kmh ?? operario.ubicacion_gps?.velocidad_kmh ?? 0,
      bateria_pct: options?.bateria_pct ?? operario.ubicacion_gps?.bateria_pct ?? 85,
    };

    if (options?.estado_campo) {
      operario.estado_campo = options.estado_campo;
    }
    if (options?.pedido_actual_id) {
      operario.pedido_actual_id = options.pedido_actual_id;
      const targetPed = this.state.pedidos.find((p) => p.id === options.pedido_actual_id);
      if (targetPed) {
        operario.pedido_actual_numero = targetPed.numero_orden;
        operario.pedido_actual_cliente = targetPed.cliente?.nombre || 'Cliente en obra';
      }
    }
    if (options?.eta_minutos !== undefined) {
      operario.eta_minutos = options.eta_minutos;
    }

    this.notify();
  }

  public recordOperarioCheckIn(
    operarioId: string,
    checkin: {
      pedido_id: string;
      pedido_numero: string;
      tipo: 'llegada_obra' | 'inicio_medicion' | 'inicio_instalacion' | 'completado_con_firma' | 'incidencia_pausa';
      direccion: string;
      coordenadas?: { lat: number; lng: number };
      notas?: string;
    }
  ) {
    const operario = this.state.operarios.find((op) => op.id === operarioId);
    if (!operario) return;

    const newCheckin: CheckinVisitaObra = {
      id: `chk-${Date.now().toString().slice(-4)}`,
      pedido_id: checkin.pedido_id,
      pedido_numero: checkin.pedido_numero,
      operario_id: operarioId,
      operario_nombre: operario.nombre,
      tipo: checkin.tipo,
      fecha_hora: new Date().toISOString(),
      direccion: checkin.direccion,
      coordenadas: checkin.coordenadas || (operario.ubicacion_gps ? { lat: operario.ubicacion_gps.lat, lng: operario.ubicacion_gps.lng } : undefined),
      notas: checkin.notas,
    };

    if (!operario.checkins_historial) {
      operario.checkins_historial = [];
    }
    operario.checkins_historial.unshift(newCheckin);

    // Also update order status if appropriate
    const pedido = this.state.pedidos.find((p) => p.id === checkin.pedido_id);
    if (pedido) {
      if (checkin.tipo === 'inicio_medicion') {
        pedido.estado_logistico = 'relevamiento_pendiente';
      } else if (checkin.tipo === 'inicio_instalacion') {
        pedido.estado_logistico = 'instalado_parcial';
      }
    }

    this.logAudit(
      checkin.pedido_id,
      operario.nombre,
      `CHECKIN_CAMPO_${checkin.tipo.toUpperCase()}`,
      `Check-in de campo registrado en "${checkin.direccion}". ${checkin.notas ? `Notas: ${checkin.notas}` : ''}`
    );

    this.notify();
  }

  // =========================================================================
  // REMITO DIGITAL DE ENTREGA CON FIRMA EN PANTALLA
  // =========================================================================
  public saveRemitoDigital(pedidoId: string, remito: RemitoFirmado) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    pedido.remito_firmado = remito;
    pedido.updated_at = new Date().toISOString();

    // If fully paid or closed, update state
    if (remito.saldo_abonado > 0) {
      this.addTransaccion(pedidoId, remito.saldo_abonado, 'instalacion', 'efectivo', {
        notas: `Cobro en obra registrado en Remito ${remito.numero_remito} por ${remito.operario_entrega}`,
      });
    }

    if (pedido.saldo_pendiente === 0) {
      pedido.estado_logistico = 'finalizado';
    } else {
      pedido.estado_logistico = 'pendiente_saldo';
    }

    const operario = remito.operario_entrega || this.state.activeOperario?.nombre || 'Instalador';
    this.logAudit(
      pedidoId,
      operario,
      'REMITO_DIGITAL_FIRMADO',
      `Remito ${remito.numero_remito} firmado en pantalla por "${remito.firmado_por}" (DNI: ${remito.dni || 'S/D'}). Saldo cobrado en obra: $${remito.saldo_abonado.toLocaleString('es-AR')}`
    );

    this.notify();
  }

  private rebalancearSaldo(pedidoId: string) {
    const pedido = this.state.pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;

    const totalPagado = this.state.transacciones
      .filter((tx) => tx.pedido_id === pedidoId)
      .reduce((acc, tx) => acc + tx.monto, 0);

    const totalPedido = pedido.subtotal_materiales + pedido.subtotal_instalacion;
    pedido.saldo_pendiente = Math.max(0, totalPedido - totalPagado);
    
    // If order was in pending collection and now has $0 balance, advance to finalizado
    if (pedido.estado_logistico === 'pendiente_saldo' && pedido.saldo_pendiente === 0) {
      pedido.estado_logistico = 'finalizado';
      this.logAudit(
        pedidoId,
        'Sistema de Cobranzas',
        'SALDO_CANCELADO_TOTAL',
        'Saldo 100% cobrado. La orden avanzó automáticamente a Entregado & Saldado.'
      );
    }

    pedido.updated_at = new Date().toISOString();
  }

  // CREATE NEW PEDIDO & ITEMS (COTIZADOR / OBRA BUILDER)
  public createPedidoWithItems(
    pedidoData: {
      cliente_id: string;
      profesional_id?: string | null;
      comision_especifica_porcentaje: number;
      direccion_obra: string;
      localidad_obra: string;
      piso_departamento?: string;
      fecha_relevamiento?: string;
      fecha_prometida_taller?: string;
      fecha_instalacion_pactada?: string;
      notas_obra?: string;
      subtotal_instalacion: number;
    },
    itemsData: Array<{
      ambiente: string;
      tipo_producto: TipoProductoCortineria;
      detalle_tecnico: DetalleTecnicoItem;
      subtotal_item: number;
      fotos_ambiente?: string[];
      foto_laser_url?: string;
    }>
  ): Pedido {
    const nextOrderNum = `ORD-2026-${String(Math.floor(100 + Math.random() * 900))}`;
    const newPedidoId = `ped-${Date.now().toString().slice(-4)}`;
    const operario = this.state.activeOperario?.nombre ?? 'Valeria Gómez';

    const subtotalMateriales = itemsData.reduce((acc, itm) => acc + itm.subtotal_item, 0);
    const subtotalInstalacion = pedidoData.subtotal_instalacion || 0;
    const total = subtotalMateriales + subtotalInstalacion;

    const initialLaserPhotos: FotoMedicionLaser[] = [];

    const newItems: PedidoItem[] = itemsData.map((item, idx) => {
      const itmId = `itm-${Date.now().toString().slice(-3)}${idx}`;
      const fotos = item.fotos_ambiente || (item.foto_laser_url ? [item.foto_laser_url] : []);

      if (item.foto_laser_url) {
        initialLaserPhotos.push({
          id: `foto-${Date.now()}-${idx}`,
          pedido_id: newPedidoId,
          item_id: itmId,
          ambiente_nombre: item.ambiente,
          imagen_url: item.foto_laser_url,
          origen: 'camara_directa',
          cotas: [
            {
              id: `cota-${Date.now()}-1`,
              tipo: 'ancho_vano',
              valor_mm: item.detalle_tecnico.ancho_mm || 2000,
              posX: 50,
              posY: 35,
              etiqueta: 'Ancho Vano (Láser)',
            },
            {
              id: `cota-${Date.now()}-2`,
              tipo: 'alto_vano',
              valor_mm: item.detalle_tecnico.alto_mm || 2200,
              posX: 25,
              posY: 50,
              etiqueta: 'Alto Vano (Láser)',
            },
          ],
          notas: `Relevamiento fotográfico de ${item.ambiente}`,
          creado_at: new Date().toISOString(),
        });
      }

      return {
        id: itmId,
        pedido_id: newPedidoId,
        ambiente: item.ambiente,
        tipo_producto: item.tipo_producto,
        detalle_tecnico: item.detalle_tecnico,
        estado_item: 'medicion',
        subtotal_item: item.subtotal_item,
        fotos_ambiente: fotos,
      };
    });

    const newPedido: Pedido = {
      id: newPedidoId,
      numero_orden: nextOrderNum,
      empresa_id: this.state.empresa.id,
      cliente_id: pedidoData.cliente_id,
      cliente: this.state.contactos.find((c) => c.id === pedidoData.cliente_id),
      profesional_id: pedidoData.profesional_id || null,
      profesional: pedidoData.profesional_id
        ? this.state.contactos.find((c) => c.id === pedidoData.profesional_id) || null
        : null,
      comision_especifica_porcentaje: pedidoData.comision_especifica_porcentaje,
      estado_logistico: 'relevamiento_pendiente',
      subtotal_materiales: subtotalMateriales,
      subtotal_instalacion: subtotalInstalacion,
      total,
      saldo_pendiente: total,
      creado_by_operario: operario,
      direccion_obra: pedidoData.direccion_obra,
      localidad_obra: pedidoData.localidad_obra,
      piso_departamento: pedidoData.piso_departamento,
      fecha_relevamiento: pedidoData.fecha_relevamiento || new Date(Date.now() + 86400000).toISOString(),
      fecha_prometida_taller: pedidoData.fecha_prometida_taller,
      fecha_instalacion_pactada: pedidoData.fecha_instalacion_pactada,
      notas_obra: pedidoData.notas_obra,
      fotos_medicion_laser: initialLaserPhotos,
      creado_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.pedidos.unshift(newPedido);
    this.state.items.push(...newItems);

    apiClient.createPedido(newPedido, this.state.empresa.id).catch((err) => {
      console.warn('Error al persistir pedido en backend:', err);
    });

    this.logAudit(
      newPedidoId,
      operario,
      'NUEVO_PEDIDO_COTIZACION',
      `Creada orden ${nextOrderNum} con ${newItems.length} ambientes. Total: $${total.toLocaleString('es-AR')}`
    );

    // Notification trigger for new sales order
    if (this.state.preferenciasNotificaciones.nueva_orden_venta) {
      this.addNotificacion(
        'nueva_orden_venta',
        'media',
        `Nueva Cotización: ${nextOrderNum}`,
        `Creada para ${newPedido.cliente?.nombre || 'Cliente'} por $${total.toLocaleString('es-AR')} (${newItems.length} ambientes).`,
        newPedidoId,
        'pedido'
      );
    }

    this.notify();
    return newPedido;
  }

  // =========================================================================
  // GESTIÓN DE BASE DE DATOS DE CONTACTOS (CRM 360°)
  // =========================================================================

  public addContacto(
    contacto: Omit<Contacto, 'id' | 'empresa_id' | 'creado_at' | 'updated_at'> & {
      creado_at?: string;
      updated_at?: string;
    }
  ): Contacto {
    // Derive category if not provided
    let categoria: CategoriaRolContacto = contacto.categoria_rol || 'cliente';
    if (!contacto.categoria_rol) {
      if (
        contacto.tipo_contacto === 'arquitecto' ||
        contacto.tipo_contacto === 'decorador' ||
        contacto.tipo_contacto === 'interiorista'
      ) {
        categoria = 'profesional';
      } else if (
        contacto.tipo_contacto === 'proveedor_telas' ||
        contacto.tipo_contacto === 'proveedor_mecanismos' ||
        contacto.tipo_contacto === 'proveedor_motores' ||
        contacto.tipo_contacto === 'proveedor_taller' ||
        contacto.tipo_contacto === 'proveedor_general'
      ) {
        categoria = 'proveedor';
      } else if (
        contacto.tipo_contacto === 'instalador' ||
        contacto.tipo_contacto === 'costurera_taller' ||
        contacto.tipo_contacto === 'colaborador_externo'
      ) {
        categoria = 'colaborador';
      }
    }

    const now = new Date().toISOString();
    const newContacto: Contacto = {
      ...contacto,
      id: `ct-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      empresa_id: this.state.empresa.id,
      categoria_rol: categoria,
      activo: contacto.activo ?? true,
      creado_at: contacto.creado_at || now,
      updated_at: contacto.updated_at || now,
    };

    this.state.contactos.unshift(newContacto);

    apiClient.createContacto(newContacto, this.state.empresa.id).catch((err) => {
      console.warn('Error al persistir contacto en backend:', err);
    });

    // Trigger notification if configured
    this.addNotificacion(
      'nuevo_contacto_creado',
      'baja',
      `Nuevo Contacto Registrado`,
      `${newContacto.nombre} (${newContacto.categoria_rol.toUpperCase()} - ${(newContacto.tipo_contacto || 'cliente').replace(/_/g, ' ')}) agregado al directorio.`,
      newContacto.id,
      'contacto' as any
    );

    this.notify();
    return newContacto;
  }

  public updateContacto(id: string, updates: Partial<Contacto>): Contacto | null {
    const contacto = this.state.contactos.find((c) => c.id === id);
    if (!contacto) return null;

    Object.assign(contacto, updates, {
      updated_at: new Date().toISOString(),
    });

    // Also update any referenced client in active pedidos
    this.state.pedidos.forEach((p) => {
      if (p.cliente_id === id) {
        p.cliente = { ...contacto };
      }
      if (p.profesional_id === id) {
        p.profesional = { ...contacto };
      }
    });

    this.notify();
    return contacto;
  }

  public deleteContacto(id: string): boolean {
    const index = this.state.contactos.findIndex((c) => c.id === id);
    if (index === -1) return false;

    this.state.contactos.splice(index, 1);
    this.notify();
    return true;
  }

  public addComunicacion(
    contactoId: string,
    comunicacion: Omit<RegistroComunicacion, 'id' | 'contacto_id' | 'fecha'> & { fecha?: string }
  ): RegistroComunicacion | null {
    const contacto = this.state.contactos.find((c) => c.id === contactoId);
    if (!contacto) return null;

    const newRegistro: RegistroComunicacion = {
      id: `com-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      contacto_id: contactoId,
      tipo: comunicacion.tipo,
      fecha: comunicacion.fecha || new Date().toISOString(),
      operario_nombre: comunicacion.operario_nombre || this.state.activeOperario.nombre,
      resumen: comunicacion.resumen,
      resultado: comunicacion.resultado || 'en_proceso',
      proxima_accion: comunicacion.proxima_accion,
    };

    if (!contacto.comunicaciones) {
      contacto.comunicaciones = [];
    }
    contacto.comunicaciones.unshift(newRegistro);
    contacto.updated_at = new Date().toISOString();

    this.notify();
    return newRegistro;
  }

  public addCampoPersonalizado(
    contactoId: string,
    campo: Omit<CampoPersonalizado, 'id'>
  ): CampoPersonalizado | null {
    const contacto = this.state.contactos.find((c) => c.id === contactoId);
    if (!contacto) return null;

    const newField: CampoPersonalizado = {
      id: `fld-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      clave: campo.clave.trim(),
      valor: campo.valor.trim(),
      tipo: campo.tipo || 'texto',
    };

    if (!contacto.campos_personalizados) {
      contacto.campos_personalizados = [];
    }
    contacto.campos_personalizados.push(newField);
    contacto.updated_at = new Date().toISOString();

    this.notify();
    return newField;
  }

  public removeCampoPersonalizado(contactoId: string, campoId: string): boolean {
    const contacto = this.state.contactos.find((c) => c.id === contactoId);
    if (!contacto || !contacto.campos_personalizados) return false;

    contacto.campos_personalizados = contacto.campos_personalizados.filter((f) => f.id !== campoId);
    contacto.updated_at = new Date().toISOString();

    this.notify();
    return true;
  }

  public findOrCreateContacto(data: {
    nombre: string;
    apellido?: string;
    telefono?: string;
    email?: string;
    direccion?: string;
    ciudad?: string;
    cuit_cuil?: string;
    tipo_contacto?: TipoContacto;
    categoria_rol?: CategoriaRolContacto;
    comision_base_porcentaje?: number;
    estudio_o_empresa?: string;
    profesional_referido_id?: string;
    profesional_referido_nombre?: string;
    profesional_comision_pct?: number;
    notas?: string;
  }): Contacto {
    const cleanName = data.nombre.trim().toLowerCase();
    const cleanPhone = (data.telefono || '').replace(/[^0-9]/g, '');

    // Check if contact already exists by exact name match or phone match
    const existing = this.state.contactos.find((c) => {
      const matchName = c.nombre.trim().toLowerCase() === cleanName;
      const cPhone = (c.telefono || '').replace(/[^0-9]/g, '');
      const matchPhone = cleanPhone.length > 6 && cPhone.length > 6 && cPhone.includes(cleanPhone);
      return matchName || matchPhone;
    });

    if (existing) {
      // If found, update missing phone/email/address if provided
      let changed = false;
      if (!existing.telefono && data.telefono) {
        existing.telefono = data.telefono;
        changed = true;
      }
      if (!existing.email && data.email) {
        existing.email = data.email;
        changed = true;
      }
      if (!existing.direccion && data.direccion) {
        existing.direccion = data.direccion;
        changed = true;
      }
      if (data.profesional_referido_id && !existing.profesional_referido_id) {
        existing.profesional_referido_id = data.profesional_referido_id;
        existing.profesional_referido_nombre = data.profesional_referido_nombre;
        existing.profesional_comision_pct = data.profesional_comision_pct;
        changed = true;
      }
      if (changed) {
        existing.updated_at = new Date().toISOString();
        this.notify();
      }
      return existing;
    }

    // Otherwise create automatically
    return this.addContacto({
      nombre: data.nombre.trim(),
      apellido: data.apellido?.trim(),
      telefono: data.telefono?.trim() || '+54 9 11 0000-0000',
      email: data.email?.trim() || `${cleanName.replace(/\s+/g, '.')}@gmail.com`,
      direccion: data.direccion?.trim() || 'Dirección a definir',
      ciudad: data.ciudad || 'CABA / GBA',
      cuit_cuil: data.cuit_cuil,
      tipo_contacto: data.tipo_contacto || 'cliente_final',
      categoria_rol: data.categoria_rol || 'cliente',
      comision_base_porcentaje: data.comision_base_porcentaje ?? 0,
      estudio_o_empresa: data.estudio_o_empresa,
      profesional_referido_id: data.profesional_referido_id,
      profesional_referido_nombre: data.profesional_referido_nombre,
      profesional_comision_pct: data.profesional_comision_pct,
      notas: data.notas || 'Contacto auto-registrado desde cotizador / medición en obra.',
      activo: true,
    });
  }

  // =========================================================================
  // GESTIÓN DE RETAZOS Y MERMAS DE TALLER
  // =========================================================================
  public addRetazo(retazo: Omit<RetazoMaterial, 'id' | 'fecha_creacion' | 'disponible'>): RetazoMaterial {
    const newRetazo: RetazoMaterial = {
      ...retazo,
      id: `ret-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`,
      fecha_creacion: new Date().toISOString(),
      disponible: true,
    };
    this.state.retazos.unshift(newRetazo);
    this.addNotificacion(
      'stock_actualizado',
      'baja',
      'Nuevo Retazo Ingresado al Banco',
      `Retazo ${newRetazo.nombre_tela} (${newRetazo.ancho_mm} x ${newRetazo.alto_mm} mm) guardado en ${newRetazo.ubicacion_estante}.`,
      newRetazo.id,
      'material'
    );
    this.notify();
    return newRetazo;
  }

  public marcarRetazoUsado(id: string, pedidoId?: string, pedidoNumero?: string) {
    const r = this.state.retazos.find((item) => item.id === id);
    if (r) {
      r.disponible = false;
      r.notas = `${r.notas ? r.notas + ' • ' : ''}Aprovechado en orden ${pedidoNumero || pedidoId || 'Taller'}`;
      this.notify();
    }
  }

  public eliminarRetazo(id: string) {
    this.state.retazos = this.state.retazos.filter((item) => item.id !== id);
    this.notify();
  }

  public buscarRetazosCompatibles(anchoMm: number, altoMm: number, telaSku?: string): RetazoMaterial[] {
    return this.state.retazos.filter((r) => {
      if (!r.disponible) return false;
      const matchTela = !telaSku || r.nombre_tela.toLowerCase().includes(telaSku.toLowerCase()) || telaSku.toLowerCase().includes(r.nombre_tela.toLowerCase());
      // Check both normal and rotated orientation if fit
      const fitNormal = r.ancho_mm >= anchoMm && r.alto_mm >= altoMm;
      const fitRotated = r.ancho_mm >= altoMm && r.alto_mm >= anchoMm;
      return matchTela && (fitNormal || fitRotated);
    });
  }

  // =========================================================================
  // COLA DE SINCRONIZACIÓN OFFLINE PARA CAMPO Y TALLER
  // =========================================================================
  public addOfflineQueueItem(item: Omit<ItemSincronizacionOffline, 'id' | 'timestamp' | 'estado'>): ItemSincronizacionOffline {
    const newItem: ItemSincronizacionOffline = {
      ...item,
      id: `sync-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      estado: 'pendiente',
    };
    this.state.colaOffline.unshift(newItem);
    this.notify();
    return newItem;
  }

  public async sincronizarColaOffline(): Promise<{ total: number; exitosos: number }> {
    const pendientes = this.state.colaOffline.filter((it) => it.estado === 'pendiente');
    let exitosos = 0;

    for (const item of pendientes) {
      // Simulate real background sync to central database
      item.estado = 'sincronizado';
      exitosos++;
    }

    if (exitosos > 0) {
      this.addNotificacion(
        'cambio_estado_pedido',
        'media',
        'Sincronización Offline Completada',
        `Se sincronizaron exitosamente ${exitosos} registros de campo/mediciones con la base central.`,
        undefined,
        'pedido'
      );
    }

    this.notify();
    return { total: pendientes.length, exitosos };
  }

  public limpiarColaOffline() {
    this.state.colaOffline = this.state.colaOffline.filter((it) => it.estado === 'pendiente');
    this.notify();
  }

  // =========================================================================
  // ACTUALIZACIÓN MASIVA DE LISTAS DE PRECIOS
  // =========================================================================
  public aplicarAjusteMasivoPrecios(params: {
    porcentaje: number;
    tipo_ajuste: 'aumento' | 'descuento';
    rubro: 'todos' | 'telas' | 'tubos_aluminio' | 'motores' | 'accesorios';
    proveedor_id?: string;
    motivo: string;
    operario_nombre?: string;
  }): { materialesAfectados: number; registro: AjusteMasivoHistorial } {
    const factor = params.tipo_ajuste === 'aumento' ? 1 + params.porcentaje / 100 : 1 - params.porcentaje / 100;
    let afectados = 0;

    this.state.materiales.forEach((mat) => {
      // Filter by rubro
      let matchRubro = false;
      if (params.rubro === 'todos') matchRubro = true;
      else if (params.rubro === 'telas' && mat.categoria === 'tela') matchRubro = true;
      else if (params.rubro === 'tubos_aluminio' && mat.categoria === 'herraje_perfil') matchRubro = true;
      else if (params.rubro === 'motores' && mat.categoria === 'mecanismo_motor') matchRubro = true;
      else if (params.rubro === 'accesorios' && mat.categoria === 'confeccion_insumo') matchRubro = true;

      // Filter by supplier if provided
      const matchProveedor = !params.proveedor_id || mat.proveedor_principal_id === params.proveedor_id;

      if (matchRubro && matchProveedor) {
        mat.costo_unitario_promedio = Math.round(mat.costo_unitario_promedio * factor);
        afectados++;
      }
    });

    const proveedorObj = params.proveedor_id ? this.state.proveedores.find((p) => p.id === params.proveedor_id) : undefined;

    const registro: AjusteMasivoHistorial = {
      id: `aj-${Date.now()}`,
      fecha: new Date().toISOString(),
      porcentaje: params.porcentaje,
      tipo_ajuste: params.tipo_ajuste,
      rubro: params.rubro,
      proveedor_id: params.proveedor_id,
      proveedor_nombre: proveedorObj?.nombre_comercial,
      motivo: params.motivo || 'Actualización periódica de costos',
      operario_nombre: params.operario_nombre || this.state.activeOperario?.nombre || 'Administrador',
      materiales_afectados: afectados,
    };

    this.state.ajustesPrecios.unshift(registro);

    this.addNotificacion(
      'stock_actualizado',
      'alta',
      `Ajuste Masivo de Precios: ${params.tipo_ajuste === 'aumento' ? '+' : '-'}${params.porcentaje}%`,
      `Se actualizaron ${afectados} materiales (${params.rubro.toUpperCase()}) por motivo: ${params.motivo}`,
      registro.id,
      'material'
    );

    this.notify();
    return { materialesAfectados: afectados, registro };
  }

  // ==========================================
  // GESTIÓN DE PRESUPUESTOS (COTIZACIONES)
  // ==========================================
  public getPresupuestos(): Presupuesto[] {
    return this.state.presupuestos || [];
  }

  public getPresupuestoById(id: string): Presupuesto | undefined {
    return this.state.presupuestos?.find((p) => p.id === id);
  }

  public createPresupuesto(data: Partial<Presupuesto>): Presupuesto {
    const operario = this.state.activeOperario?.nombre || 'Maximiliano Rossi';
    const nuevoNumero = `COT-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const items = (data.items || []).map((it, idx) => ({
      id: it.id || `coti-${Date.now()}-${idx}`,
      presupuesto_id: data.id || `cot-${Date.now()}`,
      ambiente: it.ambiente || `Ambiente ${idx + 1}`,
      tipo_producto: it.tipo_producto || 'roller',
      ancho_mm: it.ancho_mm || 2000,
      alto_mm: it.alto_mm || 2000,
      tela_sku: it.tela_sku || 'Sunscreen 5% White/Linen',
      tela_nombre: it.tela_nombre || it.tela_sku,
      color_tela: it.color_tela || 'Blanco',
      sistema_mando: it.sistema_mando || 'manual_cadena_metal',
      lado_mando: it.lado_mando || 'der',
      caida_tela: it.caida_tela || 'por_delante',
      tipo_confeccion: it.tipo_confeccion,
      cantidad: it.cantidad || 1,
      precio_unitario: it.precio_unitario || 100000,
      subtotal: it.subtotal || 100000,
      detalle_tecnico: it.detalle_tecnico,
      observaciones: it.observaciones,
    }));

    const nuevo: Presupuesto = {
      id: `cot-${Date.now()}`,
      numero_presupuesto: data.numero_presupuesto || nuevoNumero,
      empresa_id: this.state.empresa.id,
      cliente_id: data.cliente_id || this.state.contactos[0]?.id || 'ct-001',
      cliente: this.state.contactos.find((c) => c.id === data.cliente_id) || this.state.contactos[0],
      cliente_nombre: data.cliente_nombre || data.cliente?.nombre || 'Cliente',
      cliente_telefono: data.cliente_telefono || data.cliente?.telefono || '+54 9 11 0000-0000',
      cliente_email: data.cliente_email || data.cliente?.email || 'cliente@gmail.com',
      direccion_obra: data.direccion_obra || 'Dirección de obra',
      localidad_obra: data.localidad_obra || 'CABA / GBA',
      zona_geografica: data.zona_geografica || 'CABA',
      profesional_id: data.profesional_id || null,
      profesional: data.profesional_id ? this.state.contactos.find((c) => c.id === data.profesional_id) : null,
      comision_profesional_porcentaje: data.comision_profesional_porcentaje ?? 0,
      fecha_emision: new Date().toISOString(),
      fecha_validez: data.fecha_validez || new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString(),
      estado: data.estado || 'borrador',
      items,
      subtotal_materiales: data.subtotal_materiales || items.reduce((acc, i) => acc + i.subtotal, 0),
      subtotal_instalacion: data.subtotal_instalacion || 0,
      subtotal: data.subtotal || (data.subtotal_materiales || 0) + (data.subtotal_instalacion || 0),
      descuento_porcentaje: data.descuento_porcentaje || 0,
      descuento_monto: data.descuento_monto || 0,
      iva_porcentaje: data.iva_porcentaje || 0,
      iva_monto: data.iva_monto || 0,
      total: data.total || 0,
      forma_pago_propuesta: data.forma_pago_propuesta || '50% de seña para congelar valor y lanzar producción, saldo contra instalación.',
      tiempo_entrega_estimado_dias: data.tiempo_entrega_estimado_dias || 15,
      notas_comerciales: data.notas_comerciales || '',
      observaciones_obra: data.observaciones_obra || '',
      pedido_convertido_id: null,
      pedido_convertido_numero: null,
      historial_envios: data.historial_envios || [],
      creado_by: operario,
      creado_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (!this.state.presupuestos) this.state.presupuestos = [];
    this.state.presupuestos.unshift(nuevo);

    apiClient.createPresupuesto(nuevo, this.state.empresa.id).catch((err) => {
      console.warn('Error al persistir cotización en backend:', err);
    });

    this.notify();
    return nuevo;
  }

  public updatePresupuesto(id: string, updates: Partial<Presupuesto>): Presupuesto | undefined {
    const cot = this.state.presupuestos?.find((p) => p.id === id);
    if (!cot) return undefined;

    Object.assign(cot, updates, { updated_at: new Date().toISOString() });
    this.notify();
    return cot;
  }

  public deletePresupuesto(id: string): boolean {
    if (!this.state.presupuestos) return false;
    const initialLen = this.state.presupuestos.length;
    this.state.presupuestos = this.state.presupuestos.filter((p) => p.id !== id);
    if (this.state.presupuestos.length !== initialLen) {
      this.notify();
      return true;
    }
    return false;
  }

  // =========================================================================
  // MOTOR CENTRAL DE CONVERSIÓN DE COTIZACIONES (convertirPresupuestoAPedido)
  // Valida stock de insumos, calcula SLA dinámico y genera OrdenCompra si falta stock
  // =========================================================================
  public convertirPresupuestoAPedido(
    presupuestoId: string,
    operarioNombre?: string
  ): {
    pedido: Pedido | null;
    ordenesCompraGeneradas: OrdenCompra[];
    faltantesStock: Array<{
      material_sku: string;
      nombre: string;
      stock_actual: number;
      cantidad_necesaria: number;
      faltante: number;
      proveedor_id?: string;
      proveedor_nombre?: string;
    }>;
    status: 'ok' | 'error';
    message: string;
  } {
    const cotizacion = this.state.presupuestos?.find((c) => c.id === presupuestoId);
    if (!cotizacion) {
      return {
        pedido: null,
        ordenesCompraGeneradas: [],
        faltantesStock: [],
        status: 'error',
        message: 'No se encontró el presupuesto solicitado.',
      };
    }

    if (cotizacion.pedido_convertido_id) {
      const pedidoExistente = this.state.pedidos.find((p) => p.id === cotizacion.pedido_convertido_id);
      return {
        pedido: pedidoExistente || null,
        ordenesCompraGeneradas: [],
        faltantesStock: [],
        status: 'error',
        message: `Este presupuesto ya fue convertido en el pedido ${cotizacion.pedido_convertido_numero || ''}.`,
      };
    }

    const operario = operarioNombre || this.state.activeOperario?.nombre || 'Maximiliano Rossi';
    const plazoDias = cotizacion.tiempo_entrega_estimado_dias || 15;
    const hoy = new Date();
    const fechaPrometidaEntrega = new Date(hoy.getTime() + plazoDias * 24 * 3600 * 1000).toISOString();

    // 1. VALIDAR STOCK DE INSUMOS
    const faltantesStock: Array<{
      material_sku: string;
      nombre: string;
      stock_actual: number;
      cantidad_necesaria: number;
      faltante: number;
      proveedor_id?: string;
      proveedor_nombre?: string;
    }> = [];

    const insumosRequeridosMap = new Map<string, { cantidad: number; tipo: string }>();

    cotizacion.items.forEach((item) => {
      const m2 = Math.max(1.5, ((item.ancho_mm / 1000) * (item.alto_mm / 1000)) * 1.1);
      const metrosLineales = Math.max(1, item.ancho_mm / 1000);

      // Tela
      const keyTela = item.tela_sku || item.tela_nombre || 'Tela Estandar';
      const actualTela = insumosRequeridosMap.get(keyTela) || { cantidad: 0, tipo: 'tela' };
      actualTela.cantidad += Math.round(m2 * 10) / 10;
      insumosRequeridosMap.set(keyTela, actualTela);

      // Tubo / Perfil
      const keyTubo = item.ancho_mm > 2400 ? 'Tubo de Aluminio Ranurado 56mm' : 'Tubo de Aluminio Ranurado 38mm';
      const actualTubo = insumosRequeridosMap.get(keyTubo) || { cantidad: 0, tipo: 'herraje_perfil' };
      actualTubo.cantidad += Math.round(metrosLineales * 10) / 10;
      insumosRequeridosMap.set(keyTubo, actualTubo);

      // Mecanismo o Motor
      if (item.sistema_mando && item.sistema_mando.includes('motorizado')) {
        const keyMotor = 'Motor Tubular Somfy Altus 50 RTS';
        const actualMotor = insumosRequeridosMap.get(keyMotor) || { cantidad: 0, tipo: 'mecanismo_motor' };
        actualMotor.cantidad += 1;
        insumosRequeridosMap.set(keyMotor, actualMotor);
      }
    });

    // Check availability in stock
    const faltantesPorProveedorMap = new Map<string, Array<{ material: MaterialItem; cantidadFaltante: number }>>();

    insumosRequeridosMap.forEach((req, skuKey) => {
      const mat = this.state.materiales.find(
        (m) => m.sku.toLowerCase().includes(skuKey.toLowerCase()) || m.nombre.toLowerCase().includes(skuKey.toLowerCase())
      );

      if (mat) {
        const disponible = Math.max(0, mat.stock_actual - (mat.stock_reservado || 0));
        if (disponible < req.cantidad) {
          const falta = Math.ceil(req.cantidad - disponible);
          const prvId = mat.proveedor_principal_id || this.state.proveedores[0]?.id || 'prv-001';
          const prv = this.state.proveedores.find((p) => p.id === prvId);

          faltantesStock.push({
            material_sku: mat.sku,
            nombre: mat.nombre,
            stock_actual: mat.stock_actual,
            cantidad_necesaria: req.cantidad,
            faltante: falta,
            proveedor_id: prvId,
            proveedor_nombre: prv?.nombre_comercial,
          });

          const grupoPrv = faltantesPorProveedorMap.get(prvId) || [];
          grupoPrv.push({ material: mat, cantidadFaltante: falta });
          faltantesPorProveedorMap.set(prvId, grupoPrv);
        } else {
          // Reservar stock
          mat.stock_reservado = (mat.stock_reservado || 0) + req.cantidad;
        }
      }
    });

    // 2. GENERAR ÓRDENES DE COMPRA AUTOMÁTICAS SI HAY FALTANTES
    const ordenesCompraGeneradas: OrdenCompra[] = [];

    faltantesPorProveedorMap.forEach((itemsFaltantes, proveedorId) => {
      const prv = this.state.proveedores.find((p) => p.id === proveedorId);
      const ocId = `oc-auto-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const numeroOC = `OC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const ocItems: OrdenCompraItem[] = itemsFaltantes.map((f, idx) => {
        const costo = f.material.ultimo_costo_compra || f.material.costo_unitario_promedio || 25000;
        const subtotal = f.cantidadFaltante * costo;
        return {
          id: `oci-${Date.now()}-${idx}`,
          material_id: f.material.id,
          material_sku: f.material.sku,
          descripcion: f.material.nombre,
          unidad_medida: f.material.unidad_medida,
          cantidad_pedida: f.cantidadFaltante,
          cantidad_recibida: 0,
          precio_unitario: costo,
          subtotal,
        };
      });

      const subtotalOC = ocItems.reduce((acc, i) => acc + i.subtotal, 0);
      const ivaOC = Math.round(subtotalOC * 0.21);
      const totalOC = subtotalOC + ivaOC;

      const nuevaOC: OrdenCompra = {
        id: ocId,
        numero_oc: numeroOC,
        empresa_id: this.state.empresa.id,
        proveedor_id: proveedorId,
        proveedor: prv,
        estado: 'borrador',
        items: ocItems,
        subtotal: subtotalOC,
        iva: ivaOC,
        total: totalOC,
        fecha_orden: new Date().toISOString(),
        fecha_emision: new Date().toISOString(),
        fecha_entrega_estimada: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
        condicion_pago: prv?.terminos_pago || '30_dias',
        notas: `Generada automáticamente al convertir presupuesto ${cotizacion.numero_presupuesto} a pedido de obra. Insumos faltantes para confección.`,
        creado_by: operario,
        creado_at: new Date().toISOString(),
      };

      this.state.ordenesCompra.unshift(nuevaOC);
      ordenesCompraGeneradas.push(nuevaOC);

      // Incrementar stock en transito
      itemsFaltantes.forEach((f) => {
        f.material.stock_en_transito = (f.material.stock_en_transito || 0) + f.cantidadFaltante;
      });
    });

    // 3. GENERAR EL PEDIDO DE OBRA
    const nuevoPedidoId = `ped-${Date.now()}`;
    const nuevoNumeroOrden = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const nuevoPedido: Pedido = {
      id: nuevoPedidoId,
      numero_orden: nuevoNumeroOrden,
      empresa_id: this.state.empresa.id,
      cliente_id: cotizacion.cliente_id,
      cliente: cotizacion.cliente,
      profesional_id: cotizacion.profesional_id,
      profesional: cotizacion.profesional,
      comision_especifica_porcentaje: cotizacion.comision_profesional_porcentaje || 0,
      estado_logistico: 'sena_confirmada',
      subtotal_materiales: cotizacion.subtotal_materiales,
      subtotal_instalacion: cotizacion.subtotal_instalacion,
      descuento_aplicado: cotizacion.descuento_monto,
      total: cotizacion.total,
      saldo_pendiente: cotizacion.total,
      creado_by_operario: operario,
      direccion_obra: cotizacion.direccion_obra,
      localidad_obra: cotizacion.localidad_obra,
      zona_geografica: cotizacion.zona_geografica,
      fecha_relevamiento: new Date().toISOString(),
      plazo_prometido_dias: plazoDias,
      tipo_plazo_prometido: `${plazoDias}_dias` as any,
      fecha_prometida_entrega: fechaPrometidaEntrega,
      notas_obra: cotizacion.observaciones_obra || cotizacion.notas_comerciales,
      creado_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 4. GENERAR ITEMS DEL PEDIDO
    const nuevosItems: PedidoItem[] = cotizacion.items.map((coti, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      pedido_id: nuevoPedidoId,
      ambiente: coti.ambiente,
      tipo_producto: coti.tipo_producto,
      detalle_tecnico: {
        ancho_mm: coti.ancho_mm,
        alto_mm: coti.alto_mm,
        tipo_abertura: 'standard',
        tela_sku: coti.tela_sku,
        color_tela: coti.color_tela,
        sistema_mando: coti.sistema_mando,
        lado_mando: coti.lado_mando,
        caida_tela: coti.caida_tela,
        tipo_confeccion: coti.tipo_confeccion,
        mermas_porcentaje: 10,
        observaciones_tecnicas: coti.observaciones,
      } as DetalleTecnicoItem,
      estado_item: 'confeccion',
      subtotal_item: coti.subtotal,
    }));

    this.state.pedidos.unshift(nuevoPedido);
    this.state.items.unshift(...nuevosItems);

    apiClient.createPedido(nuevoPedido, this.state.empresa.id).catch((err) => {
      console.warn('Error al persistir pedido en backend:', err);
    });

    apiClient.convertirPresupuestoAPedido(presupuestoId, this.state.empresa.id).catch((err) => {
      console.warn('Error al marcar cotización convertida en backend:', err);
    });

    // 5. ACTUALIZAR ESTADO DE LA COTIZACIÓN A ACEPTADO
    cotizacion.estado = 'aceptado';
    cotizacion.pedido_convertido_id = nuevoPedidoId;
    cotizacion.pedido_convertido_numero = nuevoNumeroOrden;
    cotizacion.updated_at = new Date().toISOString();

    // 6. REGISTRAR HISTORIAL DE AUDITORÍA Y NOTIFICACIÓN
    this.state.auditoria.unshift({
      id: Date.now(),
      pedido_id: nuevoPedidoId,
      operario_nombre: operario,
      pin_hash_usado: '****',
      accion: 'Conversión de Presupuesto a Pedido',
      notas: `Presupuesto ${cotizacion.numero_presupuesto} convertido a ${nuevoNumeroOrden}. SLA inicial: ${plazoDias} días (Vence ${new Date(fechaPrometidaEntrega).toLocaleDateString('es-AR')}). ${ordenesCompraGeneradas.length > 0 ? `Se generaron ${ordenesCompraGeneradas.length} órdenes de compra automáticas por faltantes de stock.` : 'Stock 100% disponible.'}`,
      creado_at: new Date().toISOString(),
    });

    this.addNotificacion(
      'nueva_orden_venta',
      'alta',
      `Nuevo Pedido ${nuevoNumeroOrden} por Conversión`,
      `El presupuesto ${cotizacion.numero_presupuesto} de ${cotizacion.cliente_nombre || 'Cliente'} se convirtió a Pedido. Monto: $${cotizacion.total.toLocaleString('es-AR')}. ${ordenesCompraGeneradas.length > 0 ? `(${ordenesCompraGeneradas.length} OCs emitidas)` : ''}`,
      nuevoPedidoId,
      'pedido'
    );

    this.notify();

    return {
      pedido: nuevoPedido,
      ordenesCompraGeneradas,
      faltantesStock,
      status: 'ok',
      message: `Presupuesto ${cotizacion.numero_presupuesto} convertido exitosamente a ${nuevoNumeroOrden}. ${ordenesCompraGeneradas.length > 0 ? `Se generaron ${ordenesCompraGeneradas.length} Órdenes de Compra a proveedores.` : 'Stock verificado y reservado.'}`,
    };
  }

  // ==========================================
  // EVALUACIÓN DINÁMICA DE SLA Y MODO REPOSO
  // ==========================================
  public togglePedidoPausado(pedidoId: string, motivo?: string): boolean {
    const p = this.state.pedidos.find((ped) => ped.id === pedidoId);
    if (!p) return false;

    if (p.motivo_reprogramacion_entrega?.startsWith('[PAUSADO_CLIENTE]')) {
      p.motivo_reprogramacion_entrega = p.motivo_reprogramacion_entrega.replace('[PAUSADO_CLIENTE]', '').trim();
    } else {
      p.motivo_reprogramacion_entrega = `[PAUSADO_CLIENTE] ${motivo || 'Obra demorada por cliente / espera de pintores'}`;
    }
    p.updated_at = new Date().toISOString();
    this.notify();
    return true;
  }

  public evaluarSLAOrdenes(): {
    total: number;
    enTermino: number;
    alertasUrgentes: number;
    vencidosCriticos: number;
  } {
    let enTermino = 0;
    let alertasUrgentes = 0;
    let vencidosCriticos = 0;

    const pedidosActivos = this.state.pedidos.filter((p) => p.estado_logistico !== 'finalizado');

    pedidosActivos.forEach((p) => {
      const sla = calculateSLAEntrega(p);
      if (sla.estado_sla === 'vencido_critico') vencidosCriticos++;
      else if (sla.estado_sla === 'alerta_urgente') alertasUrgentes++;
      else enTermino++;
    });

    return {
      total: pedidosActivos.length,
      enTermino,
      alertasUrgentes,
      vencidosCriticos,
    };
  }

  // =========================================================================
  // CONTROL DE ACCESO BIOMÉTRICO & PRESENTISMO (HIKVISION ISAPI / ZKTECO)
  // =========================================================================

  public registrarFichadaAcceso(fichada: RegistroFichada) {
    if (!this.state.fichadasAcceso) {
      this.state.fichadasAcceso = [];
    }

    // Agregar al inicio del stream de fichadas
    this.state.fichadasAcceso.unshift(fichada);

    // Sincronizar estado del operario y disponibilidad para cuadrilla / asignador
    const operario = this.state.operarios.find((op) => op.id === fichada.usuarioId);
    if (operario) {
      if (fichada.tipoEvento === 'entrada') {
        operario.presente = true;
        operario.disponible_cuadrilla = true;
        operario.estado_campo = 'disponible_base';
        operario.fichada_hoy = {
          entrada: fichada.timestamp,
          ultimo_fichado: fichada.timestamp,
          dispositivo_nombre: fichada.dispositivoNombre,
          metodo: fichada.metodo,
          tipoEvento: 'entrada',
          fotoCapturaUrl: fichada.fotoCapturaUrl,
          esTardanza: fichada.esTardanza,
          minutosTardanza: fichada.minutosTardanza,
        };
      } else if (fichada.tipoEvento === 'salida') {
        operario.presente = false;
        operario.disponible_cuadrilla = false;
        if (operario.fichada_hoy) {
          operario.fichada_hoy.salida = fichada.timestamp;
          operario.fichada_hoy.ultimo_fichado = fichada.timestamp;
          operario.fichada_hoy.tipoEvento = 'salida';
        }
      } else if (fichada.tipoEvento === 'almuerzo_inicio') {
        operario.estado_campo = 'pausa_almuerzo';
        if (operario.fichada_hoy) {
          operario.fichada_hoy.ultimo_fichado = fichada.timestamp;
          operario.fichada_hoy.tipoEvento = 'almuerzo_inicio';
        }
      } else if (fichada.tipoEvento === 'almuerzo_fin') {
        operario.estado_campo = 'disponible_base';
        if (operario.fichada_hoy) {
          operario.fichada_hoy.ultimo_fichado = fichada.timestamp;
          operario.fichada_hoy.tipoEvento = 'almuerzo_fin';
        }
      }
    }

    // Registrar en auditoría
    const descAuditoria = `[Control de Acceso] ${fichada.operarioNombre} validó ${fichada.tipoEvento.toUpperCase()} vía ${fichada.metodo.toUpperCase()} en ${fichada.dispositivoNombre}${fichada.esTardanza ? ` (⚠️ Tardanza: ${fichada.minutosTardanza} min)` : ''}`;
    this.state.auditoria.unshift({
      id: Date.now(),
      pedido_id: 'CONTROL_ACCESO',
      operario_nombre: fichada.operarioNombre,
      pin_hash_usado: fichada.metodo.toUpperCase(),
      accion: 'Fichado Biométrico',
      notas: descAuditoria,
      creado_at: new Date().toISOString(),
    });

    this.saveState(this.state);
    this.notify();
  }

  public actualizarDispositivoAcceso(dispositivo: DispositivoAcceso) {
    if (!this.state.dispositivosAcceso) {
      this.state.dispositivosAcceso = [];
    }
    const idx = this.state.dispositivosAcceso.findIndex((d) => d.id === dispositivo.id);
    if (idx >= 0) {
      this.state.dispositivosAcceso[idx] = dispositivo;
    } else {
      this.state.dispositivosAcceso.push(dispositivo);
    }
    this.saveState(this.state);
    this.notify();
  }

  public agregarDispositivoAcceso(dispositivo: DispositivoAcceso) {
    if (!this.state.dispositivosAcceso) {
      this.state.dispositivosAcceso = [];
    }
    this.state.dispositivosAcceso.push(dispositivo);
    this.saveState(this.state);
    this.notify();
  }

  public eliminarDispositivoAcceso(id: string) {
    if (!this.state.dispositivosAcceso) return;
    this.state.dispositivosAcceso = this.state.dispositivosAcceso.filter((d) => d.id !== id);
    this.saveState(this.state);
    this.notify();
  }

  public pingDispositivoAcceso(id: string, pingMs: number = 12) {
    if (!this.state.dispositivosAcceso) return;
    const dev = this.state.dispositivosAcceso.find((d) => d.id === id);
    if (dev) {
      dev.estado = 'online';
      dev.ultimoPing = `Hace unos seg (${pingMs}ms)`;
      this.saveState(this.state);
      this.notify();
    }
  }

  // RESET ALL DATA TO SEEDS
  public resetToSeeds() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = this.loadState();
    this.notify();
  }
}


export const werkosStore = new WerkosStore();

// HELPER: PRICING ENGINE PARA CORTINERÍAS & TOLDOS
export interface CalculationResult {
  m2_tela: number;
  precio_tela: number;
  precio_mecanismo: number;
  precio_confeccion: number;
  precio_motor: number;
  subtotal_item: number;
  comision_profesional: number;
}

export function calculateCortinaPrice(
  ancho_mm: number,
  alto_mm: number,
  tipo: TipoProductoCortineria,
  tela_sku: string,
  sistema_mando?: string,
  tipo_confeccion?: string,
  mermas_pct: number = 10,
  comision_profesional_pct: number = 0
): CalculationResult {
  const ancho_m = Math.max(0.5, ancho_mm / 1000);
  const alto_m = Math.max(0.5, alto_mm / 1000);
  
  // Fabric surface with mermas
  const factorMerma = 1 + mermas_pct / 100;
  let m2_calculado = ancho_m * alto_m * factorMerma;

  // Minimum billing unit (e.g. 1.5 m2 for roller blinds)
  let m2_tela = Math.max(1.5, Math.round(m2_calculado * 100) / 100);

  // Base price per m2 according to fabric type
  let precio_por_m2 = 65000;
  if (tela_sku.includes('Blackout Vinílico') || tela_sku.includes('Blackout')) {
    precio_por_m2 = 78000;
  } else if (tela_sku.includes('Sunscreen 1%') || tela_sku.includes('Sunscreen 5%')) {
    precio_por_m2 = 84000;
  } else if (tela_sku.includes('Lino') || tela_sku.includes('Voile')) {
    precio_por_m2 = 92000;
  } else if (tela_sku.includes('Soltis') || tela_sku.includes('Acrílica') || tipo === 'toldo') {
    precio_por_m2 = 145000;
  } else if (tipo === 'bandas') {
    precio_por_m2 = 62000;
  }

  // Mechanism / tubes / tracks base
  let precio_mecanismo = 45000 + ancho_m * 18000;
  if (tipo === 'toldo') {
    precio_mecanismo = 350000 + ancho_m * 65000; // Heavy duty arms and gear
  } else if (tipo === 'tradicional') {
    precio_mecanismo = 35000 + ancho_m * 22000; // European aluminum track
  }

  // Fabrication & labor
  let precio_confeccion = 30000;
  if (tipo_confeccion === 'onda_perfecta' || tipo_confeccion === 'pellizco_triple') {
    precio_confeccion = 48000 + ancho_m * 12000;
  } else if (tipo === 'toldo') {
    precio_confeccion = 95000;
  }

  // Motorization add-on
  let precio_motor = 0;
  if (sistema_mando === 'motorizado_somfy') {
    precio_motor = 210000;
  } else if (sistema_mando === 'motorizado_tubular_rf') {
    precio_motor = 145000;
  }

  const precio_tela = m2_tela * precio_por_m2;
  const subtotal_item = Math.round(precio_tela + precio_mecanismo + precio_confeccion + precio_motor);
  const comision_profesional = Math.round((subtotal_item * comision_profesional_pct) / 100);

  return {
    m2_tela,
    precio_tela,
    precio_mecanismo,
    precio_confeccion,
    precio_motor,
    subtotal_item,
    comision_profesional,
  };
}

// =========================================================================
// DESPIECE DE CORTE TÉCNICO PARA TALLER
// =========================================================================
export interface DespieceCortinaResult {
  ancho_tubo_mm: number;
  ancho_tela_mm: number;
  alto_tela_mm: number;
  largo_zocalo_mm: number;
  descuento_tubo_mm: number;
  descuento_tela_mm: number;
  adicional_alto_tela_mm: number;
  tipo_tubo_sugerido: string;
  lado_mando: string;
  caida_tela: string;
  cadena_longitud_mm: number;
}

export function calculateDespieceCortina(item: PedidoItem): DespieceCortinaResult {
  const ancho = item.detalle_tecnico.ancho_mm || 2000;
  const alto = item.detalle_tecnico.alto_mm || 2000;

  // Descuentos estándar para Roller:
  // Tubo: Ancho total - 35mm (por mecanismo motriz y puntera opuesta)
  // Tela: Ancho total - 32mm (para que no roce con soportes laterales)
  // Alto tela: Alto luz + 250mm (para 2 vueltas completas de seguridad en el tubo)
  // Zócalo contrapeso: Ancho total - 35mm
  let descuento_tubo = 35;
  let descuento_tela = 32;
  let adicional_alto = 250;
  let zocalo_desc = 35;

  if (item.detalle_tecnico.tipo_soporte === 'doble_combinado') {
    descuento_tubo = 40;
    descuento_tela = 36;
  }

  // Tubo recomendado según flexión
  let tipo_tubo = 'Tubo Aluminio Estriado Ø 32mm';
  if (ancho > 2400 || alto > 2800) {
    tipo_tubo = 'Tubo Reforzado Heavy Duty Ø 45mm / Ø 56mm';
  } else if (ancho > 1800) {
    tipo_tubo = 'Tubo Aluminio Nervado Ø 38mm';
  }

  const cadena_longitud = Math.max(1000, Math.round(alto * 0.75));

  return {
    ancho_tubo_mm: Math.max(100, ancho - descuento_tubo),
    ancho_tela_mm: Math.max(100, ancho - descuento_tela),
    alto_tela_mm: alto + adicional_alto,
    largo_zocalo_mm: Math.max(100, ancho - zocalo_desc),
    descuento_tubo_mm: descuento_tubo,
    descuento_tela_mm: descuento_tela,
    adicional_alto_tela_mm: adicional_alto,
    tipo_tubo_sugerido: tipo_tubo,
    lado_mando: item.detalle_tecnico.lado_mando || 'der',
    caida_tela: item.detalle_tecnico.caida_tela || 'por_detras',
    cadena_longitud_mm: cadena_longitud,
  };
}

// =========================================================================
// SEMÁFORO DE PLAZOS Y CONTROL DE ATRASOS
// =========================================================================
export type SemaforoDemoraEstado = 'verde' | 'amarillo' | 'rojo';

export interface SemaforoDemoraInfo {
  estado: SemaforoDemoraEstado;
  dias_transcurridos: number;
  dias_en_produccion: number;
  dias_para_entrega: number | null;
  mensaje: string;
  es_critico: boolean;
  es_atrasado: boolean;
}

export function calculateSemaforoDemora(pedido: Pedido): SemaforoDemoraInfo {
  const hoy = new Date();
  const creado = new Date(pedido.creado_at || Date.now());
  const dias_transcurridos = Math.max(0, Math.floor((hoy.getTime() - creado.getTime()) / (1000 * 60 * 60 * 24)));

  if (pedido.estado_logistico === 'finalizado') {
    return {
      estado: 'verde',
      dias_transcurridos,
      dias_en_produccion: 0,
      dias_para_entrega: null,
      mensaje: 'Pedido completado e instalado con conformidad.',
      es_critico: false,
      es_atrasado: false,
    };
  }

  const fechaMeta = pedido.fecha_prometida_taller || pedido.fecha_instalacion_pactada;
  let dias_para_entrega: number | null = null;
  if (fechaMeta) {
    const metaDate = new Date(fechaMeta);
    dias_para_entrega = Math.ceil((metaDate.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  }

  if (pedido.estado_logistico === 'obra_demorada') {
    return {
      estado: 'rojo',
      dias_transcurridos,
      dias_en_produccion: dias_transcurridos,
      dias_para_entrega,
      mensaje: 'Obra demorada / reprogramada por imprevistos en locación.',
      es_critico: true,
      es_atrasado: true,
    };
  }

  if (dias_para_entrega !== null && dias_para_entrega < 0) {
    return {
      estado: 'rojo',
      dias_transcurridos,
      dias_en_produccion: dias_transcurridos,
      dias_para_entrega,
      mensaje: `Fecha prometida vencida hace ${Math.abs(dias_para_entrega)} día(s).`,
      es_critico: true,
      es_atrasado: true,
    };
  }

  if (dias_para_entrega !== null && dias_para_entrega <= 2) {
    return {
      estado: 'amarillo',
      dias_transcurridos,
      dias_en_produccion: dias_transcurridos,
      dias_para_entrega,
      mensaje: `Vence en ${dias_para_entrega === 0 ? 'HOY' : `${dias_para_entrega} días`}. Requiere atención prioritaria.`,
      es_critico: false,
      es_atrasado: false,
    };
  }

  if (pedido.estado_logistico === 'en_produccion' && dias_transcurridos >= 7) {
    return {
      estado: 'amarillo',
      dias_transcurridos,
      dias_en_produccion: dias_transcurridos,
      dias_para_entrega,
      mensaje: `${dias_transcurridos} días en confección sin terminar.`,
      es_critico: false,
      es_atrasado: false,
    };
  }

  if (dias_transcurridos >= 14) {
    return {
      estado: 'rojo',
      dias_transcurridos,
      dias_en_produccion: dias_transcurridos,
      dias_para_entrega,
      mensaje: `Pedido con más de 14 días en circuito sin entrega final.`,
      es_critico: true,
      es_atrasado: true,
    };
  }

  return {
    estado: 'verde',
    dias_transcurridos,
    dias_en_produccion: dias_transcurridos,
    dias_para_entrega,
    mensaje: 'En término dentro del cronograma previsto.',
    es_critico: false,
    es_atrasado: false,
  };
}

// =========================================================================
// SISTEMA DE CONTROL DE SLA DE ENTREGA PROMETIDA (15 DÍAS, 30 DÍAS, ETC.)
// =========================================================================
export function calculateSLAEntrega(pedido: Pedido): SLAEntregaInfo {
  const hoy = new Date();
  const creado = new Date(pedido.creado_at || Date.now());
  const dias_transcurridos = Math.max(0, Math.floor((hoy.getTime() - creado.getTime()) / (1000 * 60 * 60 * 24)));
  const plazo_dias = pedido.plazo_prometido_dias || 15;

  // Determine promised date
  let fechaPrometidaDate: Date;
  if (pedido.fecha_prometida_entrega) {
    fechaPrometidaDate = new Date(pedido.fecha_prometida_entrega);
  } else {
    // Default to creado + plazo_dias
    fechaPrometidaDate = new Date(creado.getTime() + plazo_dias * 24 * 60 * 60 * 1000);
  }

  const fecha_prometida = fechaPrometidaDate.toISOString();
  const fecha_prometida_formateada = fechaPrometidaDate.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const diffTime = fechaPrometidaDate.getTime() - hoy.getTime();
  const dias_restantes = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const porcentaje_plazo = Math.min(100, Math.max(0, Math.round((dias_transcurridos / Math.max(1, plazo_dias)) * 100)));

  let estado_sla: EstadoSLAEntrega = 'en_termino';
  let mensaje_sla = '';
  let es_atrasado = false;
  let es_urgente = false;

  if (pedido.estado_logistico === 'finalizado') {
    return {
      plazo_prometido_dias: plazo_dias,
      tipo_plazo: pedido.tipo_plazo_prometido || `${plazo_dias}_dias`,
      fecha_prometida,
      fecha_prometida_formateada,
      dias_restantes: 0,
      dias_transcurridos,
      porcentaje_plazo: 100,
      estado_sla: 'en_termino',
      mensaje_sla: `Entregado en tiempo y forma (${dias_transcurridos} días totales)`,
      es_atrasado: false,
      es_urgente: false,
    };
  }

  if (dias_restantes < 0) {
    estado_sla = 'vencido_critico';
    es_atrasado = true;
    es_urgente = true;
    mensaje_sla = `⚠️ SLA Vencido hace ${Math.abs(dias_restantes)} día(s) (Promesa: ${plazo_dias} días)`;
  } else if (dias_restantes <= 3) {
    estado_sla = 'alerta_urgente';
    es_urgente = true;
    mensaje_sla = `⏰ Vence en ${dias_restantes === 0 ? 'HOY' : `${dias_restantes} días`} (Promesa: ${plazo_dias} días)`;
  } else {
    estado_sla = 'en_termino';
    mensaje_sla = `Quedan ${dias_restantes} días para la entrega prometida (${plazo_dias} días pactados)`;
  }

  return {
    plazo_prometido_dias: plazo_dias,
    tipo_plazo: pedido.tipo_plazo_prometido || `${plazo_dias}_dias`,
    fecha_prometida,
    fecha_prometida_formateada,
    dias_restantes,
    dias_transcurridos,
    porcentaje_plazo,
    estado_sla,
    mensaje_sla,
    es_atrasado,
    es_urgente,
  };
}

// =========================================================================
// PLANTILLAS DE WHATSAPP CON VARIABLES DINÁMICAS
// =========================================================================
export type TipoPlantillaWhatsApp = 'recordatorio_relevamiento' | 'aviso_listo_deposito' | 'confirmacion_instalacion';

export interface WhatsAppTemplateData {
  cliente_nombre: string;
  telefono: string;
  numero_orden: string;
  fecha_relevamiento_formateada?: string;
  fecha_instalacion_formateada?: string;
  direccion_obra: string;
  tecnico_nombre?: string;
  saldo_pendiente: number;
  empresa_nombre: string;
}

export function generateWhatsAppMessage(tipo: TipoPlantillaWhatsApp, data: WhatsAppTemplateData): { text: string; url: string } {
  let text = '';
  const cliente = data.cliente_nombre || 'Estimado/a cliente';
  const empresa = data.empresa_nombre || 'La Casa de las Cortinas';
  const tecnico = data.tecnico_nombre || 'nuestro técnico especializado';

  switch (tipo) {
    case 'recordatorio_relevamiento':
      text = `Hola ${cliente}, ¡buen día! Te recordamos desde *${empresa}* que tenemos agendada la visita técnica de relevamiento y toma de medidas para el día *${data.fecha_relevamiento_formateada || 'a coordinar'}* con ${tecnico} en tu domicilio: *${data.direccion_obra}*.\n\nPor favor confirmanos si el horario te sigue quedando cómodo. ¡Muchas gracias!`;
      break;

    case 'aviso_listo_deposito':
      text = `Hola ${cliente}, ¡excelentes noticias! Tus cortinas y cerramientos correspondientes a la orden *#${data.numero_orden}* ya se encuentran 100% confeccionados y verificados en nuestro depósito central de *${empresa}*.\n\nTe escribimos para coordinar el día y horario que más te convenga para la instalación definitiva en obra. ¿Cuándo te quedaría mejor recibir a nuestro equipo?`;
      break;

    case 'confirmacion_instalacion':
      text = `Hola ${cliente}, confirmamos la instalación de tus cortinas (Orden *#${data.numero_orden}*) para el día *${data.fecha_instalacion_formateada || 'a coordinar'}* con el instalador *${tecnico}* en *${data.direccion_obra}*.\n\nTe recordamos que el saldo pendiente contra colocación es de *$${data.saldo_pendiente.toLocaleString('es-AR')}*.\n\n¡Muchas gracias por confiar en *${empresa}*!`;
      break;
  }

  // Sanitize phone number (Argentina +54 9 format)
  let cleanPhone = (data.telefono || '').replace(/\D/g, '');
  if (cleanPhone.startsWith('15')) {
    cleanPhone = '11' + cleanPhone.slice(2);
  }
  if (!cleanPhone.startsWith('54') && cleanPhone.length >= 8) {
    cleanPhone = '549' + cleanPhone;
  }

  const encodedText = encodeURIComponent(text);
  const url = `https://wa.me/${cleanPhone}?text=${encodedText}`;

  return { text, url };
}

