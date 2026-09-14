import { db } from '../db';
import crypto from 'crypto';

interface CreateInvitationParams {
  email?: string | null;
  rol: string;
  nombreSugerido?: string | null;
}

class InvitationService {
  public async createInvitacion(empresaId: string, invitadoPor: string, params: CreateInvitationParams) {
    try {
      const { email, rol, nombreSugerido } = params;
      const rid = () => Math.random().toString(36).substring(2, 12);
      
      const id = 'inv-' + rid();
      const token = 'inv_' + crypto.randomBytes(12).toString('hex');
      
      const expiraAt = new Date();
      expiraAt.setDate(expiraAt.getDate() + 7); // 7 days from now
      
      await db.query(
        `INSERT INTO invitaciones (id, token, empresa_id, invitado_por, email, rol, nombre_sugerido, expira_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, token, empresaId, invitadoPor, email || null, rol, nombreSugerido || null, expiraAt.toISOString()]
      );
      
      const url = `https://werkos-ai-app.netlify.app/invite/${token}`;
      
      return { success: true, invitacion: { id, token, url } };
    } catch (err: any) {
      console.error('Error al crear invitación:', err);
      return { success: false, error: 'Error interno al crear invitación: ' + err.message };
    }
  }

  public async getInvitacionByToken(token: string) {
    try {
      const res = await db.query(
        `SELECT i.*, e.nombre_comercial as empresa_nombre 
         FROM invitaciones i
         JOIN empresas e ON i.empresa_id = e.id
         WHERE i.token = $1`,
        [token]
      );
      
      if (res.rows.length === 0) {
        return { success: false, error: 'Invitación no encontrada' };
      }
      
      const invitacion = res.rows[0];
      
      if (invitacion.estado !== 'pendiente') {
        return { success: false, error: 'Invitación ya utilizada o revocada' };
      }
      
      if (new Date(invitacion.expira_at) < new Date()) {
        return { success: false, error: 'Invitación expirada' };
      }
      
      return { 
        success: true, 
        invitacion: { 
          id: invitacion.id, 
          token: invitacion.token, 
          empresaId: invitacion.empresa_id, 
          empresaNombre: invitacion.empresa_nombre, 
          rol: invitacion.rol, 
          email: invitacion.email, 
          nombreSugerido: invitacion.nombre_sugerido 
        } 
      };
    } catch (err: any) {
      console.error('Error al obtener invitación:', err);
      return { success: false, error: 'Error interno: ' + err.message };
    }
  }

  public async listInvitaciones(empresaId: string) {
    try {
      const res = await db.query(
        `SELECT * FROM invitaciones 
         WHERE empresa_id = $1 AND (estado = 'pendiente' OR id IN (
           SELECT id FROM invitaciones WHERE empresa_id = $1 ORDER BY creado_at DESC LIMIT 20
         ))
         ORDER BY creado_at DESC`,
        [empresaId]
      );
      return { success: true, invitaciones: res.rows };
    } catch (err: any) {
      console.error('Error al listar invitaciones:', err);
      return { success: false, error: 'Error interno al listar invitaciones' };
    }
  }

  public async revokeInvitacion(invitacionId: string, empresaId: string) {
    try {
      const res = await db.query(
        `UPDATE invitaciones SET estado = 'revocada' 
         WHERE id = $1 AND empresa_id = $2 AND estado = 'pendiente'
         RETURNING id`,
        [invitacionId, empresaId]
      );
      
      if (res.rows.length === 0) {
        return { success: false, error: 'No se pudo revocar la invitación' };
      }
      return { success: true };
    } catch (err: any) {
      console.error('Error al revocar invitación:', err);
      return { success: false, error: 'Error interno al revocar invitación' };
    }
  }

  public async acceptInvitacion(token: string, userId: string, empresaId?: string) {
    try {
      // 1. Verify invitation
      const getRes = await this.getInvitacionByToken(token);
      if (!getRes.success || !getRes.invitacion) {
        return { success: false, error: getRes.error || 'Invitación no válida' };
      }
      
      const invitacion = getRes.invitacion;
      
      // Optionally check if user's email matches if invitation has email
      // Let's get the user to check email
      const userRes = await db.query('SELECT email FROM usuarios WHERE id = $1', [userId]);
      if (userRes.rows.length === 0) {
        return { success: false, error: 'Usuario no encontrado' };
      }
      
      const userEmail = userRes.rows[0].email;
      if (invitacion.email && invitacion.email.toLowerCase() !== userEmail.toLowerCase()) {
        return { success: false, error: 'Esta invitación fue enviada a otro correo electrónico' };
      }
      
      await db.query('BEGIN');
      try {
        const memId = 'mem-' + Math.random().toString(36).substring(2, 12);
        
        // Add membership
        await db.query(
          `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
           VALUES ($1, $2, $3, $4, $5)`,
          [memId, userId, invitacion.empresaId, invitacion.rol, 'active']
        );
        
        // Update invitation
        await db.query(
          `UPDATE invitaciones SET estado = 'aceptada', aceptada_at = NOW(), aceptada_por = $1 WHERE id = $2`,
          [userId, invitacion.id]
        );
        
        // Also update user's default company/role if needed, but not strictly required here
        // if they didn't have one before. Let's just update the invitation and insert membership.

        await db.query('COMMIT');
        return { success: true };
      } catch (err) {
        await db.query('ROLLBACK');
        throw err;
      }
    } catch (err: any) {
      console.error('Error al aceptar invitación:', err);
      return { success: false, error: 'Error interno al aceptar invitación: ' + err.message };
    }
  }
}

export const invitationService = new InvitationService();
