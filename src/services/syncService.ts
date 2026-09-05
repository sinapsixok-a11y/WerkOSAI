import { db } from '../db';
import { ItemSincronizacionOffline } from '../types/werkos';
import { orderService } from './orderService';
import { contactService } from './contactService';

export interface SyncPushResult {
  success: boolean;
  processedCount: number;
  syncedIds: string[];
  failedItems?: { id: string; error: string }[];
}

class SyncService {
  public async processPushItems(
    items: ItemSincronizacionOffline[],
    empresaId: string,
    userId: string = 'op-001'
  ): Promise<SyncPushResult> {
    const syncedIds: string[] = [];
    const failedItems: { id: string; error: string }[] = [];

    for (const item of items) {
      const syncEventId = item.id || `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const entityId = item.pedido_id || item.id;
      const entityType = item.tipo || 'pedidos';
      const operation = 'CREATE';
      const payloadJson = JSON.stringify(item.detalles || {});

      try {
        // Idempotency Check: Verify if event has already been recorded and executed in DB
        const existingCheck = await db.query(
          'SELECT id, processed_at FROM sync_events WHERE empresa_id = $1 AND sync_event_id = $2',
          [empresaId, syncEventId]
        );

        if (existingCheck.rows.length > 0) {
          console.log(`[Sync Engine Idempotente] Evento ${syncEventId} ya fue procesado previamente para tenant ${empresaId}. Omitiendo duplicado.`);
          syncedIds.push(item.id);
          continue;
        }

        // Record sync event in DB transaction log
        const dbRecordId = `se-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        await db.query(
          `INSERT INTO sync_events (id, sync_event_id, empresa_id, device_id, user_id, entity_type, entity_id, operation, payload_json, created_at, processed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
          [dbRecordId, syncEventId, empresaId, 'device-mobile', userId, entityType, entityId, operation, payloadJson]
        );

        // Apply mutations to domain entities if details payload contains entity creation data
        const details = item.detalles || {};
        if (entityType === 'cambio_estado' || entityType === 'remito_firma' || entityType === 'medicion') {
          if (details.pedido) {
            await orderService.createPedido(
              {
                id: details.pedido.id || entityId,
                numero_orden: details.pedido.numero_orden || item.pedido_numero || `ORD-${entityId.slice(-6)}`,
                cliente_id: details.pedido.cliente_id,
                total: details.pedido.total || 0,
                direccion_obra: details.pedido.direccion_obra || 'Obra offline',
                estado_logistico: details.pedido.estado_logistico || 'contacto_inicial',
              },
              empresaId
            );
          } else if (details.contacto) {
            await contactService.createContacto(
              {
                id: details.contacto.id || `cnt-${Date.now()}`,
                nombre: details.contacto.nombre || 'Contacto Offline',
                telefono: details.contacto.telefono || 'Sin teléfono',
                email: details.contacto.email || `${entityId}@werkos.local`,
                direccion: details.contacto.direccion || 'Sin dirección',
              },
              empresaId
            );
          }
        }

        syncedIds.push(item.id);
      } catch (err: any) {
        console.error(`Error procesando evento de sync offline ${syncEventId}:`, err);
        failedItems.push({ id: item.id, error: err.message });
      }
    }

    return {
      success: true,
      processedCount: syncedIds.length,
      syncedIds,
      failedItems: failedItems.length > 0 ? failedItems : undefined,
    };
  }

  public async pullUpdates(empresaId: string, sinceTime?: string) {
    const pedidos = await orderService.getPedidos(empresaId);
    const contactos = await contactService.getContactos(empresaId);

    return {
      success: true,
      timestamp: new Date().toISOString(),
      pedidos,
      contactos,
    };
  }
}

export const syncService = new SyncService();
