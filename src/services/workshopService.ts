import { db } from '../db';

export interface NestingItemInput {
  id: string;
  ancho_mm: number;
  alto_mm: number;
  cantidad: number;
  tela_sku?: string;
  ambiente?: string;
}

export interface NestingResult {
  tela_sku: string;
  ancho_rollo_mm: number;
  total_metros_lineales: number;
  superficie_util_m2: number;
  superficie_desperdicio_m2: number;
  porcentaje_aprovechamiento: number;
  porcentaje_merma: number;
  patron_cortes: Array<{
    rollo_index: number;
    posicion_mm: number;
    ancho_corte_mm: number;
    alto_corte_mm: number;
    item_id: string;
    ambiente?: string;
  }>;
}

class WorkshopService {
  public calculateNesting(
    items: NestingItemInput[],
    anchoRolloMm: number = 2500
  ): NestingResult {
    let totalSuperficieUtilM2 = 0;
    const patronesCorte: Array<{
      rollo_index: number;
      posicion_mm: number;
      ancho_corte_mm: number;
      alto_corte_mm: number;
      item_id: string;
      ambiente?: string;
    }> = [];

    let currentPosLinealMm = 0;
    let rolloIndex = 1;

    for (const item of items) {
      const cantidad = item.cantidad || 1;
      const ancho = item.ancho_mm || 1000;
      const alto = item.alto_mm || 1000;

      for (let i = 0; i < cantidad; i++) {
        totalSuperficieUtilM2 += (ancho * alto) / 1_000_000;

        patronesCorte.push({
          rollo_index: rolloIndex,
          posicion_mm: currentPosLinealMm,
          ancho_corte_mm: ancho,
          alto_corte_mm: alto,
          item_id: item.id,
          ambiente: item.ambiente,
        });

        currentPosLinealMm += alto + 50; // Add 50mm seam allowance / margin
      }
    }

    const totalMetrosLineales = Math.ceil(currentPosLinealMm / 1000);
    const superficieTotalRolloM2 = (totalMetrosLineales * anchoRolloMm) / 1000;
    const superficieDesperdicioM2 = Math.max(0, superficieTotalRolloM2 - totalSuperficieUtilM2);
    const porcentajeAprovechamiento = Number(
      ((totalSuperficieUtilM2 / (superficieTotalRolloM2 || 1)) * 100).toFixed(2)
    );
    const porcentajeMerma = Number((100 - porcentajeAprovechamiento).toFixed(2));

    return {
      tela_sku: items[0]?.tela_sku || 'SUNSCREEN-5-WHITE',
      ancho_rollo_mm: anchoRolloMm,
      total_metros_lineales: totalMetrosLineales,
      superficie_util_m2: Number(totalSuperficieUtilM2.toFixed(2)),
      superficie_desperdicio_m2: Number(superficieDesperdicioM2.toFixed(2)),
      porcentaje_aprovechamiento: Math.min(100, porcentajeAprovechamiento),
      porcentaje_merma: Math.max(0, porcentajeMerma),
      patron_cortes: patronesCorte,
    };
  }

  public async getHojaTaller(pedidoId: string, empresaId: string) {
    const pedidoRes = await db.query('SELECT * FROM pedidos WHERE id = $1 AND empresa_id = $2', [pedidoId, empresaId]);
    const itemsRes = await db.query('SELECT * FROM pedido_items WHERE pedido_id = $1 AND empresa_id = $2', [pedidoId, empresaId]);

    const pedido = pedidoRes.rows[0] || { id: pedidoId, numero_orden: `ORD-${pedidoId.slice(-6)}` };

    return {
      success: true,
      hoja_taller: {
        pedido_id: pedido.id,
        numero_orden: pedido.numero_orden,
        fecha_emision: new Date().toISOString(),
        empresa_id: empresaId,
        items: itemsRes.rows.map((row: any) => ({
          id: row.id,
          ambiente: row.ambiente,
          tipo_producto: row.tipo_producto,
          estado_item: row.estado_item,
          detalle_tecnico: row.detalle_tecnico_json ? JSON.parse(row.detalle_tecnico_json) : {},
        })),
      },
    };
  }
}

export const workshopService = new WorkshopService();
