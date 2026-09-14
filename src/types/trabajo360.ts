/**
 * Trabajo 360° — dossier operativo de una obra/pedido.
 *
 * Es una proyección de lectura. No reemplaza Pedido ni duplica la fuente
 * de verdad; concentra las relaciones que una persona necesita para
 * continuar un trabajo sin depender de otro empleado.
 */

import type { Contacto, Pedido, PedidoItem } from './werkos';

export interface Trabajo360Snapshot {
  trabajo: Pedido;
  cliente: Contacto | null;
  profesional: Contacto | null;
  items: PedidoItem[];
  resumen: {
    cantidadItems: number;
    total: number;
    saldoPendiente: number;
    estado: Pedido['estado_logistico'];
  };
}
