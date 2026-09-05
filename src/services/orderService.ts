import { db, QueryExecutor } from '../db';
import { Pedido } from '../types/werkos';

class OrderService {
  public async getPedidos(empresaId: string, sinceTime?: string, executor: QueryExecutor = db): Promise<Pedido[]> {
    try {
      let querySql = 'SELECT id, numero_orden, empresa_id, cliente_id, estado_logistico, subtotal_materiales, subtotal_instalacion, total, saldo_pendiente, direccion_obra, creado_by, creado_at, updated_at FROM pedidos WHERE empresa_id = $1';
      const params: any[] = [empresaId];

      if (sinceTime) {
        querySql += ' AND updated_at > $2';
        params.push(sinceTime);
      }

      querySql += ' ORDER BY creado_at DESC';
      const res = await executor.query(querySql, params);

      return res.rows.map((row: any) => ({
        id: row.id,
        numero_orden: row.numero_orden || `ORD-${row.id.substring(0, 8)}`,
        empresa_id: row.empresa_id,
        cliente_id: row.cliente_id || '',
        comision_especifica_porcentaje: 0,
        estado_logistico: row.estado_logistico || 'contacto_inicial',
        subtotal_materiales: Number(row.subtotal_materiales || 0),
        subtotal_instalacion: Number(row.subtotal_instalacion || 0),
        total: Number(row.total || 0),
        saldo_pendiente: Number(row.saldo_pendiente || 0),
        creado_by_operario: row.creado_by || 'admin',
        direccion_obra: row.direccion_obra || 'Dirección de obra no especificada',
        creado_at: row.creado_at || new Date().toISOString(),
        updated_at: row.updated_at || new Date().toISOString(),
      }));
    } catch (err: any) {
      console.error('Error en OrderService.getPedidos:', err);
      return [];
    }
  }

  public async createPedido(
    pedidoData: Partial<Pedido>,
    empresaId: string,
    executor: QueryExecutor = db
  ): Promise<{ success: boolean; pedido?: Pedido; error?: string }> {
    try {
      const id = pedidoData.id || `ped-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const numeroOrden = pedidoData.numero_orden || `ORD-${Date.now().toString().slice(-6)}`;
      const clienteId = pedidoData.cliente_id || null;
      const estadoLogistico = pedidoData.estado_logistico || 'contacto_inicial';
      const subtotalMateriales = pedidoData.subtotal_materiales || 0;
      const subtotalInstalacion = pedidoData.subtotal_instalacion || 0;
      const total = pedidoData.total || subtotalMateriales + subtotalInstalacion;
      const saldoPendiente = pedidoData.saldo_pendiente ?? total;
      const direccionObra = pedidoData.direccion_obra || 'Obra central';
      const creadoBy = pedidoData.creado_by_operario || 'operario-1';

      await executor.query(
        `INSERT INTO pedidos (id, numero_orden, empresa_id, cliente_id, estado_logistico, subtotal_materiales, subtotal_instalacion, total, saldo_pendiente, direccion_obra, creado_by, creado_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [id, numeroOrden, empresaId, clienteId, estadoLogistico, subtotalMateriales, subtotalInstalacion, total, saldoPendiente, direccionObra, creadoBy]
      );

      const createdPedido: Pedido = {
        id,
        numero_orden: numeroOrden,
        empresa_id: empresaId,
        cliente_id: clienteId || '',
        comision_especifica_porcentaje: pedidoData.comision_especifica_porcentaje || 0,
        estado_logistico: estadoLogistico as any,
        subtotal_materiales: subtotalMateriales,
        subtotal_instalacion: subtotalInstalacion,
        total,
        saldo_pendiente: saldoPendiente,
        creado_by_operario: creadoBy,
        direccion_obra: direccionObra,
        creado_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      return { success: true, pedido: createdPedido };
    } catch (err: any) {
      console.error('Error en OrderService.createPedido:', err);
      return { success: false, error: 'Error al insertar pedido en base de datos: ' + err.message };
    }
  }
}

export const orderService = new OrderService();
