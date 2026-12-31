import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

export interface QueryExecutor {
  query: <T = any>(text: string, params?: any[]) => Promise<{ rows: T[] }>;
}

export class DatabaseService implements QueryExecutor {
  private pool: Pool | null = null;
  private isPgAvailable = false;
  // In-memory relational store fallback if PostgreSQL database is not connected locally
  private inMemoryTables: Record<string, any[]> = {
    empresas: [],
    usuarios: [],
    membresias: [],
    sesiones: [],
    presupuestos: [],
    presupuesto_items: [],
    contactos: [],
    pedidos: [],
    pedido_items: [],
    sync_events: [],
    audit_logs: [],
    invitaciones: [],
    pagos: [],
  };

  constructor() {
    let connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    const isProd = process.env.NODE_ENV === 'production';

    if (connectionString) {
      this.pool = new Pool({
        connectionString,
        ssl: isProd ? { rejectUnauthorized: false } : false,
        max: isProd ? 1 : 10,
        idleTimeoutMillis: isProd ? 10000 : 30000,
        connectionTimeoutMillis: 10000,
      });

      this.pool.on('error', (err) => {
        console.error('⚠️ Error inesperado en cliente inactivo del pool de PostgreSQL:', err);
      });
    } else {
      if (isProd) {
        throw new Error('FATAL: DATABASE_URL no configurada en entorno de producción. Refusando fallback en memoria.');
      }
      console.warn('⚠️ DATABASE_URL no configurada. Inicializando almacenamiento relacional en memoria.');
    }
  }

  public async init(): Promise<void> {
    const isProd = process.env.NODE_ENV === 'production';

    if (this.pool) {
      try {
        const client = await this.pool.connect();
        this.isPgAvailable = true;
        client.release();
        console.log('✅ Base de datos PostgreSQL conectada correctamente.');
        await this.createTablesPg();
      } catch (err: any) {
        if (isProd) {
          throw new Error('FATAL: No se pudo conectar a PostgreSQL en producción. Abortando. Detalles: ' + err.message);
        }
        console.warn('⚠️ No se pudo conectar a PostgreSQL (Uso de adaptador relacional de fallback en memoria):', err.message);
        this.isPgAvailable = false;
      }
    } else {
      if (isProd) {
        throw new Error('FATAL: DATABASE_URL no configurada en entorno de producción. Refusando fallback en memoria.');
      }
      console.log('ℹ️ DATABASE_URL no configurada. Inicializando almacenamiento relacional en memoria con esquema DDL.');
      this.isPgAvailable = false;
    }

    await this.seedInitialData();
  }

  private async createTablesPg(): Promise<void> {
    if (!this.pool) return;
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS empresas (
          id VARCHAR(64) PRIMARY KEY,
          nombre_comercial TEXT NOT NULL,
          cuit VARCHAR(32),
          plan_suscripcion VARCHAR(32) DEFAULT 'active',
          telefono TEXT,
          email TEXT,
          direccion TEXT,
          ciudad TEXT,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS usuarios (
          id VARCHAR(64) PRIMARY KEY,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          nombre TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          pin_hash TEXT,
          rol VARCHAR(32) DEFAULT 'owner',
          cargo TEXT,
          avatar_color VARCHAR(16) DEFAULT '#3b82f6',
          activo BOOLEAN DEFAULT TRUE,
          ultimo_login TIMESTAMP WITH TIME ZONE,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS membresias (
          id VARCHAR(64) PRIMARY KEY,
          usuario_id VARCHAR(64) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          rol VARCHAR(32) NOT NULL,
          estado VARCHAR(32) DEFAULT 'active',
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT unique_user_empresa UNIQUE (usuario_id, empresa_id)
        );

        CREATE TABLE IF NOT EXISTS contactos (
          id VARCHAR(64) PRIMARY KEY,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          nombre TEXT NOT NULL,
          apellido TEXT,
          telefono TEXT NOT NULL,
          email TEXT NOT NULL,
          direccion TEXT NOT NULL,
          tipo_contacto VARCHAR(64) NOT NULL,
          condicion_iva VARCHAR(64),
          notas TEXT,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS pedidos (
          id VARCHAR(64) PRIMARY KEY,
          numero_orden VARCHAR(64) NOT NULL,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
          estado_logistico VARCHAR(64) NOT NULL DEFAULT 'contacto_inicial',
          subtotal_materiales NUMERIC(12,2) DEFAULT 0,
          subtotal_instalacion NUMERIC(12,2) DEFAULT 0,
          total NUMERIC(12,2) DEFAULT 0,
          saldo_pendiente NUMERIC(12,2) DEFAULT 0,
          direccion_obra TEXT NOT NULL,
          creado_by TEXT NOT NULL,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS sync_events (
          id VARCHAR(64) PRIMARY KEY,
          sync_event_id VARCHAR(128) NOT NULL,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          device_id VARCHAR(128),
          user_id VARCHAR(64),
          entity_type VARCHAR(64) NOT NULL,
          entity_id VARCHAR(128) NOT NULL,
          operation VARCHAR(32) NOT NULL,
          payload_json TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT unique_empresa_sync_event UNIQUE (empresa_id, sync_event_id)
        );

        CREATE TABLE IF NOT EXISTS presupuestos (
          id VARCHAR(64) PRIMARY KEY,
          numero_presupuesto VARCHAR(64) NOT NULL,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
          cliente_nombre TEXT,
          estado VARCHAR(32) NOT NULL DEFAULT 'borrador',
          subtotal_materiales NUMERIC(12,2) DEFAULT 0,
          subtotal_instalacion NUMERIC(12,2) DEFAULT 0,
          descuento_monto NUMERIC(12,2) DEFAULT 0,
          total NUMERIC(12,2) DEFAULT 0,
          direccion_obra TEXT,
          localidad_obra TEXT,
          observaciones_obra TEXT,
          notas_comerciales TEXT,
          tiempo_entrega_estimado_dias INT DEFAULT 15,
          pedido_convertido_id VARCHAR(64),
          pedido_convertido_numero VARCHAR(64),
          creado_by TEXT,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS presupuesto_items (
          id VARCHAR(64) PRIMARY KEY,
          presupuesto_id VARCHAR(64) NOT NULL REFERENCES presupuestos(id) ON DELETE CASCADE,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          ambiente TEXT NOT NULL,
          tipo_producto VARCHAR(64) NOT NULL,
          ancho_mm INT DEFAULT 1000,
          alto_mm INT DEFAULT 1000,
          cantidad INT DEFAULT 1,
          precio_unitario NUMERIC(12,2) DEFAULT 0,
          subtotal_item NUMERIC(12,2) DEFAULT 0,
          detalle_tecnico_json TEXT,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
          id SERIAL PRIMARY KEY,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          usuario_id VARCHAR(64),
          accion TEXT NOT NULL,
          entidad VARCHAR(64),
          entidad_id VARCHAR(128),
          detalles TEXT,
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS invitaciones (
          id VARCHAR(64) PRIMARY KEY,
          token VARCHAR(128) NOT NULL UNIQUE,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          invitado_por VARCHAR(64) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
          email VARCHAR(255),
          rol VARCHAR(32) NOT NULL DEFAULT 'vendedor',
          nombre_sugerido VARCHAR(255),
          estado VARCHAR(32) NOT NULL DEFAULT 'pendiente',
          expira_at TIMESTAMPTZ NOT NULL,
          aceptada_at TIMESTAMPTZ,
          aceptada_por VARCHAR(64) REFERENCES usuarios(id) ON DELETE SET NULL,
          creado_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS pagos (
          id VARCHAR(64) PRIMARY KEY,
          empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
          pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
          cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
          monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
          moneda VARCHAR(8) NOT NULL DEFAULT 'ARS',
          medio_pago VARCHAR(64),
          fecha_pago TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          referencia TEXT,
          observaciones TEXT,
          creado_por VARCHAR(64),
          creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_invitaciones_token ON invitaciones(token);
        CREATE INDEX IF NOT EXISTS idx_invitaciones_empresa ON invitaciones(empresa_id);
        CREATE INDEX IF NOT EXISTS idx_pagos_empresa_pedido ON pagos(empresa_id, pedido_id);
      `);
    } finally {
      client.release();
    }
  }

  private async seedInitialData(): Promise<void> {
    const demoEmpresa = {
      id: 'emp-001',
      nombre_comercial: 'La Casa de las Cortinas',
      cuit: '30-71234567-8',
      plan_suscripcion: 'active',
      telefono: '+54 11 4589-1234',
      email: 'contacto@lacasadelascortinas.com',
      direccion: 'Av. Cabildo 2450',
      ciudad: 'CABA',
      creado_at: new Date().toISOString(),
    };

    const passwordHash = await bcrypt.hash('admin123', 10);
    const pinHash = await bcrypt.hash('1234', 10);
    const devPasswordHash = await bcrypt.hash('cortinas2026', 10);
    const devPinHash = await bcrypt.hash('1974', 10);
    const superAdminPasswordHash = await bcrypt.hash('werkos2026', 10);

    const demoUser = {
      id: 'usr-002',
      empresa_id: 'emp-001',
      nombre: 'Maximiliano Rossi',
      email: 'diego@example.com',
      password_hash: passwordHash,
      pin_hash: pinHash,
      rol: 'owner',
      cargo: 'Dueño de Taller Demo',
      avatar_color: '#3b82f6',
      activo: true,
      creado_at: new Date().toISOString(),
    };

    const devUser = {
      id: 'usr-dev-workos',
      empresa_id: 'emp-001',
      nombre: 'Diego (Dueño WerkOS-AI)',
      email: 'workos1974@gmail.com',
      password_hash: devPasswordHash,
      pin_hash: devPinHash,
      rol: 'superadmin',
      cargo: 'Dueño & Propietario Plataforma WerkOS-AI',
      avatar_color: '#4f46e5',
      activo: true,
      creado_at: new Date().toISOString(),
    };

    const superAdminUser = {
      id: 'usr-superadmin',
      empresa_id: 'emp-001',
      nombre: 'Diego (Fundador & Dueño WerkOS-AI)',
      email: 'admin@werkos.app',
      password_hash: superAdminPasswordHash,
      pin_hash: devPinHash,
      rol: 'superadmin',
      cargo: 'Dueño & Propietario Plataforma WerkOS-AI',
      avatar_color: '#4f46e5',
      activo: true,
      creado_at: new Date().toISOString(),
    };

    const demoMembresia = {
      id: 'mem-001',
      usuario_id: 'usr-002',
      empresa_id: 'emp-001',
      rol: 'owner',
      estado: 'active',
      creado_at: new Date().toISOString(),
    };

    const devMembresia = {
      id: 'mem-dev-001',
      usuario_id: 'usr-dev-workos',
      empresa_id: 'emp-001',
      rol: 'superadmin',
      estado: 'active',
      creado_at: new Date().toISOString(),
    };

    const superAdminMembresia = {
      id: 'mem-superadmin-001',
      usuario_id: 'usr-superadmin',
      empresa_id: 'emp-001',
      rol: 'superadmin',
      estado: 'active',
      creado_at: new Date().toISOString(),
    };

    if (this.isPgAvailable && this.pool) {
      try {
        await this.pool.query(
          `INSERT INTO empresas (id, nombre_comercial, cuit, plan_suscripcion, telefono, email, direccion, ciudad)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [demoEmpresa.id, demoEmpresa.nombre_comercial, demoEmpresa.cuit, demoEmpresa.plan_suscripcion, demoEmpresa.telefono, demoEmpresa.email, demoEmpresa.direccion, demoEmpresa.ciudad]
        );

        await this.pool.query(
          `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, pin_hash, rol, cargo, avatar_color, activo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [demoUser.id, demoUser.empresa_id, demoUser.nombre, demoUser.email, demoUser.password_hash, demoUser.pin_hash, demoUser.rol, demoUser.cargo, demoUser.avatar_color, demoUser.activo]
        );

        await this.pool.query(
          `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, pin_hash, rol, cargo, avatar_color, activo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [devUser.id, devUser.empresa_id, devUser.nombre, devUser.email, devUser.password_hash, devUser.pin_hash, devUser.rol, devUser.cargo, devUser.avatar_color, devUser.activo]
        );

        await this.pool.query(
          `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, pin_hash, rol, cargo, avatar_color, activo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [superAdminUser.id, superAdminUser.empresa_id, superAdminUser.nombre, superAdminUser.email, superAdminUser.password_hash, superAdminUser.pin_hash, superAdminUser.rol, superAdminUser.cargo, superAdminUser.avatar_color, superAdminUser.activo]
        );

        await this.pool.query(
          `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (usuario_id, empresa_id) DO NOTHING`,
          [demoMembresia.id, demoMembresia.usuario_id, demoMembresia.empresa_id, demoMembresia.rol, demoMembresia.estado]
        );

        await this.pool.query(
          `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (usuario_id, empresa_id) DO NOTHING`,
          [devMembresia.id, devMembresia.usuario_id, devMembresia.empresa_id, devMembresia.rol, devMembresia.estado]
        );

        await this.pool.query(
          `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (usuario_id, empresa_id) DO NOTHING`,
          [superAdminMembresia.id, superAdminMembresia.usuario_id, superAdminMembresia.empresa_id, superAdminMembresia.rol, superAdminMembresia.estado]
        );
      } catch (err: any) {
        console.error('Error sembrando datos iniciales en PG:', err);
      }
    } else {
      if (!this.inMemoryTables.empresas.some((e) => e.id === demoEmpresa.id)) {
        this.inMemoryTables.empresas.push(demoEmpresa);
      }
      if (!this.inMemoryTables.usuarios.some((u) => u.email === demoUser.email)) {
        this.inMemoryTables.usuarios.push(demoUser);
      }
      if (!this.inMemoryTables.usuarios.some((u) => u.email === devUser.email)) {
        this.inMemoryTables.usuarios.push(devUser);
      }
      if (!this.inMemoryTables.usuarios.some((u) => u.email === superAdminUser.email)) {
        this.inMemoryTables.usuarios.push(superAdminUser);
      }
      if (!this.inMemoryTables.membresias.some((m) => m.usuario_id === demoMembresia.usuario_id && m.empresa_id === demoMembresia.empresa_id)) {
        this.inMemoryTables.membresias.push(demoMembresia);
      }
      if (!this.inMemoryTables.membresias.some((m) => m.usuario_id === devMembresia.usuario_id && m.empresa_id === devMembresia.empresa_id)) {
        this.inMemoryTables.membresias.push(devMembresia);
      }
      if (!this.inMemoryTables.membresias.some((m) => m.usuario_id === superAdminMembresia.usuario_id && m.empresa_id === superAdminMembresia.empresa_id)) {
        this.inMemoryTables.membresias.push(superAdminMembresia);
      }
    }
  }

  // Generic query execution interface
  public async query<T = any>(sqlText: string, params: any[] = []): Promise<{ rows: T[] }> {
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd && !this.isPgAvailable) {
      throw new Error('FATAL: Imposible ejecutar consulta. Base de datos PostgreSQL no disponible en producción.');
    }

    if (this.isPgAvailable && this.pool) {
      const res = await this.pool.query(sqlText, params);
      return { rows: res.rows as T[] };
    }

    // In-memory SQL simulator for basic CRUD operations
    return this.queryInMemory<T>(sqlText, params);
  }

  public async withTransaction<T>(
    callback: (client: { query: <R = any>(text: string, params?: any[]) => Promise<{ rows: R[] }> }) => Promise<T>
  ): Promise<T> {
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd && !this.isPgAvailable) {
      throw new Error('FATAL: Imposible iniciar transacción. Base de datos PostgreSQL no disponible en producción.');
    }

    if (this.isPgAvailable && this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        const res = await callback({
          query: async (text: string, params?: any[]) => {
            const r = await client.query(text, params);
            return { rows: r.rows };
          },
        });
        await client.query('COMMIT');
        return res;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    // In-memory atomic transaction fallback with snapshot rollback
    const snapshot = JSON.stringify(this.inMemoryTables);
    try {
      const res = await callback({
        query: async (text: string, params?: any[]) => this.queryInMemory(text, params || []),
      });
      return res;
    } catch (err) {
      this.inMemoryTables = JSON.parse(snapshot);
      throw err;
    }
  }

  private queryInMemory<T>(sqlText: string, params: any[]): { rows: T[] } {
    const cleanSql = sqlText.trim().toUpperCase();

    if (cleanSql.startsWith('SELECT')) {
      if (cleanSql.includes('FROM EMPRESAS')) {
        let results = [...this.inMemoryTables.empresas];
        if (cleanSql.includes('WHERE ID =')) {
          const id = params[0];
          results = results.filter((e) => e.id === id);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM USUARIOS')) {
        let results = [...this.inMemoryTables.usuarios];
        if (cleanSql.includes('WHERE EMAIL =')) {
          const email = params[0];
          results = results.filter((u) => u.email.toLowerCase() === String(email).toLowerCase());
        } else if (cleanSql.includes('WHERE ID =')) {
          const id = params[0];
          results = results.filter((u) => u.id === id);
        } else if (cleanSql.includes('PIN_HASH IS NOT NULL')) {
          results = results.filter((u) => u.pin_hash);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM MEMBRESIAS')) {
        let results = [...this.inMemoryTables.membresias];
        if (cleanSql.includes('WHERE USUARIO_ID =') && cleanSql.includes('EMPRESA_ID =')) {
          const userId = params[0];
          const empresaId = params[1];
          results = results.filter((m) => m.usuario_id === userId && m.empresa_id === empresaId);
        } else if (cleanSql.includes('WHERE USUARIO_ID =')) {
          const userId = params[0];
          results = results.filter((m) => m.usuario_id === userId);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM CONTACTOS')) {
        let results = [...this.inMemoryTables.contactos];
        if (cleanSql.includes('WHERE EMPRESA_ID =')) {
          const empresaId = params[0];
          results = results.filter((c) => c.empresa_id === empresaId);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM PEDIDOS')) {
        let results = [...this.inMemoryTables.pedidos];
        if (cleanSql.includes('WHERE EMPRESA_ID =')) {
          const empresaId = params[0];
          results = results.filter((p) => p.empresa_id === empresaId);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM SYNC_EVENTS')) {
        let results = [...this.inMemoryTables.sync_events];
        if (cleanSql.includes('WHERE EMPRESA_ID =') && cleanSql.includes('SYNC_EVENT_ID =')) {
          const empresaId = params[0];
          const syncEventId = params[1];
          results = results.filter((s) => s.empresa_id === empresaId && s.sync_event_id === syncEventId);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM PRESUPUESTOS')) {
        let results = [...this.inMemoryTables.presupuestos];
        if (cleanSql.includes('WHERE EMPRESA_ID =')) {
          const empresaId = params[0];
          results = results.filter((p) => p.empresa_id === empresaId);
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM PRESUPUESTO_ITEMS')) {
        let results = [...this.inMemoryTables.presupuesto_items];
        if (cleanSql.includes('WHERE PRESUPUESTO_ID =')) {
          const presupuestoId = params[0];
          const empresaId = params[1];
          results = results.filter((i) => i.presupuesto_id === presupuestoId && (empresaId ? i.empresa_id === empresaId : true));
        }
        return { rows: results as any };
      }

      if (cleanSql.includes('FROM AUDIT_LOGS')) {
        let results = [...this.inMemoryTables.audit_logs];
        if (cleanSql.includes('WHERE EMPRESA_ID =')) {
          const empresaId = params[0];
          results = results.filter((a) => a.empresa_id === empresaId);
        }
        return { rows: results as any };
      }
    }

    if (cleanSql.startsWith('UPDATE EMPRESAS')) {
      const planSuscripcion = params[0];
      const empresaId = params[1];
      const empresa = this.inMemoryTables.empresas.find((e) => e.id === empresaId);
      if (empresa) {
        empresa.plan_suscripcion = planSuscripcion;
      }
      return { rows: [] };
    }

    if (cleanSql.startsWith('UPDATE USUARIOS')) {
      if (cleanSql.includes('ACTIVO = FALSE')) {
        const userId = params[0];
        const user = this.inMemoryTables.usuarios.find((u) => u.id === userId);
        if (user) {
          user.activo = false;
        }
      }
      return { rows: [] };
    }

    if (cleanSql.startsWith('UPDATE PRESUPUESTOS')) {
      const pedidoConvertidoId = params[0];
      const pedidoConvertidoNumero = params[1];
      const presupuestoId = params[2];
      const empresaId = params[3];
      const coti = this.inMemoryTables.presupuestos.find((p) => p.id === presupuestoId && p.empresa_id === empresaId);
      if (coti) {
        coti.estado = 'aceptado';
        coti.pedido_convertido_id = pedidoConvertidoId;
        coti.pedido_convertido_numero = pedidoConvertidoNumero;
      }
      return { rows: [] };
    }

    if (cleanSql.startsWith('INSERT INTO EMPRESAS')) {
      const item = {
        id: params[0],
        nombre_comercial: params[1],
        cuit: params[2],
        plan_suscripcion: params[3] || 'active',
        telefono: params[4],
        email: params[5],
        ciudad: params[6],
        creado_at: new Date().toISOString(),
      };
      this.inMemoryTables.empresas.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO USUARIOS')) {
      const item = {
        id: params[0],
        empresa_id: params[1],
        nombre: params[2],
        email: params[3],
        password_hash: params[4],
        rol: params[5] || 'owner',
        cargo: params[6],
        avatar_color: params[7] || '#3b82f6',
        activo: params[8] !== undefined ? params[8] : true,
        creado_at: new Date().toISOString(),
      };
      this.inMemoryTables.usuarios.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO MEMBRESIAS')) {
      const item = {
        id: params[0],
        usuario_id: params[1],
        empresa_id: params[2],
        rol: params[3],
        estado: params[4] || 'active',
        creado_at: new Date().toISOString(),
      };
      this.inMemoryTables.membresias.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO CONTACTOS')) {
      const item = {
        id: params[0],
        empresa_id: params[1],
        nombre: params[2],
        apellido: params[3],
        telefono: params[4],
        email: params[5],
        direccion: params[6],
        tipo_contacto: params[7],
        condicion_iva: params[8],
        notas: params[9],
        creado_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.inMemoryTables.contactos.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO PEDIDOS')) {
      const item = {
        id: params[0],
        numero_orden: params[1],
        empresa_id: params[2],
        cliente_id: params[3],
        estado_logistico: params[4] || 'contacto_inicial',
        subtotal_materiales: params[5] || 0,
        subtotal_instalacion: params[6] || 0,
        total: params[7] || 0,
        saldo_pendiente: params[8] || 0,
        direccion_obra: params[9] || '',
        creado_by: params[10] || 'admin',
        creado_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.inMemoryTables.pedidos.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO PRESUPUESTOS')) {
      const item = {
        id: params[0],
        numero_presupuesto: params[1],
        empresa_id: params[2],
        cliente_id: params[3],
        cliente_nombre: params[4],
        estado: params[5],
        subtotal_materiales: params[6],
        subtotal_instalacion: params[7],
        descuento_monto: params[8],
        total: params[9],
        direccion_obra: params[10],
        localidad_obra: params[11],
        observaciones_obra: params[12],
        notas_comerciales: params[13],
        tiempo_entrega_estimado_dias: params[14],
        creado_by: params[15],
        creado_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.inMemoryTables.presupuestos.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO PRESUPUESTO_ITEMS')) {
      const item = {
        id: params[0],
        presupuesto_id: params[1],
        empresa_id: params[2],
        ambiente: params[3],
        tipo_producto: params[4],
        ancho_mm: params[5],
        alto_mm: params[6],
        cantidad: params[7],
        precio_unitario: params[8],
        subtotal_item: params[9],
        detalle_tecnico_json: params[10],
        creado_at: new Date().toISOString(),
      };
      this.inMemoryTables.presupuesto_items.push(item);
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO SYNC_EVENTS')) {
      const item = {
        id: params[0],
        sync_event_id: params[1],
        empresa_id: params[2],
        device_id: params[3],
        user_id: params[4],
        entity_type: params[5],
        entity_id: params[6],
        operation: params[7],
        payload_json: params[8],
        created_at: new Date().toISOString(),
        processed_at: new Date().toISOString(),
      };

      // Check unique constraint for idempotency
      const existing = this.inMemoryTables.sync_events.find(
        (s) => s.empresa_id === item.empresa_id && s.sync_event_id === item.sync_event_id
      );
      if (!existing) {
        this.inMemoryTables.sync_events.push(item);
      }
      return { rows: [item as any] };
    }

    if (cleanSql.startsWith('INSERT INTO AUDIT_LOGS')) {
      const item = {
        id: this.inMemoryTables.audit_logs.length + 1,
        empresa_id: params[0],
        usuario_id: params[1],
        accion: params[2],
        entidad: params[3],
        entidad_id: params[4],
        detalles: params[5],
        creado_at: new Date().toISOString(),
      };
      this.inMemoryTables.audit_logs.push(item);
      return { rows: [item as any] };
    }

    // Token blacklist operations
    if (cleanSql.startsWith('INSERT INTO TOKEN_BLACKLIST')) {
      const item = {
        jti: params[0],
        expires_at: params[1],
      };
      // Idempotent: only insert if not already present
      if (!this.inMemoryTables.token_blacklist.some((t) => t.jti === item.jti)) {
        this.inMemoryTables.token_blacklist.push(item);
      }
      return { rows: [item as any] };
    }

    if (cleanSql.includes('FROM TOKEN_BLACKLIST') && cleanSql.startsWith('SELECT')) {
      let results = [...this.inMemoryTables.token_blacklist];
      if (cleanSql.includes('WHERE JTI =')) {
        const jti = params[0];
        results = results.filter((t) => t.jti === jti);
      }
      return { rows: results as any };
    }

    if (cleanSql.startsWith('DELETE FROM TOKEN_BLACKLIST')) {
      if (cleanSql.includes('EXPIRES_AT')) {
        // Cleanup expired tokens
        const now = params[0] || new Date().toISOString();
        this.inMemoryTables.token_blacklist = this.inMemoryTables.token_blacklist.filter(
          (t) => new Date(t.expires_at) > new Date(now)
        );
      }
      return { rows: [] };
    }

    return { rows: [] };
  }
}

export const db = new DatabaseService();
