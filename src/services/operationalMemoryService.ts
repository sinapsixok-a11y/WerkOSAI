import type { Contacto, Pedido, PedidoItem } from '../types/werkos';

export interface PagoOperativo {
  id: string;
  empresa_id: string;
  pedido_id: string;
  cliente_id?: string;
  monto: number;
  moneda?: string;
  medio_pago?: string;
  fecha_pago?: string;
  referencia?: string;
  observaciones?: string;
}

export interface TrabajoEtapaOperativa {
  id: string;
  empresa_id: string;
  pedido_id: string;
  nombre: string;
  orden: number;
  estado: string;
  fecha_planificada?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  observaciones?: string;
}

export interface TrabajoOperativoContext {
  trabajo: Pedido;
  cliente: Contacto | null;
  profesional: Contacto | null;
  items: PedidoItem[];
  etapas: TrabajoEtapaOperativa[];
  pagos: PagoOperativo[];
  totalPagado: number;
  saldoCalculado: number;
}

/**
 * Arma el contexto operativo mínimo para continuar un trabajo sin preguntar
 * a otra persona. No modifica entidades ni inventa datos.
 */
export function buildOperationalMemoryContext(
  trabajo: Pedido,
  clientes: Contacto[] = [],
  items: PedidoItem[] = [],
  etapas: TrabajoEtapaOperativa[] = [],
  pagos: PagoOperativo[] = []
): TrabajoOperativoContext {
  const tenantId = trabajo.empresa_id;

  const cliente = isSameTenant(trabajo.cliente, tenantId)
    ? trabajo.cliente!
    : clientes.find(
        (contacto) => contacto.id === trabajo.cliente_id && contacto.empresa_id === tenantId
      ) || null;

  const profesional = isSameTenant(trabajo.profesional, tenantId)
    ? trabajo.profesional!
    : null;

  const trabajoItems = items.filter((item) => {
    const itemEmpresaId = (item as PedidoItem & { empresa_id?: string }).empresa_id;
    return item.pedido_id === trabajo.id && (!itemEmpresaId || itemEmpresaId === tenantId);
  });

  const trabajoEtapas = etapas
    .filter((etapa) => etapa.pedido_id === trabajo.id && etapa.empresa_id === tenantId)
    .sort((a, b) => a.orden - b.orden);

  const trabajoPagos = pagos
    .filter((pago) => pago.pedido_id === trabajo.id && pago.empresa_id === tenantId)
    .filter((pago) => pago.monto > 0 && Number.isFinite(pago.monto))
    .sort((a, b) => Date.parse(b.fecha_pago || '') - Date.parse(a.fecha_pago || ''));

  const totalPagado = trabajoPagos.reduce((sum, pago) => sum + pago.monto, 0);
  const total = safeMoney(trabajo.total);

  return {
    trabajo,
    cliente,
    profesional,
    items: trabajoItems,
    etapas: trabajoEtapas,
    pagos: trabajoPagos,
    totalPagado,
    saldoCalculado: Math.max(0, total - totalPagado),
  };
}

function isSameTenant(
  contacto: Contacto | null | undefined,
  tenantId: string
): contacto is Contacto {
  return Boolean(contacto && contacto.empresa_id === tenantId);
}

function safeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
