/** Continuidad Operativa: eventos que permiten entregar un trabajo a otra persona sin perder contexto. */
export type ContinuidadEventoTipo =
  | 'transferencia'
  | 'modificacion'
  | 'reingreso'
  | 'evidencia'
  | 'nota_operativa';

export interface ContinuidadOperativaEvento {
  id: string;
  empresa_id: string;
  pedido_id: string;
  pedido_item_id?: string | null;
  tipo: ContinuidadEventoTipo;
  motivo?: string;
  detalle?: string;
  responsable_anterior_id?: string | null;
  responsable_nuevo_id?: string | null;
  entregado_a?: string | null;
  evidencia_ref?: string | null;
  creado_por?: string | null;
  creado_at: string;
}

export interface ContinuidadOperativaResumen {
  ultimoResponsableId: string | null;
  ultimaTransferenciaAt: string | null;
  modificaciones: number;
  reingresos: number;
  evidencias: number;
  ultimoEventoAt: string | null;
}
