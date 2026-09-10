import { db, QueryExecutor } from '../db';
import { Presupuesto, PresupuestoItem } from '../types/werkos';
import { orderService } from './orderService';

class QuoteService {
  public async getPresupuestos(empresaId: string, executor: QueryExecutor = db): Promise<Presupuesto[]> {
    try {
      const res = await executor.query(
        `SELECT id, numero_presupuesto, empresa_id, cliente_id, cliente_nombre, estado, 
                subtotal_materiales, subtotal_instalacion, descuento_monto, total, 
                direccion_obra, localidad_obra, observaciones_obra, notas_comerciales, 
                tiempo_entrega_estimado_dias, pedido_convertido_id, pedido_convertido_numero, 
                creado_by, creado_at, updated_at 
         FROM presupuestos 
         WHERE empresa_id = $1 
         ORDER BY creado_at DESC`,
        [empresaId]
      );

      const presupuestos: Presupuesto[] = [];

      for (const row of res.rows as any[]) {
        const itemsRes = await executor.query(
          `SELECT id, presupuesto_id, ambiente, tipo_producto, ancho_mm, alto_mm, cantidad, precio_unitario, subtotal_item, detalle_tecnico_json 
           FROM presupuesto_items 
           WHERE presupuesto_id = $1 AND empresa_id = $2`,
          [row.id, empresaId]
        );

        const items: PresupuestoItem[] = itemsRes.rows.map((itemRow: any) => ({
          id: itemRow.id,
          presupuesto_id: itemRow.presupuesto_id,
          ambiente: itemRow.ambiente || 'Ambiente',
          tipo_producto: itemRow.tipo_producto || 'roller',
          ancho_mm: Number(itemRow.ancho_mm || 1000),
          alto_mm: Number(itemRow.alto_mm || 1000),
          tela_sku: 'STANDARD-WHITE',
          cantidad: Number(itemRow.cantidad || 1),
          precio_unitario: Number(itemRow.precio_unitario || 0),
          subtotal: Number(itemRow.subtotal_item || 0),
          detalle_tecnico: itemRow.detalle_tecnico_json ? JSON.parse(itemRow.detalle_tecnico_json) : undefined,
        }));

        presupuestos.push({
          id: row.id,
          numero_presupuesto: row.numero_presupuesto || `COT-${row.id.substring(0, 8)}`,
          empresa_id: row.empresa_id,
          cliente_id: row.cliente_id || '',
          cliente_nombre: row.cliente_nombre || 'Cliente',
          direccion_obra: row.direccion_obra || 'Dirección no especificada',
          localidad_obra: row.localidad_obra || '',
          observaciones_obra: row.observaciones_obra || '',
          notas_comerciales: row.notas_comerciales || '',
          tiempo_entrega_estimado_dias: Number(row.tiempo_entrega_estimado_dias || 15),
          pedido_convertido_id: row.pedido_convertido_id || undefined,
          pedido_convertido_numero: row.pedido_convertido_numero || undefined,
          fecha_emision: row.creado_at || new Date().toISOString(),
          fecha_validez: new Date(Date.now() + 15 * 86400000).toISOString(),
          estado: row.estado || 'borrador',
          items,
          subtotal_materiales: Number(row.subtotal_materiales || 0),
          subtotal_instalacion: Number(row.subtotal_instalacion || 0),
          subtotal: Number(row.subtotal_materiales || 0) + Number(row.subtotal_instalacion || 0),
          descuento_porcentaje: 0,
          descuento_monto: Number(row.descuento_monto || 0),
          iva_porcentaje: 21,
          iva_monto: 0,
          total: Number(row.total || 0),
          forma_pago_propuesta: '50% anticipo, 50% contra entrega',
          creado_by: row.creado_by || 'vendedor',
          creado_at: row.creado_at || new Date().toISOString(),
        });
      }

      return presupuestos;
    } catch (err: any) {
      console.error('Error en QuoteService.getPresupuestos:', err);
      return [];
    }
  }

  public async createPresupuesto(
    presupuestoData: Partial<Presupuesto>,
    empresaId: string,
    executor: QueryExecutor = db
  ): Promise<{ success: boolean; presupuesto?: Presupuesto; error?: string }> {
    try {
      const id = presupuestoData.id || `cot-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const numeroPresupuesto = presupuestoData.numero_presupuesto || `COT-${Date.now().toString().slice(-6)}`;
      const clienteId = presupuestoData.cliente_id || null;
      const clienteNombre = presupuestoData.cliente_nombre || presupuestoData.cliente?.nombre || 'Cliente Final';
      const estado = presupuestoData.estado || 'enviado';
      const subtotalMateriales = presupuestoData.subtotal_materiales || 0;
      const subtotalInstalacion = presupuestoData.subtotal_instalacion || 0;
      const descuentoMonto = presupuestoData.descuento_monto || 0;
      const total = presupuestoData.total || subtotalMateriales + subtotalInstalacion - descuentoMonto;
      const direccionObra = presupuestoData.direccion_obra || 'Obra Central';
      const localidadObra = presupuestoData.localidad_obra || '';
      const observacionesObra = presupuestoData.observaciones_obra || '';
      const notasComerciales = presupuestoData.notas_comerciales || '';
      const tiempoEntregaDias = presupuestoData.tiempo_entrega_estimado_dias || 15;
      const creadoBy = presupuestoData.cliente_nombre || 'vendedor';

      await executor.query(
        `INSERT INTO presupuestos (id, numero_presupuesto, empresa_id, cliente_id, cliente_nombre, estado, subtotal_materiales, subtotal_instalacion, descuento_monto, total, direccion_obra, localidad_obra, observaciones_obra, notas_comerciales, tiempo_entrega_estimado_dias, creado_by, creado_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [
          id,
          numeroPresupuesto,
          empresaId,
          clienteId,
          clienteNombre,
          estado,
          subtotalMateriales,
          subtotalInstalacion,
          descuentoMonto,
          total,
          direccionObra,
          localidadObra,
          observacionesObra,
          notasComerciales,
          tiempoEntregaDias,
          creadoBy,
        ]
      );

      const itemsCreated: PresupuestoItem[] = [];
      if (presupuestoData.items && presupuestoData.items.length > 0) {
        for (const item of presupuestoData.items) {
          const itemId = item.id || `coti-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
          const subtotalItem = item.subtotal || (item.precio_unitario || 0) * (item.cantidad || 1);
          const detalleJson = item.detalle_tecnico ? JSON.stringify(item.detalle_tecnico) : null;

          await executor.query(
            `INSERT INTO presupuesto_items (id, presupuesto_id, empresa_id, ambiente, tipo_producto, ancho_mm, alto_mm, cantidad, precio_unitario, subtotal_item, detalle_tecnico_json, creado_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)`,
            [
              itemId,
              id,
              empresaId,
              item.ambiente || 'Ambiente',
              item.tipo_producto || 'roller',
              item.ancho_mm || 1000,
              item.alto_mm || 1000,
              item.cantidad || 1,
              item.precio_unitario || 0,
              subtotalItem,
              detalleJson,
            ]
          );

          itemsCreated.push({
            ...item,
            id: itemId,
            presupuesto_id: id,
            subtotal: subtotalItem,
          });
        }
      }

      const createdPresupuesto: Presupuesto = {
        id,
        numero_presupuesto: numeroPresupuesto,
        empresa_id: empresaId,
        cliente_id: clienteId || '',
        cliente_nombre: clienteNombre,
        direccion_obra: direccionObra,
        localidad_obra: localidadObra,
        observaciones_obra: observacionesObra,
        notas_comerciales: notasComerciales,
        tiempo_entrega_estimado_dias: tiempoEntregaDias,
        fecha_emision: new Date().toISOString(),
        fecha_validez: new Date(Date.now() + tiempoEntregaDias * 86400000).toISOString(),
        estado: estado as any,
        items: itemsCreated,
        subtotal_materiales: subtotalMateriales,
        subtotal_instalacion: subtotalInstalacion,
        subtotal: subtotalMateriales + subtotalInstalacion,
        descuento_porcentaje: 0,
        descuento_monto: descuentoMonto,
        iva_porcentaje: 21,
        iva_monto: 0,
        total,
        forma_pago_propuesta: '50% anticipo, 50% contra entrega',
        creado_by: creadoBy,
        creado_at: new Date().toISOString(),
      };

      return { success: true, presupuesto: createdPresupuesto };
    } catch (err: any) {
      console.error('Error en QuoteService.createPresupuesto:', err);
      return { success: false, error: 'Error al insertar cotización en base de datos: ' + err.message };
    }
  }

  public async convertirAPedido(
    presupuestoId: string,
    empresaId: string,
    executor: QueryExecutor = db
  ): Promise<{ success: boolean; pedidoId?: string; numeroOrden?: string; error?: string }> {
    try {
      const presupuestos = await this.getPresupuestos(empresaId, executor);
      const coti = presupuestos.find((p) => p.id === presupuestoId);

      if (!coti) {
        return { success: false, error: 'Presupuesto no encontrado' };
      }

      if (coti.pedido_convertido_id) {
        return {
          success: false,
          error: `Este presupuesto ya fue convertido al pedido ${coti.pedido_convertido_numero}`,
        };
      }

      const pedidoResult = await orderService.createPedido(
        {
          cliente_id: coti.cliente_id,
          subtotal_materiales: coti.subtotal_materiales,
          subtotal_instalacion: coti.subtotal_instalacion,
          total: coti.total,
          saldo_pendiente: coti.total,
          direccion_obra: coti.direccion_obra,
          creado_by_operario: 'vendedor',
        },
        empresaId,
        executor
      );

      if (!pedidoResult.success || !pedidoResult.pedido) {
        return { success: false, error: pedidoResult.error || 'Error al crear el pedido' };
      }

      const nuevoPedido = pedidoResult.pedido;

      // Update quote status in PostgreSQL
      await executor.query(
        `UPDATE presupuestos 
         SET estado = 'aceptado', pedido_convertido_id = $1, pedido_convertido_numero = $2, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 AND empresa_id = $4`,
        [nuevoPedido.id, nuevoPedido.numero_orden, presupuestoId, empresaId]
      );

      return {
        success: true,
        pedidoId: nuevoPedido.id,
        numeroOrden: nuevoPedido.numero_orden,
      };
    } catch (err: any) {
      console.error('Error en QuoteService.convertirAPedido:', err);
      return { success: false, error: 'Error al convertir cotización a pedido: ' + err.message };
    }
  }
}

export const quoteService = new QuoteService();
