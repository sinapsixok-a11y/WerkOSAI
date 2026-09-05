import { db } from '../db';

export interface AuditLogEntry {
  id?: number;
  empresa_id: string;
  usuario_id?: string;
  accion: string;
  entidad?: string;
  entidad_id?: string;
  detalles?: string;
  creado_at?: string;
}

class AuditService {
  public async logEvent(
    empresaId: string,
    userId: string = 'system',
    action: string,
    entity: string = 'general',
    entityId: string = '',
    details: Record<string, any> = {}
  ): Promise<void> {
    try {
      const detailsJson = JSON.stringify(details);
      await db.query(
        'INSERT INTO audit_logs (empresa_id, usuario_id, accion, entidad, entidad_id, detalles, creado_at) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)',
        [empresaId, userId, action, entity, entityId, detailsJson]
      );
    } catch (err: any) {
      console.error('Error registrando evento de auditoría:', err.message);
    }
  }

  public async getLogs(empresaId: string, limit: number = 50): Promise<AuditLogEntry[]> {
    try {
      const res = await db.query(
        'SELECT id, empresa_id, usuario_id, accion, entidad, entidad_id, detalles, creado_at FROM audit_logs WHERE empresa_id = $1 ORDER BY creado_at DESC LIMIT $2',
        [empresaId, limit]
      );
      return res.rows;
    } catch (err: any) {
      console.error('Error obteniendo registros de auditoría:', err.message);
      return [];
    }
  }

  public getHealth() {
    return {
      status: 'ok',
      service: 'WerkOS SaaS Core Engine',
      version: '1.5.0',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    };
  }
}

export const auditService = new AuditService();
