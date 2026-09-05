import { db, QueryExecutor } from '../db';
import { Contacto } from '../types/werkos';

class ContactService {
  public async getContactos(empresaId: string, sinceTime?: string, executor: QueryExecutor = db): Promise<Contacto[]> {
    try {
      let querySql = 'SELECT id, empresa_id, nombre, apellido, telefono, email, direccion, tipo_contacto, condicion_iva, notas, creado_at, updated_at FROM contactos WHERE empresa_id = $1';
      const params: any[] = [empresaId];

      if (sinceTime) {
        querySql += ' AND updated_at > $2';
        params.push(sinceTime);
      }

      querySql += ' ORDER BY creado_at DESC';
      const res = await executor.query(querySql, params);

      return res.rows.map((row: any) => ({
        id: row.id,
        empresa_id: row.empresa_id,
        nombre: row.nombre,
        apellido: row.apellido || '',
        telefono: row.telefono,
        email: row.email,
        direccion: row.direccion,
        tipo_contacto: row.tipo_contacto || 'cliente_final',
        comision_base_porcentaje: 0,
        condicion_iva: row.condicion_iva || 'consumidor_final',
        notas: row.notas || '',
        creado_at: row.creado_at || new Date().toISOString(),
        updated_at: row.updated_at || new Date().toISOString(),
      }));
    } catch (err: any) {
      console.error('Error en ContactService.getContactos:', err);
      return [];
    }
  }

  public async createContacto(
    contactoData: Partial<Contacto>,
    empresaId: string,
    executor: QueryExecutor = db
  ): Promise<{ success: boolean; contacto?: Contacto; error?: string }> {
    try {
      const id = contactoData.id || `cnt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const nombre = contactoData.nombre || 'Contacto Nuevo';
      const apellido = contactoData.apellido || '';
      const telefono = contactoData.telefono || 'Sin teléfono';
      const email = contactoData.email || `${id}@cliente.local`;
      const direccion = contactoData.direccion || 'Sin dirección';
      const tipoContacto = contactoData.tipo_contacto || 'cliente_final';
      const condicionIva = contactoData.condicion_iva || 'consumidor_final';
      const notas = contactoData.notas || '';

      await executor.query(
        `INSERT INTO contactos (id, empresa_id, nombre, apellido, telefono, email, direccion, tipo_contacto, condicion_iva, notas, creado_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [id, empresaId, nombre, apellido, telefono, email, direccion, tipoContacto, condicionIva, notas]
      );

      const createdContacto: Contacto = {
        id,
        empresa_id: empresaId,
        nombre,
        apellido,
        telefono,
        email,
        direccion,
        tipo_contacto: tipoContacto as any,
        comision_base_porcentaje: 0,
        condicion_iva: condicionIva as any,
        notas,
        creado_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      return { success: true, contacto: createdContacto };
    } catch (err: any) {
      console.error('Error en ContactService.createContacto:', err);
      return { success: false, error: 'Error al insertar contacto en base de datos: ' + err.message };
    }
  }
}

export const contactService = new ContactService();
