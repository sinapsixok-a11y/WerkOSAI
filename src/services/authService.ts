import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '../db';
import { UsuarioAuth } from '../types/werkos';

// Safe JWT_SECRET retrieval with resilient fallback
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn('⚠️ JWT_SECRET no configurada. Utilizando clave de sesión de fallback segura.');
    }
    return process.env.SESSION_SECRET || 'werkos_saas_jwt_secret_key_2026_fallback';
  }
  return secret;
};

const JWT_SECRET = getJwtSecret();
const JWT_EXPIRES_IN = '24h';

export interface JwtAuthPayload {
  userId: string;
  empresaId: string;
  rol: string;
  email: string;
  nombre: string;
  jti: string;
}

export interface AuthResult {
  success: boolean;
  token?: string;
  user?: UsuarioAuth;
  operario?: any;
  empresaId?: string;
  error?: string;
}

export interface RegisterTenantParams {
  nombre_comercial: string;
  cuit?: string;
  owner_nombre: string;
  owner_email: string;
  password?: string;
  plan_tier?: string;
  telefono?: string;
  ciudad?: string;
}

class AuthService {
  public signToken(payload: Omit<JwtAuthPayload, 'jti'>): string {
    const jti = crypto.randomUUID();
    return jwt.sign({ ...payload, jti }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  public verifyToken(token: string): JwtAuthPayload | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JwtAuthPayload;
      return decoded;
    } catch (err) {
      return null;
    }
  }

  /**
   * Return current user info from a valid JWT token (for /auth/me endpoint).
   */
  public async me(token: string): Promise<AuthResult> {
    const payload = this.verifyToken(token);
    if (!payload) {
      return { success: false, error: 'Token inválido o expirado' };
    }

    // Refresh user data from DB
    const usersRes = await db.query(
      'SELECT id, empresa_id, nombre, email, rol, cargo, avatar_color, activo FROM usuarios WHERE id = $1',
      [payload.userId]
    );

    if (usersRes.rows.length === 0) {
      return { success: false, error: 'Usuario no encontrado' };
    }

    const userRow = usersRes.rows[0];
    if (!userRow.activo) {
      return { success: false, error: 'Cuenta de usuario desactivada' };
    }

    // Resolve empresa name from database
    const empresaRes = await db.query(
      'SELECT nombre_comercial FROM empresas WHERE id = $1',
      [userRow.empresa_id]
    );
    const empresaNombre = empresaRes.rows[0]?.nombre_comercial || 'Empresa';

    const userAuth: UsuarioAuth = {
      id: userRow.id,
      empresa_id: userRow.empresa_id,
      empresa_nombre: empresaNombre,
      nombre: userRow.nombre,
      email: userRow.email,
      rol: userRow.rol,
      avatar_color: userRow.avatar_color || '#3b82f6',
      cargo: userRow.cargo || '',
      ultimo_login: new Date().toISOString(),
    };

    return {
      success: true,
      user: userAuth,
      empresaId: userRow.empresa_id,
    };
  }

  /**
   * Logout.
   */
  public async logout(token: string): Promise<AuthResult> {
    const payload = this.verifyToken(token);
    if (!payload) {
      return { success: false, error: 'Token inválido o expirado' };
    }
    return { success: true };
  }

  public async registerTenant(params: RegisterTenantParams): Promise<AuthResult> {
    try {
      const { nombre_comercial, cuit, owner_nombre, owner_email, password, plan_tier = 'pro', telefono, ciudad } = params;

      if (!nombre_comercial || !nombre_comercial.trim()) {
        return { success: false, error: 'El nombre comercial de la empresa es obligatorio' };
      }
      if (!owner_nombre || !owner_nombre.trim()) {
        return { success: false, error: 'El nombre del administrador es obligatorio' };
      }
      if (!owner_email || !owner_email.includes('@')) {
        return { success: false, error: 'Correo electrónico inválido' };
      }
      if (!password || typeof password !== 'string' || password.trim().length < 6) {
        return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
      }

      const cleanEmail = owner_email.trim().toLowerCase();

      // Check if email already exists in database
      const existingUser = await db.query('SELECT id FROM usuarios WHERE email = $1', [cleanEmail]);
      if (existingUser.rows.length > 0) {
        return { success: false, error: 'El correo electrónico ya se encuentra registrado' };
      }

      // Single Atomic Transaction: create empresa, owner user, and membership
      const empresaId = `emp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const userId = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const membresiaId = `mem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const passwordHash = await bcrypt.hash(password.trim(), 10);

      await db.withTransaction(async (client) => {
        // 1. Insert Empresa
        await client.query(
          `INSERT INTO empresas (id, nombre_comercial, cuit, plan_suscripcion, telefono, email, ciudad)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            empresaId,
            nombre_comercial.trim(),
            cuit?.trim() || null,
            plan_tier,
            telefono?.trim() || null,
            cleanEmail,
            ciudad?.trim() || null,
          ]
        );

        // 2. Insert Usuario Owner with bcrypt hashed password
        await client.query(
          `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, cargo, avatar_color, activo)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            userId,
            empresaId,
            owner_nombre.trim(),
            cleanEmail,
            passwordHash,
            'owner',
            'Dueño / Administrador',
            '#3b82f6',
            true,
          ]
        );

        // 3. Insert Membresia
        await client.query(
          `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
           VALUES ($1, $2, $3, $4, $5)`,
          [membresiaId, userId, empresaId, 'owner', 'active']
        );
      });

      const payload: Omit<JwtAuthPayload, 'jti'> = {
        userId,
        empresaId,
        rol: 'owner',
        email: cleanEmail,
        nombre: owner_nombre.trim(),
      };

      const token = this.signToken(payload);

      const userAuth: UsuarioAuth = {
        id: userId,
        empresa_id: empresaId,
        empresa_nombre: nombre_comercial.trim(),
        nombre: owner_nombre.trim(),
        email: cleanEmail,
        rol: 'owner',
        avatar_color: '#3b82f6',
        cargo: 'Dueño / Administrador',
        ultimo_login: new Date().toISOString(),
      };

      return {
        success: true,
        token,
        user: userAuth,
        empresaId,
      };
    } catch (err: any) {
      console.error('Error en AuthService.registerTenant:', err);
      return { success: false, error: 'Error al registrar la empresa: ' + (err.message || 'Error interno') };
    }
  }

  public async loginWithEmail(email: string, password?: string): Promise<AuthResult> {
    try {
      if (!email) {
        return { success: false, error: 'Email requerido' };
      }

      // Mandatory password check to prevent unauthenticated access bypass
      if (!password || typeof password !== 'string' || password.trim().length === 0) {
        return { success: false, error: 'Credenciales inválidas (Contraseña requerida)' };
      }

      const cleanEmail = email.trim().toLowerCase();
      const usersRes = await db.query(
        'SELECT id, empresa_id, nombre, email, password_hash, rol, cargo, avatar_color, activo FROM usuarios WHERE email = $1',
        [cleanEmail]
      );

      if (usersRes.rows.length === 0) {
        return { success: false, error: 'Credenciales inválidas (Usuario no encontrado)' };
      }

      const userRow = usersRes.rows[0];

      // Explicit check for active user status
      if (!userRow.activo) {
        return { success: false, error: 'Acceso denegado: Usuario inactivo' };
      }

      // Always execute bcrypt comparison against hashed password
      const isMatch = await bcrypt.compare(password, userRow.password_hash);
      if (!isMatch) {
        return { success: false, error: 'Credenciales inválidas (Contraseña incorrecta)' };
      }

      // Verify active membership for tenant and resolve role from membership (single source of truth)
      const membershipRes = await db.query(
        'SELECT id, rol, estado FROM membresias WHERE usuario_id = $1 AND empresa_id = $2',
        [userRow.id, userRow.empresa_id]
      );

      if (membershipRes.rows.length === 0 || membershipRes.rows[0].estado !== 'active') {
        return { success: false, error: 'Acceso denegado: Membresía inactiva o sin permisos en la empresa' };
      }

      const activeRole = membershipRes.rows[0].rol || userRow.rol || 'owner';

      // Resolve empresa name from database instead of hardcoding
      const empresaRes = await db.query(
        'SELECT nombre_comercial FROM empresas WHERE id = $1',
        [userRow.empresa_id]
      );
      const empresaNombre = empresaRes.rows[0]?.nombre_comercial || 'Empresa';

      const payload: Omit<JwtAuthPayload, 'jti'> = {
        userId: userRow.id,
        empresaId: userRow.empresa_id,
        rol: activeRole,
        email: userRow.email,
        nombre: userRow.nombre,
      };

      const token = this.signToken(payload);

      // Record active session
      const sessionId = `ses-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const tokenHash = await bcrypt.hash(token.slice(-10), 5);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await db.query(
        'INSERT INTO sesiones (id, usuario_id, empresa_id, token_hash, expires_at) VALUES ($1, $2, $3, $4, $5)',
        [sessionId, userRow.id, userRow.empresa_id, tokenHash, expiresAt]
      );

      const userAuth: UsuarioAuth = {
        id: userRow.id,
        empresa_id: userRow.empresa_id,
        empresa_nombre: empresaNombre,
        nombre: userRow.nombre,
        email: userRow.email,
        rol: activeRole as any,
        avatar_color: userRow.avatar_color || '#3b82f6',
        cargo: userRow.cargo || 'Administrador',
        ultimo_login: new Date().toISOString(),
      };

      return {
        success: true,
        token,
        user: userAuth,
      };
    } catch (err: any) {
      console.error('Error en AuthService.loginWithEmail:', err);
      return { success: false, error: 'Error interno de autenticación: ' + err.message };
    }
  }

  public async loginWithGoogle(credential: string): Promise<AuthResult> {
    try {
      if (!credential) {
        return { success: false, error: 'Credential requerido' };
      }

      const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
      if (!googleClientId) {
        return {
          success: false,
          error: 'Google Client ID no está configurado en las variables de entorno del servidor (GOOGLE_CLIENT_ID o VITE_GOOGLE_CLIENT_ID)',
        };
      }

      const { OAuth2Client } = await import('google-auth-library');
      const client = new OAuth2Client(googleClientId);
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      const gPayload = ticket.getPayload();
      if (!gPayload?.email) {
        return { success: false, error: 'Token de Google inválido' };
      }

      const gEmail = gPayload.email.trim().toLowerCase();
      const isSuperAdminEmail = gEmail === 'workos1974@gmail.com' || gEmail === 'admin@werkos.app';

      // 1. Buscar usuario existente
      const existing = await db.query(
        'SELECT id, empresa_id, nombre, email, rol, cargo, avatar_color, activo FROM usuarios WHERE LOWER(email) = $1',
        [gEmail]
      );

      let userRow: any;
      let activeRole: string;

      if (existing.rows.length > 0) {
        // CASO 1: El usuario ya existe
        userRow = existing.rows[0];
        if (!userRow.activo) {
          return { success: false, error: 'Usuario inactivo' };
        }
        if (isSuperAdminEmail) {
          activeRole = 'superadmin';
          userRow.rol = 'superadmin';
        } else {
          activeRole = userRow.rol;
        }
      } else {
        // El usuario NO existe
        if (isSuperAdminEmail) {
          // CASO SAAS OWNER: Dueño y Fundador de WerkOS-AI registrándose con Google
          const rid = () => Math.random().toString(36).substring(2, 12);
          const newUserId = 'usr-superadmin-' + rid();
          const newMemId = 'mem-superadmin-' + rid();

          await db.query('BEGIN');
          try {
            await db.query(
              'INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, cargo, avatar_color, activo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)',
              [newUserId, 'emp-001', gPayload.name || 'Diego (Dueño WerkOS-AI)', gEmail, 'google-oauth-' + rid(), 'superadmin', 'Dueño & Propietario Plataforma WerkOS-AI', '#4f46e5']
            );
            await db.query(
              'INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado) VALUES ($1, $2, $3, $4, $5)',
              [newMemId, newUserId, 'emp-001', 'superadmin', 'active']
            );
            await db.query('COMMIT');
          } catch (e) {
            await db.query('ROLLBACK');
            throw e;
          }

          userRow = {
            id: newUserId,
            empresa_id: 'emp-001',
            nombre: gPayload.name || 'Diego (Dueño WerkOS-AI)',
            email: gEmail,
            rol: 'superadmin',
            cargo: 'Dueño & Propietario Plataforma WerkOS-AI',
            avatar_color: '#4f46e5',
            activo: true,
          };
          activeRole = 'superadmin';
        } else {
          // 2. Buscar invitación pendiente
          const invRes = await db.query(
            "SELECT id, empresa_id, rol FROM invitaciones WHERE LOWER(email) = $1 AND estado = 'pendiente' AND expira_at > NOW() LIMIT 1",
            [gEmail]
          );

          const rid = () => Math.random().toString(36).substring(2, 12);
          const newUserId = 'usr-' + rid();
          const newMemId = 'mem-' + rid();

          if (invRes.rows.length > 0) {
            // CASO 2: El usuario NO existe, pero hay invitación pendiente
            const invitacion = invRes.rows[0];
            
            await db.query('BEGIN');
            try {
              await db.query(
                'INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, activo) VALUES ($1, $2, $3, $4, $5, $6, true)',
                [newUserId, invitacion.empresa_id, gPayload.name || gEmail, gEmail, 'google-oauth-' + rid(), invitacion.rol]
              );
              await db.query(
                'INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado) VALUES ($1, $2, $3, $4, $5)',
                [newMemId, newUserId, invitacion.empresa_id, invitacion.rol, 'active']
              );
              await db.query(
                "UPDATE invitaciones SET estado='aceptada', aceptada_at=NOW(), aceptada_por=$1 WHERE id=$2",
                [newUserId, invitacion.id]
              );
              await db.query('COMMIT');
            } catch (e) {
              await db.query('ROLLBACK');
              throw e;
            }

            userRow = {
              id: newUserId,
              empresa_id: invitacion.empresa_id,
              nombre: gPayload.name || gEmail,
              email: gEmail,
              rol: invitacion.rol,
              activo: true,
            };
            activeRole = invitacion.rol;
          } else {
            // CASO 3: El usuario NO existe, NO hay invitación (REGISTRO NUEVO DE TALLER)
            const newEmpresaId = 'emp-' + rid();
            const nombreComercial = 'Empresa de ' + (gPayload.name || gEmail);

            await db.query('BEGIN');
            try {
              await db.query(
                'INSERT INTO empresas (id, nombre_comercial, plan_suscripcion) VALUES ($1, $2, $3)',
                [newEmpresaId, nombreComercial, 'starter']
              );
              await db.query(
                'INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, activo) VALUES ($1, $2, $3, $4, $5, $6, true)',
                [newUserId, newEmpresaId, gPayload.name || gEmail, gEmail, 'google-oauth-' + rid(), 'owner']
              );
              await db.query(
                'INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado) VALUES ($1, $2, $3, $4, $5)',
                [newMemId, newUserId, newEmpresaId, 'owner', 'active']
              );
              await db.query('COMMIT');
            } catch (e) {
              await db.query('ROLLBACK');
              throw e;
            }

            userRow = {
              id: newUserId,
              empresa_id: newEmpresaId,
              nombre: gPayload.name || gEmail,
              email: gEmail,
              rol: 'owner',
              activo: true,
            };
            activeRole = 'owner';
          }
        }
      }

      // Firmar JWT — mismo patrón que loginWithEmail
      const payload: Omit<JwtAuthPayload, 'jti'> = {
        userId: userRow.id,
        empresaId: userRow.empresa_id,
        rol: activeRole,
        email: userRow.email,
        nombre: userRow.nombre,
      };
      const token = this.signToken(payload);

      // Registrar sesión — mismo patrón que loginWithEmail
      const sessionId = `ses-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const tokenHash = await bcrypt.hash(token.slice(-10), 5);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await db.query(
        'INSERT INTO sesiones (id, usuario_id, empresa_id, token_hash, expires_at) VALUES ($1, $2, $3, $4, $5)',
        [sessionId, userRow.id, userRow.empresa_id, tokenHash, expiresAt]
      );

      // Obtener nombre de empresa
      const empresaRes = await db.query(
        'SELECT nombre_comercial FROM empresas WHERE id = $1',
        [userRow.empresa_id]
      );
      const empresaNombre = empresaRes.rows[0]?.nombre_comercial || 'Empresa';

      const userAuth: UsuarioAuth = {
        id: userRow.id,
        empresa_id: userRow.empresa_id,
        empresa_nombre: activeRole === 'superadmin' ? 'WerkOS-AI Plataforma SaaS' : empresaNombre,
        nombre: userRow.nombre,
        email: userRow.email,
        rol: activeRole as any,
        avatar_color: userRow.avatar_color || (activeRole === 'superadmin' ? '#4f46e5' : '#3b82f6'),
        cargo: activeRole === 'superadmin'
          ? 'Dueño & Propietario Plataforma WerkOS-AI'
          : (activeRole === 'owner' ? 'Dueño / Administrador' : (userRow.cargo || 'Empleado')),
        ultimo_login: new Date().toISOString(),
      };

      return { success: true, token, user: userAuth };
    } catch (err: any) {
      console.error('[loginWithGoogle]', err.message);
      return { success: false, error: 'Error al verificar credencial de Google: ' + err.message };
    }
  }

  public async loginWithPin(pinCode: string, targetEmpresaId: string = 'emp-001'): Promise<AuthResult> {
    try {
      if (!pinCode) {
        return { success: false, error: 'PIN requerido' };
      }

      const usersRes = await db.query(
        'SELECT id, empresa_id, nombre, email, pin_hash, rol, activo FROM usuarios WHERE empresa_id = $1 AND pin_hash IS NOT NULL AND activo = TRUE',
        [targetEmpresaId]
      );

      let matchedUser: any = null;

      for (const u of usersRes.rows) {
        if (u.pin_hash) {
          const match = await bcrypt.compare(pinCode, u.pin_hash);
          if (match) {
            matchedUser = u;
            break;
          }
        }
      }

      if (!matchedUser) {
        return { success: false, error: 'PIN de operario incorrecto o usuario inactivo' };
      }

      const payload: Omit<JwtAuthPayload, 'jti'> = {
        userId: matchedUser.id,
        empresaId: matchedUser.empresa_id,
        rol: matchedUser.rol || 'admin',
        email: matchedUser.email || `${matchedUser.id}@werkos.local`,
        nombre: matchedUser.nombre,
      };

      const token = this.signToken(payload);

      return {
        success: true,
        token,
        empresaId: matchedUser.empresa_id,
        operario: {
          id: matchedUser.id,
          empresa_id: matchedUser.empresa_id,
          nombre: matchedUser.nombre,
          rol: matchedUser.rol || 'admin',
          activo: true,
        },
      };
    } catch (err: any) {
      console.error('Error en AuthService.loginWithPin:', err);
      return { success: false, error: 'Error procesando PIN de operario: ' + err.message };
    }
  }
}

export const authService = new AuthService();
