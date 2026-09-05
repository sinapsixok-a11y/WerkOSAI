/**
 * @license
 * WerkOS v1.8 - Granular Multi-Role & Cost Privacy System
 * Data models for Multi-Role assignment, Module Permissions matrix, and Financial Privacy ($)
 */

export type ModuloPermiso =
  | 'ventas'
  | 'medicion'
  | 'taller'
  | 'flotas'
  | 'facturacion'
  | 'rrhh_biometrico'
  | 'configuracion';

export type AccionPermiso = 'ver' | 'crear' | 'editar' | 'eliminar';

export interface PermisoModulo {
  modulo: ModuloPermiso;
  acciones: AccionPermiso[];
}

export type RolGranular =
  | 'owner'
  | 'gerente'
  | 'vendedor'
  | 'medidor'
  | 'instalador'
  | 'taller';

export interface PerfilUsuario {
  id: string;
  nombre: string;
  email: string;
  roles: RolGranular[];
  /**
   * Si es false, oculta costos de compra de tela y márgenes de ganancia en todo el ERP.
   * Renderiza solo el PrecioVentaFinal sin desglose de márgenes ni costo unitario de insumos.
   */
  verMárgenesYCostos: boolean;
  verMargenesYCostos?: boolean; // Alias sin tilde para compatibilidad
  /**
   * Si es true, restringe la visualización en listados de pedidos, obras y rutas exclusivamente a las asignadas a él.
   */
  filtrarSoloAsignados: boolean;
  permisos: PermisoModulo[];
  activo: boolean;
  avatar_color?: string;
  telefono?: string;
  cargo?: string;
  empresa_id: string;
  empresa_nombre?: string;
  ultimo_login?: string;
}

export interface ModuloInfo {
  modulo: ModuloPermiso;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
}

export const MODULOS_DISPONIBLES: ModuloInfo[] = [
  {
    modulo: 'ventas',
    nombre: 'Ventas & Cotizador 360°',
    descripcion: 'Presupuestos, pipeline de clientes, CRM omnicanal y creación de pedidos.',
    icono: 'Calculator',
    color: 'blue',
  },
  {
    modulo: 'medicion',
    nombre: 'Medición & App de Campo',
    descripcion: 'Relevamiento láser BLE, fotos con cotas, visión AI y anotaciones de vano.',
    icono: 'Ruler',
    color: 'emerald',
  },
  {
    modulo: 'taller',
    nombre: 'Taller, Confección & Stock',
    descripcion: 'Hojas de corte, despiece técnico, gestión de telas, mermas y retazos.',
    icono: 'Scissors',
    color: 'amber',
  },
  {
    modulo: 'flotas',
    nombre: 'Flotas & Telemetría GPS',
    descripcion: 'Rastreo de camionetas, control de combustible, check-in geocercado y servicios.',
    icono: 'Truck',
    color: 'cyan',
  },
  {
    modulo: 'facturacion',
    nombre: 'Facturación & Caja / Cobros',
    descripcion: 'Caja chica, cobros QR en obra, facturación AFIP y control de cuentas corrientes.',
    icono: 'CreditCard',
    color: 'indigo',
  },
  {
    modulo: 'rrhh_biometrico',
    nombre: 'RRHH & Control Biométrico',
    descripcion: 'Terminales faciales Hikvision/ZKTeco, presentismo, fichadas y tardanzas.',
    icono: 'ScanFace',
    color: 'purple',
  },
  {
    modulo: 'configuracion',
    nombre: 'Configuración & Seguridad',
    descripcion: 'Parámetros del tenant, integraciones Meta/WhatsApp, permisos y usuarios.',
    icono: 'ShieldCheck',
    color: 'rose',
  },
];

export const ALL_ACCIONES: AccionPermiso[] = ['ver', 'crear', 'editar', 'eliminar'];

export const ROLES_METADATA: Record<
  RolGranular,
  {
    titulo: string;
    descripcion: string;
    color: string;
    bgBadge: string;
    borderBadge: string;
    verCostosDefault: boolean;
    filtrarAsignadosDefault: boolean;
  }
> = {
  owner: {
    titulo: 'Owner / Dueño',
    descripcion: 'Acceso irrestricto a métricas financieras, configuración global y usuarios.',
    color: 'text-indigo-700',
    bgBadge: 'bg-indigo-50 text-indigo-700',
    borderBadge: 'border-indigo-200',
    verCostosDefault: true,
    filtrarAsignadosDefault: false,
  },
  gerente: {
    titulo: 'Gerente General',
    descripcion: 'Supervisión completa operativa, caja, compras y reportes comerciales.',
    color: 'text-blue-700',
    bgBadge: 'bg-blue-50 text-blue-700',
    borderBadge: 'border-blue-200',
    verCostosDefault: true,
    filtrarAsignadosDefault: false,
  },
  vendedor: {
    titulo: 'Vendedor / Asesor',
    descripcion: 'Atención a clientes, presupuestos en showroom y pipeline omnicanal.',
    color: 'text-emerald-700',
    bgBadge: 'bg-emerald-50 text-emerald-700',
    borderBadge: 'border-emerald-200',
    verCostosDefault: false,
    filtrarAsignadosDefault: false,
  },
  medidor: {
    titulo: 'Técnico Medidor',
    descripcion: 'Visitas en domicilio, relevamiento láser Bosch, fotos y cotas técnicas.',
    color: 'text-amber-700',
    bgBadge: 'bg-amber-50 text-amber-700',
    borderBadge: 'border-amber-200',
    verCostosDefault: false,
    filtrarAsignadosDefault: true,
  },
  instalador: {
    titulo: 'Instalador de Campo',
    descripcion: 'Montaje en obra, remitos con firma en pantalla, check-in GPS y cobros.',
    color: 'text-cyan-700',
    bgBadge: 'bg-cyan-50 text-cyan-700',
    borderBadge: 'border-cyan-200',
    verCostosDefault: false,
    filtrarAsignadosDefault: true,
  },
  taller: {
    titulo: 'Operario de Taller',
    descripcion: 'Corte de telas, ensamblado de tubos, costura y control de retazos.',
    color: 'text-rose-700',
    bgBadge: 'bg-rose-50 text-rose-700',
    borderBadge: 'border-rose-200',
    verCostosDefault: false,
    filtrarAsignadosDefault: false,
  },
};

/**
 * Genera matriz de permisos por defecto fusionando los roles seleccionados
 */
export function buildDefaultPermissionsForRoles(roles: RolGranular[]): PermisoModulo[] {
  const result: Record<ModuloPermiso, Set<AccionPermiso>> = {
    ventas: new Set(),
    medicion: new Set(),
    taller: new Set(),
    flotas: new Set(),
    facturacion: new Set(),
    rrhh_biometrico: new Set(),
    configuracion: new Set(),
  };

  roles.forEach((rol) => {
    switch (rol) {
      case 'owner':
        (Object.keys(result) as ModuloPermiso[]).forEach((mod) => {
          ALL_ACCIONES.forEach((acc) => result[mod].add(acc));
        });
        break;

      case 'gerente':
        ['ventas', 'medicion', 'taller', 'flotas', 'facturacion', 'rrhh_biometrico'].forEach((m) => {
          ALL_ACCIONES.forEach((acc) => result[m as ModuloPermiso].add(acc));
        });
        result.configuracion.add('ver');
        result.configuracion.add('editar');
        break;

      case 'vendedor':
        result.ventas.add('ver');
        result.ventas.add('crear');
        result.ventas.add('editar');
        result.medicion.add('ver');
        result.facturacion.add('ver');
        result.facturacion.add('crear');
        break;

      case 'medidor':
        result.medicion.add('ver');
        result.medicion.add('crear');
        result.medicion.add('editar');
        result.ventas.add('ver');
        result.flotas.add('ver');
        break;

      case 'instalador':
        result.medicion.add('ver');
        result.medicion.add('editar');
        result.flotas.add('ver');
        result.flotas.add('crear');
        result.facturacion.add('ver');
        result.facturacion.add('crear');
        break;

      case 'taller':
        result.taller.add('ver');
        result.taller.add('crear');
        result.taller.add('editar');
        result.medicion.add('ver');
        break;
    }
  });

  return (Object.keys(result) as ModuloPermiso[]).map((modulo) => ({
    modulo,
    acciones: Array.from(result[modulo]),
  }));
}

/**
 * Valida si un usuario tiene permiso específico en un módulo
 */
export function checkUserPermission(
  user: PerfilUsuario | null | undefined,
  modulo: ModuloPermiso,
  accion: AccionPermiso = 'ver'
): boolean {
  if (!user || !user.activo) return false;
  if (user.roles.includes('owner')) return true;

  const modPerm = user.permisos?.find((p) => p.modulo === modulo);
  if (!modPerm) return false;
  return modPerm.acciones.includes(accion);
}

/**
 * Verifica si el usuario tiene habilitado ver costos y márgenes de ganancia
 */
export function canUserSeeCosts(user: PerfilUsuario | null | undefined): boolean {
  if (!user) return true; // Default fallback if no user logged in
  if (user.roles.includes('owner')) return true;
  return user.verMárgenesYCostos ?? user.verMargenesYCostos ?? false;
}

/**
 * Determina si el usuario tiene ÚNICAMENTE el rol de instalador
 * (gatillo para la vista móvil simplificada 'Mi Ruta y Obras de Hoy')
 */
export function isUserStrictlyInstaller(user: PerfilUsuario | null | undefined): boolean {
  if (!user || !user.roles || user.roles.length === 0) return false;
  return user.roles.length === 1 && user.roles[0] === 'instalador';
}

/**
 * Genera el script SQL de Supabase Row Level Security (RLS) en tiempo real para este perfil
 */
export function generateSupabaseRlsSql(user: PerfilUsuario): string {
  const canSeeCosts = canUserSeeCosts(user);
  const filterAssigned = user.filtrarSoloAsignados;

  return `-- =========================================================================
-- SUPABASE POSTGRESQL ROW LEVEL SECURITY (RLS) POLICIES
-- Tenant: ${user.empresa_id} | Usuario: ${user.nombre} (${user.email})
-- Roles: [${user.roles.join(', ')}]
-- =========================================================================

-- 1. Habilitar RLS en tablas nucleares del ERP
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedido_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materiales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones_caja ENABLE ROW LEVEL SECURITY;

-- 2. POLÍTICA DE AISLAMIENTO MULTITENANT BÁSICA
CREATE POLICY "tenant_isolation_policy" ON public.pedidos
  FOR ALL
  USING (empresa_id = auth.jwt() ->> 'empresa_id');

${filterAssigned ? `-- 3. POLÍTICA GRANULAR: FILTRAR SOLO PEDIDOS Y OBRAS ASIGNADAS (filtrarSoloAsignados = true)
-- Aplicable para instaladores/medidores en calle: solo leen obras donde son asignados
CREATE POLICY "solo_obras_asignadas_policy" ON public.pedidos
  FOR SELECT
  USING (
    empresa_id = auth.jwt() ->> 'empresa_id' AND (
      instalador_asignado_id = auth.uid()::text OR
      medidor_asignado_id = auth.uid()::text OR
      auth.jwt() ->> 'rol' IN ('owner', 'gerente')
    )
  );` : `-- 3. POLÍTICA DE VISIÓN GLOBAL DE PEDIDOS DENTRO DEL TENANT
CREATE POLICY "ver_todos_pedidos_tenant" ON public.pedidos
  FOR SELECT
  USING (empresa_id = auth.jwt() ->> 'empresa_id');`}

${!canSeeCosts ? `-- 4. POLÍTICA DE PRIVACIDAD FINANCIERA (verMárgenesYCostos = false)
-- Enmascara y restringe el acceso a columnas sensibles de compra de telas y márgenes
CREATE VIEW public.pedidos_comerciales_seguros AS
  SELECT 
    id,
    numero_orden,
    cliente_id,
    direccion_obra,
    estado_logistico,
    total AS precio_venta_final,
    saldo_pendiente
    -- CostoInsumos, CostoTaller y %Utilidad están EXCLUIDOS de la vista para este rol
  FROM public.pedidos
  WHERE empresa_id = auth.jwt() ->> 'empresa_id';

-- Revocar lectura directa sobre costo_unitario de insumos a roles operativos
REVOKE SELECT (costo_unitario_promedio, ultimo_costo_compra) 
  ON public.materiales 
  FROM rol_${user.roles[0] || 'operativo'};` : `-- 4. VISIBILIDAD FINANCIERA COMPLETA HABILITADA (verMárgenesYCostos = true)
-- El usuario tiene acceso a costos de insumos, costo de mano de obra y margen de utilidad %`}
`;
}
