/**
 * Cliente 360° — contrato de lectura agregado.
 *
 * Este tipo NO reemplaza Contacto/Pedido. Es una proyección de lectura
 * que permite construir la ficha única sin duplicar la fuente de verdad.
 */

import type { Contacto, Pedido } from './werkos';

export interface Cliente360Resumen {
  totalTrabajos: number;
  trabajosActivos: number;
  trabajosFinalizados: number;
  totalVendido: number;
  totalCobrado: number;
  saldoPendiente: number;
}

export interface Cliente360Snapshot {
  cliente: Contacto;
  trabajos: Pedido[];
  profesionales: Contacto[];
  resumen: Cliente360Resumen;
}
